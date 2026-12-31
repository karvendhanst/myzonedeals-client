// Leave room for the multipart fields on hosts with a 1 MB request limit.
const photoBudget = 850 * 1024;

export async function preparePhotos(body, field) {
  const files = body.getAll(field);
  if (files.reduce((sum, file) => sum + file.size, 0) <= photoBudget) return;

  // Allocate small originals first, then share the remaining bytes. Keep cover order.
  const order = files
    .map((_, i) => i)
    .sort((a, b) => files[a].size - files[b].size);
  let remaining = photoBudget;
  for (const [position, index] of order.entries()) {
    const limit = Math.floor(remaining / (files.length - position));
    files[index] = await compressPhoto(files[index], limit);
    remaining -= files[index].size;
  }
  body.delete(field);
  for (const file of files) body.append(field, file);
}

async function compressPhoto(file, maxBytes) {
  if (file.size <= maxBytes) return file;

  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw Error("Cannot read this photo. Choose another image.");
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const longest = Math.max(image.width, image.height);
    let edge = Math.min(longest, 1920);
    while (edge > 0) {
      const scale = edge / longest;
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", edge < 800 ? 0.76 : 0.84),
      );
      if (blob?.size && blob.size <= maxBytes)
        return new File([blob], "photo.jpg", { type: blob.type });
      if (!blob?.size || edge <= 320) break;
      edge = Math.max(
        320,
        Math.floor(edge * Math.min(0.85, Math.sqrt(maxBytes / blob.size))),
      );
    }
    throw Error("Could not compress the photos. Try smaller or fewer images.");
  } finally {
    image.close();
  }
}
