import { saveBlob, deleteBlob } from "./blob";
import { saveLocal, deleteLocal } from "./local";
import type { StoredFile } from "./types";

export type { StoredFile };

/**
 * Blob wins whenever credentials are present. They are injected by Vercel once a
 * Blob store is connected to preview/production; local development keeps files
 * in public/uploads with no configuration.
 */
export const usingBlobStorage = Boolean(
  process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
);

export function saveFile(file: File, folder = "uploads"): Promise<StoredFile> {
  return usingBlobStorage ? saveBlob(file, folder) : saveLocal(file, folder);
}

export function deleteFile(pathname: string): Promise<void> {
  return usingBlobStorage ? deleteBlob(pathname) : deleteLocal(pathname);
}
