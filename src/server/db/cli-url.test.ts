import { expect, it } from "vitest";

import { verifiedCliUrl } from "@/server/db/cli-url";

it("verifies the server and keeps the rest of the address", () => {
  const url = new URL(
    verifiedCliUrl(
      "postgresql://user:p%40ss@db.example.com:5432/postgres?sslaccept=accept_invalid_certs",
      "/tmp/ca.pem",
    ),
  );

  expect(url.password).toBe("p%40ss");
  expect(url.host).toBe("db.example.com:5432");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    sslaccept: "strict",
    sslmode: "require",
    sslcert: "/tmp/ca.pem",
  });
});
