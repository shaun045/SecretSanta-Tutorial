import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SignInButton } from "@/components/sign-in-button";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-heading text-2xl">Sign in</CardTitle>
          <CardDescription>
            Secret Santa uses your account so your groups and matches stay yours.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <SignInButton />
          <div className="flex items-center gap-3">
            <hr className="flex-1 border-border" />
            <span className="text-xs uppercase tracking-wide text-muted-foreground">or</span>
            <hr className="flex-1 border-border" />
          </div>
          <AuthForm mode="sign-in" />
          <p className="text-sm text-muted-foreground">
            No account yet?{" "}
            <Link href="/sign-up" className="underline underline-offset-4 text-foreground">
              Create one
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            By signing in you agree to the{" "}
            <Link href="/terms" className="underline underline-offset-4">terms</Link> and{" "}
            <Link href="/privacy" className="underline underline-offset-4">privacy policy</Link>.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
