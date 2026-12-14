import { eq } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DeleteAccountButton, DownloadDataButton } from "@/components/account-actions";
import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { account } from "@/lib/db/schema";

export default async function AccountSettingsPage() {
  const session = await requireUser();
  const accounts = await getDb()
    .select({ providerId: account.providerId })
    .from(account)
    .where(eq(account.userId, session.user.id));
  const hasGoogle = accounts.some((row) => row.providerId === "google");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Account</h1>
        <p className="text-muted-foreground">Your email address and how you sign in.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Email address</CardTitle>
          <CardDescription>Google confirms this address for you, so there is nothing to verify here.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <span>{session.user.email}</span>
          <Badge variant={session.user.emailVerified ? "secondary" : "outline"}>
            {session.user.emailVerified ? "Confirmed by Google" : "Not confirmed"}
          </Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Changing your email</CardTitle>
          <CardDescription>Changing an email needs confirmation sent to the new address.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Email sending isn&apos;t set up yet, so you can&apos;t change your address here. Sign in with a
            different Google account instead if you need a different address.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Connected sign-in</CardTitle>
          <CardDescription>How you get into Secret Santa.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <span>Google</span>
            <Badge variant={hasGoogle ? "secondary" : "outline"}>{hasGoogle ? "Connected" : "Not connected"}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="font-heading text-xl">Danger zone</CardTitle>
          <CardDescription>Take a copy of your data, or remove your account entirely.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <DownloadDataButton />
          <DeleteAccountButton email={session.user.email} />
        </CardContent>
      </Card>

      <Separator />
    </div>
  );
}
