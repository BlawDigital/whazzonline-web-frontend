import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { env } from "../../config/env";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: env.apiUrl,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("whazzonline_access_token");
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: () => ({}),
  tagTypes: ["CurrentUser"],
});
