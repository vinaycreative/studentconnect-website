import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCanonicalRedirectUrl,
  isValidNormalizedHostname,
  normalizeHostnameValue,
  normalizeRedirectPath,
  normalizeRequestHostname,
  readTrustedRequestHost,
} from "./hostname.ts";

describe("normalizeHostnameValue", () => {
  it("normalizes case, single trailing dot, and IDN domains", () => {
    assert.equal(
      normalizeHostnameValue("Northside-Academy.StudentConnect.COM."),
      "northside-academy.studentconnect.com"
    );
    assert.equal(normalizeHostnameValue("www.northside.example"), "www.northside.example");
    assert.equal(normalizeHostnameValue("bücher.example"), "xn--bcher-kva.example");
  });

  it("rejects IPs, localhost, special-use .localhost, and malformed hostnames", () => {
    const invalidInputs = [
      "",
      " ",
      "northside.example ",
      " northside.example",
      "localhost",
      "alpha.localhost",
      "127.0.0.1",
      "::1",
      "https://northside.example",
      "northside.example/about",
      "northside.example?foo=bar",
      "northside.example#hash",
      "user@northside.example",
      "*.northside.example",
      "northside..example",
      ".northside.example",
      "northside.example..",
      "-northside.example",
      "northside-.example",
      "northside.example,evil.example",
      "northside.example\r\nX-Injected: 1",
      "northside.example:3000",
      "a".repeat(64) + ".example.com",
      `${"a.".repeat(130)}example.com`,
      "singlelabel",
    ];

    for (const candidate of invalidInputs) {
      assert.equal(
        normalizeHostnameValue(candidate),
        null,
        `expected rejection for ${JSON.stringify(candidate)}`
      );
    }
  });

  it("checks exact normalized form via isValidNormalizedHostname", () => {
    assert.equal(isValidNormalizedHostname("northside.example"), true);
    assert.equal(isValidNormalizedHostname("Northside.example"), false);
    assert.equal(isValidNormalizedHostname("northside.example."), false);
    assert.equal(isValidNormalizedHostname("northside.example:3000"), false);
  });

  it("accepts one-label localhost tenant hosts only in configured development", () => {
    const runtimeEnv = process.env as unknown as Record<string, string | undefined>;
    const previousNodeEnv = runtimeEnv.NODE_ENV;
    const previousBaseDomain = process.env.WEBSITE_BASE_DOMAIN;
    runtimeEnv.NODE_ENV = "development";
    process.env.WEBSITE_BASE_DOMAIN = "localhost";
    try {
      assert.equal(normalizeHostnameValue("bright.localhost"), "bright.localhost");
      assert.equal(normalizeHostnameValue("bad_slug.localhost"), null);
      assert.equal(normalizeHostnameValue("nested.bright.localhost"), null);
      assert.equal(normalizeHostnameValue("localhost"), null);
      assert.deepEqual(normalizeRequestHostname("bright.localhost:3002"), { hostname: "bright.localhost", port: "3002" });
    } finally {
      if (previousNodeEnv === undefined) delete runtimeEnv.NODE_ENV;
      else runtimeEnv.NODE_ENV = previousNodeEnv;
      if (previousBaseDomain === undefined) delete process.env.WEBSITE_BASE_DOMAIN;
      else process.env.WEBSITE_BASE_DOMAIN = previousBaseDomain;
    }
  });
});

describe("normalizeRequestHostname", () => {
  it("extracts normalized hostname and valid optional port", () => {
    assert.deepEqual(normalizeRequestHostname("Alpha.StudentConnect.com:3000"), {
      hostname: "alpha.studentconnect.com",
      port: "3000",
    });
    assert.deepEqual(normalizeRequestHostname("northside.example:443"), {
      hostname: "northside.example",
      port: "443",
    });
    assert.deepEqual(normalizeRequestHostname("northside.example"), {
      hostname: "northside.example",
      port: null,
    });
  });

  it("rejects malformed ports, IPv6 brackets, and multi-host headers", () => {
    const invalidHosts = [
      null,
      undefined,
      "",
      "northside.example:",
      "northside.example:0",
      "northside.example:080",
      "northside.example:65536",
      "northside.example:abc",
      "northside.example:80:80",
      "[::1]:3000",
      "127.0.0.1:3000",
      "alpha.studentconnect.com, evil.example",
      "alpha.localhost:3000",
      "localhost:3000",
      "https://northside.example:3000",
    ];

    for (const host of invalidHosts) {
      assert.equal(
        normalizeRequestHostname(host),
        null,
        `expected rejection for ${JSON.stringify(host)}`
      );
    }
  });
});

