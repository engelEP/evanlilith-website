import "server-only";

import { lstat, mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  assertPhotoPath,
  type PhotoStorage,
} from "@/server/storage/photo-storage";

/** A path below `root`, also after following symbolic links. */
async function assertInside(root: string, target: string): Promise<void> {
  const relative = path.relative(await realpath(root), await realpath(target));

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Photo outside of its folder: ${target}`);
  }
}

async function exists(file: string): Promise<boolean> {
  return lstat(file).then(
    () => true,
    () => false,
  );
}

export function localStorage(root: string): PhotoStorage {
  return {
    description: `folder ${root}`,
    isLocal: true,
    async read(photo) {
      assertPhotoPath(photo);
      const file = path.join(root, photo);

      await assertInside(root, file);

      return readFile(file);
    },
    /** Never replaces a file that holds something else. */
    async write(photo, data) {
      assertPhotoPath(photo);
      const file = path.join(root, photo);
      let folder = root;

      await mkdir(root, { recursive: true });

      // One level at a time, so a link is caught before anything is created.
      for (const segment of photo.split("/").slice(0, -1)) {
        folder = path.join(folder, segment);
        await mkdir(folder, { recursive: true });
        await assertInside(root, folder);
      }

      if (await exists(file)) {
        await assertInside(root, file);

        if (!(await readFile(file)).equals(data)) {
          throw new Error(`A different file already exists: ${file}`);
        }

        return;
      }

      await writeFile(file, data, { flag: "wx" });
    },
  };
}
