"use client";

import { useRef } from "react";

import { Booking } from "@/types/booking";

interface Props {
  booking: Booking;

  setBooking: React.Dispatch<React.SetStateAction<Booking>>;
}

export default function UploadPhoto({ booking, setBooking }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const url = URL.createObjectURL(file);

    setBooking((prev) => ({
      ...prev,
      image: url,
    }));
  }

  return (
    <div className="rounded-3xl border-2 border-dashed border-green-400 bg-green-50 p-10 text-center">
      {!booking.image ? (
        <>
          <div className="text-6xl">📷</div>

          <h2 className="mt-6 text-3xl font-bold">Upload Your Garden Photo</h2>

          <p className="mt-4 text-gray-600">JPG, PNG or JPEG</p>

          <input
            type="file"
            accept="image/*"
            ref={inputRef}
            onChange={handleImage}
            className="hidden"
          />

          <button
            onClick={() => inputRef.current?.click()}
            className="mt-8 rounded-full bg-green-600 px-8 py-4 font-semibold text-white hover:bg-green-700"
          >
            Choose Image
          </button>
        </>
      ) : (
        <>
          <img
            src={booking.image!}
            alt="Preview"
            className="mx-auto h-96 rounded-2xl object-cover shadow-xl"
          />

          <button
            onClick={() =>
              setBooking((prev) => ({
                ...prev,
                image: null,
              }))
            }
            className="mt-8 rounded-full bg-red-500 px-6 py-3 text-white hover:bg-red-600"
          >
            Remove Image
          </button>
        </>
      )}
    </div>
  );
}
