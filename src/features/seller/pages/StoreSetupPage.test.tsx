// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StoreSetupPage from "./StoreSetupPage";

const api = vi.hoisted(() => ({ request: vi.fn() }));
const pdfWindow = vi.hoisted(() => ({
  location: { replace: vi.fn() },
  close: vi.fn(),
  opener: null,
}));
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

describe("store signup CAC documents", () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.clearAllMocks();
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:chosen-document");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(window, "open").mockReturnValue(pdfWindow as unknown as Window);
    const profile = {
      userId: "merchant",
      logoUrl: "logo.png",
      setupCompleted: false,
    };
    api.request.mockImplementation(
      (path: string, _token: string, method: string) => {
        if (path === "/vendors/banks") return Promise.resolve([]);
        if (path === "/vendors/merchant/cac-download")
          return Promise.resolve({
            url: "https://files.example/private-download-cac",
          });
        if (method === "POST")
          return Promise.resolve({
            ...profile,
            cacUrl: "https://files.example/cac.pdf?signature=abc",
          });
        return Promise.resolve(profile);
      },
    );
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await act(async () => {
      root.render(
        <MemoryRouter>
          <StoreSetupPage />
        </MemoryRouter>,
      );
    });
  });
  afterEach(async () => {
    await act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function input(kind: "cac" | "logo" | "banner") {
    return host.querySelector<HTMLInputElement>(
      kind === "cac"
        ? 'input[aria-label="Business registration certificate (CAC)"]'
        : `input[aria-label="${kind === "logo" ? "Logo" : "Store cover"}"]`,
    )!;
  }
  async function choose(kind: "cac" | "logo" | "banner", file: File) {
    Object.defineProperty(input(kind), "files", {
      configurable: true,
      value: [file],
    });
    await act(() =>
      input(kind).dispatchEvent(new Event("change", { bubbles: true })),
    );
  }
  async function submit() {
    await act(async () => {
      host
        .querySelector("form")!
        .dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        );
    });
  }
  function uploaded() {
    return api.request.mock.calls.find(
      (call) => call[0] === "/vendors/merchant/identity",
    )?.[3] as FormData | undefined;
  }

  it("uploads a PDF unchanged and opens both selected and saved documents without image previews", async () => {
    const file = new File(["%PDF-1.7\ncertificate"], "CAC certificate.pdf", {
      type: "application/pdf",
    });
    expect(input("cac").accept).toContain("application/pdf");
    expect(input("cac").accept).toContain("image/jpeg");
    expect(host.textContent).toContain("5MB (PDF, PNG, JPEG)");
    await choose("cac", file);
    expect(host.textContent).toContain(file.name);
    expect(
      host.querySelector('img[alt="Business registration certificate (CAC)"]'),
    ).toBeNull();
    expect(
      host.querySelector<HTMLAnchorElement>('a[href="blob:chosen-document"]')
        ?.textContent,
    ).toBe("Open PDF");
    await submit();
    const uploadedFile = uploaded()?.get("cac") as File;
    expect(uploadedFile.name).toBe(file.name);
    expect(uploadedFile.type).toBe("application/pdf");
    expect(await uploadedFile.text()).toBe(await file.text());
    expect(uploaded()?.get("logo")).toBeNull();
    expect(host.textContent).toContain("Add your referral payout account.");
    await act(() =>
      [...host.querySelectorAll("button")]
        .find((button) => button.textContent === "Back")!
        .click(),
    );
    expect(
      host.querySelector(
        'a[href="https://files.example/cac.pdf?signature=abc"]',
      ),
    ).toBeNull();
    expect(window.open).not.toHaveBeenCalled();
    await act(async () => {
      [...host.querySelectorAll("button")]
        .find((button) => button.textContent === "Open PDF")!
        .click();
    });
    expect(window.open).toHaveBeenCalledWith("about:blank", "_blank");
    expect(api.request).toHaveBeenCalledWith(
      "/vendors/merchant/cac-download",
      "token",
    );
    expect(pdfWindow.location.replace).toHaveBeenCalledWith(
      "https://files.example/private-download-cac",
    );
    expect(
      host.querySelector('img[alt="Business registration certificate (CAC)"]'),
    ).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:chosen-document");
  });

  it("closes the PDF window and shows a retryable error when a saved document cannot be opened", async () => {
    await choose(
      "cac",
      new File(["%PDF-1.7\ncertificate"], "certificate.pdf", {
        type: "application/pdf",
      }),
    );
    await submit();
    await act(() =>
      [...host.querySelectorAll("button")]
        .find((button) => button.textContent === "Back")!
        .click(),
    );
    api.request.mockRejectedValueOnce(
      new Error("Unable to open your CAC certificate. Please try again."),
    );
    await act(async () =>
      [...host.querySelectorAll("button")]
        .find((button) => button.textContent === "Open PDF")!
        .click(),
    );
    expect(pdfWindow.close).toHaveBeenCalledOnce();
    expect(pdfWindow.location.replace).not.toHaveBeenCalled();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "Unable to open your CAC certificate. Please try again.",
    );
  });

  it.each(["", "application/octet-stream"])(
    "normalizes PDF files supplied with MIME type %j",
    async (type) => {
      await choose(
        "cac",
        new File(["%PDF-1.7\ncertificate"], "certificate.PDF", { type }),
      );
      await submit();
      const uploadedFile = uploaded()?.get("cac") as File;
      expect(uploadedFile.type).toBe("application/pdf");
      expect(uploadedFile.name).toBe("certificate.PDF");
      expect(await uploadedFile.text()).toBe("%PDF-1.7\ncertificate");
    },
  );

  it("keeps logo and cover image-only and rejects unsupported or oversized CAC files", async () => {
    const pdf = new File(["%PDF-1.7\ncertificate"], "certificate.pdf", {
      type: "application/pdf",
    });
    for (const kind of ["logo", "banner"] as const) {
      expect(input(kind).accept).not.toContain("pdf");
      await choose(kind, pdf);
      expect(host.querySelector('[role="alert"]')?.textContent).toBe(
        "Choose a PNG or JPEG no larger than 2MB.",
      );
    }
    await choose(
      "cac",
      new File(["document"], "certificate.docx", {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    );
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "Choose a PDF, PNG or JPEG no larger than 5MB.",
    );
    await choose(
      "cac",
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], "certificate.pdf", {
        type: "application/pdf",
      }),
    );
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      "no larger than 5MB",
    );
    await submit();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "Upload your CAC certificate to continue.",
    );
    expect(uploaded()).toBeUndefined();
  });

  it("rejects an empty CAC certificate before uploading", async () => {
    await choose(
      "cac",
      new File([], "empty.pdf", { type: "application/pdf" }),
    );
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "This certificate is empty. Choose another file.",
    );
    await submit();
    expect(uploaded()).toBeUndefined();
  });

  it("explains a server-side CAC size rejection without losing the selected file", async () => {
    const file = new File(["%PDF-1.7\ncertificate"], "certificate.pdf", {
      type: "application/pdf",
    });
    await choose("cac", file);
    api.request.mockRejectedValueOnce(
      Object.assign(new Error("File too large"), { status: 413 }),
    );
    await submit();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "Each file must be 5 MB or smaller. Choose a smaller file and try again.",
    );
    expect(host.textContent).toContain("Store identity");
    expect(host.textContent).toContain(file.name);
    expect(uploaded()).toBeInstanceOf(FormData);
  });

  it("accepts CAC PDFs up to the backend limit of 5MB", async () => {
    const size = 5 * 1024 * 1024;
    await choose(
      "cac",
      new File([new Uint8Array(size)], "certificate.pdf", {
        type: "application/pdf",
      }),
    );
    expect(host.querySelector('[role="alert"]')).toBeNull();
    await submit();
    expect((uploaded()?.get("cac") as File).size).toBe(size);
  });

  it.each(["image/png", "image/jpeg"])(
    "continues to upload CAC images with type %s",
    async (type) => {
      const file = new File(
        ["image"],
        `certificate.${type === "image/png" ? "png" : "jpg"}`,
        { type },
      );
      await choose("cac", file);
      expect(
        host.querySelector(
          'img[alt="Business registration certificate (CAC)"]',
        ),
      ).not.toBeNull();
      expect(host.querySelector('a[href="blob:chosen-document"]')).toBeNull();
      await submit();
      expect((uploaded()?.get("cac") as File).type).toBe(type);
    },
  );
});
