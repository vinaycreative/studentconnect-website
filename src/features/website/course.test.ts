import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fetchPublicCourse, fetchPublicCourses } from "./api.ts";
import { courseSlugSchema } from "./course.schema.ts";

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

function makeCourse(slug: string, name: string, mode: "hidden" | "starting_from" | "fixed" = "fixed", amount: number | null = 500) {
  return {
    slug,
    name,
    short_description: "Short course description.",
    duration: { value: 10, unit: "weeks" },
    description: "Detailed course overview.",
    eligibility: "Open to all learners.",
    highlights: [{ title: "Weekly Labs", description: "Hands-on practice." }],
    cover_image_url: null,
    cover_image_alt_text: null,
    price: { mode, amount },
    available_branch_codes: ["BR-0001"],
    enquiry_reference: { course_slug: slug, branch_codes: ["BR-0001"] },
  };
}

describe("courseSlugSchema", () => {
  it("accepts valid lowercase slugs and rejects reserved or malformed slugs", () => {
    assert.equal(courseSlugSchema.safeParse("advanced-math").success, true);
    assert.equal(courseSlugSchema.safeParse("ai-101").success, true);
    assert.equal(courseSlugSchema.safeParse("ab").success, false);
    assert.equal(courseSlugSchema.safeParse("about").success, false);
    assert.equal(courseSlugSchema.safeParse("courses").success, false);
    assert.equal(courseSlugSchema.safeParse("../evil").success, false);
    assert.equal(courseSlugSchema.safeParse("bad--slug").success, false);
  });
});

describe("fetchPublicCourses", () => {
  it("fetches paginated eligible courses with cache: no-store", async () => {
    let seenCache: RequestCache | undefined;
    let seenUrl = "";

    globalThis.fetch = async (input, init) => {
      seenCache = init?.cache;
      seenUrl = input.toString();
      return jsonResponse({
        data: {
          items: [makeCourse("advanced-math", "Advanced Math", "starting_from", 450)],
          pagination: { limit: 12, offset: 12, total: 13, has_more: false },
        },
      });
    };

    const result = await fetchPublicCourses("northside-academy", {
      limit: 12,
      offset: 12,
      baseUrl: STUB_BASE_URL,
    });

    assert.equal(seenCache, "no-store");
    assert.equal(
      seenUrl,
      "http://localhost:4000/v1/public/websites/northside-academy/courses?limit=12&offset=12"
    );
    assert.equal(result.status, "available");
    if (result.status === "available") {
      assert.equal(result.data.items.length, 1);
      assert.equal(result.data.pagination.total, 13);
    }
  });

  it("returns not_found when courses page is disabled", async () => {
    globalThis.fetch = async () =>
      jsonResponse(
        { error: { code: "PUBLIC_PAGE_NOT_FOUND", message: "Page not found" } },
        404
      );

    const result = await fetchPublicCourses("northside-academy", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(result, { status: "not_found", slug: "northside-academy" });
  });
});

describe("fetchPublicCourse", () => {
  it("fetches tenant-scoped course detail with cache: no-store", async () => {
    let seenCache: RequestCache | undefined;
    let seenPath = "";

    globalThis.fetch = async (input, init) => {
      seenCache = init?.cache;
      seenPath = new URL(input.toString()).pathname;
      return jsonResponse({
        data: { course: makeCourse("advanced-math", "Advanced Math", "hidden", null) },
      });
    };

    const result = await fetchPublicCourse("northside-academy", "advanced-math", {
      baseUrl: STUB_BASE_URL,
    });

    assert.equal(seenCache, "no-store");
    assert.equal(
      seenPath,
      "/v1/public/websites/northside-academy/courses/advanced-math"
    );
    assert.equal(result.status, "available");
    if (result.status === "available") {
      assert.equal(result.course.slug, "advanced-math");
      assert.equal(result.course.price.mode, "hidden");
    }
  });

  it("rejects invalid course slugs without calling backend and fails closed on slug mismatch", async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return jsonResponse({});
    };

    const invalid = await fetchPublicCourse("northside-academy", "about", {
      baseUrl: STUB_BASE_URL,
    });
    assert.equal(called, false);
    assert.deepEqual(invalid, {
      status: "not_found",
      slug: "northside-academy",
      courseSlug: "about",
    });

    globalThis.fetch = async () =>
      jsonResponse({
        data: { course: makeCourse("other-course", "Other Course") },
      });

    const mismatch = await fetchPublicCourse("northside-academy", "advanced-math", {
      baseUrl: STUB_BASE_URL,
    });
    assert.deepEqual(mismatch, {
      status: "service_error",
      slug: "northside-academy",
      courseSlug: "advanced-math",
      errorCode: "PUBLIC_COURSE_MISMATCH",
    });
  });
});
