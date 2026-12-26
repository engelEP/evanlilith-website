import { expect, it } from "vitest";

import { parseStorageUrl, storageRemotePattern } from "@/lib/storage-url";

it("allows only the photos under the storage address", () => {
  expect(
    storageRemotePattern(
      "https://ref.supabase.co/storage/v1/object/public/site-images/",
    ),
  ).toEqual({
    protocol: "https",
    hostname: "ref.supabase.co",
    port: "",
    pathname: "/storage/v1/object/public/site-images/**",
    search: "",
  });
});

it.each(["http://localhost/photos", "https://user:pass@example.com", "photos"])(
  "refuses %s",
  (value) => {
    expect(() => parseStorageUrl(value)).toThrow("STORAGE_PUBLIC_URL");
  },
);
