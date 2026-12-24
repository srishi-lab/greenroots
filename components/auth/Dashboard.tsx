"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchBookings, getGardenPhotoUrl, getSession, signOut } from "@/lib/supabase/client";

type BookingRow = {
  id: string; tree_name: string; quantity: number; status: string; payment_status?: string; city: string;
  scheduled_date: string | null; scheduled_time?: string | null; created_at: string;
  total_amount?: number; customer_name?: string; phone?: string; email?: string;
  house?: string; street?: string; state?: string; pincode?: string; notes?: string | null;
  photo_path?: string | null;
};

export default function Dashboard() {
  const router = useRouter();
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<BookingRow | null>(null);

  useEffect(() => {
    void Promise.resolve().then(async () => {
      const session = getSession();
      if (!session) { router.replace("/login"); return; }
      setEmail(session.user.email || "");
      try {
        const data = await fetchBookings() as BookingRow[];
        setRows(data);
        const entries = await Promise.all(data.filter((r) => r.photo_path).map(async (r) => {
          try { return [r.id, await getGardenPhotoUrl(r.photo_path!)] as const; }
          catch { return [r.id, ""] as const; }
        }));
        setPhotos(Object.fromEntries(entries));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load bookings.");
      } finally {
        setLoading(false);
      }
    });
  }, [router]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-white px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><Link href="/" className="font-semibold text-emerald-700">GreenRoots</Link><h1 className="mt-3 text-3xl font-bold text-slate-900">Your dashboard</h1><p className="mt-1 text-slate-600">{email}</p></div>
          <div className="flex gap-3"><Link href="/plant" className="rounded-full bg-emerald-700 px-5 py-3 font-semibold text-white">New planting</Link><button onClick={() => { signOut(); router.push("/login"); }} className="rounded-full border px-5 py-3">Sign out</button></div>
        </header>
        <section className="mt-10 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Planting activity</h2>
          {loading ? <p className="mt-5 text-slate-500">Loading bookings…</p> : error ? <p className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-900">{error}</p> : rows.length === 0 ? <div className="py-12 text-center"><p className="text-slate-600">No bookings yet.</p><Link href="/plant" className="mt-4 inline-block font-semibold text-emerald-700">Start your first planting →</Link></div> : (
            <div className="mt-5 divide-y">{rows.map((row) => <button key={row.id} onClick={() => setSelected(row)} className="grid w-full gap-2 py-5 text-left hover:bg-emerald-50/60 sm:grid-cols-4 sm:px-3"><strong>{row.tree_name}</strong><span>Quantity: {row.quantity}</span><span>{row.city}</span><span className="text-emerald-700">{row.status.replaceAll("_", " ")}</span><span className={`text-sm font-semibold ${row.payment_status === "paid" ? "text-emerald-700" : "text-amber-700"}`}>Payment: {(row.payment_status || "unpaid").replaceAll("_", " ")}</span><span className="text-sm text-slate-500 sm:col-span-4">Booking GR-{row.id.slice(0, 8).toUpperCase()} · {row.scheduled_date || "Date pending"} · View details →</span></button>)}</div>
          )}
        </section>
        {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="booking-details-title">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-emerald-700">BOOKING DETAILS</p><h2 id="booking-details-title" className="mt-1 text-2xl font-bold">{selected.tree_name}</h2><p className="text-sm text-slate-500">GR-{selected.id.slice(0, 8).toUpperCase()}</p></div><button onClick={() => setSelected(null)} className="rounded-full border px-3 py-1" aria-label="Close details">✕</button></div>
            {photos[selected.id] && <img src={photos[selected.id]} alt="Uploaded garden" className="mt-5 max-h-72 w-full rounded-2xl object-cover" />}
            <div className="mt-5 grid gap-4 sm:grid-cols-2"><Detail label="Quantity" value={String(selected.quantity)} /><Detail label="Total" value={selected.total_amount == null ? "—" : `₹${selected.total_amount}`} /><Detail label="Status" value={selected.status.replaceAll("_", " ")} /><Detail label="Payment" value={(selected.payment_status || "unpaid").replaceAll("_", " ")} /><Detail label="Planting date" value={selected.scheduled_date || "—"} /><Detail label="Time" value={selected.scheduled_time || "—"} /><Detail label="Customer" value={selected.customer_name || "—"} /><Detail label="Phone" value={selected.phone || "—"} /><Detail label="Email" value={selected.email || "—"} /><Detail label="Address" value={[selected.house, selected.street, selected.city, selected.state, selected.pincode].filter(Boolean).join(", ") || "—"} /><Detail label="Notes" value={selected.notes || "—"} /></div>
          </div>
        </div>}
      </div>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 break-words font-medium text-slate-800">{value}</p></div>;
}
