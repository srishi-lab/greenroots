import Link from "next/link";
export default function AIPlanner() {
  const steps = [
    { icon: "📸", text: "Upload Garden Image" },
    { icon: "🤖", text: "AI analyzes sunlight" },
    { icon: "🌳", text: "Suggests best trees" },
    { icon: "📍", text: "Shows planting locations" },
  ];

  return (
    <section
      id="ai-planner"
      className="scroll-mt-28 bg-green-950 px-5 py-16 text-white sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="font-semibold uppercase tracking-widest text-green-400">
            AI Powered
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            <span className="block">Let AI Design</span>
            <span className="block">Your Perfect Garden</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-gray-300 sm:mt-7 sm:text-lg sm:leading-8">
            Upload a photo of your garden and our AI will recommend the perfect
            trees, spacing, sunlight placement and maintenance plan.
          </p>

          <Link
            href="/ai-planner"
            className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-green-500 px-8 py-4 font-semibold transition hover:bg-green-400 sm:mt-9 sm:w-auto"
          >
            Try AI Planner
          </Link>
        </div>

        <div className="rounded-3xl border border-white/20 bg-white/10 p-5 shadow-xl backdrop-blur-lg sm:p-8 lg:p-10">
          <div className="space-y-4 sm:space-y-5">
            {steps.map((step) => (
              <div
                key={step.text}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/10 p-4 transition hover:bg-white/15 sm:p-5"
              >
                <span className="text-2xl">{step.icon}</span>

                <span className="text-sm font-medium sm:text-base">
                  {step.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
