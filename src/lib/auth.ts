import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { count } from "drizzle-orm";
import { db } from "@/lib/db";
import * as authSchema from "@/lib/db/auth-schema";
import { user as userTable } from "@/lib/db/auth-schema";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const googleSignInConfigured = Boolean(googleClientId && googleClientSecret);

const vercelUrl = process.env.VERCEL_URL;
const baseURL =
  process.env.BETTER_AUTH_URL ??
  (vercelUrl ? `https://${vercelUrl}` : undefined);

export const auth = betterAuth({
  appName: "Secret Santa",
  ...(baseURL ? { baseURL } : {}),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { ...authSchema },
  }),
  ...(googleSignInConfigured
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId ?? "",
            clientSecret: googleClientSecret ?? "",
          },
        },
      }
    : {}),
  ...(process.env.BETTER_AUTH_EMAIL_AND_PASSWORD === "true"
    ? {
        emailAndPassword: {
          enabled: true,
          autoSignIn: false,
        },
      }
    : {}),
  session: {
    // A returning device must still be able to list its sessions after a day.
    freshAge: 0,
  },
  user: {
    additionalFields: {
      role: {
        type: ["user", "admin"],
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
    deleteUser: { enabled: true },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          const [row] = await db.select({ n: count() }).from(userTable);
          return { data: { ...newUser, role: row.n === 0 ? "admin" : "user" } };
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: {
      "/delete-user": { window: 60, max: 3 },
    },
  },
  // nextCookies() must stay last: it makes Set-Cookie work in Server Actions.
  plugins: [nextCookies()],
});
