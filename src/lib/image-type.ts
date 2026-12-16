/**
 * Image type detection from file bytes, not from the client-supplied MIME label.
 *
 * The upload route used to trust `file.type`, so mislabeled HTML/SVG payloads
 * were stored and served as active content. These helpers derive the truth from
 * the first bytes of the file instead; anything the allowlist does not recognise
 * is rejected.
 */

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export type SniffedImageType = (typeof IMAGE_TYPES)[number];

const EXTENSIONS: Record<SniffedImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** File extension for a sniffed type — the only extension storage ever uses. */
export function extensionFor(type: SniffedImageType): string {
  return EXTENSIONS[type];
}

function startsWith(bytes: Uint8Array, magic: number[], offset = 0): boolean {
  if (bytes.length < offset + magic.length) return false;
  return magic.every((byte, index) => bytes[offset + index] === byte);
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.slice(offset, offset + length));
}

/**
 * Detect an allowlisted image type from magic numbers, or null when the bytes
 * are not one of JPEG/PNG/WebP/GIF. Needs at most the first 16 bytes.
 */
export function sniffImageType(head: Uint8Array): SniffedImageType | null {
  // JPEG: FF D8 FF
  if (startsWith(head, [0xff, 0xd8, 0xff])) return "image/jpeg";
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  // GIF: "GIF87a" or "GIF89a"
  if (ascii(head, 0, 6) === "GIF87a" || ascii(head, 0, 6) === "GIF89a") return "image/gif";
  // WebP: "RIFF" at 0 and "WEBP" at 8
  if (ascii(head, 0, 4) === "RIFF" && ascii(head, 8, 4) === "WEBP") return "image/webp";
  return null;
}
