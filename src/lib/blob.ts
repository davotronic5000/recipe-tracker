import { put } from "@vercel/blob";
import { nanoid } from "nanoid";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

export async function uploadImageFile(file: File, folder: string) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(`Unsupported image type: ${file.type}`);
  }
  const ext = file.type.split("/")[1];
  const blob = await put(`${folder}/${nanoid()}.${ext}`, file, {
    access: "public",
    addRandomSuffix: false,
  });
  return blob.url;
}

/** Fetches a remote image (e.g. a URL Claude provides) and stores it in Blob so
 *  recipe images don't depend on a third-party URL staying alive. */
export async function storeImageFromUrl(sourceUrl: string, folder: string) {
  const res = await fetch(sourceUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch image from ${sourceUrl}: ${res.status}`);
  }
  const contentType = res.headers.get("content-type") ?? "";
  if (!ALLOWED_TYPES.has(contentType)) {
    throw new Error(`Unsupported image type from source: ${contentType}`);
  }
  const ext = contentType.split("/")[1];
  const bytes = await res.arrayBuffer();
  const blob = await put(`${folder}/${nanoid()}.${ext}`, bytes, {
    access: "public",
    contentType,
    addRandomSuffix: false,
  });
  return blob.url;
}
