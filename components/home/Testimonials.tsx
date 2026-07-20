export default function Testimonials() {
  const reviews = [
    {
      name: "Rohit Sharma",
      city: "Lucknow",
      review:
        "GreenRoots planted a Neem tree in my backyard. The whole process was smooth and professional.",
    },
    {
      name: "Priya Verma",
      city: "Delhi",
      review:
        "The AI planner suggested perfect plants for my balcony. Highly recommended!",
    },
    {
      name: "Amit Singh",
      city: "Gorakhpur",
      review:
        "Excellent service. I even received progress photos after the plantation.",
    },
  ];

  return (
    <section id="testimonials" className="py-28 bg-white">
      <div className="max-w-7xl mx-auto px-8">
        <div className="text-center mb-16">
          <p className="text-green-600 font-semibold uppercase tracking-wider">
            Testimonials
          </p>

          <h2 className="text-5xl font-bold mt-4">
            Loved by Nature Enthusiasts
          </h2>

          <p className="text-gray-600 mt-5">
            Thousands of people trust GreenRoots to make their spaces greener.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review) => (
            <div
              key={review.name}
              className="rounded-3xl border border-gray-200 bg-white p-8 shadow-lg hover:-translate-y-2 hover:shadow-2xl transition"
            >
              <div className="text-4xl mb-4">⭐⭐⭐⭐⭐</div>

              <p className="text-gray-600 leading-8">"{review.review}"</p>

              <div className="mt-8">
                <h4 className="font-bold text-xl">{review.name}</h4>

                <p className="text-gray-500">{review.city}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
