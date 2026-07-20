"use client";

import Image from "next/image";
import { Booking } from "@/types/booking";
import { trees } from "@/data/trees";

interface Props {
  booking: Booking;
  setBooking: React.Dispatch<React.SetStateAction<Booking>>;
}

export default function TreeSelector({ booking, setBooking }: Props) {
  return (
    <div>
      <h2 className="mb-8 text-3xl font-bold text-center">Choose Your Tree</h2>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {trees.map((tree) => (
          <div
            key={tree.id}
            onClick={() =>
              setBooking((prev) => ({
                ...prev,
                tree: tree.name,
              }))
            }
            className={`cursor-pointer rounded-3xl border p-5 shadow-lg transition hover:scale-105 ${
              booking.tree === tree.name
                ? "border-green-600 ring-2 ring-green-400"
                : "border-gray-200"
            }`}
          >
            <Image
              src={tree.image}
              alt={tree.name}
              width={400}
              height={250}
              className="h-56 w-full rounded-2xl object-cover"
            />

            <h3 className="mt-5 text-2xl font-bold">{tree.name}</h3>

            <p className="mt-2 text-green-600 font-semibold">₹{tree.price}</p>

            <div className="mt-5 flex justify-between text-sm text-gray-500">
              <span>🌱 {tree.growth}</span>
              <span>💧 {tree.water}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
