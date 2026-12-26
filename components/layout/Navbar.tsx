import Link from "next/link";
import { Leaf, Menu, X } from "lucide-react";

const links = [
  { name: "Home", href: "/" },
  { name: "Features", href: "/#features" },
  { name: "How It Works", href: "/#how-it-works" },
  { name: "AI Planner", href: "/#ai-planner" },
  { name: "Testimonials", href: "/#testimonials" },
];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav className="mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-full border border-white/40 bg-white/95 px-5 py-3 shadow-lg backdrop-blur-xl sm:mt-4 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold text-green-700 sm:text-2xl"
        >
          <Leaf className="h-6 w-6 sm:h-7 sm:w-7" />
          GreenRoots
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-medium text-gray-700 transition hover:text-green-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-full border border-green-600 px-5 py-3 font-semibold text-green-700 transition hover:bg-green-50"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            Sign Up
          </Link>
          <Link
            href="/plant"
            className="rounded-full bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            Plant Now
          </Link>
        </div>

        {/* Native mobile menu */}
        <details className="relative md:hidden">
          <summary
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full text-gray-800 hover:bg-green-50 [&::-webkit-details-marker]:hidden"
          >
            <Menu className="h-6 w-6 group-open:hidden" />
            <X className="hidden h-6 w-6" />
          </summary>

          <div className="absolute right-0 top-14 w-64 rounded-3xl border border-gray-100 bg-white p-6 shadow-xl">
            <div className="flex flex-col gap-5">
              {links.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-base font-semibold text-gray-700 transition hover:text-green-600"
                >
                  {link.name}
                </Link>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  className="rounded-full border border-green-600 py-3 text-center font-semibold text-green-700 transition hover:bg-green-50"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-green-600 py-3 text-center font-semibold text-white transition hover:bg-green-700"
                >
                  Sign Up
                </Link>
              </div>

              <Link
                href="/plant"
                className="rounded-full bg-green-600 py-3 text-center font-semibold text-white hover:bg-green-700"
              >
                Plant Now
              </Link>
            </div>
          </div>
        </details>
      </nav>
    </header>
  );
}
