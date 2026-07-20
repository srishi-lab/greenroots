"use client";

import { motion } from "framer-motion";
import { FaArrowRight, FaLeaf } from "react-icons/fa";
import Link from "next/link";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-green-50 via-white to-white pt-36 pb-24"
    >
      {/* Background Blur */}
      <div className="absolute -top-32 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-green-300/30 blur-3xl"></div>

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-16 px-8 lg:flex-row">
        {/* Left Side */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="flex-1"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-5 py-2 shadow">
            <FaLeaf className="text-green-600" />
            <span className="text-sm font-medium">
              Building a Greener Tomorrow
            </span>
          </div>

          <h1 className="text-5xl font-extrabold leading-tight text-gray-900 lg:text-7xl">
            Plant Today.
            <br />
            <span className="text-green-600">Breathe Tomorrow.</span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-gray-600">
            GreenRoots helps you plant trees at your home with expert plantation
            services, AI-powered recommendations, and live growth tracking.
          </p>

          <div className="mt-10 flex flex-wrap gap-5">
            <Link
              href="/plant"
              className="rounded-full bg-green-600 px-8 py-4 font-semibold text-white transition hover:bg-green-700"
            >
              Plant a Tree
            </Link>

            <button className="flex items-center gap-3 rounded-full border border-gray-300 px-8 py-4 font-semibold transition hover:bg-gray-100">
              Explore
              <FaArrowRight />
            </button>
          </div>

          <div className="mt-12 flex flex-wrap gap-10">
            <div>
              <h2 className="text-3xl font-bold text-green-700">100K+</h2>
              <p className="text-gray-500">Trees Planned</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-green-700">25K+</h2>
              <p className="text-gray-500">Happy Families</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-green-700">850+</h2>
              <p className="text-gray-500">Tons CO₂ Offset</p>
            </div>
          </div>
        </motion.div>

        {/* Right Side */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="flex flex-1 justify-center"
        >
          <img
            src="/tree.png"
            alt="Tree"
            className="w-[420px] drop-shadow-2xl"
          />
        </motion.div>
      </div>
    </section>
  );
}
