"use client";

import { Booking } from "@/types/booking";
interface Props {
  booking: Booking;
  setBooking: React.Dispatch<React.SetStateAction<Booking>>;
}

export default function AddressForm({ booking, setBooking }: Props) {
  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-gray-200 bg-white p-8 shadow-lg">
      <h2 className="mb-8 text-center text-3xl font-bold">Delivery Address</h2>

      <div className="grid gap-6 md:grid-cols-2">
        <input
          type="text"
          placeholder="Full Name"
          value={booking.address.name}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                name: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={booking.address.phone}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                phone: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />

        <input
          type="email"
          placeholder="Email"
          value={booking.address.email}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                email: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />

        <input
          type="text"
          placeholder="House / Flat No."
          value={booking.address.house}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                house: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />

        <input
          type="text"
          placeholder="Street / Locality"
          value={booking.address.street}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                street: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500 md:col-span-2"
        />

        <input
          type="text"
          placeholder="City"
          value={booking.address.city}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                city: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />

        <input
          type="text"
          placeholder="State"
          value={booking.address.state}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                state: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />

        <input
          type="text"
          placeholder="Pincode"
          value={booking.address.pincode}
          onChange={(e) =>
            setBooking((prev) => ({
              ...prev,
              address: {
                ...prev.address,
                pincode: e.target.value,
              },
            }))
          }
          className="rounded-xl border p-4 outline-none focus:border-green-500"
        />
      </div>
    </div>
  );
}
