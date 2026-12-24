import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { resolveWebsiteByHostname } from "./api.ts";

const originalFetch = globalThis.fetch;
const STUB_BASE_URL = "http://localhost:4000";

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("resolveWebsiteByHostname", () => {
  it("resolves two different default hostnames independently with cache: no-store", async () => {
    const seenCaches: Array<RequestCache | undefined> = [];
    const fixtures = new Map([
      [
        "northside-academy.studentconnect.com",
        {
          slug: "northside-academy",
          requested_hostname: "northside-academy.studentconnect.com",
          primary_hostname: "northside-academy.studentconnect.com",
          redirect_required: false,
        },
      ],
      [
        "riverdale-institute.studentconnect.com",
        {
          slug: "riverdale-institute",
          requested_hostname: "riverdale-institute.studentconnect.com",
          primary_hostname: "riverdale-institute.studentconnect.com",
          redirect_required: false,
        },
      ],
    ]);

    globalThis.fetch = async (input, init) => {
      seenCaches.push(init?.cache);
      const url = new URL(input.toString());
      assert.equal(url.pathname, "/v1/public/websites/resolve");
      const host = url.searchParams.get("hostname") ?? "";
      const data = fixtures.get(host);
      if (!data) {
        return jsonResponse(
          { error: { code: "WEBSITE_NOT_FOUND", message: "Website not found" } },
          404
        );
      }
      return jsonResponse({ data });
    };

    const [first, second] = await Promise.all([
      resolveWebsiteByHostname("northside-academy.studentconnect.com", {
        baseUrl: STUB_BASE_URL,
      }),
      resolveWebsiteByHostname("riverdale-institute.studentconnect.com", {
        baseUrl: STUB_BASE_URL,
      }),
    ]);

    assert.deepEqual(seenCaches, ["no-store", "no-store"]);
    assert.deepEqual(first, {
      status: "available",
      website: {
        slug: "northside-academy",
        requestedHostname: "northside-academy.studentconnect.com",
        primaryHostname: "northside-academy.studentconnect.com",
        redirectRequired: false,
        availability: "available",
      },
    });
    assert.deepEqual(second, {
      status: "available",
      website: {
        slug: "riverdale-institute",
        requestedHostname: "riverdale-institute.studentconnect.com",
        primaryHostname: "riverdale-institute.studentconnect.com",
        redirectRequired: false,
        availability: "available",
      },
    });
  });

  it("resolves verified custom domain and secondary redirect metadata", async () => {
    globalThis.fetch = async () =>
      jsonResponse({
        data: {
          slug: "northside-academy",
          requested_hostname: "www.northside.example",
          primary_hostname: "northside.example",
          redirect_required: true,
        },
      });

    const result = await resolveWebsiteByHostname("WWW.Northside.Example.", {
      baseUrl: STUB_BASE_URL,
    });

    assert.deepEqual(result, {
      status: "available",
      website: {
        slug: "northside-academy",
        requestedHostname: "www.northside.example",
        primaryHostname: "northside.example",
        redirectRequired: true,
        availability: "available",
      },
    });
  });

  it("preserves collapsed 404 WEBSITE_NOT_FOUND across unknown/unavailable states", async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { error: { code: "WEBSITE_NOT_FOUND", message: "Website not found" } },
        404
      );

    const result = await resolveWebsiteByHostname("unverified.example", {
      baseUrl: STUB_BASE_URL,
    });

    assert.deepEqual(result, {
      status: "not_found",
      requestedHostname: "unverified.example",
    });
  });

  it("maps explicit unavailable status defensively without leaking reason", async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        {
          error: {
            code: "WEBSITE_UNAVAILABLE",
            message: "Internal suspension detail should not surface",
          },
        },
        403
      );

    const result = await resolveWebsiteByHostname("paused-site.studentconnect.com", {
      baseUrl: STUB_BASE_URL,
    });

    assert.deepEqual(result, {
      status: "unavailable",
      requestedHostname: "paused-site.studentconnect.com",
    });
  });

  it("fails closed to service_error on rate limit, 5xx, network failure, and bad payloads", async () => {
    const cases: Array<{ name: string; respond: () => Promise<Response>; expectedCode: string }> = [
      {
        name: "429 rate limit",
        respond: async () =>
          jsonResponse(
            { error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many requests" } },
            429
          ),
        expectedCode: "RATE_LIMIT_EXCEEDED",
      },
      {
        name: "500 backend error",
        respond: async () =>
          jsonResponse(
            { error: { code: "INTERNAL_ERROR", message: "DB crashed" } },
            500
          ),
        expectedCode: "INTERNAL_ERROR",
      },
      {
        name: "network outage",
        respond: async () => {
          throw new TypeError("fetch failed");
        },
        expectedCode: "BACKEND_UNAVAILABLE",
      },
      {
        name: "malformed schema",
        respond: async () => jsonResponse({ data: { slug: "a" } }, 200),
        expectedCode: "INVALID_BACKEND_DATA",
      },
    ];

    for (const testCase of cases) {
      globalThis.fetch = testCase.respond;
      const result = await resolveWebsiteByHostname("northside-academy.studentconnect.com", {
        baseUrl: STUB_BASE_URL,
      });
      assert.deepEqual(
        result,
        {
          status: "service_error",
          requestedHostname: "northside-academy.studentconnect.com",
          errorCode: testCase.expectedCode,
        },
        `failed case: ${testCase.name}`
      );
    }
  });

  it("fails closed if upstream echoes a mismatched requested_hostname", async () => {
    globalThis.fetch = async () =>
      jsonResponse({
        data: {
          slug: "other-institute",
          requested_hostname: "other-institute.studentconnect.com",
          primary_hostname: "other-institute.studentconnect.com",
          redirect_required: false,
        },
      });

    const result = await resolveWebsiteByHostname("northside-academy.studentconnect.com", {
      baseUrl: STUB_BASE_URL,
    });

    assert.deepEqual(result, {
      status: "service_error",
      requestedHostname: "northside-academy.studentconnect.com",
      errorCode: "HOSTNAME_MISMATCH",
    });
  });

  it("rejects malformed hostnames without calling the backend", async () => {
    let fetchCalled = false;
    globalThis.fetch = async () => {
      fetchCalled = true;
      throw new Error("Should not be called");
    };

    const result = await resolveWebsiteByHostname("alpha.localhost", {
      baseUrl: STUB_BASE_URL,
    });

    assert.equal(fetchCalled, false);
    assert.deepEqual(result, { status: "not_found", requestedHostname: null });
  });

  it("reflects availability changes immediately across requests (no persistent cache)", async () => {
    let available = true;
    globalThis.fetch = async () => {
      if (available) {
        return jsonResponse({
          data: {
            slug: "northside-academy",
            requested_hostname: "northside-academy.studentconnect.com",
            primary_hostname: "northside-academy.studentconnect.com",
            redirect_required: false,
          },
        });
      }
      return jsonResponse(
        { error: { code: "WEBSITE_NOT_FOUND", message: "Website not found" } },
        404
      );
    };

    const first = await resolveWebsiteByHostname("northside-academy.studentconnect.com", {
      baseUrl: STUB_BASE_URL,
    });
    assert.equal(first.status, "available");

    available = false;
    const second = await resolveWebsiteByHostname("northside-academy.studentconnect.com", {
      baseUrl: STUB_BASE_URL,
    });
    assert.equal(second.status, "not_found");
  });
});
