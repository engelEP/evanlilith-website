import { createHmac } from "node:crypto";
import { readdirSync } from "node:fs";
import { createServer, type IncomingMessage, type Server } from "node:http";
import path from "node:path";

import {
  exportJWK,
  exportSPKI,
  generateKeyPair,
  type JWTPayload,
  SignJWT,
  UnsecuredJWT,
} from "jose";
import sharp from "sharp";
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
  categoryListResponse,
  categoryResponse,
  FEATURED_MAX,
  type ImageResponse,
  imageListResponse,
  imagePageResponse,
  imageResponse,
  type ProductListResponse,
  productPageResponse,
  productListResponse,
  type ProductResponse,
  productResponse,
  settingsResponse,
  uploadResponse,
} from "@/contracts/admin-v1";
import type { PrismaClient } from "@/generated/prisma/client";
import { seedContent } from "@/server/content/seed-content";
import { createPrismaClient } from "@/server/db/create-client";

import { startLocalPostgres } from "../../scripts/lib/local-postgres";
import { runPrisma } from "../../scripts/lib/prisma-cli";

const revalidateTag = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidateTag,
  unstable_cache: <T>(read: T) => read,
}));
vi.mock("next/server", () => ({ after: vi.fn() }));

const API_FOLDER = "src/app/api/admin";
const ADMIN_ID = "123e4567-e89b-42d3-a456-426614174000";
const OTHER_ID = "923e4567-e89b-42d3-a456-426614174999";
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";
const PASSWORD = "postgres";
const PHOTOS_URL = "https://photos.example/site-images";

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
  const handler = (await handlers(`v1/${route}`))[method];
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

async function featured(): Promise<ProductListResponse["products"]> {
  const response = await call("GET", "products/featured");

  return productListResponse.parse(await response.json()).products;
}

async function errorOf(response: Response) {
  return { status: response.status, ...(await response.json()).error };
}

const OBJECTS = "/storage/v1/object/site-images/";
const SIGNED = "/storage/v1/object/upload/sign/site-images/";
const SECRET_KEY = "sb_secret_hunter2";

/** What the pretend bucket holds. */
const files = new Map<string, Buffer>();
let storageWorks = true;

