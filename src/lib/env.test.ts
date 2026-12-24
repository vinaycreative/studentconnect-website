import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseServerEnv } from "./env.ts";

describe("parseServerEnv", () => {
  it("parses valid configuration and applies defaults", () => {
    const env = parseServerEnv({
      BACKEND_API_BASE_URL: "http://localhost:4000/",
    });

    assert.equal(env.BACKEND_API_BASE_URL, "http://localhost:4000");
    assert.equal(env.BACKEND_API_TIMEOUT_MS, 10_000);
    assert.equal(env.WEBSITE_BASE_DOMAIN, "studentconnect.com");
  });

  it("accepts explicit timeout and normalized base domain", () => {
    const env = parseServerEnv({
      BACKEND_API_BASE_URL: "https://api.studentconnect.com",
      BACKEND_API_TIMEOUT_MS: "5000",
      WEBSITE_BASE_DOMAIN: "Local.StudentConnect.Test.",
    });

    assert.equal(env.BACKEND_API_BASE_URL, "https://api.studentconnect.com");
    assert.equal(env.BACKEND_API_TIMEOUT_MS, 5_000);
    assert.equal(env.WEBSITE_BASE_DOMAIN, "local.studentconnect.test");
  });

  it("rejects missing BACKEND_API_BASE_URL", () => {
    assert.throws(() => parseServerEnv({}), /BACKEND_API_BASE_URL/);
  });

  it("rejects non-http protocols and embedded credentials", () => {
    assert.throws(
      () => parseServerEnv({ BACKEND_API_BASE_URL: "ftp://example.com" }),
      /http or https/
    );
    assert.throws(
      () => parseServerEnv({ BACKEND_API_BASE_URL: "https://user:pass@example.com" }),
      /credentials/
    );
  });

  it("rejects out-of-range timeout values", () => {
    assert.throws(
      () =>
        parseServerEnv({
          BACKEND_API_BASE_URL: "http://localhost:4000",
          BACKEND_API_TIMEOUT_MS: "500",
        }),
      /1000 and 30000/
    );
  });

  it("rejects invalid WEBSITE_BASE_DOMAIN values", () => {
    assert.throws(
      () =>
        parseServerEnv({
          BACKEND_API_BASE_URL: "http://localhost:4000",
          WEBSITE_BASE_DOMAIN: "https://studentconnect.com",
        }),
      /WEBSITE_BASE_DOMAIN/
    );
  });
});
