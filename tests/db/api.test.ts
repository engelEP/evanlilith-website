import { createHmac } from "node:crypto";
import { readdirSync } from "node:fs";
import { createServer, type Server } from "node:http";
import path from "node:path";

import {
  exportJWK,
  exportSPKI,
  generateKeyPair,
  type JWTPayload,
  SignJWT,
  UnsecuredJWT,
} from "jose";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  type ProductListResponse,
  productListResponse,
  type ProductResponse,
  productResponse,
} from "@/contracts/admin-v1";
import type { PrismaClient } from "@/generated/prisma/client";
import { seedContent } from "@/server/content/seed-content";
import { createPrismaClient } from "@/server/db/create-client";

import { startLocalPostgres } from "../../scripts/lib/local-postgres";
import { runPrisma } from "../../scripts/lib/prisma-cli";

const revalidateTag = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag }));
vi.mock("next/server", () => ({ after: vi.fn() }));

const API_FOLDER = "src/app/api";
const ADMIN_ID = "123e4567-e89b-42d3-a456-426614174000";
const OTHER_ID = "923e4567-e89b-42d3-a456-426614174999";
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";
const PASSWORD = "postgres";

type Handler = (
  request: Request,
  context: { params: Promise<Record<string, string> | undefined> },
) => Promise<Response>;

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let db: PrismaClient;
let auth: Server;
let authUrl = "";
let authWorks = true;
let keys: Awaited<ReturnType<typeof generateKeyPair>>;

/** Every endpoint in the repository, found by its file. */
const routes = readdirSync(API_FOLDER, { recursive: true, encoding: "utf8" })
  .filter((file) => path.basename(file) === "route.ts")
  .map((file) => path.dirname(file).split(path.sep).join("/"));

async function handlers(route: string): Promise<Record<string, Handler>> {
  // Vite cannot list these files by itself: they are several folders deep.
  return import(/* @vite-ignore */ path.resolve(API_FOLDER, route, "route.ts"));
}

async function token(
  claims: JWTPayload = {},
  { key = keys.privateKey, kid = "main", exp = "5m", nbf = "0s" } = {},
) {
  return new SignJWT({ role: "authenticated", ...claims })
    .setProtectedHeader({ alg: "ES256", kid })
    .setSubject(claims.sub ?? ADMIN_ID)
    .setIssuer(claims.iss ?? `${authUrl}/auth/v1`)
    .setAudience(claims.aud ?? "authenticated")
    .setExpirationTime(exp)
    .setNotBefore(nbf)
    .sign(key);
}

/** Drops the connection the handlers keep between requests. */
async function disconnect() {
  await globalThis.prismaClient?.$disconnect();
  globalThis.prismaClient = undefined;
}

interface Call {
  id?: string;
  body?: unknown;
  query?: string;
  headers?: Record<string, string>;
  authorization?: string | null;
}

async function call(method: string, route: string, options: Call = {}) {
  const { id, body, query = "", headers = {} } = options;
  const authorization =
    options.authorization === undefined
      ? `Bearer ${await token()}`
      : options.authorization;
  const handler = (await handlers(`admin/v1/${route}`))[method];
  // Like Next.js, which passes nothing to a route without parameters.
  const params = id === undefined ? undefined : { id };

  if (!handler) {
    throw new Error(`No ${method} in ${route}`);
  }

  return handler(
    new Request(`https://site.example/api/admin/v1/${route}${query}`, {
      method,
      headers: {
        ...(authorization !== null && { authorization }),
        ...(body !== undefined && { "content-type": "application/json" }),
        ...headers,
      },
      body:
        body === undefined || typeof body === "string"
          ? body
          : JSON.stringify(body),
    }),
    { params: Promise.resolve(params) },
  );
}

async function product(response: Response): Promise<ProductResponse> {
  return productResponse.parse(await response.json());
}

async function list(query = ""): Promise<ProductListResponse["products"]> {
  const response = await call("GET", "products", { query });

  return productListResponse.parse(await response.json()).products;
}

async function errorOf(response: Response) {
  return { status: response.status, ...(await response.json()).error };
}

