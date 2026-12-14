import { NonRetriableError } from "inngest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { draws, groupMembers, jobs, matches } from "@/lib/db/schema";
import { makePairs } from "@/lib/draw";
import { logActivity } from "@/lib/activity";
import { inngest } from "./client";

export const runDraw = inngest.createFunction(
  {
    id: "run-secret-santa-draw",
    triggers: { event: "santa/draw.requested" },
    retries: 4,
    onFailure: async ({ event, error }) => {
      const data = (
        event.data as { event?: { data?: { jobId?: string; drawId?: string } } }
      ).event?.data;
      if (!data?.jobId || !data.drawId) return;
      await db
        .update(jobs)
        .set({ status: "failed", error: error.message, finishedAt: new Date() })
        .where(eq(jobs.id, data.jobId));
      await db
        .update(draws)
        .set({ status: "failed" })
        .where(eq(draws.id, data.drawId));
    },
  },
  async ({ event, step, runId }) => {
    const { jobId, drawId, groupId, userId } = event.data;

    await step.run("mark-running", async () => {
      await db.update(jobs).set({ status: "running", runId }).where(eq(jobs.id, jobId));
      await db.update(draws).set({ status: "running" }).where(eq(draws.id, drawId));
    });

    const memberIds = await step.run("load-members", async () => {
      const rows = await db
        .select({ userId: groupMembers.userId })
        .from(groupMembers)
        .where(eq(groupMembers.groupId, groupId));
      return rows.map((row) => row.userId);
    });

    if (memberIds.length < 2) {
      throw new NonRetriableError("Invite at least two members before running the draw.");
    }

    const pairs = await step.run("pair-members", () => makePairs(memberIds));

    await step.run("save-matches", async () => {
      await db.insert(matches).values(
        pairs.map((pair) => ({ drawId, groupId, ...pair })),
      );
      await db
        .update(draws)
        .set({ status: "completed", completedAt: new Date() })
        .where(eq(draws.id, drawId));
      await db
        .update(jobs)
        .set({ status: "completed", finishedAt: new Date(), result: { matches: pairs.length } })
        .where(eq(jobs.id, jobId));
      await logActivity("draw.completed", { groupId, drawId }, userId);
    });

    return { drawId, matches: pairs.length };
  },
);

export const functions = [runDraw];
