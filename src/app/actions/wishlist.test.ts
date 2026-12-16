import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock dependencies
vi.mock("@/lib/auth-guards", () => ({
  requireUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(),
}));

vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/storage", () => ({
  deleteFile: vi.fn(),
  validatePathname: vi.fn(),
}));

import { requireUser } from "@/lib/auth-guards";
import { getDb } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { revalidatePath } from "next/cache";
import { deleteFile, validatePathname } from "@/lib/storage";
import { deleteWishlistItem, addWishlistItem, updateWishlistItem } from "@/app/actions/wishlist";

// Cast helper for partial DB mocks: drizzle's full client type is far larger
// than what these tests exercise.
const asDb = (mock: unknown) => mock as ReturnType<typeof getDb>;

// Type for our mock DB
type MockDb = {
  select: ReturnType<typeof vi.fn>;
  insert?: ReturnType<typeof vi.fn>;
  update?: ReturnType<typeof vi.fn>;
  delete?: ReturnType<typeof vi.fn>;
};

describe("wishlist actions", () => {
  const mockUser = {
    id: "user-123",
    name: "Test User",
    createdAt: new Date(),
    updatedAt: new Date(),
    email: "test@example.com",
    emailVerified: true,
    role: "user" as const,
  };
  const mockSession = {
    session: {
      id: "session-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: "user-123",
      expiresAt: new Date(Date.now() + 86_400_000),
      token: "test-token",
      ipAddress: null,
      userAgent: null,
    },
    user: mockUser,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireUser).mockResolvedValue(mockSession);
    vi.mocked(logActivity).mockResolvedValue(undefined);
    vi.mocked(revalidatePath).mockReturnValue(undefined);
    vi.mocked(deleteFile).mockResolvedValue(undefined);
    vi.mocked(validatePathname).mockReturnValue(true);
  });

  describe("deleteWishlistItem", () => {
    it("deletes item and its image when owned by user", async () => {
      const mockItem = {
        id: "item-1",
        groupId: "group-1",
        userId: "user-123",
        title: "Test Item",
        imagePath: "wishlist/image.png",
        imageUrl: "https://example.com/image.png",
        url: null,
        createdAt: new Date(),
      };

      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([mockItem]),
          })),
        })),
        delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      await deleteWishlistItem("item-1");

      expect(validatePathname).toHaveBeenCalledWith("wishlist/image.png");
      expect(deleteFile).toHaveBeenCalledWith("wishlist/image.png", "user-123");
      expect(mockDb.delete).toHaveBeenCalled();
      expect(logActivity).toHaveBeenCalledWith("wishlist.deleted", { itemId: "item-1" }, "user-123");
      expect(revalidatePath).toHaveBeenCalledWith("/groups/group-1");
    });

    it("throws when item not owned by user", async () => {
      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([]),
          })),
        })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      await expect(deleteWishlistItem("item-1")).rejects.toThrow("Wish-list item not found.");
      expect(deleteFile).not.toHaveBeenCalled();
    });

    it("does not delete file when imagePath is null", async () => {
      const mockItem = {
        id: "item-1",
        groupId: "group-1",
        userId: "user-123",
        title: "Test Item",
        imagePath: null,
        imageUrl: null,
        url: null,
        createdAt: new Date(),
      };

      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([mockItem]),
          })),
        })),
        delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      await deleteWishlistItem("item-1");

      expect(validatePathname).not.toHaveBeenCalled();
      expect(deleteFile).not.toHaveBeenCalled();
    });

    it("does not delete file when validatePathname returns false", async () => {
      const mockItem = {
        id: "item-1",
        groupId: "group-1",
        userId: "user-123",
        title: "Test Item",
        imagePath: "../../../etc/passwd",
        imageUrl: "https://example.com/image.png",
        url: null,
        createdAt: new Date(),
      };

      vi.mocked(validatePathname).mockReturnValue(false);

      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([mockItem]),
          })),
        })),
        delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      await deleteWishlistItem("item-1");

      expect(validatePathname).toHaveBeenCalledWith("../../../etc/passwd");
      expect(deleteFile).not.toHaveBeenCalled();
    });

    it("does not delete file when imagePath lacks wishlist/ prefix", async () => {
      const mockItem = {
        id: "item-1",
        groupId: "group-1",
        userId: "user-123",
        title: "Test Item",
        imagePath: "uploads/image.png",
        imageUrl: "https://example.com/image.png",
        url: null,
        createdAt: new Date(),
      };

      vi.mocked(validatePathname).mockReturnValue(false);

      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([mockItem]),
          })),
        })),
        delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      await deleteWishlistItem("item-1");

      expect(validatePathname).toHaveBeenCalledWith("uploads/image.png");
      expect(deleteFile).not.toHaveBeenCalled();
    });
  });

  describe("addWishlistItem", () => {
    it("creates item without accepting client imagePath", async () => {
      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([{ id: "member-1" }]),
          })),
        })),
        insert: vi.fn(() => ({ values: vi.fn().mockResolvedValue(undefined) })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      const formData = new FormData();
      formData.set("title", "Test Item");
      formData.set("url", "https://example.com");
      formData.set("imageUrl", "https://example.com/image.png");
      formData.set("imagePath", "../../../etc/passwd"); // This should be ignored

      await addWishlistItem("group-1", formData);

      expect(mockDb.insert).toHaveBeenCalled();
      expect(logActivity).toHaveBeenCalled();
      expect(revalidatePath).toHaveBeenCalledWith("/groups/group-1");
    });

    it("throws when title is empty", async () => {
      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([{ id: "member-1" }]),
          })),
        })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      const formData = new FormData();
      formData.set("title", "");

      await expect(addWishlistItem("group-1", formData)).rejects.toThrow("Give the item a title of 120 characters or fewer.");
    });

    it("throws when title exceeds 120 chars", async () => {
      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([{ id: "member-1" }]),
          })),
        })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      const formData = new FormData();
      formData.set("title", "a".repeat(121));

      await expect(addWishlistItem("group-1", formData)).rejects.toThrow("Give the item a title of 120 characters or fewer.");
    });

    it("throws when user not member of group", async () => {
      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([]),
          })),
        })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      const formData = new FormData();
      formData.set("title", "Test Item");

      await expect(addWishlistItem("group-1", formData)).rejects.toThrow("You are not a member of this group.");
    });
  });

  describe("updateWishlistItem", () => {
    it("updates item without accepting client imagePath", async () => {
      const mockItem = {
        id: "item-1",
        groupId: "group-1",
        userId: "user-123",
        title: "Original",
        imagePath: "wishlist/original.png",
        imageUrl: "https://example.com/original.png",
        url: "https://example.com",
        createdAt: new Date(),
      };

      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([mockItem]),
          })),
        })),
        update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })) })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      const formData = new FormData();
      formData.set("title", "Updated");
      formData.set("url", "https://updated.com");
      formData.set("imageUrl", "https://example.com/updated.png");
      formData.set("imagePath", "../../../etc/passwd"); // This should be ignored

      await updateWishlistItem("item-1", formData);

      expect(mockDb.update).toHaveBeenCalled();
      expect(logActivity).toHaveBeenCalledWith("wishlist.updated", { itemId: "item-1" }, "user-123");
      expect(revalidatePath).toHaveBeenCalledWith("/groups/group-1");
    });

    it("throws when item not owned by user", async () => {
      const mockDb: MockDb = {
        select: vi.fn(() => ({
          from: vi.fn(() => ({
            where: vi.fn().mockResolvedValue([]),
          })),
        })),
      };
      vi.mocked(getDb).mockReturnValue(asDb(mockDb));

      const formData = new FormData();
      formData.set("title", "Updated");

      await expect(updateWishlistItem("item-1", formData)).rejects.toThrow("Wish-list item not found.");
    });
  });
});