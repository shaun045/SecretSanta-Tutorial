"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { joinGroup } from "@/app/actions/groups";

export function JoinGroupForm() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row"
      action={async (formData) => {
        setError(null);
        try {
          await joinGroup(String(formData.get("code") ?? "").trim());
        } catch {
          setError("That invite link is not valid. Check it and try again.");
        }
      }}
    >
      <Input name="code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Paste an invite code" aria-label="Invite code" />
      <Button type="submit" variant="outline">Join a group</Button>
      {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
    </form>
  );
}
