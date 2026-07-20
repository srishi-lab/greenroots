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
    <section id="features" className="py-24 px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-5xl font-bold text-center mb-5">
          Why Choose GreenRoots?
        </h2>

        <p className="text-center text-gray-500 mb-16 text-lg">
          Making tree plantation simple, transparent and impactful.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((item, index) => (
            <div
              key={index}
              className="rounded-3xl p-10 shadow-lg hover:shadow-2xl transition duration-500 hover:-translate-y-3"
            >
              <div className="text-6xl mb-6">{item.icon}</div>

              <h3 className="text-2xl font-bold mb-4">{item.title}</h3>

              <p className="text-gray-500 leading-8">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