describe("readTrustedRequestHost", () => {
  it("reads strictly from Host header and ignores spoofed forwarded headers", () => {
    const spoofedHeaders = new Headers({
      host: "alpha.studentconnect.com:3000",
      "x-forwarded-host": "beta.studentconnect.com",
      "x-original-host": "beta.studentconnect.com",
      "x-tenant-id": "beta",
    });

    assert.deepEqual(readTrustedRequestHost(spoofedHeaders), {
      hostname: "alpha.studentconnect.com",
      port: "3000",
    });

    const missingHost = new Headers({
      "x-forwarded-host": "beta.studentconnect.com",
    });
    assert.equal(readTrustedRequestHost(missingHost), null);
  });
});

describe("normalizeRedirectPath", () => {
  it("keeps valid relative paths and neutralizes open-redirect patterns", () => {
    assert.equal(normalizeRedirectPath("/"), "/");
    assert.equal(normalizeRedirectPath("/courses/advanced-math"), "/courses/advanced-math");
    assert.equal(normalizeRedirectPath("//evil.example/phish"), "/");
    assert.equal(normalizeRedirectPath("/\\evil.example"), "/");
    assert.equal(normalizeRedirectPath("https://evil.example/path"), "/");
    assert.equal(normalizeRedirectPath("/bad\r\nheader"), "/");
    assert.equal(normalizeRedirectPath(""), "/");
  });
});

describe("buildCanonicalRedirectUrl", () => {
  it("builds HTTPS permanent redirect destination in production preserving path and query params", () => {
    const url = buildCanonicalRedirectUrl({
      requestedHostname: "www.northside.example",
      primaryHostname: "northside.example",
      redirectRequired: true,
      pathname: "/courses/advanced-math",
      searchParams: {
        branch_code: "BR-0001",
        tag: ["math", "evening"],
        ignored: undefined,
      },
      isProduction: true,
      devPort: "3000",
    });

    assert.equal(
      url,
      "https://northside.example/courses/advanced-math?branch_code=BR-0001&tag=math&tag=evening"
    );
  });

  it("uses http and preserves valid devPort only outside production", () => {
    const url = buildCanonicalRedirectUrl({
      requestedHostname: "www.northside.example",
      primaryHostname: "northside.example",
      redirectRequired: true,
      pathname: "/about",
      searchParams: { utm_source: "newsletter" },
      isProduction: false,
      devPort: "3005",
    });

    assert.equal(
      url,
      "http://northside.example:3005/about?utm_source=newsletter"
    );
  });

  it("prevents redirect loops and skips redirect when not required", () => {
    assert.equal(
      buildCanonicalRedirectUrl({
        requestedHostname: "northside.example",
        primaryHostname: "northside.example",
        redirectRequired: false,
        pathname: "/",
        isProduction: true,
      }),
      null
    );

    // Loop prevention even if upstream mistakenly sets redirectRequired: true
    assert.equal(
      buildCanonicalRedirectUrl({
        requestedHostname: "northside.example",
        primaryHostname: "northside.example",
        redirectRequired: true,
        pathname: "/",
        isProduction: true,
      }),
      null
    );
  });

  it("neutralizes malicious paths and rejects invalid primary hostnames", () => {
    assert.equal(
      buildCanonicalRedirectUrl({
        requestedHostname: "www.northside.example",
        primaryHostname: "northside.example",
        redirectRequired: true,
        pathname: "//evil.example/steal",
        searchParams: {
          ok: "1",
          "bad\r\nkey": "x",
          badval: "a\nb",
        },
        isProduction: true,
      }),
      "https://northside.example/?ok=1"
    );

    assert.equal(
      buildCanonicalRedirectUrl({
        requestedHostname: "www.northside.example",
        primaryHostname: "https://evil.example",
        redirectRequired: true,
        pathname: "/",
        isProduction: true,
      }),
      null
    );
  });
});
