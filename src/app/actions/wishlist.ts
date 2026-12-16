"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { groupMembers, wishlistItems } from "@/lib/db/schema";
import { deleteFile, validatePathname } from "@/lib/storage";

async function assertGroupAccess(groupId: string, userId: string) {
  const rows = await getDb()
    .select({ id: groupMembers.id })
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
  if (rows.length === 0) throw new Error("You are not a member of this group.");
}

async function ownItem(itemId: string, userId: string) {
  const [item] = await getDb()
    .select()
    .from(wishlistItems)
    .where(and(eq(wishlistItems.id, itemId), eq(wishlistItems.userId, userId)));
  if (!item) throw new Error("Wish-list item not found.");
  return item;
}

function readFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  // imagePath is NOT accepted from the client — it is set only by the
  // server-controlled upload route and is never edited through these actions.
  if (!title || title.length > 120) throw new Error("Give the item a title of 120 characters or fewer.");
  return { title, url: url || null, imageUrl: imageUrl || null };
}

export async function addWishlistItem(groupId: string, formData: FormData) {
  const session = await requireUser();
  await assertGroupAccess(groupId, session.user.id);
  const fields = readFields(formData);

  await getDb().insert(wishlistItems).values({ groupId, userId: session.user.id, ...fields, imagePath: null });
  await logActivity("wishlist.created", { groupId, title: fields.title }, session.user.id);
  revalidatePath(`/groups/${groupId}`);
}

export async function updateWishlistItem(itemId: string, formData: FormData) {
  const session = await requireUser();
  const item = await ownItem(itemId, session.user.id);
  const fields = readFields(formData);

  await getDb()
    .update(wishlistItems)
    .set(fields)
    .where(eq(wishlistItems.id, itemId));
  await logActivity("wishlist.updated", { itemId }, session.user.id);
  revalidatePath(`/groups/${item.groupId}`);
}

export async function deleteWishlistItem(itemId: string) {
  const session = await requireUser();
  const item = await ownItem(itemId, session.user.id);

  if (item.imagePath && validatePathname(item.imagePath)) {
    await deleteFile(item.imagePath, session.user.id);
  }
  await getDb().delete(wishlistItems).where(eq(wishlistItems.id, itemId));
  await logActivity("wishlist.deleted", { itemId }, session.user.id);
  revalidatePath(`/groups/${item.groupId}`);
}
