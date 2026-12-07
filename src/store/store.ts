import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";
import { logout, setCredentials } from "./authSlice";
import authReducer from "./authSlice";
import { authApi } from "../api/auth.api";
import onboardingReducer from "../features/onboarding/store/onboardingSlice";
import { commerceApi } from "../api/commerce.api";
import { messagingApi } from "../api/messaging.api";
import { profileFinanceApi } from "../features/profile/api/profileFinanceApi";
import { vendorFinanceApi } from "../features/seller/api/vendorFinanceApi";
const sessionListener = createListenerMiddleware();
sessionListener.startListening({
  matcher: isAnyOf(setCredentials, logout),
  effect: (_action, api) => {
    api.dispatch(authApi.util.resetApiState());
    api.dispatch(commerceApi.util.resetApiState());
    api.dispatch(messagingApi.util.resetApiState());
    api.dispatch(profileFinanceApi.util.resetApiState());
    api.dispatch(vendorFinanceApi.util.resetApiState());
  },
});
export const store = configureStore({
  reducer: {
    auth: authReducer,
    onboarding: onboardingReducer,

    [authApi.reducerPath]: authApi.reducer,
    [commerceApi.reducerPath]: commerceApi.reducer,
    [messagingApi.reducerPath]: messagingApi.reducer,
    [profileFinanceApi.reducerPath]: profileFinanceApi.reducer,
    [vendorFinanceApi.reducerPath]: vendorFinanceApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(sessionListener.middleware)
      .concat(
        authApi.middleware,
        commerceApi.middleware,
        messagingApi.middleware,
        profileFinanceApi.middleware,
        vendorFinanceApi.middleware,
      ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
