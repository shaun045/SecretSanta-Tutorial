import "server-only";

const API = "https://api.inngest.com/v2";
const key = process.env.INNGEST_API_KEY;

async function call(path: string, init?: RequestInit) {
  if (!key) return null;
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  return res.ok ? res.json() : null;
}

export const getRun = (runId: string) => call(`/runs/${runId}?includeOutput=true`);
export const getTrace = (runId: string) => call(`/runs/${runId}/trace`);
export const cancelRun = (runId: string) => call(`/runs/${runId}/cancel`, { method: "POST" });
export const rerunRun = (runId: string) => call(`/runs/${runId}/rerun`, { method: "POST" });
