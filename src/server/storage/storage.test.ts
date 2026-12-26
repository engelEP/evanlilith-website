import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { createServer, type IncomingHttpHeaders } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { localStorage } from "@/server/storage/local-storage";
import { supabaseStorage } from "@/server/storage/supabase-storage";

vi.mock("server-only", () => ({}));

const KEY = "sb_secret_test";

describe("Supabase storage, against a stub", () => {
  const requests: {
    line: string;
    headers: IncomingHttpHeaders;
    body: string;
  }[] = [];
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];

    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      requests.push({
        line: `${request.method} ${request.url}`,
        headers: request.headers,
        body: Buffer.concat(chunks).toString(),
      });
      response.statusCode = request.url?.endsWith("missing.jpg") ? 404 : 200;
      response.end(response.statusCode === 404 ? `no ${KEY}` : "stored");
    });
  });
  let url = "";

  beforeAll(async () => {
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    const address = server.address();

    if (address !== null && typeof address === "object") {
      url = `http://127.0.0.1:${address.port}`;
    }
  });

  afterAll(async () => {
    await new Promise((done) => server.close(done));
  });

  it("uploads and downloads with the key in `apikey` only", async () => {
    const storage = supabaseStorage(url, KEY);

    await storage.write("new/nail.jpg", Buffer.from("photo"));
    expect((await storage.read("new/nail.jpg")).toString()).toBe("stored");

    const [upload, download] = requests;

    expect(upload?.line).toBe(
      "POST /storage/v1/object/site-images/new/nail.jpg",
    );
    expect(upload?.body).toBe("photo");
    expect(upload?.headers).toMatchObject({
      apikey: KEY,
      "content-type": "image/jpeg",
      "x-upsert": "true",
    });
    expect(download?.line).toBe(
      "GET /storage/v1/object/site-images/new/nail.jpg",
    );
    expect(download?.headers.authorization).toBeUndefined();
  });

  it("fails without repeating the key", async () => {
    await expect(supabaseStorage(url, KEY).read("missing.jpg")).rejects.toThrow(
      /404.*\[key\]/,
    );
  });

  it("refuses paths that leave the bucket, and plain HTTP", async () => {
    const storage = supabaseStorage(url, KEY);
    const before = requests.length;

    for (const bad of ["../secret.jpg", "/etc/passwd", "a/../../b.jpg"]) {
      await expect(storage.read(bad)).rejects.toThrow("Unsafe photo path");
    }

    expect(requests).toHaveLength(before);
    expect(() => supabaseStorage("http://example.com", KEY)).toThrow("https");
  });
});

describe("local storage", () => {
  let folder = "";

  beforeAll(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "evanlilith-storage-"));
    await mkdir(path.join(folder, "photos"));
    await writeFile(path.join(folder, "secret"), "secret");
    await symlink(folder, path.join(folder, "photos", "link"));
  });

  afterAll(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  it("stays inside its folder, also through links", async () => {
    const storage = localStorage(path.join(folder, "photos"));

    await expect(storage.read("../secret")).rejects.toThrow("Unsafe");
    await expect(storage.read("link/secret")).rejects.toThrow("outside");
    await expect(
      storage.write("link/new.jpg", Buffer.from("x")),
    ).rejects.toThrow("outside");
  });

  it("never replaces a different file", async () => {
    const storage = localStorage(path.join(folder, "photos"));

    await storage.write("a/nail.jpg", Buffer.from("one"));
    await storage.write("a/nail.jpg", Buffer.from("one"));
    await expect(
      storage.write("a/nail.jpg", Buffer.from("two")),
    ).rejects.toThrow("different file");
  });
});
