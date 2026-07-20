"use client";

import Link from "next/link";
import { Leaf, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { name: "Home", href: "#home" },
  { name: "Features", href: "#features" },
  { name: "How It Works", href: "#how-it-works" },
  { name: "AI Planner", href: "#ai-planner" },
  { name: "Testimonials", href: "#testimonials" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 z-50 w-full">
      <nav className="mx-auto mt-4 flex max-w-7xl items-center justify-between rounded-full border border-white/30 bg-white/70 px-6 py-4 shadow-lg backdrop-blur-xl">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold text-green-700"
        >
          <Leaf className="h-7 w-7" />
          GreenRoots
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="font-medium text-gray-700 transition hover:text-green-600"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Desktop Button */}
        <Link
          href="/plant"
          className="hidden rounded-full bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 md:block"
        >
          Plant Now
        </Link>

        {/* Mobile Button */}
        <button onClick={() => setOpen(!open)} className="md:hidden">
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {open && (
        <div className="mx-4 mt-2 rounded-3xl border bg-white p-6 shadow-xl md:hidden">
          <div className="flex flex-col gap-5">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-lg font-medium"
              >
                {link.name}
              </a>
            ))}

            <Link
              href="/plant"
              className="rounded-full bg-green-600 py-3 text-center font-semibold text-white"
            >
              Plant Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
