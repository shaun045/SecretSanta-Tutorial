import { saveBlob, deleteBlob } from "./blob";
import { saveLocal, deleteLocal } from "./local";
import type { SniffedImageType } from "../image-type";
import type { StoredFile } from "./types";

export type { StoredFile };

/**
 * Blob wins whenever credentials are present. They are injected by Vercel once a
 * Blob store is connected to preview/production; local development keeps files
 * in public/uploads with no configuration.
 *
 * `type` is the sniffed image type (see lib/image-type): the client's MIME label
 * and filename are never trusted, and the stored name is always server-generated.
 */
export const usingBlobStorage = Boolean(
  process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
);

export function saveFile(file: File, folder: string, type: SniffedImageType): Promise<StoredFile> {
  return usingBlobStorage ? saveBlob(file, folder, type) : saveLocal(file, folder, type);
}

export function deleteFile(pathname: string): Promise<void> {
  return usingBlobStorage ? deleteBlob(pathname) : deleteLocal(pathname);
}
