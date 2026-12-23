"use client";

import { motion } from "framer-motion";
import { ArrowRight, Leaf, Sprout, Globe2 } from "lucide-react";
import Link from "next/link";

const stats = [
  { value: "100K+", label: "Trees Planted", icon: Sprout },
  { value: "25K+", label: "Happy Families", icon: Leaf },
  { value: "850+", label: "Tons CO₂ Offset", icon: Globe2 },
];

export default function Hero() {
  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-32 lg:pt-40"
    >
      <div className="absolute -top-40 left-1/3 -z-10 h-[500px] w-[500px] rounded-full bg-green-300/20 blur-[120px]" />
      <div className="absolute right-0 top-1/3 -z-10 h-72 w-72 rounded-full bg-emerald-200/30 blur-[100px]" />
      <div className="absolute bottom-0 left-0 -z-10 h-64 w-64 rounded-full bg-lime-200/20 blur-[100px]" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left content */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <div className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3 py-2 shadow-sm backdrop-blur-md sm:mb-8 sm:gap-3 sm:px-5 sm:py-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 sm:h-8 sm:w-8">
              <Leaf className="text-green-600" />
            </span>
            <span className="text-xs font-semibold tracking-wide text-green-800 sm:text-sm">
              Growing a Greener Tomorrow
            </span>
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-green-500" />
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
            <span className="block">Plant Today.</span>
            <span className="block bg-gradient-to-r from-green-600 via-emerald-500 to-green-800 bg-clip-text text-transparent">
              Breathe Tomorrow.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-gray-600 sm:mt-8 sm:text-xl sm:leading-8">
            Make your surroundings greener with GreenRoots. Discover the right
            trees for your space, get expert plantation services, and create a
            lasting impact on our planet.
          </p>

          <div className="mt-7 flex flex-col gap-4 min-[400px]:flex-row sm:mt-10">
            <Link
              href="/plant"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-green-600 px-7 py-4 font-semibold text-white shadow-lg shadow-green-600/20 transition duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-xl"
            >
              Plant a Tree
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white/70 px-7 py-4 font-semibold text-gray-800 backdrop-blur-sm transition hover:border-green-500 hover:text-green-700"
            >
              Explore More
            </a>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-2 sm:mt-14 sm:gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-green-100 bg-white/80 p-3 shadow-sm backdrop-blur-md sm:rounded-2xl sm:p-5"
                >
                  <Icon className="mb-2 text-lg text-green-600 sm:mb-3 sm:text-xl" />
                  <h2 className="text-lg font-bold text-gray-900 sm:text-2xl">
                    {stat.value}
                  </h2>
                  <p className="mt-1 text-[10px] leading-tight text-gray-500 sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right image */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative mx-auto flex w-full max-w-xl items-center justify-center py-8 lg:py-0"
        >
          <div className="absolute h-[260px] w-[260px] rounded-full bg-gradient-to-br from-green-200 to-emerald-100 blur-2xl sm:h-[400px] sm:w-[400px] lg:h-[450px] lg:w-[450px]" />

          <motion.img
            src="/tree.png"
            alt="A beautiful tree representing a greener future"
            animate={{ y: [0, -12, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative z-10 w-full max-w-[520px] object-contain drop-shadow-2xl"
          />

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute left-0 top-5 z-20 rounded-xl border border-green-100 bg-white/95 p-2.5 shadow-xl backdrop-blur-md sm:left-2 sm:top-10 sm:rounded-2xl sm:p-4"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 sm:h-11 sm:w-11">
                <Leaf className="text-lg text-green-600" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 sm:text-xs">
                  Our Mission
                </p>
                <p className="text-xs font-bold text-gray-800 sm:text-base">
                  Greener Planet
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute bottom-5 right-0 z-20 rounded-xl border border-green-100 bg-white/95 p-2.5 shadow-xl backdrop-blur-md sm:bottom-12 sm:rounded-2xl sm:p-4"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 sm:h-11 sm:w-11">
                <Sprout className="text-lg text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 sm:text-xs">
                  Start Small
                </p>
                <p className="text-xs font-bold text-gray-800 sm:text-base">
                  Grow Naturally
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-green-200 to-transparent" />
    </section>
  );
}
