export default function AIPlanner() {
  return (
    <section id="ai-planner" className="py-32 bg-green-950 text-white">
      <div className="max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-green-400 uppercase tracking-widest font-semibold">
            AI Powered
          </p>

          <h2 className="text-5xl font-bold mt-4 leading-tight">
            Let AI Design
            <br />
            Your Perfect Garden
          </h2>

          <p className="text-gray-300 mt-8 text-lg leading-8">
            Upload a photo of your garden and our AI will recommend the perfect
            trees, spacing, sunlight placement and maintenance plan.
          </p>

          <button className="mt-10 rounded-full bg-green-500 px-8 py-4 font-semibold hover:bg-green-400 transition">
            Try AI Planner
          </button>
        </div>

        <div className="rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 p-10">
          <div className="space-y-6">
            <div className="rounded-xl bg-white/10 p-5">
              📸 Upload Garden Image
            </div>

            <div className="rounded-xl bg-white/10 p-5">
              🤖 AI analyzes sunlight
            </div>

            <div className="rounded-xl bg-white/10 p-5">
              🌳 Suggests best trees
            </div>

            <div className="rounded-xl bg-white/10 p-5">
              📍 Shows planting locations
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
