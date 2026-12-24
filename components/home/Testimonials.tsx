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
    <section
      id="testimonials"
      className="scroll-mt-24 bg-white px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center sm:mb-14">
          <p className="font-semibold uppercase tracking-wider text-green-600">
            Testimonials
          </p>

          <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Loved by Nature Enthusiasts
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Thousands of people trust GreenRoots to make their spaces greener.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3 md:gap-8">
          {reviews.map((review) => (
            <div
              key={review.name}
              className="rounded-3xl border border-gray-200 bg-white p-6 shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-8"
            >
              <div className="mb-4 text-2xl tracking-wider">⭐⭐⭐⭐⭐</div>

              <p className="leading-7 text-gray-600">&ldquo;{review.review}&rdquo;</p>

              <div className="mt-6 border-t border-gray-100 pt-5">
                <h4 className="text-lg font-bold">{review.name}</h4>
                <p className="mt-1 text-sm text-gray-500">{review.city}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
