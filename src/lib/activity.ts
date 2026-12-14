import "server-only";
import { db } from "@/lib/db";
import { activityLog } from "@/lib/db/schema";

export async function logActivity(action: string, detail?: unknown, userId?: string) {
  await db.insert(activityLog).values({ action, detail, userId });
}
