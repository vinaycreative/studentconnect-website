import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  adaptDraftCourseCatalog,
  adaptDraftCourseDetail,
  adaptDraftSnapshotToConfig,
  adaptDraftSnapshotToPage,
} from "./adapter.ts";
import { fetchAuthenticatedDraftPreview } from "./api.ts";
import { authorizePreviewRequest } from "./auth.ts";
import {
  prefixPreviewHref,
  resolveDisplayAssetSrc,
  validatePreviewAssetUrl,
} from "./helpers.ts";
import { draftPreviewResponseSchema } from "./schema.ts";
import type { DraftPreviewPayload } from "./types.ts";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const INSTITUTE_ID = "11111111-1111-4111-8111-111111111111";
const WEBSITE_ID = "22222222-2222-4222-8222-222222222222";
const LOGO_ID = "33333333-3333-4333-8333-333333333333";
const HERO_IMG_ID = "44444444-4444-4444-8444-444444444444";
const REVOKED_IMG_ID = "55555555-5555-4555-8555-555555555555";
const COURSE_1_ID = "66666666-6666-4666-8666-666666666666";
const COURSE_2_ID = "77777777-7777-4777-8777-777777777777";
const FACULTY_ID = "88888888-8888-4888-8888-888888888888";
const BRANCH_ID = "99999999-9999-4999-8999-999999999999";
const ACHIEVEMENT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const TESTIMONIAL_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function buildFixture(): DraftPreviewPayload {
  return {
    website: {
      id: WEBSITE_ID,
      slug: "northside-draft",
      status: "draft",
    },
    draft_revision: 12,
    effective_availability: {
      available: true,
      reason: null,
    },
    validation: {
      can_publish: true,
      errors: [],
      warnings: [],
      suppressed: [],
    },
    asset_previews: {
      [LOGO_ID]: {
        url: "https://storage.example/signed/logo.png?sig=abc",
        expires_in_seconds: 60,
      },
      [HERO_IMG_ID]: {
        url: `/api/preview-assets/${HERO_IMG_ID}`,
        expires_in_seconds: 60,
      },
      [REVOKED_IMG_ID]: {
        url: "javascript:alert(1)",
        expires_in_seconds: 60,
      },
    },
    snapshot: {
      schema_version: 1,
      snapshot_schema_version: 1,
      draft_revision: 12,
      template: "modern",
      website_identity: {
        id: WEBSITE_ID,
        slug: "northside-draft",
        display_name: "Northside Draft Academy",
      },
      branding: {
        display_name: "Northside Draft Academy",
        logo_asset_id: LOGO_ID,
        favicon_asset_id: LOGO_ID,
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
      effective_navigation: [
        { page: "home", label: "Home", visible: true },
        { page: "about", label: "About", visible: true },
        { page: "courses", label: "Courses", visible: true },
        { page: "faculty", label: "Faculty", visible: false },
        { page: "contact", label: "Contact", visible: true },
      ],
      pages: [
        {
          type: "home",
          enabled: true,
          sections: [
            {
              type: "hero",
              enabled: true,
              layout: "split",
              heading: "Draft Hero",
              description: "Draft description",
              cta_label: "View courses",
              cta_action: "courses",
              image_asset_id: HERO_IMG_ID,
            },
            {
              type: "institute_highlights",
              enabled: true,
              layout: "cards",
              heading: "Highlights",
              items: [{ label: "Campuses", value: "2", icon: "branches" }],
            },
            {
              type: "about",
              enabled: true,
              layout: "standard",
              heading: "About Us",
              description: "About copy",
              image_asset_id: REVOKED_IMG_ID,
            },
            {
              type: "featured_courses",
              enabled: true,
              layout: "cards",
              heading: "Featured",
              course_ids: [COURSE_2_ID, COURSE_1_ID],
            },
            {
              type: "why_choose_us",
              enabled: true,
              layout: "cards",
              heading: "Why Us",
              items: [{ title: "Small batches", description: "Focused attention" }],
            },
            {
              type: "faculty_showcase",
              enabled: true,
              layout: "cards",
              heading: "Faculty",
              faculty_ids: [FACULTY_ID],
            },
            {
              type: "achievements",
              enabled: true,
              layout: "cards",
              heading: "Toppers",
              achievement_ids: [ACHIEVEMENT_ID],
            },
            {
              type: "testimonials",
              enabled: true,
              layout: "cards",
              heading: "Stories",
              presentation: "quotes",
            },
            {
              type: "branches",
              enabled: true,
              layout: "cards",
              heading: "Branches",
              branch_ids: [BRANCH_ID],
            },
            {
              type: "admission_enquiry",
              enabled: true,
              layout: "standard",
              heading: "Admissions",
              cta_label: "Apply",
              presentation: "full",
            },
            {
              type: "hero",
              enabled: false,
              heading: "Hidden Disabled Section",
            },
            {
              type: "future_widget",
              enabled: true,
              heading: "Unsupported",
            },
          ],
        },
        { type: "about", enabled: true, sections: [] },
        { type: "courses", enabled: true, sections: [] },
        { type: "course_details", enabled: true, sections: [] },
        { type: "faculty", enabled: false, sections: [] },
        { type: "contact", enabled: true, sections: [] },
      ],
      footer: {
        layout: "standard",
        institute_description: "Draft description.",
        show_quick_links: true,
        show_contact: true,
        show_social_links: true,
        copyright_text: "© Northside",
        privacy_link_enabled: true,
      },
      contact: {
        phone: "+14155550100",
        email: "admissions@northside.example",
        address: "100 Draft Ave",
        city: "Austin",
        state: "TX",
        postal_code: "78701",
        country_code: "US",
        whatsapp_number: "+14155550100",
        whatsapp_message: "Hello",
        social_links: [{ platform: "instagram", url: "https://instagram.com/ns" }],
      },
      lead_generation: {
        enabled: true,
        success_message: "Received!",
        floating_whatsapp_enabled: true,
        mobile_call_enabled: true,
        email_enabled: true,
      },
      privacy: {
        policy_mode: "institute_managed",
        sections: [{ heading: "Privacy", body: "Used for enquiries only." }],
      },
      seo: {
        indexing_enabled: true,
        default_title: "Northside Draft Title",
        default_description: "Draft SEO desc",
        social_image_asset_id: LOGO_ID,
        google_verification: "should-not-leak",
        pages: {},
      },
      content: {
        courses: [
          {
            id: COURSE_1_ID,
            slug: "alpha-math",
            name: "Alpha Math",
            duration_value: 12,
            duration_unit: "weeks",
            short_description: "Math basics",
            description: "Full math",
            eligibility: "Grade 10",
            highlights: [],
            price_display_mode: "fixed",
            display_price: 499,
            seo: {},
            available_branch_ids: [BRANCH_ID],
            cover_asset_id: HERO_IMG_ID,
            display_order: 2,
          },
          {
            id: COURSE_2_ID,
            slug: "beta-science",
            name: "Beta Science",
            duration_value: 8,
            duration_unit: "weeks",
            short_description: "Science basics",
            description: "Full science",
            eligibility: "Grade 9",
            highlights: [],
            price_display_mode: "hidden",
            display_price: 999,
            seo: {},
            available_branch_ids: [],
            cover_asset_id: null,
            display_order: 1,
          },
        ],
        faculty: [
          {
            id: FACULTY_ID,
            display_name: "Dr. Rao",
            designation: "Lead Mentor",
            qualification: "PhD",
            experience_years: 10,
            specializations: ["Physics"],
            biography: "Teaches physics.",
            photo_asset_id: null,
            display_order: 0,
          },
        ],
        branches: [
          {
            id: BRANCH_ID,
            code: "MAIN",
            name: "Main Campus",
            address: "100 Draft Ave",
            city: "Austin",
            state: "TX",
            postal_code: "78701",
            description: "Primary campus",
            public_phone: "+14155550100",
            public_email: "main@northside.example",
            whatsapp_number: null,
            opening_hours: { monday: { open: "09:00", close: "17:00" } },
            maps_url: "https://maps.google.com/?q=austin",
            cover_asset_id: null,
            display_order: 0,
          },
        ],
        achievements: [
          {
            id: ACHIEVEMENT_ID,
            source_type: "external",
            category: "award",
            title: "National Olympiad",
            achievement_source: "Board",
            description: "Gold medal",
            year: 2026,
            marketing_description: null,
          },
        ],
        testimonials: [
          {
            id: TESTIMONIAL_ID,
            author_name: "Asha",
            author_type: "student",
            text: "Great mentors!",
            course_or_designation: "Alpha Math",
            rating: 5,
            photo_asset_id: null,
            is_visible: true,
            display_order: 0,
          },
        ],
      },
      asset_references: [
        { id: LOGO_ID, usage: "logo", asset_type: "image", alt_text: "Northside Logo" },
        { id: HERO_IMG_ID, usage: "hero", asset_type: "image", alt_text: "Hero Banner" },
        { id: REVOKED_IMG_ID, usage: "about", asset_type: "image", alt_text: "Bad" },
      ],
    },
  };
}

describe("preview helpers", () => {
  it("prefixes safe internal paths and rejects open redirects", () => {
    assert.equal(prefixPreviewHref("/", "/preview"), "/preview");
    assert.equal(prefixPreviewHref("/about", "/preview"), "/preview/about");
    assert.equal(
      prefixPreviewHref("/courses/alpha-math?foo=1", "/preview"),
      "/preview/courses/alpha-math?foo=1"
    );
    assert.equal(prefixPreviewHref("/?course=alpha", "/preview"), "/preview?course=alpha");
    assert.equal(prefixPreviewHref("/preview/about", "/preview"), "/preview/about");
    assert.equal(prefixPreviewHref("//evil.example", "/preview"), "/preview");
    assert.equal(prefixPreviewHref("javascript:alert(1)", "/preview"), "/preview");
    assert.equal(prefixPreviewHref("/bad\npath", "/preview"), "/preview");
    assert.equal(prefixPreviewHref("/about", ""), "/about");
  });

  it("validates preview asset URLs strictly and isolates public vs preview resolution", () => {
    assert.equal(
      validatePreviewAssetUrl("https://storage.example/signed/a.png?sig=1"),
      "https://storage.example/signed/a.png?sig=1"
    );
    assert.equal(
      validatePreviewAssetUrl(`/api/preview-assets/${HERO_IMG_ID}`),
      `/api/preview-assets/${HERO_IMG_ID}`
    );
    assert.equal(validatePreviewAssetUrl("http://storage.example/insecure.png"), null);
    assert.equal(validatePreviewAssetUrl("javascript:alert(1)"), null);
    assert.equal(validatePreviewAssetUrl("data:image/png;base64,abc"), null);
    assert.equal(validatePreviewAssetUrl("https://user:pass@storage.example/a.png"), null);

    // Public mode rejects signed HTTPS preview URLs.
    assert.equal(
      resolveDisplayAssetSrc(
        "https://storage.example/signed/logo.png?sig=abc",
        "northside-draft",
        false
      ),
      null
    );
    // Public mode accepts same-tenant public asset paths.
    assert.deepEqual(
      resolveDisplayAssetSrc(
        `/v1/public/websites/northside-draft/assets/${LOGO_ID}`,
        "northside-draft",
        false
      ),
      { src: `/api/website-assets/${LOGO_ID}` }
    );
    // Preview mode accepts validated HTTPS signed URLs.
    assert.deepEqual(
      resolveDisplayAssetSrc(
        "https://storage.example/signed/logo.png?sig=abc",
        "northside-draft",
        true
      ),
      { src: "https://storage.example/signed/logo.png?sig=abc" }
    );
  });
});

describe("draft preview schema & snapshot adapters", () => {
  it("parses valid backend preview payload and forces non-indexable config metadata", () => {
    const parsed = draftPreviewResponseSchema.safeParse(buildFixture());
    assert.equal(parsed.success, true);

    const config = adaptDraftSnapshotToConfig(buildFixture());
    assert.equal(config.slug, "northside-draft");
    assert.equal(config.seo.indexing_enabled, false);
    assert.equal(config.seo.robots, "noindex,nofollow,noarchive");
    assert.equal(config.seo.google_verification, null);
    assert.equal(config.seo.social_image_url, null);
    assert.equal(config.branding.favicon_url, null);
    assert.equal(config.effective_primary_hostname, "preview.invalid");
    assert.deepEqual(
      config.navigation.map((item) => item.page),
      ["home", "about", "courses", "contact"]
    );
  });

  it("projects all 10 section types in order, filters disabled sections, degrades unknown types, and drops unsafe asset URLs", () => {
    const fixture = buildFixture();
    const page = adaptDraftSnapshotToPage(fixture, "home");
    assert.ok(page);
    assert.deepEqual(
      page.sections.map((s) => s.type),
      [
        "hero",
        "institute_highlights",
        "about",
        "featured_courses",
        "why_choose_us",
        "faculty_showcase",
        "achievements",
        "testimonials",
        "branches",
        "admission_enquiry",
        "unsupported",
      ]
    );
    const about = page.sections.find((s) => s.type === "about");
    assert.equal(about?.type === "about" ? about.image_url : "x", null);

    const featured = page.sections.find((s) => s.type === "featured_courses");
    assert.deepEqual(
      featured?.type === "featured_courses"
        ? featured.courses.map((c) => c.slug)
        : [],
      ["beta-science", "alpha-math"]
    );

    assert.equal(adaptDraftSnapshotToPage(fixture, "faculty"), null);
  });

  it("projects draft course catalog and details respecting page flags and price modes", () => {
    const fixture = buildFixture();
    const catalog = adaptDraftCourseCatalog(fixture, { limit: 10, offset: 0 });
    assert.ok(catalog);
    assert.deepEqual(
      catalog.items.map((c) => c.slug),
      ["beta-science", "alpha-math"]
    );
    assert.equal(catalog.items[0]?.price.mode, "hidden");
    assert.equal(catalog.items[1]?.price.mode, "fixed");

    const detail = adaptDraftCourseDetail(fixture, "alpha-math");
    assert.ok(detail);
    assert.deepEqual(detail.available_branch_codes, ["MAIN"]);

    const disabledDetails: DraftPreviewPayload = {
      ...fixture,
      snapshot: {
        ...fixture.snapshot,
        pages: fixture.snapshot.pages.map((p) =>
          p.type === "course_details" ? { ...p, enabled: false } : p
        ),
      },
    };
    assert.equal(adaptDraftCourseDetail(disabledDetails, "alpha-math"), null);
  });
});

describe("authenticated preview API client & fail-closed auth", () => {
  it("fails closed when preview session exchange is not configured", async () => {
    assert.deepEqual(await authorizePreviewRequest(), { status: "unconfigured" });
  });

  it("rejects malformed instituteId without calling backend", async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const result = await fetchAuthenticatedDraftPreview({
      instituteId: "not-a-uuid",
      accessToken: "secret-token",
      baseUrl: "http://localhost:4000",
    });
    assert.equal(called, false);
    assert.deepEqual(result, { status: "unauthorized" });
  });

  it("sends credentials via headers only, uses no-store, and maps error statuses safely", async () => {
    let seenUrl = "";
    let seenCache: RequestCache | undefined;
    let seenAuth = "";
    let seenInstitute = "";

    globalThis.fetch = async (input, init) => {
      seenUrl = String(input);
      seenCache = init?.cache;
      const headers = new Headers(init?.headers);
      seenAuth = headers.get("authorization") ?? "";
      seenInstitute = headers.get("x-institute-id") ?? "";
      return new Response(JSON.stringify({ data: buildFixture() }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const ok = await fetchAuthenticatedDraftPreview({
      instituteId: INSTITUTE_ID,
      accessToken: "test-bearer-token",
      baseUrl: "http://localhost:4000",
    });
    assert.equal(ok.status, "available");
    assert.equal(seenCache, "no-store");
    assert.equal(seenAuth, "Bearer test-bearer-token");
    assert.equal(seenInstitute, INSTITUTE_ID);
    assert.doesNotMatch(seenUrl, /test-bearer-token/);

    for (const [httpStatus, expected] of [
      [401, "unauthorized"],
      [403, "forbidden"],
      [404, "not_found"],
      [500, "service_error"],
    ] as const) {
      globalThis.fetch = async () =>
        new Response(
          JSON.stringify({ error: { code: "ERR", message: "Denied" } }),
          { status: httpStatus, headers: { "content-type": "application/json" } }
        );
      const res = await fetchAuthenticatedDraftPreview({
        instituteId: INSTITUTE_ID,
        accessToken: "test-bearer-token",
        baseUrl: "http://localhost:4000",
      });
      assert.equal(res.status, expected);
    }
  });
});
