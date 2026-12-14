import "server-only";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

let cached: ReturnType<typeof createClient> | undefined;

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Database is not configured. Set DATABASE_URL in Vercel and run `vercel env pull .env.local --yes`.");
  }
  return drizzle({ client: neon(url), schema });
}

/** The database is created on first use, so a missing key cannot break app startup. */
export function getDb() {
  if (!cached) cached = createClient();
  return cached;
}

type Database = ReturnType<typeof createClient>;

/** Same API as a Drizzle db, but connects only when a query actually runs. */
export const db = new Proxy({} as Database, {
  get(_target, prop) {
    const client = getDb();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
