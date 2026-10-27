export type CropPosition = { zoom: number; x: number; y: number };

// The preview and the exported file use the same source rectangle.
export function cropRectangle(
  width: number,
  height: number,
  aspect: number,
  position: CropPosition,
) {
  const baseWidth = Math.min(width, height * aspect);
  const cropWidth = baseWidth / position.zoom;
  const cropHeight = cropWidth / aspect;
  return {
    x: ((width - cropWidth) * (position.x + 100)) / 200,
    y: ((height - cropHeight) * (position.y + 100)) / 200,
    width: cropWidth,
    height: cropHeight,
  };
}

export async function exportCrop(
  image: HTMLImageElement,
  file: File,
  aspect: number,
  position: CropPosition,
) {
  const crop = cropRectangle(
    image.naturalWidth,
    image.naturalHeight,
    aspect,
    position,
  );
  const canvas = document.createElement("canvas");
  canvas.width = aspect === 1 ? 1200 : 1080;
  canvas.height = Math.round(canvas.width / aspect);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare this image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) =>
        result
          ? resolve(result)
          : reject(new Error("Unable to crop this image. Try another image.")),
      "image/jpeg",
      0.9,
    ),
  );
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}-cropped.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}
