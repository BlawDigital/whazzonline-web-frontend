export interface Vendor {
  id: string;
  name: string;
  description: string;
  about?: string;
  image: string;
  logo?: string;
  verified: boolean;
  location: string;
  loves: number;
  trustCount: number;
  categories: string[];
}

export interface Product {
  id: string;
  vendorId: string;
  name: string;
  category: string;
  image: string;
  imageUris?: string[];
  price: number;
  originalPrice?: number;
  description?: string;
  specification?: string;
  style?: string;
  pattern?: string;
  colors?: string[];
  sizes?: string[];
  stockLabel?: string;
}
