import { afterEach, describe, expect, it, vi } from "vitest";
import { cropRectangle, exportCrop } from "./cropImage";

afterEach(() => vi.unstubAllGlobals());

describe("upload crops", () => {
  it("centres landscape and portrait photos without empty space", () => {
    expect(cropRectangle(1500, 1000, 1, { zoom: 1, x: 0, y: 0 })).toEqual({
      x: 250,
      y: 0,
      width: 1000,
      height: 1000,
    });
    expect(cropRectangle(600, 1800, 1, { zoom: 1, x: 0, y: 0 })).toEqual({
      x: 0,
      y: 600,
      width: 600,
      height: 600,
    });
  });

  it.each([1, 9 / 16])(
    "keeps zoomed edge positions inside the photo at aspect %s",
    (aspect) => {
      for (const x of [-100, 0, 100])
        for (const y of [-100, 0, 100]) {
          const crop = cropRectangle(1920, 1080, aspect, { zoom: 3, x, y });
          expect(crop.x).toBeGreaterThanOrEqual(0);
          expect(crop.y).toBeGreaterThanOrEqual(0);
          expect(crop.x + crop.width).toBeLessThanOrEqual(1920);
          expect(crop.y + crop.height).toBeLessThanOrEqual(1080);
          expect(crop.width / crop.height).toBeCloseTo(aspect);
        }
    },
  );

  it.each([
    [1, 1200, 1200],
    [9 / 16, 1080, 1920],
  ])(
    "exports the preview crop as a fixed-size JPEG",
    async (aspect, width, height) => {
      const drawImage = vi.fn();
      const canvas = {
        width: 0,
        height: 0,
        getContext: () => ({ fillRect: vi.fn(), drawImage, fillStyle: "" }),
        toBlob: (done: (blob: Blob) => void) =>
          done(new Blob(["image"], { type: "image/jpeg" })),
      };
      vi.stubGlobal("document", { createElement: () => canvas });
      const image = {
        naturalWidth: 2000,
        naturalHeight: 1500,
      } as HTMLImageElement;
      const position = { zoom: 2, x: 100, y: -100 };
      const crop = cropRectangle(2000, 1500, aspect, position);
      const result = await exportCrop(
        image,
        new File(["original"], "photo.png"),
        aspect,
        position,
      );
      expect(canvas.width).toBe(width);
      expect(canvas.height).toBe(height);
      expect(drawImage).toHaveBeenCalledWith(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        width,
        height,
      );
      expect(result.type).toBe("image/jpeg");
      expect(result.name).toBe("photo-cropped.jpg");
    },
  );
});
