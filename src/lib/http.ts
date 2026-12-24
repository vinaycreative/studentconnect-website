import { z } from "zod";
import { assertServerRuntime, getServerEnv } from "./env.ts";

const errorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

const dataEnvelopeSchema = z.object({
  data: z.unknown(),
});

const healthPayloadSchema = z.object({
  status: z.literal("ok"),
});

export class BackendApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly requestId: string | null;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    details?: unknown;
    requestId?: string | null;
  }) {
    super(params.message);
    this.name = "BackendApiError";
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
    this.requestId = params.requestId ?? null;
  }
}

export interface BackendRequestOptions<T> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, string | number | boolean | undefined>;
  headers?: HeadersInit;
  body?: unknown;
  schema?: z.ZodType<T>;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Internal/testing override; defaults to validated BACKEND_API_BASE_URL. */
  baseUrl?: string;
}

export function buildBackendUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | boolean | undefined>
): URL {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    throw new Error("Backend request path must be a safe root-relative path starting with '/'.");
  }

  const origin = new URL(baseUrl);
  const url = new URL(path, `${origin.toString().replace(/\/+$/, "")}/`);

  if (url.origin !== origin.origin) {
    throw new Error("Backend request path must not change request origin.");
  }

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url;
}

function buildSignal(timeoutMs: number, callerSignal?: AbortSignal): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  return callerSignal ? AbortSignal.any([callerSignal, timeoutSignal]) : timeoutSignal;
}

export async function backendRequest<T = unknown>(
  path: string,
  options: BackendRequestOptions<T> = {}
): Promise<T> {
  assertServerRuntime("src/lib/http.ts");

  const env = options.baseUrl ? null : getServerEnv();
  const baseUrl = (options.baseUrl ?? env!.BACKEND_API_BASE_URL).replace(/\/+$/, "");
  const timeoutMs = options.timeoutMs ?? env?.BACKEND_API_TIMEOUT_MS ?? 10_000;
  const url = buildBackendUrl(baseUrl, path, options.query);

  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  let serializedBody: string | undefined;
  if (options.body !== undefined) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    serializedBody = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: serializedBody,
      // Conservative multi-tenant default: never cache across tenants or bypass live safety checks.
      cache: "no-store",
      signal: buildSignal(timeoutMs, options.signal),
    });
  } catch (error) {
    const isTimeout = error instanceof DOMException && error.name === "TimeoutError";
    throw new BackendApiError({
      status: isTimeout ? 504 : 503,
      code: isTimeout ? "BACKEND_TIMEOUT" : "BACKEND_UNAVAILABLE",
      message: isTimeout
        ? "Backend request timed out."
        : "Unable to reach the StudentConnect backend.",
    });
  }

  const requestId = response.headers.get("x-request-id");
  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  let payload: unknown = null;

  if (isJson) {
    try {
      payload = await response.json();
    } catch {
      throw new BackendApiError({
        status: response.status || 502,
        code: "INVALID_BACKEND_RESPONSE",
        message: "Backend returned malformed JSON.",
        requestId,
      });
    }
  }

  if (!response.ok) {
    const parsedError = errorEnvelopeSchema.safeParse(payload);
    if (parsedError.success) {
      throw new BackendApiError({
        status: response.status,
        code: parsedError.data.error.code,
        message: parsedError.data.error.message,
        details: parsedError.data.error.details,
        requestId,
      });
    }

    throw new BackendApiError({
      status: response.status,
      code: "BACKEND_REQUEST_FAILED",
      message: `Backend request failed with status ${response.status}.`,
      requestId,
    });
  }

  if (!isJson) {
    throw new BackendApiError({
      status: 502,
      code: "INVALID_BACKEND_RESPONSE",
      message: "Expected a JSON response from the backend.",
      requestId,
    });
  }

  const envelope = dataEnvelopeSchema.safeParse(payload);
  if (!envelope.success) {
    throw new BackendApiError({
      status: 502,
      code: "INVALID_BACKEND_ENVELOPE",
      message: "Backend response did not match the expected { data } envelope.",
      requestId,
    });
  }

  if (options.schema) {
    const parsedData = options.schema.safeParse(envelope.data.data);
    if (!parsedData.success) {
      throw new BackendApiError({
        status: 502,
        code: "INVALID_BACKEND_DATA",
        message: "Backend response data failed validation.",
        requestId,
      });
    }
    return parsedData.data;
  }

  return envelope.data.data as T;
}

export type BackendHealthResult =
  | { ok: true; status: "ok"; latencyMs: number; requestId: string | null }
  | { ok: false; code: string; message: string };

export async function checkBackendHealth(
  options: { baseUrl?: string; timeoutMs?: number } = {}
): Promise<BackendHealthResult> {
  const startedAt = performance.now();
  try {
    const result = await backendRequest("/health", {
      schema: healthPayloadSchema,
      baseUrl: options.baseUrl,
      timeoutMs: options.timeoutMs ?? 3_000,
    });
    return {
      ok: true,
      status: result.status,
      latencyMs: Math.round(performance.now() - startedAt),
      requestId: null,
    };
  } catch (error) {
    if (error instanceof BackendApiError) {
      return { ok: false, code: error.code, message: error.message };
    }
    return {
      ok: false,
      code: "ENV_CONFIGURATION_ERROR",
      message: error instanceof Error ? error.message : "Backend health check failed.",
    };
  }
}
