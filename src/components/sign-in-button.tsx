"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignInButton({ label = "Sign in with Google" }: { label?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        disabled={pending}
        onClick={() => {
          setError(null);
          setPending(true);
          void authClient.signIn.social(
            { provider: "google", callbackURL: "/dashboard" },
            {
              onError: () => {
                setError("Sign-in isn't available right now. Try again in a moment.");
                setPending(false);
              },
            },
          );
        }}
      >
        {label}
      </Button>
      {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
    </div>
  );
}
