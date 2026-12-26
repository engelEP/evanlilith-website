import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";
import { locales } from "@/i18n/config";
import { exportContent } from "@/server/content/export-content";
import { importContent } from "@/server/content/import-content";
import { seedContent } from "@/server/content/seed-content";
import { createPrismaClient } from "@/server/db/create-client";
import { localStorage } from "@/server/storage/local-storage";

import { startLocalPostgres } from "../../scripts/lib/local-postgres";
import { runPrisma } from "../../scripts/lib/prisma-cli";

vi.mock("server-only", () => ({}));
// Outside of Next.js there is no cache to read through.
vi.mock("next/cache", () => ({ unstable_cache: <T>(read: T) => read }));

const repositoryPhotos = localStorage("public/images");

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let folder = "";
const clients: PrismaClient[] = [];

async function migratedDatabase(name: string) {
  await postgres.createDatabase(name);

  const url = postgres.url(name);

  expect(runPrisma(["migrate", "deploy"], url, { quiet: true })).toBe(0);

  const db = createPrismaClient(url);

  clients.push(db);

  return db;
}

/** The accessors, as a build with these variables would load them. */
async function accessors(database?: string) {
  vi.resetModules();
  vi.stubEnv("DATABASE_URL", database ? postgres.url(database) : "");
  vi.stubEnv("STORAGE_PUBLIC_URL", "");

  await globalThis.prismaClient?.$disconnect();
  globalThis.prismaClient = undefined;

  return {
    ...(await import("@/data/products")),
    ...(await import("@/data/categories")),
    ...(await import("@/data/gallery")),
    ...(await import("@/data/settings")),
  };
}

async function readAll(database?: string) {
  const data = await accessors(database);

  return Promise.all(
    locales.map(async (locale) => ({
      products: await data.getFeaturedProducts(locale),
      categories: await data.getCategories(locale),
      gallery: await data.getGalleryItems(locale),
      settings: await data.getSiteSettings(locale),
    })),
  );
}

describe("content in Postgres", () => {
  let source: PrismaClient;

  beforeAll(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "evanlilith-content-"));
    postgres = await startLocalPostgres();
    source = await migratedDatabase("source");
    await seedContent(source);
  });

  afterAll(async () => {
    await globalThis.prismaClient?.$disconnect();
    await Promise.all(clients.map((client) => client.$disconnect()));
    await postgres?.stop();
    await rm(folder, { recursive: true, force: true });
  });

  it("reads the same as the repository, in both languages", async () => {
    expect(await readAll("source")).toEqual(await readAll());
  });

  it("protects every table with row level security", async () => {
    const db = await migratedDatabase("rls");
    const open = await db.$queryRaw`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public' AND NOT rowsecurity`;

    expect(open).toEqual([]);
  });

  it("refuses to seed twice", async () => {
    await expect(seedContent(source)).rejects.toThrow("already has products");
  });

  it("shows only published and featured products, with their price", async () => {
    const hide = (slug: string, data: object) =>
      source.product.update({ where: { slug }, data });

    await hide("butterfly", { status: "DRAFT", imageId: null, nameEn: "" });
    await hide("raised-lily", { status: "ARCHIVED" });
    await hide("yellow-tulips", { featured: false });
    await hide("cherry-blossom", {
      priceAmount: "12.50",
      priceCurrency: "USD",
    });

    const data = await accessors("source");
    const products = await data.getFeaturedProducts("es");

    expect(products.map(({ id }) => id)).toEqual([
      "cherry-blossom",
      "water-lily-pond",
      "forest-path",
      "golden-rose",
      "rose-garden",
    ]);
    expect(products[0]?.price).toEqual({ amount: 12.5, currency: "USD" });
  });

  it("fails on a published product without a photo", async () => {
    const where = { slug: "forest-path" };
    const { imageId } = await source.product.findUniqueOrThrow({ where });

    await source.product.update({ where, data: { imageId: null } });

    const data = await accessors("source");

    await expect(data.getFeaturedProducts("es")).rejects.toThrow(
      "missing: image",
    );
    await source.product.update({ where, data: { imageId } });
  });

  it("moves everything to another database", async () => {
    await source.siteSettings.create({
      data: {
        id: 1,
        whatsappNumber: "10000000000",
        heroTitleEs: "Título",
        heroTitleEn: "Title",
        heroTextEs: "Texto",
        heroTextEn: "Text",
        aboutTextEs: "Sobre",
        aboutTextEn: "About",
      },
    });

    const first = path.join(folder, "first");
    const second = path.join(folder, "second");
    const photos = localStorage(path.join(folder, "bucket"));
    const exported = await exportContent(source, repositoryPhotos, first);
    const target = await migratedDatabase("target");

    await importContent(target, photos, first);
    await exportContent(target, photos, second);

    // Ids, order, statuses, prices, dates and the checksum of every photo.
    expect(await readFile(path.join(second, "content.json"), "utf8")).toBe(
      await readFile(path.join(first, "content.json"), "utf8"),
    );
    expect(exported.products.map(({ status }) => status)).toContain("ARCHIVED");
    expect(await readAll("target")).toEqual(await readAll("source"));
    await expect(importContent(target, photos, first)).rejects.toThrow(
      "already has content",
    );
  });

  it("refuses an export with a path that leaves its folder", async () => {
    const copy = path.join(folder, "tampered");
    const bucket = localStorage(path.join(folder, "tampered-bucket"));
    const content = await exportContent(source, repositoryPhotos, copy);
    const [image] = content.images;
    const empty = await migratedDatabase("empty");

    if (image) {
      image.path = "../../outside.jpg";
    }

    await writeFile(path.join(copy, "content.json"), JSON.stringify(content));

    await expect(importContent(empty, bucket, copy)).rejects.toThrow(
      "Unsafe photo path",
    );
    expect(await empty.image.count()).toBe(0);
  });

  it("refuses an export with a photo that was changed", async () => {
    const copy = path.join(folder, "damaged");
    const bucket = localStorage(path.join(folder, "damaged-bucket"));
    const content = await exportContent(source, repositoryPhotos, copy);
    const [image] = content.images;
    const empty = await migratedDatabase("untouched");

    await writeFile(path.join(copy, "photos", image?.path ?? ""), "damaged");

    await expect(importContent(empty, bucket, copy)).rejects.toThrow(
      "does not match",
    );
    expect(await empty.image.count()).toBe(0);
  });

  // A silent failure here would let `check:migrations` pass without checking.
  it("reports a local Postgres that cannot start", async () => {
    const port = Number(new URL(postgres.url()).port);

    await expect(startLocalPostgres({ port })).rejects.toThrow("did not start");
  });
});
