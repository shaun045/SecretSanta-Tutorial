"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addWishlistItem, deleteWishlistItem, updateWishlistItem } from "@/app/actions/wishlist";
import { requestDraw } from "@/app/actions/groups";

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
      }}
    >
      {copied ? "Copied" : "Copy link"}
    </Button>
  );
}

export function WishlistForm({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const file = data.get("image");
        setError(null);

        startTransition(async () => {
          try {
            if (file instanceof File && file.size > 0) {
              const upload = new FormData();
              upload.set("file", file);
              const response = await fetch("/api/upload", { method: "POST", body: upload });
              if (!response.ok) {
                const body = (await response.json()) as { error?: string };
                setError(body.error ?? "That photo could not be uploaded.");
                return;
              }
              const stored = (await response.json()) as { url: string; pathname: string };
              data.set("imageUrl", stored.url);
              data.set("imagePath", stored.pathname);
            }
            data.delete("image");
            await addWishlistItem(groupId, data);
            form.reset();
            router.refresh();
          } catch {
            setError("That item could not be saved. Check the title and try again.");
          }
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">What would you like?</Label>
        <Input id="title" name="title" maxLength={120} placeholder="e.g. A cast-iron pan" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="url">Link (optional)</Label>
        <Input id="url" name="url" type="url" placeholder="https://..." />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="image">Photo (optional)</Label>
        <Input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
      </div>
      <Button type="submit" disabled={pending} className="w-fit">{pending ? "Adding..." : "Add to my list"}</Button>
      {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
    </form>
  );
}

export function EditWishlistButton({
  item,
}: {
  item: { id: string; title: string; url: string | null; imageUrl: string | null; imagePath: string | null };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm">Edit</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Edit this item</DialogTitle>
          <DialogDescription>Change the title or link. The photo stays as it is.</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            // imagePath is server-controlled; only send imageUrl so the photo reference is kept
            data.set("imageUrl", item.imageUrl ?? "");
            setError(null);
            startTransition(async () => {
              try {
                await updateWishlistItem(item.id, data);
                router.refresh();
              } catch {
                setError("That item could not be saved. Check the title and try again.");
              }
            });
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor={`edit-title-${item.id}`}>What would you like?</Label>
            <Input id={`edit-title-${item.id}`} name="title" defaultValue={item.title} maxLength={120} required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`edit-url-${item.id}`}>Link (optional)</Label>
            <Input id={`edit-url-${item.id}`} name="url" type="url" defaultValue={item.url ?? ""} />
          </div>
          {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteWishlistButton({ itemId, title }: { itemId: string; title: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm">Remove</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this item?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{title}&rdquo; will be removed from your wish list. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await deleteWishlistItem(itemId);
                router.refresh();
              })
            }
          >
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function RunDrawButton({ groupId, disabled }: { groupId: string; disabled?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      disabled={pending || disabled}
      onClick={() =>
        startTransition(async () => {
          await requestDraw(groupId);
          router.refresh();
        })
      }
    >
      {pending ? "Starting the draw..." : "Run the draw"}
    </Button>
  );
}
