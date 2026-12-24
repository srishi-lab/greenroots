"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { Booking } from "@/types/booking";
import { trees } from "@/data/trees";
import {
  createBooking,
  deleteGardenPhoto,
  uploadGardenPhoto,
} from "@/lib/supabase/client";

interface Props {
  booking: Booking;
}

export default function OrderSummary({ booking }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const tree = trees.find((t) => t.name === booking.tree);
  const total = (tree?.price ?? 0) * booking.quantity;

  async function handleConfirmBooking() {
    if (loading) return;
    let uploadedPhotoPath: string | null = null;
    try {
      setLoading(true);
      setError("");
      if (!tree) throw new Error("Please select a valid tree.");
      if (!booking.imageFile)
        throw new Error(
          "Please upload your garden photo again before confirming.",
        );
      if (
        !booking.address.name ||
        !booking.address.phone ||
        !booking.address.city ||
        !booking.address.pincode
      ) {
        throw new Error("Please complete your address.");
      }
      if (!booking.schedule.date || !booking.schedule.time)
        throw new Error("Please select your planting schedule.");
      const email = booking.address.email?.trim() || "";

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
      }
      uploadedPhotoPath = await uploadGardenPhoto(booking.imageFile);
      const result = await createBooking({
        tree_name: tree.name,
        quantity: booking.quantity,
        total_amount: total,
        customer_name: booking.address.name,
        phone: booking.address.phone,
        email,
        house: booking.address.house,
        street: booking.address.street,
        city: booking.address.city,
        state: booking.address.state,
        pincode: booking.address.pincode,
        scheduled_date: booking.schedule.date,
        scheduled_time: booking.schedule.time,
        notes: booking.schedule.notes,
        photo_path: uploadedPhotoPath,
      });
      router.push(`/booking-success?id=${encodeURIComponent(result.id)}`);
    } catch (err) {
      if (uploadedPhotoPath) {
        try {
          await deleteGardenPhoto(uploadedPhotoPath);
        } catch (cleanupError) {
          console.error("Could not clean up the uploaded garden photo", cleanupError);
        }
      }
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl rounded-3xl bg-white p-10 shadow-2xl">
      <h2 className="mb-10 text-center text-4xl font-bold text-green-700">
        🌿 Review Your Booking
      </h2>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border bg-green-50 p-6">
          <h3 className="mb-5 text-2xl font-bold">📷 Garden Photo</h3>
          {booking.image && (
            <Image
              src={booking.image}
              alt="Garden"
              width={700}
              height={500}
              className="h-80 w-full rounded-2xl object-cover"
              unoptimized
            />
          )}
        </div>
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
      <div className="mt-8 rounded-3xl border p-8">
        <h3 className="mb-5 text-2xl font-bold">📅 Plantation Schedule</h3>
        <p>Date: {booking.schedule.date}</p>
        <p>Time: {booking.schedule.time}</p>
        {booking.schedule.notes && (
          <p className="mt-3">Notes: {booking.schedule.notes}</p>
        )}
      </div>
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
      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      )}
      <button
        onClick={handleConfirmBooking}
        disabled={loading}
        className="mt-10 w-full rounded-full bg-black py-5 text-xl font-bold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Uploading photo and saving booking…" : "Confirm Booking"}
      </button>
    </div>
  );
}
