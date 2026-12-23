import { createHmac, timingSafeEqual } from "node:crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function serverConfig() {
  if (!supabaseUrl || !anonKey || !serviceKey) {
    throw new Error("Server Supabase configuration is incomplete. Set the project URL, publishable key, and service-role key in the server environment.");
  }
  return { supabaseUrl: supabaseUrl.replace(/\/$/, ""), anonKey, serviceKey };
}

export async function requireUser(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Sign in is required.");
  const { supabaseUrl, anonKey } = serverConfig();
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Your session is invalid or expired. Please sign in again.");
  const user = await response.json();
  if (!user?.id) throw new Error("Could not verify your account.");
  return user as { id: string; email?: string };
}

export async function adminRest(path: string, init: RequestInit = {}) {
  const { supabaseUrl, serviceKey } = serverConfig();
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || body?.hint || "Database operation failed.");
  return body;
}

export function verifyHmac(value: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(value).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || "");
  return a.length === b.length && timingSafeEqual(a, b);
}
