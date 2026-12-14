const labels: Record<string, string> = {
  "group.created": "Created a group",
  "group.joined": "Joined a group",
  "draw.requested": "Started a draw",
  "draw.completed": "Completed a draw",
  "wishlist.created": "Added a wish-list item",
  "wishlist.updated": "Edited a wish-list item",
  "wishlist.deleted": "Removed a wish-list item",
};

export function activityLabel(action: string): string {
  return labels[action] ?? action;
}

export function activityDetail(detail: unknown): string {
  if (!detail || typeof detail !== "object") return "—";
  const fields = detail as Record<string, unknown>;
  const names = [fields.name, fields.title].filter((value): value is string => typeof value === "string");
  return names.length > 0 ? names.join(" · ") : "—";
}
