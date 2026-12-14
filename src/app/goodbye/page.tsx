import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Goodbye" };

export default function GoodbyePage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="font-heading text-2xl">Your account is gone</CardTitle>
          <CardDescription>Your groups, wish lists and match were removed with it.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild><Link href="/">Back to Secret Santa</Link></Button>
        </CardContent>
      </Card>
    </main>
  );
}
