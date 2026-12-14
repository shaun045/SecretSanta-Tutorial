import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "secret-santa",
  checkpointing: { maxRuntime: "200s" },
});
