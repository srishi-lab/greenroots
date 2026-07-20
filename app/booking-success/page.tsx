import Link from "next/link";

export default function BookingSuccess() {
  const bookingId = `GR-${Date.now().toString().slice(-6)}`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-green-50 to-white px-6">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-10 text-center shadow-2xl">
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-green-100 text-6xl">
          ✅
        </div>

        <h1 className="mt-8 text-5xl font-bold text-green-700">
          Booking Confirmed!
        </h1>

        <p className="mt-4 text-lg text-gray-600">
          Thank you for choosing GreenRoots.
        </p>

        <div className="mt-10 rounded-2xl bg-green-50 p-6">
          <h2 className="text-xl font-semibold">Booking ID</h2>

          <p className="mt-2 text-2xl font-bold text-green-700">{bookingId}</p>
        </div>

        <div className="mt-8 space-y-3 text-left text-lg">
          <p>🌳 Status: Pending Confirmation</p>
          <p>📞 Our team will contact you soon.</p>
          <p>📍 Plantation will be scheduled shortly.</p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-full bg-green-600 px-8 py-4 font-semibold text-white hover:bg-green-700"
          >
            Back to Home
          </Link>

          <Link
            href="/dashboard"
            className="rounded-full border px-8 py-4 font-semibold hover:bg-gray-100"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
