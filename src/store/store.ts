import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import { authApi } from "../api/auth.api";
import onboardingReducer from "../features/onboarding/store/onboardingSlice";
import { commerceApi } from "../api/commerce.api";
import { messagingApi } from "../api/messaging.api";
import { profileFinanceApi } from "../features/profile/api/profileFinanceApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    onboarding: onboardingReducer,

    [authApi.reducerPath]: authApi.reducer,
    [commerceApi.reducerPath]: commerceApi.reducer,
    [messagingApi.reducerPath]: messagingApi.reducer,
    [profileFinanceApi.reducerPath]: profileFinanceApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      commerceApi.middleware,
      messagingApi.middleware,
      profileFinanceApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
