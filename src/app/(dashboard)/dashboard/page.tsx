import Link from "next/link";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { JoinGroupForm } from "@/components/join-group-form";
import { createGroup } from "@/app/actions/groups";
import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { groupMembers, groups } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Your groups" };

export default async function DashboardPage() {
  const session = await requireUser();
  const rows = await getDb()
    .select({ id: groups.id, name: groups.name, createdAt: groups.createdAt })
    .from(groupMembers)
    .innerJoin(groups, eq(groups.id, groupMembers.groupId))
    .where(eq(groupMembers.userId, session.user.id))
    .orderBy(groups.createdAt);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold">Your groups</h1>
        <p className="text-muted-foreground">Every Secret Santa you&apos;re part of, in one place.</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Start a group</CardTitle>
            <CardDescription>Give it a name, then share the invite link.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createGroup} className="flex flex-col gap-3 sm:flex-row">
              <Input name="name" placeholder="e.g. The Aninon family" aria-label="Group name" maxLength={80} required />
              <Button type="submit">Create group</Button>
            </form>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Join a group</CardTitle>
            <CardDescription>Have an invite code? Paste it below.</CardDescription>
          </CardHeader>
          <CardContent>
            <JoinGroupForm />
          </CardContent>
        </Card>
      </div>
      
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h2 className="font-heading text-xl font-semibold">All groups</h2>
          <Badge variant="secondary">{rows.length}</Badge>
        </div>
        {rows.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>No groups yet</EmptyTitle>
              <EmptyDescription>Create one above, or join with an invite code.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((group) => (
              <Link key={group.id} href={`/groups/${group.id}`} className="rounded-lg border bg-card p-5 transition-colors hover:bg-accent">
                <p className="font-heading text-lg font-semibold">{group.name}</p>
                <p className="text-sm text-muted-foreground">
                  Created {new Date(group.createdAt).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}