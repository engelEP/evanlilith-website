import { describe, expect, it } from "vitest";

import { describeDatabaseUrl, redactError } from "@/lib/database-url";

const REMOTE = "postgresql://postgres.ref:s%40cret@pooler.example.com:6543/db";

describe("database addresses", () => {
  it("describes the target without credentials", () => {
    expect(describeDatabaseUrl(REMOTE)).toEqual({
      host: "pooler.example.com:6543",
      database: "db",
      isLocal: false,
    });
    expect(
      describeDatabaseUrl("postgres://u@localhost/db?host=db.example.com")
        .isLocal,
    ).toBe(false);
  });

  it("removes credentials from errors", () => {
    const message = redactError(new Error(`${REMOTE} rejected s@cret`), REMOTE);

    expect(message).not.toContain("s@cret");
    expect(message).not.toContain("s%40cret");
  });
});
