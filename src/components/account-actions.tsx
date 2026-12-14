"use client";

import { useState, useTransition } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { exportMyData } from "@/app/actions/settings";
import { authClient } from "@/lib/auth-client";

export function DownloadDataButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const json = await exportMyData();
          const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
          const link = document.createElement("a");
          link.href = url;
          link.download = "my-secret-santa-data.json";
          link.click();
          URL.revokeObjectURL(url);
        })
      }
    >
      {pending ? "Preparing..." : "Download my data"}
    </Button>
  );
}

export function DeleteAccountButton({ email }: { email: string }) {
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim() === email;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive">Delete account</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes your account, your groups, your wish lists and your match. It cannot be undone.
            Type your email address to confirm.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm-email">Your email address</Label>
          <Input id="confirm-email" value={typed} onChange={(event) => setTyped(event.target.value)} placeholder={email} />
        </div>
        {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={!matches || pending}
            onClick={() => {
              setPending(true);
              void authClient.deleteUser(
                { callbackURL: "/goodbye" },
                {
                  onError: () => {
                    setError("We couldn't delete the account. Try again.");
                    setPending(false);
                  },
                },
              );
            }}
          >
            {pending ? "Deleting..." : "Delete my account"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
