import { saveBlob, deleteBlob } from "./blob";
import { saveLocal, deleteLocal } from "./local";
import type { StoredFile } from "./types";
import { getDb } from "@/lib/db";
import { uploads } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

export type { StoredFile };

/**
 * Blob wins whenever credentials are present. They are injected by Vercel once a
 * Blob store is connected to preview/production; local development keeps files
 * in public/uploads with no configuration.
 */
export function getUsingBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export async function saveFile(file: File, folder = "uploads", userId: string): Promise<StoredFile> {
  const usingBlob = getUsingBlobStorage();
  const stored = await (usingBlob ? saveBlob(file, folder) : saveLocal(file, folder));
  
  // Record upload ownership so we can verify before deletion
  await getDb().insert(uploads).values({ pathname: stored.pathname, userId });
  
  return stored;
}

export async function deleteFile(pathname: string, userId: string): Promise<void> {
  // Defense in depth: even with an ownership record, refuse any pathname
  // outside the safe wishlist pattern (traversal, other folders, etc.).
  if (!validatePathname(pathname)) {
    throw new Error("Invalid file path.");
  }

  // Verify ownership before deleting: the pathname must have been uploaded by
  // this user. A record uploaded by anyone else is treated as not found.
  const [record] = await getDb()
    .select({ id: uploads.id })
    .from(uploads)
    .where(and(eq(uploads.pathname, pathname), eq(uploads.userId, userId)));

  if (!record) {
    throw new Error("File not found or access denied.");
  }

  const usingBlob = getUsingBlobStorage();
  await (usingBlob ? deleteBlob(pathname) : deleteLocal(pathname));

  // Clean up the ownership record
  await getDb().delete(uploads).where(eq(uploads.id, record.id));
}

/** Validates a pathname against traversal attempts and allowed prefixes. */
const SAFE_WISHLIST_PATH = /^wishlist\/[A-Za-z0-9._-]+$/;

export function validatePathname(pathname: string): boolean {
  if (!pathname) return false;
  if (pathname.startsWith("/") || pathname.includes("..")) return false;
  // Only allow single-segment wishlist paths: wishlist/<name> where <name>
  // contains letters, digits, dots, underscores or dashes only.
  return SAFE_WISHLIST_PATH.test(pathname);
}
