import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { inngest } from "./client";

export async function enqueue(kind: string, eventName: string, input: Record<string, unknown>, userId?: string) {
  const [job] = await db
    .insert(jobs)
    .values({ kind, userId, input, status: "queued" })
    .returning();

  const { ids } = await inngest.send({
    name: eventName,
    data: { ...input, jobId: job.id, userId },
  });

  await db.update(jobs).set({ eventId: ids[0] }).where(eq(jobs.id, job.id));
  return job;
}
