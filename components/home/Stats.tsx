"use client";

import CountUp from "react-countup";

export default function Stats() {
  const stats = [
    {
      number: 100000,
      suffix: "+",
      label: "Trees Planned",
      icon: "🌳",
    },
    {
      number: 25000,
      suffix: "+",
      label: "Happy Customers",
      icon: "🏡",
    },
    {
      number: 850,
      suffix: "+",
      label: "Tons of CO₂ Offset",
      icon: "🌍",
    },
    {
      number: 4.9,
      suffix: "/5",
      label: "Customer Rating",
      icon: "⭐",
      decimals: 1,
    },
  ];

  return (
    <section id="stats" className="bg-green-900 py-24 text-white">
      <div className="mx-auto max-w-7xl px-8">
        <h2 className="mb-16 text-center text-5xl font-bold">Our Impact</h2>

        <div className="grid gap-10 md:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-3xl bg-white/10 p-10 text-center backdrop-blur"
            >
              <div className="mb-4 text-5xl">{item.icon}</div>

              <h3 className="text-4xl font-bold">
                <CountUp
                  end={item.number}
                  duration={2}
                  decimals={item.decimals ?? 0}
                />
                {item.suffix}
              </h3>

              <p className="mt-3 text-green-100">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
