import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { joinGroup } from "@/app/actions/groups";
import { getDb } from "@/lib/db";
import { groups } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Join a group" };

export default async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [group] = await getDb().select().from(groups).where(eq(groups.inviteCode, code));
  if (!group) notFound();

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle className="font-heading text-2xl">Join {group.name}</CardTitle>
        <CardDescription>You&apos;ve been invited to take part in this Secret Santa.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={joinGroup.bind(null, code)}>
          <Button type="submit">Join the group</Button>
        </form>
      </CardContent>
    </Card>
  );
}
