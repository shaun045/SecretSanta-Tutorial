"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";

type SessionRow = {
  token: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string | Date;
};

function deviceLabel(userAgent?: string | null) {
  if (!userAgent) return "Unknown device";
  if (userAgent.includes("Windows")) return "Browser on Windows";
  if (userAgent.includes("Mac")) return "Browser on macOS";
  if (userAgent.includes("iPhone") || userAgent.includes("iPad")) return "Browser on iOS";
  if (userAgent.includes("Android")) return "Browser on Android";
  return "Browser";
}

export function SessionsPanel() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([authClient.getSession(), authClient.listSessions()]).then(([current, listed]) => {
      setCurrentToken((current.data?.session?.token as string | undefined) ?? null);
      setSessions((listed.data ?? []) as SessionRow[]);
    });
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-xl">Devices signed in</CardTitle>
        <CardDescription>You can end a session on another device from here.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {sessions.length === 0 ? <p className="text-sm text-muted-foreground">Loading sessions...</p> : null}
        {sessions.map((session) => (
          <div key={session.token} className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
            <div>
              <p className="font-medium">{deviceLabel(session.userAgent)}</p>
              <p className="text-sm text-muted-foreground">
                {session.ipAddress ?? "Unknown IP"} · signed in {new Date(session.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {session.token === currentToken ? <Badge variant="secondary">This device</Badge> : null}
              {session.token !== currentToken ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void authClient.revokeSession({ token: session.token }).then(() => {
                      setSessions((rows) => rows.filter((row) => row.token !== session.token));
                      setNotice("That session was ended.");
                    })
                  }
                >
                  Revoke
                </Button>
              ) : null}
            </div>
          </div>
        ))}
        {sessions.length > 1 ? (
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() =>
              void authClient.revokeOtherSessions().then(() => {
                setSessions((rows) => rows.filter((row) => row.token === currentToken));
                setNotice("Other devices were signed out.");
              })
            }
          >
            Sign out everywhere else
          </Button>
        ) : null}
        {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}
      </CardContent>
    </Card>
  );
}
