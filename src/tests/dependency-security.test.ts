// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Regression guard for GHSA-mrhx-c7xc-m3w5 / CVE-2023-54404 (high, 8.2):
 * zod can exhaust memory while validating oversized constrained collections.
 * Patched in zod 4.6.6 — there is no backport to the 3.x line.
 *
 * The app pulls zod in through two production paths that pin old copies:
 *   inngest -> zod (^3.25.0)
 *   @vercel/blob -> @vercel/oidc -> @vercel/cli-config -> zod (4.1.11)
 * Both are forced to >= 4.6.6 via npm `overrides` in package.json. These
 * tests fail if a vulnerable zod ever re-enters a production dependency
 * path, or if the overrides are dropped.
 */

const PATCHED_VERSION = "4.6.6";

function isAtLeast(version: string, minimum: string): boolean {
  const a = version.split(".").map(Number);
  const b = minimum.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return true;
}

type LockfilePackage = {
  version?: string;
  dev?: boolean;
  dependencies?: Record<string, string>;
};

function readLockfile(): {
  packages: Record<string, LockfilePackage>;
} {
  const lockfile = path.resolve(__dirname, "../../package-lock.json");
  return JSON.parse(readFileSync(lockfile, "utf8"));
}

function readPackageJson(): {
  dependencies: Record<string, string>;
  overrides?: Record<string, unknown>;
} {
  const pkg = path.resolve(__dirname, "../../package.json");
  return JSON.parse(readFileSync(pkg, "utf8"));
}

describe("dependency security (issue #12, GHSA-mrhx-c7xc-m3w5)", () => {
  it("ships no zod older than 4.6.6 on any production dependency path", () => {
    const { packages } = readLockfile();

    const zodEntries = Object.entries(packages).filter(([key]) =>
      /(^|\/)node_modules\/zod$/.test(key),
    );
    // The audit fix must not have been "achieved" by removing the libraries.
    expect(zodEntries.length).toBeGreaterThan(0);

    const vulnerable = zodEntries
      .filter(([, entry]) => !entry.dev)
      .filter(
        ([, entry]) =>
          !entry.version || !isAtLeast(entry.version, PATCHED_VERSION),
      );

    expect(vulnerable).toEqual([]);
  });

  it("keeps exactly one production zod in the tree (deduped, patched)", () => {
    const { packages } = readLockfile();
    const prodZodEntries = Object.entries(packages).filter(
      ([key, entry]) =>
        /(^|\/)node_modules\/zod$/.test(key) && !entry.dev,
    );
    expect(prodZodEntries).toHaveLength(1);
    expect(prodZodEntries[0][0]).toBe("node_modules/zod");
    expect(isAtLeast(prodZodEntries[0][1].version!, PATCHED_VERSION)).toBe(
      true,
    );
  });

  it("keeps the npm overrides that pin zod to the patched release", () => {
    const pkg = readPackageJson();
    const overrides = pkg.overrides as
      | { inngest?: { zod?: string }; "@vercel/cli-config"?: { zod?: string } }
      | undefined;

    expect(overrides?.inngest?.zod).toBe("^4.6.6");
    expect(overrides?.["@vercel/cli-config"]?.zod).toBe("^4.6.6");
  });

  it("keeps the two affected production dependencies installed", () => {
    const { dependencies } = readPackageJson();
    expect(dependencies.inngest).toBeDefined();
    expect(dependencies["@vercel/blob"]).toBeDefined();
  });
});