describe("admin API", () => {
  let categoryId = "";
  let logged: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    keys = await generateKeyPair("ES256", { extractable: true });

    const jwk = {
      ...(await exportJWK(keys.publicKey)),
      kid: "main",
      alg: "ES256",
    };

    auth = createServer((request, response) => {
      const found = request.url === "/auth/v1/.well-known/jwks.json";

      response.statusCode = authWorks && found ? 200 : 500;
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify({ keys: [jwk] }));
    });
    await new Promise<void>((done) => auth.listen(0, "127.0.0.1", done));

    const address = auth.address();

    if (address !== null && typeof address === "object") {
      authUrl = `http://127.0.0.1:${address.port}`;
    }

    postgres = await startLocalPostgres();
    expect(
      runPrisma(["migrate", "deploy"], postgres.url(), { quiet: true }),
    ).toBe(0);
    db = createPrismaClient(postgres.url());
    await seedContent(db);
    categoryId = (await db.category.findFirstOrThrow()).id;
  });

  afterAll(async () => {
    await disconnect();
    await db?.$disconnect();
    await postgres?.stop();
    await new Promise((done) => auth.close(done));
  });

  beforeEach(() => {
    revalidateTag.mockClear();
    logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("SITE_URL", "https://site.example");
    vi.stubEnv("CONTENT_SOURCE", "database");
    vi.stubEnv("DATABASE_URL", postgres.url());
    vi.stubEnv("SUPABASE_URL", authUrl);
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubEnv("ADMIN_USER_ID", ADMIN_ID);
  });

  afterEach(() => {
    logged.mockRestore();
  });

  describe("access", () => {
    it("asks every endpoint for a session, except the public one", async () => {
      const open: string[] = [];

      for (const route of routes) {
        for (const [method, handler] of Object.entries(await handlers(route))) {
          const response = await handler(
            new Request(`https://site.example/api/${route}`, { method }),
            { params: Promise.resolve({ id: UNKNOWN_ID }) },
          );

          expect(response.headers.get("cache-control")).toBe("no-store");

          if (response.status !== 401) {
            open.push(`${method} ${route}`);
          }
        }
      }

      expect(routes.length).toBeGreaterThanOrEqual(6);
      expect(open).toEqual(["GET admin/v1/config"]);
    });

    it("shows only public values without a session", async () => {
      const response = await call("GET", "config", { authorization: null });

      expect(await response.json()).toEqual({
        supabaseUrl: authUrl,
        supabasePublishableKey: "sb_publishable_test",
      });
    });

    it("lets the administrator through", async () => {
      const response = await call("GET", "me");

      expect(await response.json()).toEqual({ id: ADMIN_ID });
    });

    it.each<[string, () => Promise<string> | string, number]>([
      ["another scheme", async () => `Basic ${await token()}`, 401],
      [
        "two tokens",
        async () => `Bearer ${await token()} ${await token()}`,
        401,
      ],
      ["garbage", () => "Bearer a.b.c", 401],
      ["an endless token", () => `Bearer ${"a".repeat(9000)}.b.c`, 401],
      [
        "an expired token",
        async () => `Bearer ${await token({}, { exp: "-1m" })}`,
        401,
      ],
      [
        "a token of the future",
        async () => `Bearer ${await token({}, { nbf: "5m" })}`,
        401,
      ],
      [
        "another issuer",
        async () =>
          `Bearer ${await token({ iss: "https://evil.example/auth/v1" })}`,
        401,
      ],
      [
        "another audience",
        async () => `Bearer ${await token({ aud: "anon" })}`,
        401,
      ],
      [
        "the service role",
        async () => `Bearer ${await token({ role: "service_role" })}`,
        401,
      ],
      [
        "an anonymous user",
        async () => `Bearer ${await token({ is_anonymous: true })}`,
        401,
      ],
      [
        "an unknown key",
        async () => `Bearer ${await token({}, { kid: "other" })}`,
        401,
      ],
      [
        "another user of the project",
        async () => `Bearer ${await token({ sub: OTHER_ID })}`,
        403,
      ],
      [
        "a signature of somebody else",
        async () => {
          const { privateKey } = await generateKeyPair("ES256");

          return `Bearer ${await token({}, { key: privateKey })}`;
        },
        401,
      ],
      [
        "no signature",
        () =>
          `Bearer ${new UnsecuredJWT({ role: "authenticated" })
            .setSubject(ADMIN_ID)
            .setIssuer(`${authUrl}/auth/v1`)
            .setAudience("authenticated")
            .setExpirationTime("5m")
            .encode()}`,
        401,
      ],
      [
        "the public key used as a password",
        async () => {
          const [, payload] = (await token()).split(".");
          const header = Buffer.from(
            JSON.stringify({ alg: "HS256", kid: "main" }),
          ).toString("base64url");
          const signature = createHmac(
            "sha256",
            await exportSPKI(keys.publicKey),
          )
            .update(`${header}.${payload}`)
            .digest("base64url");

          return `Bearer ${header}.${payload}.${signature}`;
        },
        401,
      ],
    ])("refuses %s", async (_case, authorization, status) => {
      const response = await call("GET", "products", {
        authorization: await authorization(),
      });

      expect(response.status).toBe(status);
    });

    it("never lets anybody in while the keys cannot be read", async () => {
      vi.resetModules();
      authWorks = false;

      const response = await call("GET", "products");

      authWorks = true;
      vi.resetModules();

      expect(await errorOf(response)).toMatchObject({
        status: 503,
        code: "AUTH_UNAVAILABLE",
      });
    });

    it("is closed when the CMS is not set up", async () => {
      vi.resetModules();
      vi.stubEnv("CONTENT_SOURCE", "static");

      const answers = [
        await call("GET", "config", { authorization: null }),
        await call("GET", "products"),
      ];

      vi.resetModules();

      for (const response of answers) {
        expect(await errorOf(response)).toMatchObject({
          status: 503,
          code: "CMS_DISABLED",
        });
      }
    });
  });

  describe("requests", () => {
    it.each<[string, Call, number, string]>([
      ["malformed JSON", { body: "{" }, 400, "INVALID_JSON"],
      [
        "another type",
        { body: "{}", headers: { "content-type": "text/plain" } },
        415,
        "UNSUPPORTED_MEDIA_TYPE",
      ],
      [
        "a huge body",
        { body: { name: { es: "a".repeat(70_000) } } },
        413,
        "TOO_LARGE",
      ],
      ["nothing", { body: {} }, 400, "VALIDATION_FAILED"],
    ])("refuses %s", async (_case, options, status, code) => {
      expect(
        await errorOf(await call("POST", "products", options)),
      ).toMatchObject({ status, code });
    });

    it("names each wrong field", async () => {
      const response = await call("POST", "products", {
        body: {
          name: { es: "", en: "a".repeat(81) },
          description: { es: "one\ntwo" },
          categoryId: "x",
          price: { amount: "-1", currency: "BTC" },
          status: "PUBLISHED",
        },
      });

      expect((await errorOf(response)).fields).toEqual({
        "name.es": "REQUIRED",
        "name.en": "TOO_LONG",
        "description.es": "INVALID",
        categoryId: "INVALID",
        "price.amount": "INVALID",
        "price.currency": "INVALID",
        status: "UNKNOWN",
      });
    });

    it.each(["not-an-id", UNKNOWN_ID, "1' OR '1'='1"])(
      "answers 404 for the product %s",
      async (id) => {
        const read = await call("GET", "products/[id]", { id });
        const write = await call("PATCH", "products/[id]", {
          id,
          body: { featured: false },
        });

        expect([read.status, write.status]).toEqual([404, 404]);
      },
    );

    it("says nothing about an unexpected failure", async () => {
      vi.resetModules();
      vi.stubEnv(
        "DATABASE_URL",
        `postgresql://postgres:${PASSWORD}-hunter2@127.0.0.1:1/none`,
      );
      await disconnect();

      const authorization = `Bearer ${await token()}`;
      const response = await call("GET", "products", { authorization });
      const text = await response.text();
      const log = JSON.stringify(logged.mock.calls);

      await disconnect();
      vi.resetModules();

      expect(response.status).toBe(500);
      expect(text).toBe(
        '{"error":{"code":"UNEXPECTED","message":"Something went wrong."}}',
      );
      expect(log).toContain("Admin API");
      expect(log).not.toContain("hunter2");
      expect(log).not.toContain(authorization.slice(7));
    });
  });

  describe("products", () => {
    it("are listed in order, by status", async () => {
      expect(await list()).toHaveLength(8);
      expect((await list())[0]).toMatchObject({
        slug: "butterfly",
        status: "PUBLISHED",
        image: { url: "https://site.example/images/nail-butterfly.jpg" },
      });
      expect(await list("?status=DRAFT")).toEqual([]);
      expect(
        (await call("GET", "products", { query: "?status=x" })).status,
      ).toBe(400);
    });

    it("start as a draft and are published once complete", async () => {
      const created = await call("POST", "products", {
        body: { name: { es: " Luna Llena " }, categoryId },
      });
      const draft = await product(created);

      expect(created.status).toBe(201);
      expect(draft).toMatchObject({
        slug: "luna-llena",
        name: { es: "Luna Llena", en: "" },
        status: "DRAFT",
        price: null,
        image: null,
      });
      expect((await list()).at(-1)?.id).toBe(draft.id);

      const early = await call("PATCH", "products/[id]", {
        id: draft.id,
        body: { status: "PUBLISHED", name: { en: "Full moon" } },
      });

      expect(await errorOf(early)).toMatchObject({
        status: 409,
        code: "NOT_PUBLISHABLE",
        fields: {
          "description.es": "REQUIRED",
          "description.en": "REQUIRED",
          image: "REQUIRED",
        },
      });
      // Nothing of a refused change is kept.
      expect(
        (await product(await call("GET", "products/[id]", { id: draft.id })))
          .name.en,
      ).toBe("");

      const image = await db.image.findFirstOrThrow();
      const published = await product(
        await call("PATCH", "products/[id]", {
          id: draft.id,
          body: {
            status: "PUBLISHED",
            name: { en: "Full moon" },
            description: { es: "Una luna.", en: "A moon." },
            price: { amount: "12.5", currency: "NIO" },
            imageId: image.id,
          },
        }),
      );

      expect(published).toMatchObject({
        slug: "luna-llena",
        status: "PUBLISHED",
        price: { amount: "12.50", currency: "NIO" },
      });
      expect(revalidateTag).toHaveBeenLastCalledWith("products", "max");

      const broken = await call("PATCH", "products/[id]", {
        id: draft.id,
        body: { imageId: null },
      });

      expect((await errorOf(broken)).code).toBe("NOT_PUBLISHABLE");

      const archived = await product(
        await call("PATCH", "products/[id]", {
          id: draft.id,
          body: { status: "ARCHIVED", imageId: null, price: null },
        }),
      );

      expect(archived).toMatchObject({
        status: "ARCHIVED",
        image: null,
        price: null,
      });
    });

    it("refuse a collection or a photo that does not exist", async () => {
      const response = await call("POST", "products", {
        body: {
          name: { es: "X" },
          categoryId: UNKNOWN_ID,
          imageId: UNKNOWN_ID,
        },
      });

      expect((await errorOf(response)).fields).toEqual({
        categoryId: "INVALID",
        imageId: "INVALID",
      });
      expect(revalidateTag).not.toHaveBeenCalled();
    });

    it("get their own slug and position when created at once", async () => {
      const created = await Promise.all(
        Array.from({ length: 3 }, async () =>
          product(
            await call("POST", "products", {
              body: { name: { es: "Gemela" }, categoryId },
            }),
          ),
        ),
      );
      const rows = await db.product.findMany({
        where: { id: { in: created.map(({ id }) => id) } },
      });

      expect(created.map(({ slug }) => slug).sort()).toEqual([
        "gemela",
        "gemela-2",
        "gemela-3",
      ]);
      expect(new Set(rows.map(({ position }) => position)).size).toBe(3);
    });

    it("are reordered with the complete list only", async () => {
      const ids = (await list()).map(({ id }) => id);
      const reversed = ids.toReversed();
      const response = await call("PUT", "products/order", {
        body: { ids: reversed },
      });

      expect(response.status).toBe(200);
      expect((await list()).map(({ id }) => id)).toEqual(reversed);

      for (const wrong of [
        ids.slice(1),
        [...ids, UNKNOWN_ID],
        [...ids.slice(1), ids[1]],
      ]) {
        const refused = await call("PUT", "products/order", {
          body: { ids: wrong },
        });

        expect(refused.status).toBe(409);
      }

      expect((await list()).map(({ id }) => id)).toEqual(reversed);
    });
  });
});
