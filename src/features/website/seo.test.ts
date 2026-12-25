import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fetchPublicSitemap } from "./api.ts";
import {
  buildCanonicalUrl,
  buildRobotsTxt,
  buildWebsitePageMetadata,
  buildXmlSitemap,
  escapeXml,
  parseRobotsDirective,
  resolveAbsolutePublicAssetUrl,
  sanitizeVerificationToken,
} from "./seo.ts";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  buildOrganizationJsonLd,
  serializeJsonLd,
} from "./structured-data.ts";
import type { PublicWebsiteConfig } from "./types.ts";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const ASSET_LOGO = "2f58c36e-3ca3-4fc2-8a10-b3288ec67131";
const ASSET_FAVICON = "3f58c36e-3ca3-4fc2-8a10-b3288ec67132";
const ASSET_OG = "4f58c36e-3ca3-4fc2-8a10-b3288ec67133";

const sampleConfig: PublicWebsiteConfig = {
  slug: "northside-academy",
  content_revision: 8,
  template: "modern",
  branding: {
    display_name: "Northside Academy",
    logo_url: `/v1/public/websites/northside-academy/assets/${ASSET_LOGO}`,
    logo_alt_text: "Northside Logo",
    favicon_url: `/v1/public/websites/northside-academy/assets/${ASSET_FAVICON}`,
    favicon_alt_text: "Northside Icon",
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
    show_public_contact: false,
    show_student_portal_link: false,
  },
  navigation: [{ page: "home", label: "Home", visible: true }],
  footer: {
    layout: "standard",
    institute_description: "Practical learning for students.",
    show_quick_links: true,
    show_contact: true,
    show_social_links: true,
    copyright_text: "© Northside Academy",
    privacy_link_enabled: true,
  },
  contact: {
    phone: "+14155550123",
    email: "info@northside.example",
    address: "100 Main St",
    city: "Portland",
    state: "OR",
    postal_code: "97201",
    country_code: "US",
    whatsapp_number: null,
    whatsapp_message: "",
    social_links: [
      { platform: "instagram", url: "https://instagram.com/northside" },
      { platform: "youtube", url: "javascript:alert(1)" },
    ],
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
    sections: [],
  },
  seo: {
    title: "Northside Academy",
    description: "Default SEO description.",
    social_image_url: `/v1/public/websites/northside-academy/assets/${ASSET_OG}`,
    indexing_enabled: true,
    robots: "index,follow",
    google_verification: "abcDEF_123-xyz",
  },
  effective_primary_hostname: "northside.example",
  effective_primary_url: "https://northside.example",
};

