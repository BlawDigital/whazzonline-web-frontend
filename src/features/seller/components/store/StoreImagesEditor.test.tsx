// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoreImagesEditor } from "./StoreImagesEditor";
const api = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("../../api/sellerApi", () => ({
  assetUrl: (value?: string) => value,
  sellerRequest: api.request,
}));
describe("store photo editing", () => {
  let root: Root, host: HTMLDivElement;
  const onSaved = vi.fn(),
    onClose = vi.fn();
  beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.clearAllMocks();
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:chosen-photo");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await act(() => {
      root.render(
        <StoreImagesEditor
          userId="merchant"
          token="token"
          logoUrl="old-logo.png"
          bannerUrl="old-cover.png"
          onSaved={onSaved}
          onClose={onClose}
        />,
      );
    });
  });
  afterEach(async () => {
    await act(() => {
      root.unmount();
    });
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  async function choose(kind: "profile" | "cover", file: File) {
    const input = host.querySelector<HTMLInputElement>(
      `input[aria-label="Choose ${kind} image file"]`,
    )!;
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [file],
    });
    await act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }
  const submit = () =>
    host.querySelector<HTMLButtonElement>("button[type=submit]")!;
  it("previews current photos, rejects invalid images, and keeps saving disabled without changes", async () => {
    expect(
      host
        .querySelector<HTMLImageElement>(
          'img[alt="Store cover photo preview"]',
        )!
        .getAttribute("src"),
    ).toBe("old-cover.png");
    expect(submit().disabled).toBe(true);
    await choose(
      "cover",
      new File(["not an image"], "file.txt", { type: "text/plain" }),
    );
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "up to 5 MB",
    );
    expect(submit().disabled).toBe(true);
    expect(api.request).not.toHaveBeenCalled();
  });
  it("uploads only the selected photo, prevents duplicate saves, and closes after success", async () => {
    let finish!: () => void;
    api.request.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    await choose(
      "cover",
      new File(["image"], "cover.png", { type: "image/png" }),
    );
    expect(
      host
        .querySelector<HTMLImageElement>(
          'img[alt="Store cover photo preview"]',
        )!
        .getAttribute("src"),
    ).toBe("blob:chosen-photo");
    expect(submit().disabled).toBe(false);
    await act(() => {
      for (let i = 0; i < 2; i++)
        host
          .querySelector("form")!
          .dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
          );
    });
    expect(api.request).toHaveBeenCalledTimes(1);
    const [path, token, method, data] = api.request.mock.calls[0];
    expect([path, token, method]).toEqual([
      "/vendors/merchant/identity",
      "token",
      "POST",
    ]);
    expect(data.get("banner").name).toBe("cover.png");
    expect(data.get("logo")).toBeNull();
    expect(submit().disabled).toBe(true);
    await act(async () => {
      finish();
    });
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it("undoes a selection and releases its preview without uploading", async () => {
    await choose(
      "profile",
      new File(["image"], "logo.png", { type: "image/png" }),
    );
    const undo = [...host.querySelectorAll("button")].find(
      (button) => button.textContent === "Undo profile selection",
    )!;
    await act(() => {
      undo.click();
    });
    expect(
      host
        .querySelector<HTMLImageElement>(
          'img[alt="Store profile photo preview"]',
        )!
        .getAttribute("src"),
    ).toBe("old-logo.png");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:chosen-photo");
    expect(submit().disabled).toBe(true);
    expect(api.request).not.toHaveBeenCalled();
  });
});
