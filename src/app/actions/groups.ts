"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { draws, groupMembers, groups } from "@/lib/db/schema";
import { enqueue } from "@/lib/inngest/enqueue";

async function assertMember(groupId: string, userId: string) {
  const rows = await getDb()
    .select({ id: groupMembers.id })
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
  if (rows.length === 0) throw new Error("You are not a member of this group.");
}

export async function createGroup(formData: FormData) {
  const session = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name || name.length > 80) throw new Error("Give the group a name of 80 characters or fewer.");

  const inviteCode = randomBytes(9).toString("base64url");
  const db = getDb();
  const [group] = await db
    .insert(groups)
    .values({ name, inviteCode, createdBy: session.user.id })
    .returning();
  await db.insert(groupMembers).values({ groupId: group.id, userId: session.user.id });
  await logActivity("group.created", { groupId: group.id, name }, session.user.id);

  revalidatePath("/dashboard");
  redirect(`/groups/${group.id}`);
}

export async function joinGroup(inviteCode: string) {
  const session = await requireUser();
  const db = getDb();
  const [group] = await db.select().from(groups).where(eq(groups.inviteCode, inviteCode));
  if (!group) throw new Error("That invite link is not valid.");

  await db
    .insert(groupMembers)
    .values({ groupId: group.id, userId: session.user.id })
    .onConflictDoNothing();
  await logActivity("group.joined", { groupId: group.id }, session.user.id);

  revalidatePath("/dashboard");
  redirect(`/groups/${group.id}`);
}

export async function requestDraw(groupId: string) {
  const session = await requireUser();
  await assertMember(groupId, session.user.id);

  const db = getDb();
  const [draw] = await db
    .insert(draws)
    .values({ groupId, requestedBy: session.user.id, status: "queued" })
    .returning();

  await enqueue("draw", "santa/draw.requested", { groupId, drawId: draw.id }, session.user.id);
  await logActivity("draw.requested", { groupId, drawId: draw.id }, session.user.id);

  revalidatePath(`/groups/${groupId}`);
}
