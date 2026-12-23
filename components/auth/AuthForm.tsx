"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authRequest, saveSession } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [name,setName] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const data = await authRequest(mode === "login" ? "token?grant_type=password" : "signup", mode === "login" ? {email,password} : {email,password,data:{full_name:name}});
      if (data.access_token) { saveSession(data); router.push("/dashboard"); }
      else setError("Account created. Check your email to confirm it, then sign in.");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-100 px-5 py-20">
    <div className="mx-auto max-w-md rounded-[2rem] border border-emerald-100 bg-white p-8 shadow-xl sm:p-10">
      <Link href="/" className="font-semibold text-emerald-700">← GreenRoots</Link>
      <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Your greener journey</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-sm text-slate-500">Sign in to manage your planting activity and bookings.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === "signup" && <label className="block text-sm font-medium">Full name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full rounded-xl border p-3" autoComplete="name"/></label>}
        <label className="block text-sm font-medium">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-xl border p-3" autoComplete="email"/></label>
        <label className="block text-sm font-medium">Password<input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl border p-3" autoComplete={mode === "login" ? "current-password" : "new-password"}/></label>
        {error && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-emerald-700 p-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">{mode === "login" ? "New to GreenRoots?" : "Already have an account?"} <Link className="font-semibold text-emerald-700" href={mode === "login" ? "/signup" : "/login"}>{mode === "login" ? "Create an account" : "Sign in"}</Link></p>
    </div>
  </main>;
}