describe("SEO URL, verification, and metadata builders", () => {
  it("builds strict HTTPS canonical URLs and rejects invalid hostnames", () => {
    assert.equal(
      buildCanonicalUrl("northside.example", "/courses/advanced-math"),
      "https://northside.example/courses/advanced-math"
    );
    assert.equal(buildCanonicalUrl("northside.example", "//evil.example"), "https://northside.example/");
    assert.equal(buildCanonicalUrl("invalid host", "/"), null);
  });

  it("keeps local development websites out of search results", () => {
    const runtimeEnv = process.env as unknown as Record<string, string | undefined>;
    const previousNodeEnv = runtimeEnv.NODE_ENV;
    const previousBaseDomain = process.env.WEBSITE_BASE_DOMAIN;
    const previousPort = process.env.PORT;
    runtimeEnv.NODE_ENV = "development";
    process.env.WEBSITE_BASE_DOMAIN = "localhost";
    process.env.PORT = "3002";
    try {
      const localConfig = { ...sampleConfig, effective_primary_hostname: "bright.localhost", effective_primary_url: "http://bright.localhost:3002", seo: { ...sampleConfig.seo, indexing_enabled: true } };
      const metadata = buildWebsitePageMetadata({ config: localConfig, pathname: "/", fallbackTitle: "Bright Academy" });
      assert.equal((metadata.robots as { index: boolean }).index, false);
      assert.equal(buildRobotsTxt({ available: true, indexingEnabled: true, primaryHostname: "bright.localhost" }), "User-agent: *\nDisallow: /\n");
      assert.equal(buildCanonicalUrl("bright.localhost", "/"), "http://bright.localhost:3002/");
    } finally {
      if (previousNodeEnv === undefined) delete runtimeEnv.NODE_ENV; else runtimeEnv.NODE_ENV = previousNodeEnv;
      if (previousBaseDomain === undefined) delete process.env.WEBSITE_BASE_DOMAIN; else process.env.WEBSITE_BASE_DOMAIN = previousBaseDomain;
      if (previousPort === undefined) delete process.env.PORT; else process.env.PORT = previousPort;
    }
  });

  it("builds local HTTP canonical URLs with the configured website port", () => {
    const runtimeEnv = process.env as unknown as Record<string, string | undefined>;
    const previousNodeEnv = runtimeEnv.NODE_ENV;
    const previousBaseDomain = process.env.WEBSITE_BASE_DOMAIN;
    const previousPort = process.env.PORT;
    runtimeEnv.NODE_ENV = "development";
    process.env.WEBSITE_BASE_DOMAIN = "localhost";
    process.env.PORT = "3002";
    try {
      assert.equal(buildCanonicalUrl("bright.localhost", "/about"), "http://bright.localhost:3002/about");
      assert.equal(buildCanonicalUrl("unknown.example", "/about"), "https://unknown.example/about");
    } finally {
      if (previousNodeEnv === undefined) delete runtimeEnv.NODE_ENV; else runtimeEnv.NODE_ENV = previousNodeEnv;
      if (previousBaseDomain === undefined) delete process.env.WEBSITE_BASE_DOMAIN; else process.env.WEBSITE_BASE_DOMAIN = previousBaseDomain;
      if (previousPort === undefined) delete process.env.PORT; else process.env.PORT = previousPort;
    }
  });

  it("resolves absolute tenant-scoped asset URLs and rejects cross-tenant paths", () => {
    assert.equal(
      resolveAbsolutePublicAssetUrl(
        "northside.example",
        `/v1/public/websites/northside-academy/assets/${ASSET_OG}`,
        "northside-academy"
      ),
      `https://northside.example/api/website-assets/${ASSET_OG}`
    );
    assert.equal(
      resolveAbsolutePublicAssetUrl(
        "northside.example",
        `/v1/public/websites/other-site/assets/${ASSET_OG}`,
        "northside-academy"
      ),
      null
    );
  });

  it("validates Google verification tokens strictly", () => {
    assert.equal(sanitizeVerificationToken("abcDEF_123-xyz"), "abcDEF_123-xyz");
    assert.equal(sanitizeVerificationToken('<script>alert(1)</script>'), null);
    assert.equal(sanitizeVerificationToken(""), null);
  });

  it("respects indexing_enabled and builds complete metadata with favicon and OG/Twitter", () => {
    assert.deepEqual(parseRobotsDirective(false, "index,follow"), {
      index: false,
      follow: true,
    });
    assert.deepEqual(parseRobotsDirective(true, "index,follow"), {
      index: true,
      follow: true,
    });

    const meta = buildWebsitePageMetadata({
      config: sampleConfig,
      pageSeo: {
        title: "About | Northside Academy",
        description: "About page summary.",
        indexing_enabled: true,
        robots: "index,follow",
      },
      pathname: "/about",
    });

    assert.equal(meta.title, "About | Northside Academy");
    assert.equal(meta.description, "About page summary.");
    assert.equal(meta.alternates?.canonical, "https://northside.example/about");
    assert.deepEqual(meta.verification, { google: "abcDEF_123-xyz" });
    assert.deepEqual(meta.icons, {
      icon: `https://northside.example/api/website-assets/${ASSET_FAVICON}`,
      shortcut: `https://northside.example/api/website-assets/${ASSET_FAVICON}`,
    });
    assert.ok(meta.twitter && "card" in meta.twitter);
    assert.equal(meta.twitter.card, "summary_large_image");
  });
});

