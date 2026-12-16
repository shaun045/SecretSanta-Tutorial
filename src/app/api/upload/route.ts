import { auth } from "@/lib/auth";
import { saveFile } from "@/lib/storage";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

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
  if (!ALLOWED.includes(file.type)) {
    return Response.json({ error: "Only JPG, PNG, WebP and GIF images are allowed." }, { status: 415 });
  }

  return Response.json(await saveFile(file, "wishlist", session.user.id));
}
