"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { checkIsAdmin, fetchAllBookings, getGardenPhotoUrl, getSession, signOut, updateBookingStatus } from "@/lib/supabase/client";

type AdminBooking = {
  id: string; tree_name: string; quantity: number; total_amount: number; status: string; payment_status?: string;
  customer_name: string; phone: string; email: string | null; house: string | null;
  street: string | null; city: string; state: string | null; pincode: string;
  scheduled_date: string | null; scheduled_time: string | null; notes: string | null;
  photo_path: string | null; created_at: string;
};
const STATUSES = ["pending_confirmation", "confirmed", "planting_scheduled", "planted", "completed", "cancelled"];

export default function AdminPage() {
  const router = useRouter();
  const [rows, setRows] = useState<AdminBooking[]>([]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const admin = await checkIsAdmin();
      if (!admin) { setError("This account is not authorized to access the GreenRoots admin dashboard."); return; }
      const data = await fetchAllBookings() as AdminBooking[];
      setRows(data);
      const signed = await Promise.all(data.filter((r) => r.photo_path).map(async (r) => {
        try { return [r.id, await getGardenPhotoUrl(r.photo_path!)] as const; }
        catch { return [r.id, ""] as const; }
      }));
      setPhotos(Object.fromEntries(signed));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load admin dashboard."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    if (!getSession()) { router.replace("/login"); return; }
    void Promise.resolve().then(load);
  }, [router]);

  async function changeStatus(id: string, status: string) {
    setSaving(id);
    try {
      const updated = await updateBookingStatus(id, status);
      setRows((current) => current.map((row) => row.id === id ? { ...row, status: updated.status } : row));
    } catch (e) { setError(e instanceof Error ? e.message : "Status update failed."); }
    finally { setSaving(""); }
  }

  return <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-white px-4 py-10 sm:px-6">
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-center justify-between gap-4"><div><Link href="/" className="font-semibold text-emerald-700">GreenRoots</Link><h1 className="mt-2 text-3xl font-bold text-slate-900">Admin dashboard</h1><p className="text-slate-600">Manage planting requests and progress.</p></div><div className="flex gap-2"><button onClick={() => void load()} className="rounded-full border bg-white px-4 py-2">Refresh</button><button onClick={() => { signOut(); router.push("/login"); }} className="rounded-full border bg-white px-4 py-2">Sign out</button></div></header>
      {error && <p className="mt-6 rounded-xl bg-amber-50 p-4 text-amber-900">{error}</p>}
      {loading ? <p className="mt-8">Loading bookings…</p> : !error && <><div className="mt-8 grid gap-3 sm:grid-cols-3"><Stat label="All bookings" value={rows.length} /><Stat label="Awaiting confirmation" value={rows.filter((r) => r.status === "pending_confirmation").length} /><Stat label="Completed" value={rows.filter((r) => r.status === "completed").length} /></div>
      <section className="mt-8 space-y-5">{rows.length === 0 ? <div className="rounded-2xl bg-white p-8 text-center text-slate-600">No bookings have been received yet.</div> : rows.map((row) => <article key={row.id} className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">GR-{row.id.slice(0,8).toUpperCase()}</p><h2 className="mt-1 text-xl font-bold">{row.tree_name} × {row.quantity}</h2><p className="mt-1 text-sm text-slate-500">{new Date(row.created_at).toLocaleString()}</p></div><p className="font-bold text-emerald-700">₹{row.total_amount}</p></div>
        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3"><Info label="Customer" value={row.customer_name} /><Info label="Phone" value={row.phone} /><Info label="Email" value={row.email || "—"} /><Info label="Address" value={[row.house,row.street,row.city,row.state,row.pincode].filter(Boolean).join(", ")} /><Info label="Planting schedule" value={`${row.scheduled_date || "Date pending"} · ${row.scheduled_time || "Time pending"}`} /><Info label="Payment" value={row.payment_status || "unpaid"} /><Info label="Notes" value={row.notes || "—"} /></div>
        {photos[row.id] && <img src={photos[row.id]} alt={`Garden photo for booking ${row.id.slice(0,8)}`} className="mt-5 max-h-64 w-full rounded-2xl object-cover" />}
        <div className="mt-5 flex flex-wrap items-center gap-3"><label className="text-sm font-semibold text-slate-700" htmlFor={`status-${row.id}`}>Update status</label><select id={`status-${row.id}`} value={row.status} disabled={saving === row.id} onChange={(e) => void changeStatus(row.id,e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">{STATUSES.map((status) => <option key={status} value={status}>{status.replaceAll("_"," ")}</option>)}</select>{saving === row.id && <span className="text-sm text-slate-500">Saving…</span>}</div>
      </article>)}</section></>}
    </div>
  </main>;
}
function Stat({label,value}:{label:string;value:number}) { return <div className="rounded-2xl border border-emerald-100 bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-emerald-800">{value}</p></div>; }
function Info({label,value}:{label:string;value:string}) { return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 break-words font-medium text-slate-800">{value}</p></div>; }
