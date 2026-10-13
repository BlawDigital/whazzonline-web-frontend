export type Trustee = {
  id: string;
  vendorId: string; // must match the ids in vendors.data
  name: string;
  role: string;
  location: string;
  avatar?: string; // optional image URL, falls back to initials
};

export const trustees: Trustee[] = [
  {
    id: "t1",
    vendorId: "1",
    name: "Hannan Okon",
    role: "Buyer",
    location: "Yaba, Lagos",
  },
  {
    id: "t2",
    vendorId: "2",
    name: "Amara Eze",
    role: "Buyer",
    location: "Lekki, Lagos",
  },
  {
    id: "t3",
    vendorId: "1",
    name: "Tunde Bello",
    role: "Buyer",
    location: "Ikeja, Lagos",
  },
];
