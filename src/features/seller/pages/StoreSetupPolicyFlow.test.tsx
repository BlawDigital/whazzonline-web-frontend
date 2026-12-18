// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import StoreSetupPage from "./StoreSetupPage";

const api = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("../../../api/auth.api", () => ({
  useGetCurrentUserQuery: () => ({
    data: { id: "merchant", registrationType: "BUSINESS" },
    isLoading: false,
  }),
}));
vi.mock("../../../app/hooks", () => ({ useAppSelector: () => "token" }));
vi.mock("../api/sellerApi", () => ({
  sellerRequest: api.request,
  assetUrl: (value?: string) => value,
  isSeller: () => true,
}));

let host: HTMLDivElement;
let root: Root;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.clearAllMocks();
  const profile = {
    userId: "merchant",
    bankAccountNumber: "1234567890",
    sellerType: "WHOLESALER",
    representativeName: "Jamie Merchant",
    representativeRole: "CEO",
    setupCompleted: false,
  };
  api.request.mockImplementation((path: string) =>
    Promise.resolve({
      ...profile,
      setupCompleted: path.endsWith("/submit"),
    }),
  );
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () =>
    root.render(
      <MemoryRouter>
        <StoreSetupPage />
      </MemoryRouter>,
    ),
  );
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function submit() {
  return act(async () => {
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}

it("restores to the policy screen, preserves consent on Back and only submits after representative details", async () => {
  expect(host.querySelector("h1")?.textContent).toBe("Vendor Terms & Policy");
  expect(host.querySelector('input[name="sellerType"]')).toBeNull();
  await submit();
  expect(host.querySelector("h1")?.textContent).toBe("Vendor Terms & Policy");
  await act(() =>
    host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click(),
  );
  await submit();
  expect(host.querySelector("h1")?.textContent).toBe("Finalize your store");
  expect(
    api.request.mock.calls.some(([path]) => path.endsWith("/submit")),
  ).toBe(false);
  expect(
    host.querySelector<HTMLInputElement>('input[value="Jamie Merchant"]'),
  ).not.toBeNull();
  expect(host.querySelector<HTMLSelectElement>("select")?.value).toBe("CEO");
  expect(host.querySelectorAll('input[name="sellerType"]')).toHaveLength(3);
  await act(() =>
    [...host.querySelectorAll("button")]
      .find((button) => button.textContent === "Back")!
      .click(),
  );
  expect(
    host.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked,
  ).toBe(true);
  await submit();
  await submit();
  expect(api.request).toHaveBeenCalledWith(
    "/vendors/merchant/submit",
    "token",
    "POST",
    {
      sellerType: "WHOLESALER",
      termsAccepted: true,
      representativeName: "Jamie Merchant",
      representativeRole: "CEO",
    },
  );
  expect(host.querySelector("h1")?.textContent).toBe(
    "Account successfully submitted",
  );
});
