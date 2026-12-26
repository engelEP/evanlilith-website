/**
 * Limits for moving all the content at once. `maxWait` includes opening the
 * connection, and its default of 2 s is too short for a distant database.
 */
export const BULK_TRANSACTION = { maxWait: 15_000, timeout: 60_000 } as const;
