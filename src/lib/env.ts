import { z } from "zod";

const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_BASE_DOMAIN = "studentconnect.com";

const backendOriginSchema = z
  .string()
  .trim()
  .min(1, "BACKEND_API_BASE_URL is required")
  .transform((raw, ctx) => {
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      ctx.addIssue({
        code: "custom",
        message: "BACKEND_API_BASE_URL must be a valid URL",
      });
      return z.NEVER;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      ctx.addIssue({
        code: "custom",
        message: "BACKEND_API_BASE_URL must use http or https",
      });
      return z.NEVER;
    }

    if (parsed.username || parsed.password) {
      ctx.addIssue({
        code: "custom",
        message: "BACKEND_API_BASE_URL must not contain credentials",
      });
      return z.NEVER;
    }

    if (parsed.search || parsed.hash) {
      ctx.addIssue({
        code: "custom",
        message: "BACKEND_API_BASE_URL must not contain query or hash components",
      });
      return z.NEVER;
    }

    return raw.replace(/\/+$/, "");
  });

const timeoutSchema = z
  .string()
  .trim()
  .optional()
  .transform((raw, ctx) => {
    if (!raw) return DEFAULT_TIMEOUT_MS;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 1_000 || value > 30_000) {
      ctx.addIssue({
        code: "custom",
        message: "BACKEND_API_TIMEOUT_MS must be an integer between 1000 and 30000",
      });
      return z.NEVER;
    }
    return value;
  });

const baseDomainSchema = z
  .string()
  .trim()
  .optional()
  .transform((raw, ctx) => {
    const candidate = (raw || DEFAULT_BASE_DOMAIN).toLowerCase().replace(/\.$/, "");
    if (
      candidate.includes("://") ||
      candidate.includes("/") ||
      !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(candidate) ||
      (candidate !== "localhost" && !candidate.includes("."))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "WEBSITE_BASE_DOMAIN must be a valid domain name",
      });
      return z.NEVER;
    }
    return candidate;
  });

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  BACKEND_API_BASE_URL: backendOriginSchema,
  BACKEND_API_TIMEOUT_MS: timeoutSchema,
  WEBSITE_BASE_DOMAIN: baseDomainSchema,
}).superRefine((value, context) => {
  if (value.WEBSITE_BASE_DOMAIN === "localhost" && value.NODE_ENV !== "development") {
    context.addIssue({ code: "custom", path: ["WEBSITE_BASE_DOMAIN"], message: "localhost is supported only in development" });
  }
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function assertServerRuntime(moduleName: string): void {
  if (typeof window !== "undefined") {
    throw new Error(`${moduleName} is server-only and cannot be used in browser code.`);
  }
}

export function parseServerEnv(
  source: Record<string, string | undefined>
): ServerEnv {
  const result = serverEnvSchema.safeParse({
    NODE_ENV: source.NODE_ENV,
    BACKEND_API_BASE_URL: source.BACKEND_API_BASE_URL,
    BACKEND_API_TIMEOUT_MS: source.BACKEND_API_TIMEOUT_MS,
    WEBSITE_BASE_DOMAIN: source.WEBSITE_BASE_DOMAIN,
  });

  if (!result.success) {
    const summary = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${summary}`);
  }

  return result.data;
}

export function getServerEnv(): ServerEnv {
  assertServerRuntime("src/lib/env.ts");
  return parseServerEnv(process.env);
}
