#!/usr/bin/env node
// Run drizzle-kit migrate only when a database URL is configured.
// On Vercel preview without Neon connected, this lets next build proceed.
// Migrations still run in environments where DATABASE_URL is set (local with .env.local, production with Neon).

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!url) {
  console.log("[build-migrate] DATABASE_URL not set — skipping drizzle-kit migrate");
  process.exit(0);
}

// Use dotenv-cli if .env.local exists (local dev), else run drizzle-kit directly
const useDotenv = existsSync(".env.local");
const cmd = useDotenv ? "dotenv" : "drizzle-kit";
const args = useDotenv ? ["-e", ".env.local", "--", "drizzle-kit", "migrate"] : ["migrate"];

console.log(`[build-migrate] Running: ${cmd} ${args.join(" ")}`);
const result = spawnSync(cmd, args, { stdio: "inherit", shell: true });

if (result.status !== 0) {
  console.error(`[build-migrate] drizzle-kit migrate exited with code ${result.status}`);
  process.exit(result.status ?? 1);
}

console.log("[build-migrate] Migrations applied successfully");