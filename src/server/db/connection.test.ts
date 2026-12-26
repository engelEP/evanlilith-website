import { expect, it } from "vitest";

import { connectionOptions } from "@/server/db/connection";

const REMOTE = "postgresql://postgres.ref:s%40cret@pooler.example.com:6543/db";
const LOCAL = "postgresql://postgres:postgres@127.0.0.1:54329/postgres";

it("verifies the certificate of remote databases", () => {
  expect(connectionOptions(REMOTE).ssl).toEqual({ rejectUnauthorized: true });

  const withAuthority = connectionOptions(`${REMOTE}?sslmode=require`, "PEM");

  expect(withAuthority.ssl).toEqual({ ca: "PEM", rejectUnauthorized: true });
  expect(withAuthority.connectionString).not.toContain("sslmode");
});

it("connects to a local database without TLS, even with an authority set", () => {
  expect(connectionOptions(LOCAL).ssl).toBeUndefined();
  expect(connectionOptions(LOCAL, "PEM").ssl).toBeUndefined();
});
