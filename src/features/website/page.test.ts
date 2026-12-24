import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fetchPublicPage } from "./api.ts";
import { publicPagePayloadSchema } from "./page.schema.ts";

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

const sampleSeo = {
  title: "Northside Academy",
  description: "Public academy homepage",
  canonical_url: "https://northside-academy.studentconnect.com/",
  social_image_url: null,
  indexing_enabled: true,
  robots: "index,follow",
};

const allTenSections = [
  {
    type: "hero",
    layout: "split",
    heading: "Welcome to Northside",
    description: "Hands-on learning.",
    cta_label: "Explore Courses",
    cta_action: "courses",
    image_url: null,
    image_alt_text: null,
  },
  {
    type: "institute_highlights",
    layout: "cards",
    heading: "Highlights",
    description: null,
    items: [{ label: "Campuses", value: "2", icon: "branches" }],
  },
  {
    type: "about",
    layout: "split",
    heading: "About Us",
    description: null,
    introduction: "Founded to help learners.",
    vision: "Clear vision.",
    mission: "Strong mission.",
    teaching_approach: "Practical mentoring.",
    facilities: [{ title: "Labs", description: "Equipped study labs." }],
    image_url: null,
    image_alt_text: null,
  },
  {
    type: "featured_courses",
    layout: "cards",
    heading: "Featured Courses",
    description: null,
    courses: [
      {
        slug: "advanced-math",
        name: "Advanced Mathematics",
        short_description: "Small group instruction.",
        duration: { value: 12, unit: "weeks" },
        description: "Full description.",
        eligibility: null,
        highlights: [],
        cover_image_url: null,
        cover_image_alt_text: null,
        price: { mode: "hidden", amount: null },
        available_branch_codes: ["BR-0001"],
        enquiry_reference: {
          course_slug: "advanced-math",
          branch_codes: ["BR-0001"],
        },
        seo: sampleSeo,
      },
    ],
  },
  {
    type: "why_choose_us",
    layout: "cards",
    heading: "Why Choose Us",
    description: null,
    items: [{ title: "Mentors", description: "Experienced instructors." }],
  },
  {
    type: "faculty_showcase",
    layout: "cards",
    heading: "Faculty",
    description: null,
    faculty: [
      {
        display_name: "Dr. Morgan Lee",
        designation: "Lead Instructor",
        qualification: "PhD Mathematics",
        experience_years: 10,
        specializations: ["Calculus"],
        biography: "Teaches applied math.",
        photo_url: null,
        photo_alt_text: null,
      },
    ],
  },
  {
    type: "achievements",
    layout: "cards",
    heading: "Achievements",
    description: null,
    achievements: [
      {
        category: "academic",
        title: "Regional Olympiad Finalist",
        achievement_source: "State Board",
        description: "Placed top ten.",
        year: 2025,
        marketing_description: null,
      },
    ],
  },
  {
    type: "testimonials",
    layout: "centered",
    heading: "Testimonials",
    description: null,
    presentation: "carousel",
    testimonials: [
      {
        author_name: "Sam Parent",
        author_type: "parent",
        text: "Clear progress every week.",
        course_or_designation: "Grade 10 Parent",
        rating: 5,
        photo_url: null,
      },
    ],
  },
  {
    type: "branches",
    layout: "cards",
    heading: "Branches",
    description: null,
    branches: [
      {
        branch_ref: "BR-0001",
        name: "Downtown Campus",
        address: "100 Main St",
        city: "Portland",
        state: "OR",
        postal_code: "97201",
        description: "Main learning center.",
        public_phone: "+14155550123",
        public_email: "downtown@northside.example",
        whatsapp_number: "+14155550123",
        opening_hours: {
          monday: { closed: false, open: "09:00", close: "18:00" },
          sunday: { closed: true, open: null, close: null },
        },
        maps_url: "https://maps.example/downtown",
        cover_image_url: null,
        cover_image_alt_text: null,
      },
    ],
  },
  {
    type: "admission_enquiry",
    layout: "standard",
    heading: "Start Admissions",
    description: "Speak with our team.",
    cta_label: "Enquire now",
    presentation: "full",
  },
];

describe("publicPagePayloadSchema", () => {
  it("parses all 10 supported sections in published order", () => {
    const parsed = publicPagePayloadSchema.parse({
      page: "home",
      title: "Home",
      seo: sampleSeo,
      sections: allTenSections,
    });

    assert.equal(parsed.sections.length, 10);
    assert.deepEqual(
      parsed.sections.map((section) => section.type),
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
      ]
    );
  });

  it("downgrades unknown future section types safely without failing the page", () => {
    const parsed = publicPagePayloadSchema.parse({
      page: "home",
      title: "Home",
      seo: sampleSeo,
      sections: [
        allTenSections[0],
        { type: "future_gallery_v3", layout: "cards", extra: true },
      ],
    });

    assert.equal(parsed.sections.length, 2);
    assert.deepEqual(parsed.sections[1], {
      type: "unsupported",
      rawType: "future_gallery_v3",
    });
  });

  it("rejects malformed known section payloads", () => {
    const result = publicPagePayloadSchema.safeParse({
      page: "home",
      title: "Home",
      seo: sampleSeo,
      sections: [{ type: "hero", layout: "invalid-layout" }],
    });

    assert.equal(result.success, false);
  });
});

describe("fetchPublicPage", () => {
  it("fetches /pages/home with cache: no-store and verifies echoed page name", async () => {
    let seenCache: RequestCache | undefined;
    let seenPath = "";

    globalThis.fetch = async (input, init) => {
      seenCache = init?.cache;
      seenPath = new URL(input.toString()).pathname;
      return jsonResponse({
        data: {
          page: "home",
          title: "Home",
          seo: sampleSeo,
          sections: [allTenSections[0]],
        },
      });
    };

    const result = await fetchPublicPage("northside-academy", "home", {
      baseUrl: STUB_BASE_URL,
    });

    assert.equal(seenCache, "no-store");
    assert.equal(seenPath, "/v1/public/websites/northside-academy/pages/home");
    assert.equal(result.status, "available");
    if (result.status === "available") {
      assert.equal(result.data.sections.length, 1);
      assert.equal(result.data.sections[0]?.type, "hero");
    }
  });

  it("returns not_found on 404 PUBLIC_PAGE_NOT_FOUND and fails closed on page mismatch", async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { error: { code: "PUBLIC_PAGE_NOT_FOUND", message: "Page not found" } },
        404
      );
    const missing = await fetchPublicPage("northside-academy", "home", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(missing, {
      status: "not_found",
      slug: "northside-academy",
      page: "home",
    });

    globalThis.fetch = async () =>
      jsonResponse({
        data: {
          page: "about",
          title: "About",
          seo: sampleSeo,
          sections: [],
        },
      });
    const mismatch = await fetchPublicPage("northside-academy", "home", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(mismatch, {
      status: "service_error",
      slug: "northside-academy",
      page: "home",
      errorCode: "PUBLIC_PAGE_MISMATCH",
    });
  });
});
