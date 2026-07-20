"use client";

import { useState } from "react";

import ProgressBar from "@/components/plant/ProgressBar";
import UploadPhoto from "@/components/plant/UploadPhoto";
import TreeSelector from "@/components/plant/TreeSelector";
import AddressForm from "@/components/plant/AddressForm";
import SchedulePicker from "@/components/plant/SchedulePicker";
import { Booking } from "@/types/booking";
import OrderSummary from "@/components/plant/OrderSummary";

export default function PlantPage() {
  const [step, setStep] = useState(1);

  const [booking, setBooking] = useState<Booking>({
    image: null,

    tree: "",

    quantity: 1,

    address: {
      name: "",
      phone: "",
      email: "",
      house: "",
      street: "",
      city: "",
      state: "",
      pincode: "",
    },

    schedule: {
      date: "",
      time: "",
      notes: "",
    },
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="mx-auto max-w-6xl px-8 py-20">
        <h1 className="text-5xl font-bold text-center text-green-700">
          Plant a Tree
        </h1>

        <p className="text-center mt-4 text-gray-600">
          Complete your booking in 5 simple steps.
        </p>

        <div className="mt-16">
          <ProgressBar currentStep={step} />
        </div>

        <div className="mt-16">
          {step === 1 && (
            <UploadPhoto booking={booking} setBooking={setBooking} />
          )}
          {step === 2 && (
            <TreeSelector booking={booking} setBooking={setBooking} />
          )}
          {step === 3 && (
            <AddressForm booking={booking} setBooking={setBooking} />
          )}
          {step === 4 && (
            <SchedulePicker booking={booking} setBooking={setBooking} />
          )}
          {step === 5 && <OrderSummary booking={booking} />}
        </div>

        <div className="mt-12 flex justify-between">
          <button
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="rounded-full border px-8 py-3 disabled:opacity-40"
          >
            Back
          </button>

          <button
            onClick={() => {
              if (step === 1 && !booking.image) {
                alert("Please upload a garden photo.");
                return;
              }

              if (step === 2 && !booking.tree) {
                alert("Please select a tree.");
                return;
              }

              if (
                step === 3 &&
                (!booking.address.name ||
                  !booking.address.phone ||
                  !booking.address.city ||
                  !booking.address.pincode)
              ) {
                alert("Please complete the required address details.");
                return;
              }

              if (
                step === 4 &&
                (!booking.schedule.date || !booking.schedule.time)
              ) {
                alert("Please choose a date and time.");
                return;
              }

              if (step < 5) {
                setStep(step + 1);
              }
            }}
            className="rounded-full bg-green-600 px-8 py-3 text-white hover:bg-green-700"
          >
            {step === 5 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </main>
  );
}
