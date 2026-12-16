import type { RequestHandler } from "inngest/next";
import type { NextRequest } from "next/server";
import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { getInngestRouteBlock } from "@/lib/inngest/env";
import { functions } from "@/lib/inngest/functions";

export const maxDuration = 300;

const served = serve({ client: inngest, functions });

/**
 * Inngest signs every request with INNGEST_SIGNING_KEY and the SDK verifies
 * that signature before running any function (401 on missing or tampered
 * signatures). The guard fails closed when that guarantee cannot hold: a
 * deployment without INNGEST_SIGNING_KEY, or INNGEST_DEV=1 outside local
 * development, which would opt the endpoint out of verification entirely.
 */
function withSignatureGuard(handler: RequestHandler): RequestHandler {
  return async (req: NextRequest) => {
    const block = getInngestRouteBlock();
    if (block) return Response.json({ error: block.reason }, { status: block.status });
    return handler(req, undefined);
  };
}

export const GET = withSignatureGuard(served.GET);
export const POST = withSignatureGuard(served.POST);
export const PUT = withSignatureGuard(served.PUT);
