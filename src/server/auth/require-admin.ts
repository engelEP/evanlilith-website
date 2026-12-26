import "server-only";

import { createRemoteJWKSet, errors, jwtVerify } from "jose";

import type { CmsSettings } from "@/config/env";
import { ERROR_CODES } from "@/contracts/admin-v1";
import { ApiError } from "@/server/http/api-error";

/* Signing keys of Supabase. Never HS256: its secret could sign tokens too. */
const ALGORITHMS = ["ES256", "RS256"];
/** Both the audience and the role of a signed-in user. */
const AUTHENTICATED = "authenticated";
const CLOCK_TOLERANCE_S = 5;
const TOKEN_MAX_LENGTH = 8192;
const BEARER = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i;

type KeySet = ReturnType<typeof createRemoteJWKSet>;

/** Kept between requests: it caches the keys and looks for new ones. */
const keySets = new Map<string, KeySet>();

function keySetOf(issuer: string): KeySet {
  const known = keySets.get(issuer);

  if (known) {
    return known;
  }

  const created = createRemoteJWKSet(
    new URL(`${issuer}/.well-known/jwks.json`),
  );

  keySets.set(issuer, created);

  return created;
}

/* What `jose` throws when the token is at fault. Anything else is an outage. */
const TOKEN_ERRORS = [
  errors.JWTExpired,
  errors.JWTClaimValidationFailed,
  errors.JWTInvalid,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JWKSNoMatchingKey,
  errors.JWKSMultipleMatchingKeys,
  errors.JOSEAlgNotAllowed,
  errors.JOSENotSupported,
];

function unauthenticated(): ApiError {
  return new ApiError(ERROR_CODES.unauthenticated, "Sign in to continue.");
}

/**
 * Lets through only the one administrator. A valid session is not enough: it
 * proves that somebody has an account, not who they are.
 */
export async function requireAdmin(
  request: Request,
  { supabaseUrl, adminUserId }: CmsSettings,
): Promise<string> {
  const header = request.headers.get("authorization") ?? "";
  const token =
    header.length <= TOKEN_MAX_LENGTH ? BEARER.exec(header)?.[1] : undefined;

  if (!token) {
    throw unauthenticated();
  }

  const issuer = `${supabaseUrl}/auth/v1`;
  let payload;

  try {
    ({ payload } = await jwtVerify(token, keySetOf(issuer), {
      algorithms: ALGORITHMS,
      issuer,
      audience: AUTHENTICATED,
      clockTolerance: CLOCK_TOLERANCE_S,
      requiredClaims: ["exp", "sub"],
    }));
  } catch (error) {
    if (TOKEN_ERRORS.some((type) => error instanceof type)) {
      throw unauthenticated();
    }

    throw new ApiError(
      ERROR_CODES.authUnavailable,
      "The session cannot be checked right now.",
    );
  }

  if (payload.role !== AUTHENTICATED || payload.is_anonymous === true) {
    throw unauthenticated();
  }

  if (payload.sub !== adminUserId) {
    throw new ApiError(ERROR_CODES.forbidden, "This account cannot edit.");
  }

  return payload.sub;
}
