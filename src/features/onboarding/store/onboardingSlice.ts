import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { OnboardingRole } from "../types/onboarding";

type OnboardingState = {
  step: number;
  role: OnboardingRole | null;
  phone: string;
};

const initialState: OnboardingState = {
  step: 0,
  role: null,
  phone: "",
};

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    previousStep(state) {
      state.step = Math.max(0, state.step - 1);
    },
    setStep(state, action: PayloadAction<number>) {
      state.step = Math.min(7, Math.max(0, action.payload));
    },
    selectRole(state, action: PayloadAction<OnboardingRole>) {
      state.role = action.payload;
    },
    setPhone(state, action: PayloadAction<string>) {
      state.phone = action.payload;
    },
    resetOnboarding: () => initialState,
  },
});

export const { previousStep, resetOnboarding, selectRole, setPhone, setStep } =
  onboardingSlice.actions;
export default onboardingSlice.reducer;
