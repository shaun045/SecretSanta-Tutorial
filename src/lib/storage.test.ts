import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { validatePathname } from "@/lib/storage";

// Mock the database
vi.mock("@/lib/db", () => ({
  getDb: vi.fn(),
}));

// Mock drizzle-orm
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((col, val) => ({ col, val })),
  and: vi.fn((...conds) => ({ and: conds })),
  relations: vi.fn(),
}));

// Mock storage implementations
vi.mock("@/lib/storage/blob", () => ({
  saveBlob: vi.fn(),
  deleteBlob: vi.fn(),
}));

vi.mock("@/lib/storage/local", () => ({
  saveLocal: vi.fn(),
  deleteLocal: vi.fn(),
}));

import { getDb } from "@/lib/db";
import { saveBlob, deleteBlob } from "@/lib/storage/blob";
import { saveLocal, deleteLocal } from "@/lib/storage/local";
import { saveFile, deleteFile } from "@/lib/storage";

// Cast helper for partial DB mocks: drizzle's full client type is far larger
// than what these tests exercise.
const asDb = (mock: unknown) => mock as ReturnType<typeof getDb>;

describe("validatePathname", () => {
  it("rejects empty string", () => {
    expect(validatePathname("")).toBe(false);
  });

  it("rejects leading slash", () => {
    expect(validatePathname("/wishlist/file.png")).toBe(false);
  });

  it("rejects path traversal with ..", () => {
    expect(validatePathname("wishlist/../file.png")).toBe(false);
    expect(validatePathname("../wishlist/file.png")).toBe(false);
    expect(validatePathname("wishlist/../../etc/passwd")).toBe(false);
  });

  it("rejects paths without wishlist/ prefix", () => {
    expect(validatePathname("uploads/file.png")).toBe(false);
    expect(validatePathname("other/file.png")).toBe(false);
    expect(validatePathname("file.png")).toBe(false);
  });

  it("accepts valid wishlist paths", () => {
    expect(validatePathname("wishlist/abc123.jpg")).toBe(true);
    expect(validatePathname("wishlist/photo-1.png")).toBe(true);
    expect(validatePathname("wishlist/file-name_with.chars.webp")).toBe(true);
  });

  it("rejects nested paths and unsafe characters", () => {
    expect(validatePathname("wishlist/subfolder/file.png")).toBe(false);
    expect(validatePathname("wishlist/file with spaces.png")).toBe(false);
    expect(validatePathname("wishlist/semi;colon.png")).toBe(false);
    expect(validatePathname("wishlist//double.png")).toBe(false);
  });
});

describe("saveFile with blob storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(saveBlob).mockResolvedValue({ url: "https://blob.example.com/wishlist/abc.png", pathname: "wishlist/abc.png" });
    vi.mocked(saveLocal).mockResolvedValue({ url: "/wishlist/abc.png", pathname: "wishlist/abc.png" });
    process.env.BLOB_READ_WRITE_TOKEN = "test-token";
  });

  afterEach(() => {
    delete process.env.BLOB_READ_WRITE_TOKEN;
  });

  it("saves file with blob storage and records ownership", async () => {
    const mockDb = {
      insert: vi.fn(() => ({ values: vi.fn().mockResolvedValue(undefined) })),
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    const file = new File(["test"], "test.png", { type: "image/png" });
    const result = await saveFile(file, "wishlist", "user-123");

    expect(saveBlob).toHaveBeenCalledWith(file, "wishlist");
    expect(mockDb.insert).toHaveBeenCalled();
    expect(result.pathname).toBe("wishlist/abc.png");
  });
});

describe("saveFile with local storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(saveBlob).mockResolvedValue({ url: "https://blob.example.com/wishlist/abc.png", pathname: "wishlist/abc.png" });
    vi.mocked(saveLocal).mockResolvedValue({ url: "/wishlist/abc.png", pathname: "wishlist/abc.png" });
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.BLOB_STORE_ID;
  });

  it("saves file with local storage and records ownership", async () => {
    const mockDb = {
      insert: vi.fn(() => ({ values: vi.fn().mockResolvedValue(undefined) })),
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    const file = new File(["test"], "test.png", { type: "image/png" });
    const result = await saveFile(file, "wishlist", "user-123");

    expect(saveLocal).toHaveBeenCalledWith(file, "wishlist");
    expect(mockDb.insert).toHaveBeenCalled();
    expect(result.pathname).toBe("wishlist/abc.png");
  });
});

