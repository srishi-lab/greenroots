const stats = [
  {
    value: "100K+",
    label: "Trees Planned",
    icon: "🌳",
  },
  {
    value: "25K+",
    label: "Happy Customers",
    icon: "🏡",
  },
  {
    value: "850+",
    label: "Tons of CO₂ Offset",
    icon: "🌍",
  },
  {
    value: "4.9/5",
    label: "Customer Rating",
    icon: "⭐",
  },
];

export default function Stats() {
  return (
    <section
      id="stats"
      className="scroll-mt-28 bg-green-900 px-5 py-16 text-white sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-3xl font-bold sm:mb-14 sm:text-4xl lg:mb-16 lg:text-5xl">
          Our Impact
        </h2>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6 lg:gap-8">
          {stats.map((item) => (
            <div
              key={item.label}
              className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/10 p-4 text-center shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white/15 sm:rounded-3xl sm:p-7 lg:p-9"
            >
              <div className="mb-4 text-4xl sm:text-5xl">{item.icon}</div>

              <h3 className="whitespace-nowrap text-2xl font-extrabold sm:text-3xl lg:text-4xl">
                {item.value}
              </h3>

              <p className="mt-3 text-xs leading-5 text-green-100 sm:text-sm">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
