import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fetchPublicWebsiteConfig, resolveWebsiteByHostname } from "./api.ts";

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

function buildSampleConfig(overrides: Record<string, unknown> = {}) {
  return {
    slug: "northside-academy",
    content_revision: 4,
    template: "modern",
    branding: {
      display_name: "Northside Academy",
      logo_url: "/v1/public/websites/northside-academy/assets/2f58c36e-3ca3-4fc2-8a10-b3288ec67131",
      logo_alt_text: "Northside Academy",
      favicon_url: null,
      favicon_alt_text: null,
    },
    appearance: {
      primary_color: "#1f4b99",
      secondary_color: "#f0a23b",
      font: "modern-sans",
      option: "clean",
    },
    header: {
      layout: "standard",
      show_branding: true,
      show_enquiry_cta: true,
      enquiry_cta_label: "Enquire now",
      show_public_contact: true,
      show_student_portal_link: false,
    },
    navigation: [
      { page: "home", label: "Home", visible: true },
      { page: "courses", label: "Courses", visible: true },
    ],
    footer: {
      layout: "standard",
      institute_description: "Public learning description.",
      show_quick_links: true,
      show_contact: true,
      show_social_links: false,
      copyright_text: "© Northside Academy",
      privacy_link_enabled: true,
    },
    contact: {
      phone: "+14155550123",
      email: "admissions@northside.example",
      address: "100 Main St",
      city: "Portland",
      state: "OR",
      postal_code: "97201",
      country_code: "US",
      whatsapp_number: null,
      whatsapp_message: "Hello",
      social_links: [],
    },
    lead_generation: {
      enabled: true,
      success_message: "Thank you.",
      floating_whatsapp_enabled: true,
      mobile_call_enabled: true,
      email_enabled: true,
    },
    privacy: {
      policy_mode: "institute_managed",
      sections: [{ heading: "Overview", body: "We protect visitor privacy." }],
    },
    seo: {
      title: "Northside Academy",
      description: null,
      social_image_url: null,
      indexing_enabled: true,
      robots: "index,follow",
      google_verification: null,
    },
    effective_primary_hostname: "northside-academy.studentconnect.com",
    effective_primary_url: "https://northside-academy.studentconnect.com",
    ...overrides,
  };
}

describe("fetchPublicWebsiteConfig", () => {
  it("loads published global website config with cache: no-store", async () => {
    let seenCache: RequestCache | undefined;
    let seenPath = "";

    globalThis.fetch = async (input, init) => {
      seenCache = init?.cache;
      seenPath = new URL(input.toString()).pathname;
      return jsonResponse({ data: buildSampleConfig() });
    };

    const result = await fetchPublicWebsiteConfig("northside-academy", {
      baseUrl: STUB_BASE_URL,
    });

    assert.equal(seenCache, "no-store");
    assert.equal(seenPath, "/v1/public/websites/northside-academy");
    assert.equal(result.status, "available");
    if (result.status === "available") {
      assert.equal(result.config.slug, "northside-academy");
      assert.equal(result.config.template, "modern");
      assert.equal(result.config.branding.display_name, "Northside Academy");
    }
  });

  it("allows unsupported template IDs to pass schema so the template registry rejects them explicitly", async () => {
    globalThis.fetch = async () =>
      jsonResponse({ data: buildSampleConfig({ template: "future-v9" }) });

    const result = await fetchPublicWebsiteConfig("northside-academy", {
      baseUrl: STUB_BASE_URL,
    });

    assert.equal(result.status, "available");
    if (result.status === "available") {
      assert.equal(result.config.template, "future-v9");
    }
  });

  it("fails closed on mismatched slug or invalid slug format", async () => {
    globalThis.fetch = async () =>
      jsonResponse({ data: buildSampleConfig({ slug: "riverdale-institute" }) });

    const mismatch = await fetchPublicWebsiteConfig("northside-academy", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(mismatch, {
      status: "service_error",
      slug: "northside-academy",
      errorCode: "WEBSITE_SLUG_MISMATCH",
    });

    const invalidSlug = await fetchPublicWebsiteConfig("../evil", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(invalidSlug, { status: "not_found", slug: "../evil" });
  });

  it("returns not_found when backend returns 404 WEBSITE_NOT_FOUND", async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { error: { code: "WEBSITE_NOT_FOUND", message: "Website not found" } },
        404
      );

    const result = await fetchPublicWebsiteConfig("northside-academy", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(result, {
      status: "not_found",
      slug: "northside-academy",
    });
  });
});
