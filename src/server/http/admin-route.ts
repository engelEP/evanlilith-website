import "server-only";

import { z } from "zod";

import { type CmsSettings, env } from "@/config/env";
import { ERROR_CODES, FIELD_CODES, type FieldCode } from "@/contracts/admin-v1";
import { redactError } from "@/lib/database-url";
import { requireAdmin } from "@/server/auth/require-admin";
import { ApiError } from "@/server/http/api-error";

const BODY_MAX_BYTES = 64 * 1024;

/** Methods whose input is the query, as they have no body. */
const QUERY_METHODS = ["GET", "DELETE"];

/** For endpoints that take nothing. */
export const NO_INPUT = z.strictObject({});

interface RouteContext {
  /** Empty in the routes without an `[id]`, whatever the types of Next.js say. */
  params: Promise<Record<string, string | string[] | undefined> | undefined>;
}

interface HandlerInput<Body> {
  body: Body;
  /** The `[id]` of the path, already checked. */
  id: string;
  request: Request;
  cms: CmsSettings;
}

interface RouteOptions<Body> {
  /** Answers without a session. Only for what anybody may read. */
  isPublic?: true;
  /** What the request must carry: the body, or the query without one. */
  input: z.ZodType<Body>;
  status?: number;
  handle: (input: HandlerInput<Body>) => Promise<object> | object;
}

function fieldCode(issue: z.core.$ZodIssue): FieldCode {
  if (issue.code === "too_big") {
    return FIELD_CODES.tooLong;
  }

  const isMissing =
    (issue.code === "invalid_type" && issue.input === undefined) ||
    issue.code === "too_small";

  return isMissing ? FIELD_CODES.required : FIELD_CODES.invalid;
}

function validate<Body>(schema: z.ZodType<Body>, value: unknown): Body {
  const result = schema.safeParse(value, { reportInput: true });

  if (result.success) {
    return result.data;
  }

  const fields: Record<string, FieldCode> = {};

  for (const issue of result.error.issues) {
    if (issue.code === "unrecognized_keys") {
      for (const key of issue.keys) {
        fields[[...issue.path, key].join(".")] = FIELD_CODES.unknown;
      }
    } else if (issue.path.length > 0) {
      fields[issue.path.join(".")] ??= fieldCode(issue);
    }
  }

  throw new ApiError(
    ERROR_CODES.validationFailed,
    "Some fields are not valid.",
    fields,
  );
}

/** Reads the body without ever holding more than the limit. */
async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get("content-type")?.split(";")[0]?.trim();

  if (type?.toLowerCase() !== "application/json") {
    throw new ApiError(ERROR_CODES.unsupportedMediaType, "Send JSON.");
  }

  const chunks: Uint8Array[] = [];
  let size = 0;

  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;

    if (size > BODY_MAX_BYTES) {
      throw new ApiError(ERROR_CODES.tooLarge, "The request is too large.");
    }

    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ApiError(ERROR_CODES.invalidJson, "The body is not valid JSON.");
  }
}

function respond(body: object, status: number): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  // The client gets no detail, and the log no credentials.
  console.error("Admin API:", redactError(error, env.databaseUrl ?? ""));

  return new ApiError(ERROR_CODES.unexpected, "Something went wrong.");
}

/**
 * The only way to write an endpoint of the admin API. Every step before
 * `handle` runs in this order, so a handler cannot forget the session.
 */
export function adminRoute<Body>({
  isPublic,
  input,
  status = 200,
  handle,
}: RouteOptions<Body>) {
  return async (request: Request, context: RouteContext): Promise<Response> => {
    try {
      const { cms } = env;

      if (!cms) {
        throw new ApiError(ERROR_CODES.cmsDisabled, "The CMS is not set up.");
      }

      if (!isPublic) {
        await requireAdmin(request, cms);
      }

      const { id = "" } = (await context.params) ?? {};

      if (typeof id !== "string" || (id && !z.guid().safeParse(id).success)) {
        throw new ApiError(ERROR_CODES.notFound, "Not found.");
      }

      const raw = QUERY_METHODS.includes(request.method)
        ? Object.fromEntries(new URL(request.url).searchParams)
        : await readJson(request);

      return respond(
        await handle({ body: validate(input, raw), id, request, cms }),
        status,
      );
    } catch (error) {
      const apiError = toApiError(error);

      return respond(apiError.toResponse(), apiError.status);
    }
  };
}
