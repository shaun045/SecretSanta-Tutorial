"use server";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { groupMembers, matches, wishlistItems } from "@/lib/db/schema";

export async function updateProfile(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const image = String(formData.get("image") ?? "").trim();
  if (!name || name.length > 80) throw new Error("Your name must be 80 characters or fewer.");

  await auth.api.updateUser({
    headers: await headers(),
    body: { name, image: image || undefined },
  });
}

export async function exportMyData() {
  const session = await requireUser();
  const userId = session.user.id;
  const db = getDb();

  const [items, memberships, pairings] = await Promise.all([
    db.select().from(wishlistItems).where(eq(wishlistItems.userId, userId)),
    db.select().from(groupMembers).where(eq(groupMembers.userId, userId)),
    db.select().from(matches).where(eq(matches.giverId, userId)),
  ]);

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      user: {
        name: session.user.name,
        email: session.user.email,
        createdAt: session.user.createdAt,
      },
      wishlistItems: items,
      groupMemberships: memberships,
      yourMatch: pairings,
    },
    null,
    2,
  );
}
