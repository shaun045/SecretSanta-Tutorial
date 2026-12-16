import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { extensionFor, type SniffedImageType } from "../image-type";
import type { StoredFile } from "./types";

export async function saveBlob(file: File, folder: string, type: SniffedImageType): Promise<StoredFile> {
  const blob = await put(`${folder}/${randomUUID()}.${extensionFor(type)}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: type,
  });
  return { url: blob.url, pathname: blob.pathname };
}

export async function deleteBlob(pathname: string): Promise<void> {
  await del(pathname);
}
