import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  accessToken: string | null;
}

const initialState: AuthState = {
  accessToken:
    localStorage.getItem('adminAccessToken') ??
    sessionStorage.getItem('adminAccessToken'),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ accessToken: string; remember?: boolean }>,
    ) {
      state.accessToken = action.payload.accessToken;
      if (action.payload.remember ?? true) {
        localStorage.setItem('adminAccessToken', action.payload.accessToken);
        sessionStorage.removeItem('adminAccessToken');
      } else {
        sessionStorage.setItem('adminAccessToken', action.payload.accessToken);
        localStorage.removeItem('adminAccessToken');
      }
    },
    logout(state) {
      state.accessToken = null;
      localStorage.removeItem('adminAccessToken');
      sessionStorage.removeItem('adminAccessToken');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
