// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AddProductPhotosPage from "./AddProductPhotosPage";
const camera = vi.hoisted(() => ({
  videoRef: { current: null as HTMLVideoElement | null },
  startCamera: vi.fn(async () => true),
  stopCamera: vi.fn(),
  switchCamera: vi.fn(),
  cameraError: "",
}));
vi.mock("../hooks/useProductCamera", () => ({
  useProductCamera: () => camera,
}));
vi.mock("../../../shared/media/cropImage", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../shared/media/cropImage")>()),
  exportCrop: vi.fn(
    async () =>
      new File(["cropped"], "chosen-crop.jpg", { type: "image/jpeg" }),
  ),
}));
function Result() {
  const location = useLocation();
  return (
    <p>{location.state.images.map((file: File) => file.name).join(",")}</p>
  );
}
let host: HTMLDivElement, root: Root;
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "URL",
    Object.assign(URL, {
      createObjectURL: vi.fn(() => "blob:preview"),
      revokeObjectURL: vi.fn(),
    }),
  );
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
    (callback) => callback(new Blob(["photo"], { type: "image/jpeg" })),
  );
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(() =>
    root.render(
      <MemoryRouter initialEntries={["/photos"]}>
        <Routes>
          <Route path="/photos" element={<AddProductPhotosPage />} />
          <Route path="/seller/products/new" element={<Result />} />
        </Routes>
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
async function confirmCrop() {
  const image = document.querySelector<HTMLImageElement>(
    'img[alt="Crop preview"]',
  )!;
  Object.defineProperties(image, {
    naturalWidth: { value: 1600 },
    naturalHeight: { value: 900 },
  });
  await act(() => image.dispatchEvent(new Event("load")));
  const useCrop = [
    ...document.querySelectorAll<HTMLButtonElement>("dialog button"),
  ].find((button) => button.textContent === "Use cropped image")!;
  await act(async () => useCrop.click());
}
it("keeps capture controls visible and requires a crop before continuing with a camera photo", async () => {
  await act(async () =>
    host
      .querySelector<HTMLButtonElement>('[aria-label="Open camera"]')!
      .click(),
  );
  const capture = host.querySelector<HTMLButtonElement>(
    '[aria-label="Take photo"]',
  )!;
  expect(capture).not.toBeNull();
  Object.defineProperties(camera.videoRef.current!, {
    videoWidth: { value: 1920 },
    videoHeight: { value: 1080 },
  });
  await act(() => capture.click());
  expect(document.querySelector("dialog[open]")).not.toBeNull();
  expect(
    [...host.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent === "Next",
    )!.disabled,
  ).toBe(true);
  await confirmCrop();
  await act(() =>
    [...host.querySelectorAll<HTMLButtonElement>("button")]
      .find((button) => button.textContent === "Next")!
      .click(),
  );
  expect(host.textContent).toBe("chosen-crop.jpg");
});
it("opens cropping for every selected gallery photo", async () => {
  const input = host.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, "files", {
    value: [
      new File(["a"], "one.jpg", { type: "image/jpeg" }),
      new File(["b"], "two.jpg", { type: "image/jpeg" }),
    ],
  });
  await act(() => input.dispatchEvent(new Event("change", { bubbles: true })));
  await confirmCrop();
  expect(document.querySelector("dialog[open]")).not.toBeNull();
  await confirmCrop();
  expect(document.querySelector("dialog[open]")).toBeNull();
  expect(
    host.querySelectorAll('button[aria-label^="Select photo"]'),
  ).toHaveLength(2);
});
