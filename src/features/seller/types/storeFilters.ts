export type StoreFilters = {
  category: string;
  status: string;
  stock: string;
  sort: string;
};

export const initialStoreFilters: StoreFilters = {
  category: "",
  status: "ACTIVE",
  stock: "all",
  sort: "recent",
};