describe("sitemap.xml and robots.txt builders", () => {
  it("escapes XML, filters non-matching origins, and omits lastmod/priority/changefreq", () => {
    const xml = buildXmlSitemap({
      hostname: "northside.example",
      indexing_enabled: true,
      urls: [
        { loc: "https://northside.example/" },
        { loc: "https://northside.example/courses?tracking=1" },
        { loc: "https://evil.example/steal" },
        { loc: "http://northside.example/insecure" },
      ],
    });

    assert.match(xml, /<loc>https:\/\/northside\.example\/<\/loc>/);
    assert.match(xml, /<loc>https:\/\/northside\.example\/courses<\/loc>/);
    assert.doesNotMatch(xml, /evil\.example|insecure|tracking|lastmod|priority|changefreq/);
    assert.equal(escapeXml('<a&b"c>'), "&lt;a&amp;b&quot;c&gt;");
  });

  it("emits empty urlset when indexing is disabled", () => {
    const xml = buildXmlSitemap({
      hostname: "northside.example",
      indexing_enabled: false,
      urls: [{ loc: "https://northside.example/" }],
    });
    assert.doesNotMatch(xml, /<url>/);
  });

  it("generates tenant-aware robots.txt policies", () => {
    const indexable = buildRobotsTxt({
      available: true,
      indexingEnabled: true,
      primaryHostname: "northside.example",
    });
    assert.match(indexable, /Allow: \//);
    assert.match(indexable, /Disallow: \/api\//);
    assert.match(indexable, /Disallow: \/preview\//);
    assert.match(indexable, /Sitemap: https:\/\/northside\.example\/sitemap\.xml/);

    const noIndex = buildRobotsTxt({
      available: true,
      indexingEnabled: false,
      primaryHostname: "northside.example",
    });
    assert.match(noIndex, /Allow: \//);
    assert.doesNotMatch(noIndex, /Sitemap:/);

    const unavailable = buildRobotsTxt({ available: false });
    assert.equal(unavailable, "User-agent: *\nDisallow: /\n");
  });
});

describe("structured data JSON-LD & sitemap API", () => {
  it("escapes script-breakout sequences and excludes unsafe links/hidden prices", () => {
    const org = buildOrganizationJsonLd(sampleConfig);
    assert.equal(org?.["@type"], "EducationalOrganization");
    assert.deepEqual(org?.sameAs, ["https://instagram.com/northside"]);

    const serialized = serializeJsonLd({ evil: "</script><script>alert(1)</script>&" });
    assert.doesNotMatch(serialized, /<\/script>/);
    assert.match(serialized, /\\u003c\/script\\u003e/);

    const hiddenCourse = buildCourseJsonLd({
      config: sampleConfig,
      canonicalUrl: "https://northside.example/courses/math",
      course: {
        slug: "math",
        name: "Math",
        short_description: "Course summary",
        duration: { value: 12, unit: "weeks" },
        description: "Desc",
        eligibility: null,
        highlights: [],
        cover_image_url: null,
        cover_image_alt_text: null,
        price: { mode: "hidden", amount: 9999 },
        available_branch_codes: [],
        enquiry_reference: { course_slug: "math", branch_codes: [] },
      },
    });
    assert.equal(hiddenCourse?.offers, undefined);

    const pricedCourse = buildCourseJsonLd({
      config: sampleConfig,
      canonicalUrl: "https://northside.example/courses/physics",
      course: {
        slug: "physics",
        name: "Physics",
        short_description: "Course summary",
        duration: { value: 8, unit: "weeks" },
        description: "Desc",
        eligibility: null,
        highlights: [],
        cover_image_url: null,
        cover_image_alt_text: null,
        price: { mode: "fixed", amount: 500 },
        available_branch_codes: [],
        enquiry_reference: { course_slug: "physics", branch_codes: [] },
      },
    });
    assert.deepEqual(pricedCourse?.offers, {
      "@type": "Offer",
      price: 500,
      priceCurrency: "USD",
    });

    const breadcrumb = buildBreadcrumbJsonLd("northside.example", [
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
    ]);
    assert.equal(breadcrumb?.["@type"], "BreadcrumbList");
  });

  it("fetches /sitemap with cache: no-store", async () => {
    let seenCache: RequestCache | undefined;
    globalThis.fetch = async (_input, init) => {
      seenCache = init?.cache;
      return new Response(
        JSON.stringify({
          data: {
            hostname: "northside.example",
            indexing_enabled: true,
            urls: [{ loc: "https://northside.example/" }],
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    };
    const result = await fetchPublicSitemap("northside-academy", {
      baseUrl: "http://localhost:4000",
    });
    assert.equal(seenCache, "no-store");
    assert.equal(result.status, "available");
  });
});
