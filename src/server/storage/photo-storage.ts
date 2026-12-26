/** Where the photo files live. Paths are the ones the database stores. */
export interface PhotoStorage {
  /** For the messages of the commands. Never holds credentials. */
  description: string;
  isLocal: boolean;
  read(path: string): Promise<Buffer>;
  write(path: string, data: Uint8Array): Promise<void>;
}

/* Every segment starts with a letter or a digit, so `..` cannot appear. */
const PHOTO_PATH =
  /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;

export function isPhotoPath(value: string): boolean {
  return PHOTO_PATH.test(value);
}

export function assertPhotoPath(value: string): void {
  if (!isPhotoPath(value)) {
    throw new Error(`Unsafe photo path: ${JSON.stringify(value)}`);
  }
}
