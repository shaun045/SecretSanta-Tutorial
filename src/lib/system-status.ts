import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { inngestIntegrationReady } from "@/lib/inngest/env";

export type Check = { name: string; ready: boolean; hint: string };

export async function getSystemStatus() {
  const integrations: Check[] = [
    { name: "Google sign-in", ready: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET), hint: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET" },
    { name: "Database", ready: Boolean(process.env.DATABASE_URL), hint: "DATABASE_URL from the Neon integration" },
    { name: "Background jobs (Inngest)", ready: inngestIntegrationReady(), hint: "INNGEST_DEV=1 (local) or INNGEST_EVENT_KEY and INNGEST_SIGNING_KEY (deployed)" },
    { name: "File uploads", ready: Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID), hint: "BLOB_STORE_ID — local folder until connected" },
    { name: "Canonical URL", ready: Boolean(process.env.APP_URL ?? process.env.BETTER_AUTH_URL), hint: "APP_URL — the app's public address" },
  ];

  let database = false;
  try {
    await db.execute(sql`select 1`);
    database = true;
  } catch {
    database = false;
  }

  return { integrations, database };
}
