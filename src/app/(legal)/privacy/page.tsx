import type { Metadata } from "next";
import { Blank } from "@/components/legal-blank";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Secret Santa stores, who can see it and how to remove it.",
};

export default function PrivacyPage() {
  return (
    <article className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-semibold">Privacy</h1>
      <p className="text-sm text-muted-foreground">Last updated {legal.lastUpdated}.</p>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Who runs this</h2>
        <p>
          Secret Santa is operated by <Blank field="legal.entity" />. You can reach them at{" "}
          <Blank field="legal.contactEmail" />.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">What we store</h2>
        <p>
          When you sign in with Google we keep your email address, your name and your profile photo,
          along with a session cookie that keeps you signed in. Google confirms your email address for us;
          we never see your Google password.
        </p>
        <p>
          The app keeps the groups you create or join, the members of each group, the wish-list items you
          add — including any photo you choose to upload — and the secret matches produced by a draw.
          All of it lives in Secret Santa&apos;s own database.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Who can see it</h2>
        <p>
          Everyone in a group can see that group&apos;s wish lists so they know what to get. A match is
          visible only to the person it belongs to — nobody else, including the person who ran the draw.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">How photos are stored</h2>
        <p>
          While you&apos;re using a local copy of the app, uploaded photos are saved in a folder in the
          project. Once the app is deployed, uploads go to Vercel Blob instead. No separate tracking or
          analytics service receives them.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Background work</h2>
        <p>
          A draw runs through Inngest, which carries out the matching outside the request you made. The
          app keeps its own record of each run so you can see it in the system page.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">What you can do with your data</h2>
        <p>
          You can edit your name and wish-list items, delete individual items, and download a copy of your
          own data from Settings → Account. You can delete your account there too; that removes your
          groups, wish lists and match permanently, with no grace period.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Cookies</h2>
        <p>
          The only cookie is the session cookie that keeps you signed in. It is essential to the app, so
          there is no consent banner. We do not load analytics, ad pixels or session-replay scripts.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">Governing law</h2>
        <p><Blank field="legal.jurisdiction" /></p>
      </section>
    </article>
  );
}
