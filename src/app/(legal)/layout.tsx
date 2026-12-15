import Link from "next/link";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-green">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5 md:px-8">
          <Link href="/" className="font-heading text-lg font-semibold">Secret Santa</Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">Home</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10 md:px-8">{children}</main>
      <footer className="mx-auto max-w-3xl px-4 pb-10 text-sm text-muted-foreground md:px-8">
        <Link href="/privacy" className="mr-4 underline underline-offset-4">Privacy</Link>
        <Link href="/terms" className="underline underline-offset-4">Terms</Link>
      </footer>
    </div>
  );
}