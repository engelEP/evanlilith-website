/**
 * The database did not answer: it is down, paused or refuses the connection.
 * Different from a row with missing data, which is a mistake to fix.
 */
export class DatabaseUnavailableError extends Error {}

/* A table or a column is missing: the migrations were not applied. */
const SCHEMA_ERRORS: readonly unknown[] = ["P2021", "P2022"];

export function isSchemaError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    SCHEMA_ERRORS.includes(error.code)
  );
}
