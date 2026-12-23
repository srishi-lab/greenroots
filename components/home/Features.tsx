export default function Features() {
  const features = [
    {
      title: "Professional Plantation",
      description:
        "Our trained team plants every tree with proper care and techniques.",
      icon: "🌳",
    },
    {
      title: "Live Progress",
      description:
        "Receive updates, photos and plantation status in real time.",
      icon: "📸",
    },
    {
      title: "Eco Friendly",
      description:
        "Every tree contributes towards a greener and healthier planet.",
      icon: "🌍",
    },
  ];

  return (
    <section
      id="features"
      className="scroll-mt-24 bg-white px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <h2 className="text-center text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
          Why Choose GreenRoots?
        </h2>

        <p className="mx-auto mb-10 mt-4 max-w-2xl text-center text-base leading-7 text-gray-500 sm:mb-14 sm:text-lg">
          Making tree plantation simple, transparent and impactful.
        </p>

        <div className="grid gap-5 md:grid-cols-3 md:gap-8">
          {features.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-green-50 bg-white p-7 shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-9 lg:p-10"
            >
              <div className="mb-5 text-5xl sm:text-6xl">{item.icon}</div>

              <h3 className="mb-3 text-xl font-bold sm:text-2xl">
                {item.title}
              </h3>

              <p className="leading-7 text-gray-500">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
