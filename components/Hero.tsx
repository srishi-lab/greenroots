import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-green-50 via-white to-green-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-16 px-6 pt-36 pb-20 lg:flex-row">
        {/* Left Side */}
        <div className="flex-1 text-center lg:text-left">
          <span className="rounded-full border border-green-200 bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            🌍 Helping Build a Greener Future
          </span>

          <h1 className="mt-8 text-5xl font-extrabold leading-tight text-gray-900 md:text-7xl">
            Plant Today.
            <br />
            <span className="text-green-600">Breathe Tomorrow.</span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-gray-600">
            Upload a photo of your space, choose your favorite tree, and let our
            GreenRoots team professionally plant it for you.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <button className="rounded-full bg-green-600 px-8 py-4 text-lg font-semibold text-white transition hover:scale-105 hover:bg-green-700">
              🌳 Plant a Tree
            </button>

            <button className="rounded-full border border-green-600 px-8 py-4 text-lg font-semibold text-green-700 transition hover:bg-green-50">
              🤖 AI Garden Planner
            </button>
          </div>

          {/* Stats */}
          <div className="mt-14 grid grid-cols-3 gap-8">
            <div>
              <h2 className="text-3xl font-bold text-green-700">10K+</h2>
              <p className="text-gray-600">Trees</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-green-700">5K+</h2>
              <p className="text-gray-600">Customers</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-green-700">50+</h2>
              <p className="text-gray-600">Cities</p>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex flex-1 justify-center">
          <Image
            src="/tree.png"
            alt="Tree"
            width={550}
            height={550}
            priority
            className="drop-shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
}
