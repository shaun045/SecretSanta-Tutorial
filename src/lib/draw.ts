import { NonRetriableError } from "inngest";

/** Pair each giver with a different receiver. No one draws themselves. */
export function makePairs(giverIds: string[]): Array<{ giverId: string; receiverId: string }> {
  if (giverIds.length < 2) {
    throw new NonRetriableError("At least two members are needed for a draw.");
  }

  const receivers = [...giverIds];
  for (let attempt = 0; attempt < 200; attempt++) {
    for (let i = receivers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
    }
    if (giverIds.every((giver, i) => giver !== receivers[i])) {
      return giverIds.map((giverId, i) => ({ giverId, receiverId: receivers[i] }));
    }
  }

  // A valid derangement always exists for n >= 2; rotate as a guaranteed fallback.
  return giverIds.map((giverId, i) => ({
    giverId,
    receiverId: giverIds[(i + 1) % giverIds.length],
  }));
}
