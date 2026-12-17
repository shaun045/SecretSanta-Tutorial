import { mkdir, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { extensionFor, type SniffedImageType } from "../image-type";
import type { StoredFile } from "./types";

const root = () => path.join(process.cwd(), "public");

export async function saveLocal(file: File, folder: string, type: SniffedImageType): Promise<StoredFile> {
  // The client's filename and extension are never used; the sniffed type is.
  const name = `${randomUUID()}.${extensionFor(type)}`;
  const pathname = `${folder}/${name}`;
  await mkdir(path.join(root(), folder), { recursive: true });
  await writeFile(path.join(root(), pathname), Buffer.from(await file.arrayBuffer()));
  return { url: `/${pathname}`, pathname };
}

export async function deleteLocal(pathname: string): Promise<void> {
  await unlink(path.join(root(), pathname)).catch(() => {});
}
