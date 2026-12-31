// Leave room for the multipart fields on hosts with a 1 MB request limit.
const maxBytes = 850 * 1024;

export async function prepareShopPhoto(file) {
  if (file.size <= maxBytes) return file;

  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw Error("Cannot read this shop photo. Choose another image.");
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const longest = Math.max(image.width, image.height);
    for (const edge of [1920, 1440, 1080, 800]) {
      const scale = Math.min(1, edge / longest);
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.84),
      );
      if (blob?.size && blob.size <= maxBytes)
        return new File([blob], "shop.jpg", { type: blob.type });
    }
    throw Error("Could not compress this shop photo. Choose a smaller image.");
  } finally {
    image.close();
  }
}
