import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-guards";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  const isAdmin = session.user.role === "admin";

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 bg-green md:flex-row md:px-8">
      <nav className="flex gap-1 overflow-x-auto md:w-48 md:flex-col">
        <Link href="/settings" className="rounded-md px-3 py-2 text-sm hover:bg-accent">Profile</Link>
        <Link href="/settings/account" className="rounded-md px-3 py-2 text-sm hover:bg-accent">Account</Link>
        <Link href="/settings/security" className="rounded-md px-3 py-2 text-sm hover:bg-accent">Security</Link>
        {isAdmin ? <Link href="/settings/system" className="rounded-md px-3 py-2 text-sm hover:bg-accent">System</Link> : null}
      </nav>
      <div className="flex-1">{children}</div>
    </div>
  );
}