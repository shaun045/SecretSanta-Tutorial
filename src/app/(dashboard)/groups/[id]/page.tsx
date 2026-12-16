import { and, desc, eq } from "drizzle-orm";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { CopyButton, DeleteWishlistButton, EditWishlistButton, RunDrawButton, WishlistForm } from "@/components/group-actions";
import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { isSafeHttpUrl } from "@/lib/url";
import { draws, groupMembers, groups, matches, user, wishlistItems } from "@/lib/db/schema";

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser();
  const db = getDb();

  const membership = await db
    .select({ id: groupMembers.id })
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, session.user.id)));
  if (membership.length === 0) notFound();

  const [group] = await db.select().from(groups).where(eq(groups.id, id));
  if (!group) notFound();

  const [memberRows, wishRows, drawRows] = await Promise.all([
    db
      .select({ id: user.id, name: user.name })
      .from(groupMembers)
      .innerJoin(user, eq(user.id, groupMembers.userId))
      .where(eq(groupMembers.groupId, id)),
    db
      .select({
        id: wishlistItems.id,
        title: wishlistItems.title,
        url: wishlistItems.url,
        imageUrl: wishlistItems.imageUrl,
        imagePath: wishlistItems.imagePath,
        owner: user.name,
        ownerId: wishlistItems.userId,
      })
      .from(wishlistItems)
      .innerJoin(user, eq(user.id, wishlistItems.userId))
      .where(eq(wishlistItems.groupId, id))
      .orderBy(desc(wishlistItems.createdAt)),
    db
      .select({ id: draws.id, status: draws.status, createdAt: draws.createdAt })
      .from(draws)
      .where(eq(draws.groupId, id))
      .orderBy(desc(draws.createdAt))
      .limit(1),
  ]);

  const latestDraw = drawRows[0];
  const [myMatch] = latestDraw
    ? await db
        .select({ receiver: user.name })
        .from(matches)
        .innerJoin(user, eq(user.id, matches.receiverId))
        .where(and(eq(matches.drawId, latestDraw.id), eq(matches.giverId, session.user.id)))
    : [];

  const inviteUrl = `${process.env.APP_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/invite/${group.inviteCode}`;

  return (
    <div className="flex flex-col gap-8 bg-green min-h-screen">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold">{group.name}</h1>
          <p className="text-muted-foreground">{memberRows.length} {memberRows.length === 1 ? "member" : "members"} so far.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            {myMatch ? "You have a match" : latestDraw?.status === "failed" ? "Draw failed" : "No draw yet"}
          </Badge>
          <RunDrawButton groupId={id} disabled={memberRows.length < 2 || latestDraw?.status === "queued" || latestDraw?.status === "running"} />
        </div>
      </div>

      {myMatch ? (
        <Card className="border-primary/40 bg-accent/40">
          <CardHeader>
            <CardTitle className="font-heading text-2xl">Your Secret Santa</CardTitle>
            <CardDescription>Only you can see this. Keep it a secret.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-xl font-semibold">{myMatch.receiver}</p>
          </CardContent>
        </Card>
      ) : null}

      {latestDraw && !myMatch && (latestDraw.status === "queued" || latestDraw.status === "running") ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">The draw is under way</CardTitle>
            <CardDescription>Your match will appear here in a moment. Nothing is revealed to anyone else.</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {latestDraw?.status === "failed" && !myMatch ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">The draw didn&apos;t finish</CardTitle>
            <CardDescription>No matches were revealed. Ask someone in the group to run the draw again.</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Invite people</CardTitle>
            <CardDescription>Anyone with this link can join and add a wish list.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <code className="break-all rounded-md bg-muted p-3 text-sm">{inviteUrl}</code>
            <CopyButton value={inviteUrl} />
            <Separator className="my-2" />
            <ul className="flex flex-col gap-1 text-sm">
              {memberRows.map((member) => (
                <li key={member.id}>{member.name}{member.id === session.user.id ? " (you)" : ""}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Add to your wish list</CardTitle>
            <CardDescription>Everyone in the group can see what you add. A photo is optional.</CardDescription>
          </CardHeader>
          <CardContent>
            <WishlistForm groupId={id} />
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-xl font-semibold">Wish lists</h2>
        {wishRows.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>No wish lists yet</EmptyTitle>
              <EmptyDescription>Be the first to add something you&apos;d like.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wishRows.map((item) => (
              <Card key={item.id}>
                {item.imageUrl ? (
                  <div className="relative h-40 w-full">
                    <Image src={item.imageUrl} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="rounded-t-lg object-cover" />
                  </div>
                ) : null}
                <CardHeader>
                  <CardTitle className="font-heading text-lg">{item.title}</CardTitle>
                  <CardDescription>For {item.owner}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3">
                  {isSafeHttpUrl(item.url) ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="text-sm text-primary underline underline-offset-4">View link</a>
                  ) : null}
                  {item.ownerId === session.user.id ? (
                    <>
                      <EditWishlistButton item={item} />
                      <DeleteWishlistButton itemId={item.id} title={item.title} />
                    </>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
