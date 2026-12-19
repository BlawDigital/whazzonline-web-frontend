// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { StoreSetupTerms } from "./StoreSetupTerms";
import { downloadVendorPolicy } from "../../../../shared/legal/vendorPolicy";
import { documentPdf, downloadPdf } from "../../../../shared/documents/pdf";

vi.mock("../../../../shared/documents/pdf", async (original) => ({
  ...(await original<typeof import("../../../../shared/documents/pdf")>()),
  downloadPdf: vi.fn(),
}));

let host: HTMLDivElement;
let root: Root;
const onContinue = vi.fn();
const onBack = vi.fn();

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.clearAllMocks();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  function Harness() {
    const [accepted, setAccepted] = useState(false);
    return (
      <StoreSetupTerms
        accepted={accepted}
        onAcceptanceChange={setAccepted}
        onBack={onBack}
        onContinue={onContinue}
      />
    );
  }
  await act(() =>
    root.render(
      <MemoryRouter>
        <Harness />
      </MemoryRouter>,
    ),
  );
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it("uses the reference layout with legal text, working policy links and explicit consent", async () => {
  expect(host.querySelector("h1")?.textContent).toBe("Vendor Terms & Policy");
  expect(host.textContent).toContain("1.1 These Vendor Terms and Conditions");
  expect(host.textContent).toContain(
    "quantity, origin, warranty, returnability",
  );
  expect(host.textContent).not.toContain("Set up your store.");
  const links = [
    ...host.querySelectorAll<HTMLAnchorElement>('a[href="/vendor-terms"]'),
  ];
  expect(links).toHaveLength(2);
  expect(links.every((link) => link.target === "_blank")).toBe(true);
  const next = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const checkbox = host.querySelector<HTMLInputElement>(
    'input[type="checkbox"]',
  )!;
  expect(next.disabled).toBe(true);
  await act(() => checkbox.click());
  expect(next.disabled).toBe(false);
  await act(() => next.click());
  expect(onContinue).toHaveBeenCalledOnce();
  await act(() => checkbox.click());
  expect(next.disabled).toBe(true);
  await act(() =>
    host.querySelector<HTMLButtonElement>('button[aria-label="Back"]')!.click(),
  );
  expect(onBack).toHaveBeenCalledOnce();
});

it("generates the complete PDF, including the final clauses and table data", async () => {
  await act(() =>
    host.querySelector<HTMLButtonElement>(".vendor-policy__download")!.click(),
  );
  expect(downloadPdf).toHaveBeenCalledOnce();
  const [filename, lines] = vi.mocked(downloadPdf).mock.calls[0];
  expect(filename).toBe("whazzonline-vendor-terms-and-policy");
  expect(lines.some((line) => line.text.includes("6.8 Changes:"))).toBe(true);
  expect(lines.some((line) => line.text.includes("Target: Below 2%"))).toBe(
    true,
  );
  expect(lines.at(-1)?.text).toBe("Last updated: 29th October, 2026");
  expect(new TextDecoder().decode(documentPdf(lines))).toMatch(/^%PDF-1.4/);
  downloadVendorPolicy();
  expect(downloadPdf).toHaveBeenCalledTimes(2);
});
