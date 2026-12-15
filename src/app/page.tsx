import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SignInButton } from "@/components/sign-in-button";

const features = [
  {
    title: "Make a group",
    text: "Start a group for your family, friends or team and give it a name everyone recognises.",
  },
  {
    title: "Invite by link",
    text: "Share one link. People join as themselves, with no account management to fuss over.",
  },
  {
    title: "Share wish lists",
    text: "Add gifts with a link and an optional photo. Everyone in the group can see what you'd like.",
  },
  {
    title: "Draw in secret",
    text: "One click runs the draw. Each person sees only their own match — nobody else, not even you.",
  },
];

export default function Home() {
  return (
    <main className="flex-1 bg-green">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-6 md:px-8">
        <span className="font-heading text-xl font-semibold text-foreground">Secret Santa</span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/privacy">Privacy</Link>
          </Button>
          <SignInButton label="Get started" />
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 md:px-8 md:pt-20">
        <div className="flex flex-col gap-6">
          <Badge variant="secondary" className="w-fit">
            Free for families, friends and teams
          </Badge>
          <h1 className="font-heading text-4xl font-semibold text-balance md:text-5xl">
            A Secret Santa draw without the awkward bits.
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Bring your people together, share what you&apos;d like, and let the draw happen in secret.
            Sign in with Google and you&apos;re ready.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <SignInButton />
            <span className="text-sm text-muted-foreground">No card needed. No invites to chase by email.</span>
          </div>
        </div>
      </section>

      <section className="bg-green py-16">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 md:grid-cols-2 md:px-8">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <CardTitle className="font-heading text-xl">{feature.title}</CardTitle>
                <CardDescription>{feature.text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
        <span>© {new Date().getFullYear()} Secret Santa</span>
        <nav className="flex gap-4">
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
        </nav>
      </footer>
    </main>
  );
}