// @vitest-environment happy-dom
import { configureStore } from "@reduxjs/toolkit";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

import { authApi } from "../../api/auth.api";
import authReducer from "../../store/authSlice";
import ProfilePage from "./ProfilePage";

const backend = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("../../core/api/config", () => ({
  API_BASE_URL: "https://api.example.test",
}));
vi.mock("../../core/api/sessionFetch", () => ({
  sessionFetch: backend.request,
}));
vi.mock("../../components/layout/AppHeader", () => ({ default: () => null }));
vi.mock("../../features/onboarding/components/layout/AppFooter", () => ({
  default: () => null,
}));

afterEach(() => {
  vi.unstubAllGlobals();
  backend.request.mockReset();
});

it("shows the store identity and business address on a merchant account", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  backend.request.mockImplementation(async (request: Request) => {
    const path = new URL(request.url).pathname;
    if (path === "/auth/me") {
      return Response.json({
        id: "merchant",
        role: "VENDOR",
        registrationType: "SELLER",
        firstName: "Personal name",
        email: "signin@example.test",
        address: "Personal address",
        avatarUrl: "https://api.example.test/personal.png",
      });
    }
    if (path === "/vendors/merchant/profile") {
      return Response.json({
        storeName: "Cedar Studio",
        address: "42 High Street",
        city: "Ikeja",
        state: "Lagos",
        logoUrl: "/uploads/cedar.png",
        storefrontDetails: {
          email: "cedar@example.test",
          phone: "+2348000000000",
        },
      });
    }
    return new Response(null, { status: 404 });
  });
  const store = configureStore({
    reducer: { auth: authReducer, [authApi.reducerPath]: authApi.reducer },
    preloadedState: { auth: { accessToken: "fixture-token" } },
    middleware: (defaults) => defaults().concat(authApi.middleware),
  });
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => {
      root.render(
        <Provider store={store}>
          <MemoryRouter initialEntries={["/profile"]}>
            <ProfilePage />
          </MemoryRouter>
        </Provider>,
      );
    });
    await vi.waitFor(() =>
      expect(host.querySelector("h1")?.textContent).toBe("Cedar Studio"),
    );
    expect(
      host.querySelector('img[alt="Cedar Studio logo"]')?.getAttribute("src"),
    ).toBe("https://api.example.test/uploads/cedar.png");
    expect(host.textContent).toContain("42 High Street");
    expect(host.textContent).toContain("cedar@example.test");
    expect(host.textContent).not.toContain("signin@example.test");
    expect(host.textContent).not.toContain("Personal address");
  } finally {
    await act(() => root.unmount());
    store.dispatch(authApi.util.resetApiState());
    host.remove();
  }
});
