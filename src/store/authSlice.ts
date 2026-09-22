import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  accessToken: string | null;
}

const storedToken = localStorage.getItem("accessToken");

const initialState: AuthState = {
  accessToken: storedToken,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ accessToken: string }>,
    ) => {
      state.accessToken = action.payload.accessToken;

      localStorage.setItem(
        "accessToken",
        action.payload.accessToken,
      );
    },

    logout: (state) => {
      state.accessToken = null;

      localStorage.removeItem("accessToken");
    },
  },
});

export const {
  setCredentials,
  logout,
} = authSlice.actions;

export default authSlice.reducer;