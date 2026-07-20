"use client";

import { Booking } from "@/types/booking";
interface Props {
  booking: Booking;
  setBooking: React.Dispatch<React.SetStateAction<Booking>>;
}

export default function SchedulePicker({ booking, setBooking }: Props) {
  const timeSlots = [
    "08:00 AM - 10:00 AM",
    "10:00 AM - 12:00 PM",
    "02:00 PM - 04:00 PM",
    "04:00 PM - 06:00 PM",
  ];

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border bg-white p-8 shadow-lg">
      <h2 className="mb-8 text-center text-3xl font-bold">
        Schedule Plantation
      </h2>

      <div className="space-y-8">
        <div>
          <label className="mb-2 block font-semibold">
            Choose Plantation Date
          </label>

          <input
            type="date"
            value={booking.schedule.date}
            onChange={(e) =>
              setBooking((prev) => ({
                ...prev,
                schedule: {
                  ...prev.schedule,
                  date: e.target.value,
                },
              }))
            }
            className="w-full rounded-xl border p-4"
          />
        </div>

        <div>
          <label className="mb-4 block font-semibold">Preferred Time</label>

          <div className="grid gap-4 md:grid-cols-2">
            {timeSlots.map((slot) => (
              <button
                key={slot}
                onClick={() =>
                  setBooking((prev) => ({
                    ...prev,
                    schedule: {
                      ...prev.schedule,
                      time: slot,
                    },
                  }))
                }
                className={`rounded-xl border p-4 transition ${
                  booking.schedule.time === slot
                    ? "bg-green-600 text-white"
                    : "hover:border-green-500"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={4}
          placeholder="Special Instructions (Optional)"
          value={booking.schedule.notes}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              schedule: {
                ...prev.schedule,
                notes: e.target.value,
              },
            }))
          }
          className="w-full rounded-xl border p-4"
        />
      </div>
    </div>
  );
}
