"use client";

import { useRef } from "react";
import { Booking } from "@/types/booking";

interface Props {
  booking: Booking;
  setBooking: React.Dispatch<React.SetStateAction<Booking>>;
}

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function UploadPhoto({ booking, setBooking }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      alert("Please upload a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      alert("Please choose an image smaller than 8 MB.");
      event.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);
    setBooking((prev) => {
      if (prev.image?.startsWith("blob:")) URL.revokeObjectURL(prev.image);
      return { ...prev, image: preview, imageFile: file };
    });
  }

  function removeImage() {
    if (booking.image?.startsWith("blob:")) URL.revokeObjectURL(booking.image);
    setBooking((prev) => ({ ...prev, image: null, imageFile: null }));
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="rounded-3xl border-2 border-dashed border-green-400 bg-green-50 p-6 text-center sm:p-10">
      {!booking.image ? (
        <>
          <div className="text-6xl">📷</div>
          <h2 className="mt-6 text-3xl font-bold">Upload Your Garden Photo</h2>
          <p className="mt-4 text-gray-600">JPG, PNG or WebP · Maximum 8 MB</p>
          <input type="file" accept="image/jpeg,image/png,image/webp" ref={inputRef} onChange={handleImage} className="hidden" />
          <button type="button" onClick={() => inputRef.current?.click()} className="mt-8 rounded-full bg-green-600 px-8 py-4 font-semibold text-white hover:bg-green-700">
            Choose Image
          </button>
        </>
      ) : (
        <>
          <img src={booking.image} alt="Garden preview" className="mx-auto max-h-96 w-full rounded-2xl object-cover shadow-xl" />
          <p className="mt-3 text-sm text-slate-600">{booking.imageFile?.name}</p>
          <button type="button" onClick={removeImage} className="mt-6 rounded-full bg-red-500 px-6 py-3 text-white hover:bg-red-600">Remove Image</button>
        </>
      )}
    </div>
  );
}
