import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updateProfile } from "@/app/actions/settings";
import { requireUser } from "@/lib/auth-guards";

export default async function ProfileSettingsPage() {
  const session = await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Profile</h1>
        <p className="text-muted-foreground">How your name appears to the groups you join.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Your details</CardTitle>
          <CardDescription>This is what other members see on wish lists.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateProfile} className="flex max-w-lg flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={session.user.name} maxLength={80} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="image">Profile photo URL (optional)</Label>
              <Input id="image" name="image" type="url" defaultValue={session.user.image ?? ""} placeholder="https://..." />
            </div>
            <Button type="submit" className="w-fit">Save profile</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
