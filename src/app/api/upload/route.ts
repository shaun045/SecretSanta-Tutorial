import { auth } from "@/lib/auth";
import { saveFile } from "@/lib/storage";
import { sniffImageType } from "@/lib/image-type";

const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in first." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "No file uploaded." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "That photo is larger than 4 MB. Try a smaller one." }, { status: 413 });
  }
  // The declared type is client-supplied and never trusted; the bytes decide.
  const type = sniffImageType(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  if (!type) {
    return Response.json({ error: "Only JPG, PNG, WebP and GIF images are allowed." }, { status: 415 });
  }

  return Response.json(await saveFile(file, "wishlist", type));
}
