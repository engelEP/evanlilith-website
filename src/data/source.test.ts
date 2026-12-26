import { beforeEach, describe, expect, it, vi } from "vitest";

const retry = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: () => retry }));

const BUILD = "phase-production-build";
const REPOSITORY = ["repository"];

async function read(
  failure: "none" | "unavailable" | "data",
  { fallback = "static", phase = BUILD } = {},
) {
  vi.resetModules();
  vi.stubEnv("CONTENT_SOURCE", "database");
  vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:1/site");
  vi.stubEnv("CONTENT_FALLBACK", fallback);
  vi.stubEnv("NEXT_PHASE", phase);

  const { fromSource } = await import("@/data/source");
  const { DatabaseUnavailableError } = await import("@/data/unavailable");

  return fromSource(REPOSITORY, async () => {
    if (failure === "none") {
      return ["database"];
    }

    throw failure === "unavailable"
      ? new DatabaseUnavailableError("down")
      : new Error("incomplete row");
  });
}

describe("the fallback", () => {
  beforeEach(() => {
    retry.mockClear();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  it("is used by a build without a database, which tries again soon", async () => {
    expect((await read("unavailable")).records).toBe(REPOSITORY);
    expect(retry).toHaveBeenCalledOnce();
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it("is not used while the database answers", async () => {
    expect((await read("none")).records).toEqual(["database"]);
    expect(retry).not.toHaveBeenCalled();
  });

  it("never replaces a page that is already published", async () => {
    await expect(read("unavailable", { phase: "" })).rejects.toThrow("down");
  });

  it("does not hide wrong data, and has to be asked for", async () => {
    await expect(read("data")).rejects.toThrow("incomplete row");
    await expect(read("unavailable", { fallback: "" })).rejects.toThrow("down");
  });
});
