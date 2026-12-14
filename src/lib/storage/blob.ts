import { del, put } from "@vercel/blob";
import type { StoredFile } from "./types";

export async function saveBlob(file: File, folder: string): Promise<StoredFile> {
  const blob = await put(`${folder}/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
  });
  return { url: blob.url, pathname: blob.pathname };
}

export async function deleteBlob(pathname: string): Promise<void> {
  await del(pathname);
}
