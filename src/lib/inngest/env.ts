import "server-only";

/**
 * Central, testable resolution of the Inngest environment.
 *
 * How `/api/inngest` is authenticated: Inngest signs every request with
 * `INNGEST_SIGNING_KEY` and the SDK verifies that HMAC signature before
 * running any function, rejecting missing, tampered or expired signatures
 * with 401. The one switch that turns verification off is `INNGEST_DEV=1`
 * (local development against the Inngest Dev Server), so this module makes
 * that flag explicit and fails closed when it appears where it should not.
 */

export type InngestSecurityStatus = {
  /** Local development against the Inngest Dev Server (INNGEST_DEV=1). */
  devMode: boolean;
  /** A deployed environment (NODE_ENV=production; on Vercel this includes previews). */
  deployed: boolean;
  /** INNGEST_SIGNING_KEY is configured, so requests can be verified. */
  signingKeyConfigured: boolean;
  /** INNGEST_EVENT_KEY is configured, so events can be sent to Inngest. */
  eventKeyConfigured: boolean;
  /** True when /api/inngest requires and verifies Inngest's request signatures. */
  verificationEnforced: boolean;
};

/** Local development against the Inngest Dev Server is opt-in via INNGEST_DEV=1. */
export function isInngestDevMode(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.INNGEST_DEV === "1";
}

/** Deployed environments always run with NODE_ENV=production (Vercel dev/preview/prod). */
export function isDeployedEnvironment(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV === "production";
}

export function getInngestSecurityStatus(env: NodeJS.ProcessEnv = process.env): InngestSecurityStatus {
  const devMode = isInngestDevMode(env);
  const signingKeyConfigured = Boolean(env.INNGEST_SIGNING_KEY);
  const eventKeyConfigured = Boolean(env.INNGEST_EVENT_KEY);
  return {
    devMode,
    deployed: isDeployedEnvironment(env),
    signingKeyConfigured,
    eventKeyConfigured,
    verificationEnforced: !devMode && signingKeyConfigured,
  };
}

/**
 * Whether the Inngest integration is fully configured for the environment it
 * runs in. Local development only needs INNGEST_DEV=1; a deployed environment
 * needs an event key to send events and a signing key so /api/inngest can
 * verify the requests Inngest sends back. INNGEST_DEV=1 in a deployed
 * environment is a misconfiguration: it disables verification entirely.
 */
export function inngestIntegrationReady(env: NodeJS.ProcessEnv = process.env): boolean {
  if (isDeployedEnvironment(env)) {
    return Boolean(env.INNGEST_EVENT_KEY && env.INNGEST_SIGNING_KEY);
  }
  return isInngestDevMode(env) || Boolean(env.INNGEST_EVENT_KEY && env.INNGEST_SIGNING_KEY);
}

/**
 * Why /api/inngest must refuse to serve, or null when the endpoint can hold
 * its authentication guarantee. Checked on every request so a misconfigured
 * deployment fails closed with an actionable message instead of silently
 * serving unverified function runs.
 */
export function getInngestRouteBlock(env: NodeJS.ProcessEnv = process.env): {
  status: number;
  reason: string;
} | null {
  if (isInngestDevMode(env)) {
    if (isDeployedEnvironment(env)) {
      return {
        status: 503,
        reason:
          "INNGEST_DEV=1 is set in a deployed environment. The Inngest Dev Server flow skips request signature verification and is only safe for local development. Remove INNGEST_DEV from this environment and set INNGEST_SIGNING_KEY instead.",
      };
    }
    // Local development: the Dev Server signs nothing by design.
    return null;
  }
  if (!env.INNGEST_SIGNING_KEY) {
    return {
      status: 503,
      reason:
        "INNGEST_SIGNING_KEY is not configured, so /api/inngest cannot verify that requests come from Inngest. Set INNGEST_SIGNING_KEY (with INNGEST_EVENT_KEY) for deployments, or run locally with INNGEST_DEV=1.",
    };
  }
  // Signing key present outside dev mode: the SDK verifies every request.
  return null;
}