/** The part of Supabase Storage that the API and the app use. */
function bucket(
  request: IncomingMessage,
  url: string,
  body: Buffer,
  answer: (status: number, body: string | Buffer) => void,
) {
  const withKey = request.headers.apikey === SECRET_KEY;

  if (!storageWorks) {
    return answer(500, `failed with ${String(request.headers.apikey)}`);
  }

  if (url.startsWith(SIGNED)) {
    const [file = "", query] = url.slice(SIGNED.length).split("?");

    if (request.method === "POST" && withKey) {
      return answer(
        200,
        JSON.stringify({
          url: `/object/upload/sign/site-images/${file}?token=once`,
        }),
      );
    }

    if (request.method === "PUT" && query === "token=once") {
      files.set(file, body);

      return answer(200, "{}");
    }

    return answer(403, "refused");
  }

  const file = url.slice(OBJECTS.length);

  if (!withKey) {
    return answer(403, "refused");
  }

  if (request.method === "POST") {
    files.set(file, body);

    return answer(200, "{}");
  }

  const stored = files.get(file);

  if (!stored) {
    return answer(400, "not found");
  }

  if (request.method === "DELETE") {
    files.delete(file);
  }

  return answer(200, stored);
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
      const chunks: Buffer[] = [];

      request.on("data", (chunk: Buffer) => chunks.push(chunk));
      request.on("end", () => {
        const url = request.url ?? "";
        const answer = (status: number, body: string | Buffer) => {
          response.statusCode = status;
          response.end(body);
        };

        if (url === "/auth/v1/.well-known/jwks.json") {
          return answer(authWorks ? 200 : 500, JSON.stringify({ keys: [jwk] }));
        }

        return bucket(request, url, Buffer.concat(chunks), answer);
      });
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
    vi.stubEnv("DATABASE_URL", postgres.url());
    vi.stubEnv("SUPABASE_URL", authUrl);
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubEnv("ADMIN_USER_ID", ADMIN_ID);
    vi.stubEnv("SUPABASE_SECRET_KEY", SECRET_KEY);
    vi.stubEnv("STORAGE_PUBLIC_URL", PHOTOS_URL);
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
            new Request(`https://site.example/api/admin/${route}`, { method }),
            { params: Promise.resolve({ id: UNKNOWN_ID }) },
          );

          expect(response.headers.get("cache-control")).toBe("no-store");

          if (response.status !== 401) {
            open.push(`${method} ${route}`);
          }
        }
      }

      expect(routes.length).toBeGreaterThanOrEqual(13);
      expect(open).toEqual(["GET v1/config"]);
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
      vi.stubEnv("DATABASE_URL", "");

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
    it("are listed by status, and the featured ones in order", async () => {
      expect(await list()).toHaveLength(8);
      expect((await featured())[0]).toMatchObject({
        slug: "butterfly",
        status: "PUBLISHED",
        image: {
          url: `${PHOTOS_URL}/nail-butterfly.jpg`,
          thumbnailUrl: expect.stringMatching(
            /\/_next\/image\?url=https%3A%2F%2Fphotos\.example%2F.+&w=384&q=75$/,
          ),
        },
      });
      expect(await list("?status=DRAFT")).toEqual([]);

      for (const query of ["?status=x", "?limit=0", "?limit=61", "?cursor=x"]) {
        expect((await call("GET", "products", { query })).status).toBe(400);
      }
    });

    it("come in pages, without repeating or missing any", async () => {
      const ids: string[] = [];
      let cursor: string | null = null;

      do {
        const query: string = cursor ? `?limit=3&cursor=${cursor}` : "?limit=3";
        const page = productPageResponse.parse(
          await (await call("GET", "products", { query })).json(),
        );

        ids.push(...page.products.map(({ id }) => id));
        cursor = page.nextCursor;
      } while (cursor);

      expect(ids).toHaveLength(8);
      expect(new Set(ids).size).toBe(8);
      expect(ids).toEqual((await list()).map(({ id }) => id));
      expect(await list(`?cursor=${UNKNOWN_ID}`)).toEqual([]);
    });

    it("are found by any of their names, whatever the accents", async () => {
      const { id } = await product(
        await call("POST", "products", {
          body: {
            name: { es: "Balcón 100% Ñandú", en: "Secret balcony" },
            categoryId,
            featured: false,
          },
        }),
      );
      const search = async (text: string, more = "") =>
        (await list(`?search=${encodeURIComponent(text)}${more}`)).map(
          (found) => found.id,
        );

      for (const text of ["BALCON", "ñandu balcón", "secret balcony", "100%"]) {
        expect(await search(text)).toEqual([id]);
      }

      expect(await search("balcon luna")).toEqual([]);
      expect(await search("_____")).toEqual([]);
      expect(await search("' OR 1=1 --")).toEqual([]);
      expect(await search("balcon", "&status=PUBLISHED")).toEqual([]);
      await db.product.delete({ where: { id } });
    });

    it("sent twice with the same id are one", async () => {
      const id = "aaaaaaaa-0000-4000-8000-000000000001";
      const send = (es: string) =>
        call("POST", "products", {
          body: { id, name: { es }, categoryId, featured: false },
        });

      const [first, second] = await Promise.all([send("Una"), send("Una")]);

      expect([first?.status, second?.status]).toEqual([201, 201]);
      expect(await product(await send("Otra"))).toMatchObject({
        id,
        slug: "una",
        name: { es: "Otra" },
      });
      expect(await db.product.count({ where: { id } })).toBe(1);
      await db.product.delete({ where: { id } });
    });

    it("are featured up to the limit, also when sent at once", async () => {
      const created = await Promise.all(
        Array.from({ length: 4 }, () =>
          call("POST", "products", {
            body: { name: { es: "Destacada" }, categoryId, featured: true },
          }),
        ),
      );
      const refused = created.filter(({ status }) => status !== 201);

      expect(refused).toHaveLength(2);

      for (const response of refused) {
        expect(await errorOf(response)).toMatchObject({
          status: 409,
          code: "CONFLICT",
          fields: { featured: "LIMIT" },
        });
      }

      const shown = await featured();
      const last = shown.at(-1);

      expect(shown).toHaveLength(FEATURED_MAX);

      // An archived one gives its place, and has to find another to return.
      const set = (id: string | undefined, body: object) =>
        call("PATCH", "products/[id]", { id, body });
      const extra = await product(
        await call("POST", "products", {
          body: { name: { es: "Extra" }, categoryId, featured: false },
        }),
      );

      expect((await set(extra.id, { featured: true })).status).toBe(409);
      expect((await set(last?.id, { status: "ARCHIVED" })).status).toBe(200);
      expect((await set(extra.id, { featured: true })).status).toBe(200);
      expect((await featured()).at(-1)?.id).toBe(extra.id);
      expect((await set(last?.id, { status: "DRAFT" })).status).toBe(409);
      // One that already has its place can still be edited.
      expect((await set(extra.id, { name: { es: "Extra 2" } })).status).toBe(
        200,
      );

      await db.product.deleteMany({
        where: { nameEs: { in: ["Destacada", "Extra 2"] } },
      });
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
      expect((await list())[0]?.id).toBe(draft.id);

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
            price: { amount: "12.5", currency: "MXN" },
            imageId: image.id,
          },
        }),
      );

      expect(published).toMatchObject({
        slug: "luna-llena",
        status: "PUBLISHED",
        price: { amount: "12.50", currency: "MXN" },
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
              body: { name: { es: "Gemela" }, categoryId, featured: false },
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
      const ids = (await featured()).map(({ id }) => id);
      const reversed = ids.toReversed();
      const response = await call("PUT", "products/order", {
        body: { ids: reversed },
      });

      expect(response.status).toBe(200);
      expect((await featured()).map(({ id }) => id)).toEqual(reversed);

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

      expect((await featured()).map(({ id }) => id)).toEqual(reversed);
    });
  });

  describe("photos", () => {
    const alt = { es: "Uña lila", en: "Lilac nail" };

    /** A phone photo: lying on its side, and with the place it was taken. */
    async function phonePhoto(width = 2400, height = 1920) {
      return sharp({
        create: { width, height, channels: 3, background: "#c8a2f0" },
      })
        .withExif({
          IFD0: { Make: "SecretPhone" },
          IFD3: { GPSLatitudeRef: "N", GPSLatitude: "12/1 6/1 0/1" },
        })
        .withMetadata({ orientation: 6 })
        .jpeg()
        .toBuffer();
    }

    /** As the app does it: ask for an address, then send the file there. */
    async function upload(data: Buffer): Promise<string> {
      const response = await call("POST", "uploads", {
        body: { contentType: "image/jpeg" },
      });
      const { uploadPath, url } = uploadResponse.parse(await response.json());

      expect(url).not.toContain(SECRET_KEY);
      expect(
        (await fetch(url, { method: "PUT", body: new Uint8Array(data) }))
          .status,
      ).toBe(200);

      return uploadPath;
    }

    async function register(uploadPath: string) {
      return call("POST", "images", { body: { uploadPath, alt } });
    }

    beforeEach(() => {
      files.clear();
    });

    it("are redrawn upright, smaller and without metadata", async () => {
      const original = await phonePhoto();

      expect(original.includes("SecretPhone")).toBe(true);

      const uploadPath = await upload(original);
      const response = await register(uploadPath);
      const image: ImageResponse = imageResponse.parse(await response.json());
      const [[name = "", stored = Buffer.alloc(0)] = []] = [...files];
      const metadata = await sharp(stored).metadata();

      expect(response.status).toBe(201);
      expect(image).toMatchObject({ width: 1280, height: 1600, alt });
      expect(image.url).toBe(`${PHOTOS_URL}/${name}`);
      // The original is gone, and with it the place.
      expect(files.size).toBe(1);
      expect(name).toMatch(/^photos\/[\da-f-]{36}\.jpg$/);
      expect(metadata).toMatchObject({
        format: "jpeg",
        width: 1280,
        height: 1600,
      });
      expect(metadata.exif).toBeUndefined();
      expect(metadata.orientation).toBeUndefined();
    });

    it("can be put on a product, and their text edited", async () => {
      const response = await register(await upload(await phonePhoto()));
      const { id, url } = imageResponse.parse(await response.json());
      const updated = await product(
        await call("PATCH", "products/[id]", {
          id: (await list("?status=PUBLISHED"))[0]?.id,
          body: { imageId: id },
        }),
      );

      expect(updated.image?.url).toBe(url);

      const edited = await call("PATCH", "images/[id]", {
        id,
        body: { alt: { es: "Otra", en: "Another" } },
      });

      expect((await edited.json()).alt).toEqual({ es: "Otra", en: "Another" });
      expect(revalidateTag.mock.calls.map(([tag]) => tag)).toEqual(
        expect.arrayContaining(["products", "categories", "gallery"]),
      );

      const empty = await call("PATCH", "images/[id]", {
        id,
        body: { alt: { es: "", en: "x" } },
      });

      expect(empty.status).toBe(400);
      expect(
        (await call("PATCH", "images/[id]", { id: UNKNOWN_ID, body: { alt } }))
          .status,
      ).toBe(404);
    });

    it.each<[string, () => Promise<Buffer> | Buffer]>([
      ["a drawing with scripts", () => Buffer.from("<svg><script/></svg>")],
      ["a cut JPEG", async () => (await phonePhoto()).subarray(0, 300)],
      ["a text called JPEG", () => Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x41])],
      ["a tiny photo", () => phonePhoto(100, 100)],
      ["a file over the limit", () => Buffer.alloc(5 * 1024 * 1024 + 1, 0xff)],
    ])("refuse %s and delete it", async (_case, data) => {
      const before = await db.image.count();
      const response = await register(await upload(await data()));

      expect(await errorOf(response)).toMatchObject({
        status: 400,
        fields: { uploadPath: "INVALID" },
      });
      expect(files.size).toBe(0);
      expect(await db.image.count()).toBe(before);
    });

    it.each([
      "nail-butterfly.jpg",
      "uploads/../photos/x.jpg",
      `photos/${UNKNOWN_ID}.jpg`,
      `uploads/${UNKNOWN_ID}.jpg`,
    ])("cannot be registered from %s", async (uploadPath) => {
      expect((await register(uploadPath)).status).toBe(400);
    });

    it("answer clearly, without the key, when the storage fails", async () => {
      storageWorks = false;

      const response = await call("POST", "uploads", {
        body: { contentType: "image/webp" },
      });

      storageWorks = true;

      expect(await errorOf(response)).toMatchObject({
        status: 503,
        code: "STORAGE_UNAVAILABLE",
      });
      expect(JSON.stringify(logged.mock.calls)).toContain("[key]");
      expect(JSON.stringify(logged.mock.calls)).not.toContain(SECRET_KEY);
    });
  });

  describe("collections", () => {
    async function collections() {
      const response = await call("GET", "categories");

      return categoryListResponse.parse(await response.json()).categories;
    }

    it("are created, edited, ordered and deleted", async () => {
      const [first] = await collections();
      const photos = (await db.image.findMany({ take: 3 })).map(({ id }) => id);
      const send = () =>
        call("POST", "categories", {
          body: {
            id: "bbbbbbbb-0000-4000-8000-000000000001",
            name: { es: "Navidad", en: "Christmas" },
            description: { es: "De fiesta.", en: "Festive." },
            theme: "MIST",
            imageIds: photos.slice(0, 2),
          },
        });
      const before = await collections();
      const created = await send();
      const { id } = categoryResponse.parse(await created.json());

      expect(created.status).toBe(201);
      // The same request again, after a lost answer, makes no second one.
      expect((await send()).status).toBe(201);
      expect(await collections()).toHaveLength(before.length + 1);
      expect(first?.productCount).toBe(
        await db.product.count({ where: { categoryId: first?.id } }),
      );
      expect((await collections()).at(-1)).toMatchObject({
        id,
        slug: "navidad",
      });

      const edited = categoryResponse.parse(
        await (
          await call("PATCH", "categories/[id]", {
            id,
            body: { theme: "PETAL", imageIds: photos.toReversed() },
          })
        ).json(),
      );

      expect(edited).toMatchObject({
        theme: "PETAL",
        name: { es: "Navidad", en: "Christmas" },
      });
      expect(edited.images.map((image) => image.id)).toEqual(
        photos.toReversed(),
      );
      // Products show the name of their collection.
      expect(revalidateTag.mock.calls.slice(-2).map(([tag]) => tag)).toEqual([
        "categories",
        "products",
      ]);

      const ids = (await collections()).map((item) => item.id).toReversed();

      expect(
        (await call("PUT", "categories/order", { body: { ids } })).status,
      ).toBe(200);
      expect((await collections()).map((item) => item.id)).toEqual(ids);

      expect((await call("DELETE", "categories/[id]", { id })).status).toBe(
        200,
      );
      expect((await call("DELETE", "categories/[id]", { id })).status).toBe(
        404,
      );
      expect(
        await errorOf(
          await call("DELETE", "categories/[id]", { id: first?.id }),
        ),
      ).toMatchObject({ status: 409, fields: { id: "IN_USE" } });
    });

    it("are never left incomplete", async () => {
      const [first] = await collections();
      const image = first?.images[0]?.id ?? "";

      for (const body of [
        { name: { es: "Solo" } },
        { imageIds: [] },
        { imageIds: [image, image] },
        { imageIds: [UNKNOWN_ID] },
        { theme: "GOLD" },
      ]) {
        const response = await call("PATCH", "categories/[id]", {
          id: first?.id,
          body,
        });

        expect(response.status).toBe(400);
      }

      expect((await collections())[0]).toEqual(first);
    });
  });

  describe("public catalog", () => {
    const catalog = async (query: string) => {
      const { GET } = await import("@/app/api/products/route");
      const response = await GET(
        new Request(`https://site.example/api/products?${query}`),
      );

      return {
        status: response.status,
        cache: response.headers.get("cache-control"),
        page: response.ok ? await response.json() : undefined,
      };
    };

    it("shows only what is published, without a session", async () => {
      const hidden = await product(
        await call("POST", "products", {
          body: { name: { es: "Secreta" }, categoryId, featured: false },
        }),
      );
      const published = await db.product.count({
        where: { status: "PUBLISHED" },
      });
      const { status, cache, page } = await catalog("locale=en");

      expect(status).toBe(200);
      expect(cache).toContain("s-maxage");
      expect(page.nextCursor).toBeNull();
      expect(page.items).toHaveLength(published);
      expect(page.items[0]).toEqual({
        id: expect.any(String),
        name: expect.any(String),
        image: expect.objectContaining({
          src: expect.stringContaining(PHOTOS_URL),
        }),
      });
      expect((await catalog("locale=es&search=secreta")).page.items).toEqual(
        [],
      );
      await db.product.delete({ where: { id: hidden.id } });
    });

    it("filters by collection and refuses anything else", async () => {
      const { page } = await catalog("locale=es&collection=butterflies");

      expect(page.items).toHaveLength(
        await db.product.count({
          where: { status: "PUBLISHED", category: { slug: "butterflies" } },
        }),
      );
      expect(page.items.length).toBeGreaterThan(0);

      for (const query of [
        "",
        "locale=fr",
        "locale=es&status=DRAFT",
        "locale=es&cursor='",
        `locale=es&search=${"x".repeat(81)}`,
      ]) {
        expect((await catalog(query)).status).toBe(400);
      }

      // Not an id: nothing comes after it.
      expect((await catalog("locale=es&cursor=butterfly")).page.items).toEqual(
        [],
      );
    });
  });

  it("lists the uploaded photos in pages, newest first", async () => {
    const page = async (query: string) =>
      imagePageResponse.parse(
        await (await call("GET", "images", { query })).json(),
      );
    const all = await page("?limit=60");
    const first = await page("?limit=5");
    const second = await page(`?limit=5&cursor=${first.nextCursor}`);

    expect(all.nextCursor).toBeNull();
    expect([...first.images, ...second.images].map(({ id }) => id)).toEqual(
      all.images.slice(0, 10).map(({ id }) => id),
    );
  });

  describe("gallery", () => {
    it("is replaced as a whole, or not at all", async () => {
      const photos = imageListResponse
        .parse(await (await call("GET", "images")).json())
        .images.map(({ id }) => id)
        .slice(0, 4);
      const replaced = await call("PUT", "gallery", {
        body: { imageIds: photos },
      });

      expect(
        imageListResponse
          .parse(await replaced.json())
          .images.map(({ id }) => id),
      ).toEqual(photos);

      const refused = await call("PUT", "gallery", {
        body: { imageIds: [...photos, UNKNOWN_ID] },
      });
      const after = await call("GET", "gallery");

      expect(refused.status).toBe(400);
      expect(imageListResponse.parse(await after.json()).images).toHaveLength(
        4,
      );
    });
  });

  describe("settings", () => {
    async function read() {
      return settingsResponse.parse(
        await (await call("GET", "settings")).json(),
      );
    }

    it("start from what the site shows, and keep it on the first edit", async () => {
      vi.resetModules();
      vi.stubEnv("WHATSAPP_NUMBER", "10000000000");

      const before = await read();

      expect(await db.siteSettings.count()).toBe(0);
      expect(before.contact.whatsappNumber).toBe("10000000000");
      expect(before.texts.heroTitle.es).toContain("Arte floral");

      const response = await call("PATCH", "settings", {
        body: {
          contact: { instagramUrl: "https://instagram.com/example" },
          texts: { aboutText: { es: "Hola", en: "Hello" } },
        },
      });

      expect(await response.json()).toEqual({
        contact: {
          ...before.contact,
          instagramUrl: "https://instagram.com/example",
        },
        texts: { ...before.texts, aboutText: { es: "Hola", en: "Hello" } },
      });

      // From here on the variables no longer count.
      vi.resetModules();
      vi.stubEnv("WHATSAPP_NUMBER", "");
      expect((await read()).contact.whatsappNumber).toBe("10000000000");

      await call("PATCH", "settings", {
        body: { contact: { whatsappNumber: null } },
      });
      expect((await read()).contact.whatsappNumber).toBeNull();
      expect(await db.siteSettings.count()).toBe(1);
    });

    it.each([
      { contact: { instagramUrl: "javascript:alert(1)" } },
      { contact: { facebookUrl: "http://facebook.com/x" } },
      { contact: { whatsappNumber: "+1 000" } },
      { contact: { email: "nobody" } },
      { texts: { heroTitle: { es: "Solo" } } },
      { other: true },
      {},
    ])("refuse %j", async (body) => {
      expect((await call("PATCH", "settings", { body })).status).toBe(400);
    });
  });
});
