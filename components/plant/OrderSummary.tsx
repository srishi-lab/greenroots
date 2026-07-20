"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { Booking } from "@/types/booking";
import { trees } from "@/data/trees";

interface Props {
  booking: Booking;
}

export default function OrderSummary({ booking }: Props) {
  const router = useRouter();
  const tree = trees.find((t) => t.name === booking.tree);

  const total = (tree?.price ?? 0) * booking.quantity;

  return (
    <div className="mx-auto max-w-6xl rounded-3xl bg-white p-10 shadow-2xl">
      <h2 className="mb-10 text-center text-4xl font-bold text-green-700">
        🌿 Review Your Booking
      </h2>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Garden Photo */}
        <div className="rounded-3xl border bg-green-50 p-6">
          <h3 className="mb-5 text-2xl font-bold">📷 Garden Photo</h3>

          {booking.image && (
            <Image
              src={booking.image}
              alt="Garden"
              width={700}
              height={500}
              className="h-80 w-full rounded-2xl object-cover"
            />
          )}
        </div>

        {/* Tree */}
        <div className="rounded-3xl border bg-green-50 p-6">
          <h3 className="mb-5 text-2xl font-bold">🌳 Selected Tree</h3>

          {tree && (
            <>
              <Image
                src={tree.image}
                alt={tree.name}
                width={500}
                height={300}
                className="h-60 w-full rounded-2xl object-cover"
              />

              <h2 className="mt-5 text-3xl font-bold">{tree.name}</h2>

              <p className="mt-2 text-xl font-semibold text-green-700">
                ₹{tree.price}
              </p>

              <div className="mt-4 flex justify-between text-gray-600">
                <span>🌱 {tree.growth}</span>
                <span>💧 {tree.water}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Address */}
      <div className="mt-10 rounded-3xl border p-8">
        <h3 className="mb-5 text-2xl font-bold">📍 Delivery Address</h3>

        <p>{booking.address.name}</p>
        <p>{booking.address.phone}</p>
        <p>{booking.address.email}</p>

        <p className="mt-4">
          {booking.address.house}, {booking.address.street}
        </p>

        <p>
          {booking.address.city}, {booking.address.state}
        </p>

        <p>{booking.address.pincode}</p>
      </div>

      {/* Schedule */}
      <div className="mt-8 rounded-3xl border p-8">
        <h3 className="mb-5 text-2xl font-bold">📅 Plantation Schedule</h3>

        <p>Date: {booking.schedule.date}</p>

        <p>Time: {booking.schedule.time}</p>

        {booking.schedule.notes && (
          <p className="mt-3">Notes: {booking.schedule.notes}</p>
        )}
      </div>

      {/* Price Card */}
      <div className="mt-10 rounded-3xl bg-green-600 p-8 text-white">
        <h3 className="mb-6 text-3xl font-bold">Price Summary</h3>

        <div className="flex justify-between text-lg">
          <span>Tree Price</span>
          <span>₹{tree?.price ?? 0}</span>
        </div>

        <div className="mt-3 flex justify-between text-lg">
          <span>Quantity</span>
          <span>{booking.quantity}</span>
        </div>

        <hr className="my-6" />

        <div className="flex justify-between text-3xl font-bold">
          <span>Total</span>

          <span>₹{total}</span>
        </div>
      </div>

      {/* Button */}
      <button
        onClick={() => router.push("/booking-success")}
        className="mt-10 w-full rounded-full bg-black py-5 text-xl font-bold text-white transition hover:scale-[1.02]"
      >
        Confirm Booking
      </button>
    </div>
  );
}
