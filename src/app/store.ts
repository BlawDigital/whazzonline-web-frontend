import { configureStore } from "@reduxjs/toolkit";

import { baseApi } from "../core/api/baseApi";
import onboardingReducer from "../features/onboarding/store/onboardingSlice";

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    onboarding: onboardingReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
