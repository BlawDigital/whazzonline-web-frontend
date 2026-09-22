export interface Vendor {
  id: string;
  name: string;
  description: string;
  image: string;
  verified: boolean;
  location: string;
  loves: number;
  trustCount: number;
  categories: string [];
}

export interface Product{
    id: string;
    vendorId: string;
    name: string;
    category: string;
    image: string;
    price: number;
}