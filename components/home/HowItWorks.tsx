export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Upload Your Location",
      desc: "Take a photo of your garden or enter your address.",
      icon: "📍",
    },
    {
      number: "02",
      title: "Choose Your Tree",
      desc: "Select from fruit, shade or decorative trees.",
      icon: "🌳",
    },
    {
      number: "03",
      title: "We Plant It",
      desc: "Our experts visit your location and plant it professionally.",
      icon: "🚚",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 bg-gradient-to-b from-white to-green-50 px-5 py-16 sm:px-6 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 text-center sm:mb-14">
          <p className="font-semibold uppercase tracking-widest text-green-600">
            Simple Process
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl lg:text-5xl">
            How It Works
          </h2>

          <p className="mt-4 text-base text-gray-600 sm:text-lg">
            Planting a tree has never been this easy.
          </p>
        </div>

        {/* Process Cards */}
        <div className="grid gap-5 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-3xl border border-green-50 bg-white p-7 shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-9 lg:p-10"
            >
              <div className="mb-5 text-5xl">{step.icon}</div>

              <p className="font-bold text-green-600">{step.number}</p>

              <h3 className="mt-2 text-xl font-bold sm:text-2xl">
                {step.title}
              </h3>

              <p className="mt-3 leading-7 text-gray-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
