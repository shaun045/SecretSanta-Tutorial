import type { Metadata } from "next";
import { Blank } from "@/components/legal-blank";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms",
  description: "The rules for using Secret Santa and who owns what you add.",
};

export default function TermsPage() {
  return (
    <article className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-semibold">Terms</h1>
      <p className="text-sm text-muted-foreground">Last updated {legal.lastUpdated}.</p>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">What this is</h2>
        <p>
          Secret Santa is a free web app for families, friends and teams to organise a gift draw. It is
          provided as-is, by <Blank field="legal.entity" />.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Using it</h2>
        <p>
          Sign in with your own Google account, invite people who want to take part, and use the app for
          lawful gift exchanges. Don&apos;t use it to harass anyone or to upload content you don&apos;t have
          the right to share.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Your content</h2>
        <p>
          The names, wish-list items and photos you add stay yours. The app needs a licence to display them
          back to you and the other members of your group. When you delete an item or your account, that
          content is removed too.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Changes and availability</h2>
        <p>
          The app can be changed or withdrawn. There is no paid plan, no subscription and no refund to
          arrange. Matches are kept secret by the app; keeping that secret after the draw is up to you.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Contact</h2>
        <p>Questions can go to <Blank field="legal.contactEmail" />.</p>
      </section>
    </article>
  );
}
