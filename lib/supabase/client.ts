"use client";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type Session = {
  access_token: string;
  refresh_token: string;
  user: { id: string; email?: string };
};

export function supabaseConfigured() {
  return Boolean(url && key);
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("greenroots_session") || "null");
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  localStorage.setItem("greenroots_session", JSON.stringify(session));
}

export function signOut() {
  localStorage.removeItem("greenroots_session");
}

export async function getFreshSession(): Promise<Session | null> {
  const current = getSession();
  if (!current?.access_token) return null;
  // Refresh proactively when the JWT is close to expiry. Supabase access tokens are JWTs.
  try {
    const payload = JSON.parse(
      atob(
        current.access_token
          .split(".")[1]
          .replace(/-/g, "+")
          .replace(/_/g, "/"),
      ),
    );
    if (
      typeof payload.exp === "number" &&
      payload.exp * 1000 > Date.now() + 60_000
    )
      return current;
  } catch {
    // If the token cannot be decoded, let the API validate it rather than trusting client parsing.
    return current;
  }
  if (!current.refresh_token || !url || !key) return current;
  const response = await fetch(
    `${url}/auth/v1/token?grant_type=refresh_token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key },
      body: JSON.stringify({ refresh_token: current.refresh_token }),
    },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    signOut();
    throw new Error("Your session expired. Please sign in again.");
  }
  const refreshed = data as Session;
  saveSession(refreshed);
  return refreshed;
}

export async function authRequest(path: string, body: object) {
  if (!url || !key)
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    );
  const response = await fetch(`${url}/auth/v1/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      data.msg ||
        data.message ||
        data.error_description ||
        "Authentication failed.",
    );
  return data as Session;
}

export async function fetchBookings() {
  if (!url || !key) throw new Error("Supabase is not configured.");
  const session = await getFreshSession();
  if (!session?.access_token)
    throw new Error("Please sign in to view your bookings.");
  const response = await fetch(
    `${url}/rest/v1/bookings?select=*&order=created_at.desc`,
    {
      headers: { apikey: key, Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Could not load bookings.");
  return data;
}
export async function createBooking(booking: {
  tree_name: string;
  quantity: number;
  total_amount: number;
  customer_name: string;
  phone: string;
  email: string;
  house: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  scheduled_date: string;
  scheduled_time: string;
  notes: string;
  photo_path: string | null;
}) {
  const session = await getFreshSession();
  if (!session?.access_token)
    throw new Error("Please log in before confirming your booking.");
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      ...booking,
      email: booking.email.trim(),
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Unable to create booking.");
  if (!data.booking?.id)
    throw new Error("Booking was not returned by the server.");
  return data.booking;
}

const STORAGE_BUCKET = "garden-photos";

export async function uploadGardenPhoto(file: File) {
  if (!url || !key) throw new Error("Supabase is not configured.");
  const session = await getFreshSession();
  if (!session?.access_token)
    throw new Error("Please sign in before uploading a garden photo.");

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type))
    throw new Error("Only JPG, PNG, and WebP images are supported.");
  if (file.size > 8 * 1024 * 1024)
    throw new Error("Garden photos must be 8 MB or smaller.");

  const extension =
    file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
  const randomBytes = new Uint8Array(16);
  crypto.getRandomValues(randomBytes);

  const uniqueId = Array.from(randomBytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const path = `${session.user.id}/${uniqueId}.${extension}`;
  const response = await fetch(
    `${url}/storage/v1/object/${STORAGE_BUCKET}/${path}`,
    {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": file.type,
        "x-upsert": "false",
      },
      body: file,
    },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      data.message || data.error || "Garden photo upload failed.",
    );
  return path;
}

export async function getGardenPhotoUrl(path: string) {
  if (!url || !key) throw new Error("Supabase is not configured.");
  const session = await getFreshSession();
  if (!session?.access_token)
    throw new Error("Please sign in to view this photo.");
  const response = await fetch(
    `${url}/storage/v1/object/sign/${STORAGE_BUCKET}/${path}`,
    {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expiresIn: 3600 }),
    },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.signedURL)
    throw new Error(data.message || "Could not load garden photo.");
  return data.signedURL.startsWith("http")
    ? data.signedURL
    : `${url}/storage/v1${data.signedURL}`;
}

export async function deleteGardenPhoto(path: string) {
  if (!url || !key) return;
  const session = await getFreshSession();
  if (!session?.access_token) return;
  await fetch(`${url}/storage/v1/object/${STORAGE_BUCKET}`, {
    method: "DELETE",
    headers: {
      apikey: key,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefixes: [path] }),
  });
}

export async function fetchAllBookings() {
  if (!url || !key) throw new Error("Supabase is not configured.");
  const session = await getFreshSession();
  if (!session?.access_token) throw new Error("Please sign in.");
  const response = await fetch(
    `${url}/rest/v1/bookings?select=*&order=created_at.desc`,
    {
      headers: { apikey: key, Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Could not load bookings.");
  return data;
}

export async function checkIsAdmin() {
  if (!url || !key) throw new Error("Supabase is not configured.");
  const session = await getFreshSession();
  if (!session?.access_token) return false;
  const response = await fetch(
    `${url}/rest/v1/admin_users?select=user_id&user_id=eq.${encodeURIComponent(session.user.id)}`,
    {
      headers: { apikey: key, Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    },
  );
  if (!response.ok) throw new Error("Could not verify administrator access.");
  const rows = await response.json();
  return Array.isArray(rows) && rows.length > 0;
}

export async function updateBookingStatus(id: string, status: string) {
  const session = await getFreshSession();
  if (!session?.access_token) throw new Error("Please sign in.");
  const response = await fetch(
    `/api/admin/bookings/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ status }),
    },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(data.error || "Could not update booking status.");
  if (!data.booking) throw new Error("No booking was updated.");
  return data.booking;
}
