import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { z } from "zod";
import { BackendApiError, backendRequest, buildBackendUrl } from "./http.ts";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("buildBackendUrl", () => {
  it("joins safe relative paths and appends defined query params", () => {
    const url = buildBackendUrl("http://localhost:4000", "/v1/public/websites/resolve", {
      hostname: "alpha.studentconnect.com",
      ignored: undefined,
    });

    assert.equal(
      url.toString(),
      "http://localhost:4000/v1/public/websites/resolve?hostname=alpha.studentconnect.com"
    );
  });

  it("rejects protocol-relative and absolute URLs", () => {
    assert.throws(() => buildBackendUrl("http://localhost:4000", "//evil.example/test"));
    assert.throws(() => buildBackendUrl("http://localhost:4000", "https://evil.example/test"));
  });
});

describe("backendRequest", () => {
  it("forces cache: no-store and unwraps { data } envelope with Zod validation", async () => {
    let seenCache: RequestCache | undefined;

    globalThis.fetch = async (_input, init) => {
      seenCache = init?.cache;
      return new Response(JSON.stringify({ data: { status: "ok" } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const data = await backendRequest("/health", {
      baseUrl: "http://localhost:4000",
      schema: z.object({ status: z.literal("ok") }),
    });

    assert.equal(seenCache, "no-store");
    assert.deepEqual(data, { status: "ok" });
  });

  it("normalizes backend { error: { code, message } } envelopes into BackendApiError", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          error: { code: "WEBSITE_NOT_FOUND", message: "Website not found" },
        }),
        {
          status: 404,
          headers: {
            "content-type": "application/json",
            "x-request-id": "req-123",
          },
        }
      );

    await assert.rejects(
      () =>
        backendRequest("/v1/public/websites/resolve", {
          baseUrl: "http://localhost:4000",
          query: { hostname: "unknown.invalid" },
        }),
      (error: unknown) => {
        assert.ok(error instanceof BackendApiError);
        assert.equal(error.status, 404);
        assert.equal(error.code, "WEBSITE_NOT_FOUND");
        assert.equal(error.message, "Website not found");
        assert.equal(error.requestId, "req-123");
        return true;
      }
    );
  });

  it("throws INVALID_BACKEND_ENVELOPE when success payload lacks data key", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });

    await assert.rejects(
      () => backendRequest("/health", { baseUrl: "http://localhost:4000" }),
      (error: unknown) =>
        error instanceof BackendApiError && error.code === "INVALID_BACKEND_ENVELOPE"
    );
  });
});
