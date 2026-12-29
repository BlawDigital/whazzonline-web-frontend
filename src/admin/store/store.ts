import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import authReducer, { logout, setCredentials } from './authSlice';
import { authApi } from '../api/authApi';
import { adminApi } from '../api/adminApi';
import { coreSupportApi } from '../api/coreSupportApi';

const sessionListener = createListenerMiddleware();
sessionListener.startListening({
  matcher: isAnyOf(setCredentials, logout),
  effect: (_action, api) => {
    api.dispatch(authApi.util.resetApiState());
    api.dispatch(adminApi.util.resetApiState());
    api.dispatch(coreSupportApi.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
    [coreSupportApi.reducerPath]: coreSupportApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(sessionListener.middleware)
      .concat(authApi.middleware, adminApi.middleware, coreSupportApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