describe("deleteFile with blob storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(deleteBlob).mockResolvedValue(undefined);
    vi.mocked(deleteLocal).mockResolvedValue(undefined);
    process.env.BLOB_READ_WRITE_TOKEN = "test-token";
  });

  afterEach(() => {
    delete process.env.BLOB_READ_WRITE_TOKEN;
  });

  it("deletes file from blob storage when ownership verified", async () => {
    const mockSelect = { 
      from: vi.fn(() => ({ 
        where: vi.fn().mockResolvedValue([{ id: "upload-1" }]) 
      })) 
    };
    const mockDb = { 
      select: () => mockSelect, 
      delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })) 
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    await deleteFile("wishlist/abc.png", "user-123");

    expect(deleteBlob).toHaveBeenCalledWith("wishlist/abc.png");
  });
});

describe("deleteFile with local storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(deleteBlob).mockResolvedValue(undefined);
    vi.mocked(deleteLocal).mockResolvedValue(undefined);
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.BLOB_STORE_ID;
  });

  it("deletes file from local storage when ownership verified", async () => {
    const mockSelect = { 
      from: vi.fn(() => ({ 
        where: vi.fn().mockResolvedValue([{ id: "upload-1" }]) 
      })) 
    };
    const mockDb = { 
      select: () => mockSelect, 
      delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })) 
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    await deleteFile("wishlist/abc.png", "user-123");

    expect(deleteLocal).toHaveBeenCalledWith("wishlist/abc.png");
  });
});

describe("deleteFile ownership checks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(deleteBlob).mockResolvedValue(undefined);
    vi.mocked(deleteLocal).mockResolvedValue(undefined);
  });

  it("throws when ownership record not found", async () => {
    const mockSelect = { 
      from: vi.fn(() => ({ 
        where: vi.fn().mockResolvedValue([]) 
      })) 
    };
    const mockDb = { 
      select: () => mockSelect, 
      delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })) 
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    await expect(deleteFile("wishlist/abc.png", "user-123")).rejects.toThrow("File not found or access denied.");
    expect(deleteBlob).not.toHaveBeenCalled();
    expect(deleteLocal).not.toHaveBeenCalled();
  });

  it("does not delete a file uploaded by another user", async () => {
    // The uploads lookup is scoped to (pathname, userId): a record belonging
    // to a different user yields no row, so the delete never happens.
    const mockSelect = {
      from: vi.fn(() => ({
        where: vi.fn().mockResolvedValue([]),
      })),
    };
    const mockDb = {
      select: () => mockSelect,
      delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    await expect(deleteFile("wishlist/abc.png", "user-456")).rejects.toThrow("File not found or access denied.");
    expect(deleteBlob).not.toHaveBeenCalled();
    expect(deleteLocal).not.toHaveBeenCalled();
  });

  it("refuses pathnames outside the safe wishlist pattern even with an ownership record", async () => {
    // Path validation happens before the ownership lookup, so traversal
    // attempts never reach the database or the storage backend.
    const mockSelect = {
      from: vi.fn(() => ({
        where: vi.fn().mockResolvedValue([{ id: "upload-1" }]),
      })),
    };
    const mockDb = {
      select: () => mockSelect,
      delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
    };
    vi.mocked(getDb).mockReturnValue(asDb(mockDb));

    await expect(deleteFile("../secrets/file.png", "user-123")).rejects.toThrow("Invalid file path.");
    await expect(deleteFile("/absolute/path.png", "user-123")).rejects.toThrow("Invalid file path.");
    await expect(deleteFile("other-folder/file.png", "user-123")).rejects.toThrow("Invalid file path.");
    expect(deleteBlob).not.toHaveBeenCalled();
    expect(deleteLocal).not.toHaveBeenCalled();
  });
});