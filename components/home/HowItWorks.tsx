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
      className="py-32 bg-gradient-to-b from-white to-green-50"
    >
      <div className="max-w-7xl mx-auto px-8">
        <div className="text-center mb-20">
          <p className="text-green-600 font-semibold uppercase tracking-widest">
            Simple Process
          </p>

          <h2 className="text-5xl font-bold mt-4">How It Works</h2>

          <p className="text-gray-600 mt-6 text-lg">
            Planting a tree has never been this easy.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {steps.map((step) => (
            <div
              key={step.number}
              className="bg-white rounded-3xl shadow-lg p-10 hover:shadow-2xl transition duration-300 hover:-translate-y-2"
            >
              <div className="text-5xl mb-6">{step.icon}</div>

              <p className="text-green-600 font-bold">{step.number}</p>

              <h3 className="text-2xl font-bold mt-2">{step.title}</h3>

              <p className="text-gray-600 mt-4">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
