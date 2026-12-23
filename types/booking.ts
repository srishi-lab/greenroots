export interface Booking {
  image: string | null;
  imageFile: File | null;
  tree: string;
  quantity: number;
  address: {
    name: string;
    phone: string;
    email: string;
    house: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  schedule: {
    date: string;
    time: string;
    notes: string;
  };
}
