import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { submitPublicEnquiry } from "./api.ts";
import {
  buildAttributionFromLocation,
  sanitizeLandingPath,
  sanitizeReferrerUrl,
} from "./attribution.ts";
import {
  buildContextualWhatsAppMessage,
  filterCompatibleBranches,
  isBranchCompatibleWithCourse,
  resolveInitialEnquirySelection,
} from "./options.ts";
import {
  extractEnquiryFieldErrors,
  publicEnquirySubmissionSchema,
} from "./schema.ts";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const courses = [
  { slug: "advanced-math", name: "Advanced Math", availableBranchCodes: ["BR-0001"] },
  { slug: "general-science", name: "General Science", availableBranchCodes: [] },
];

const branches = [
  { branchRef: "BR-0001", name: "Downtown", city: "Portland", whatsappNumber: "+14155550123" },
  { branchRef: "BR-0002", name: "Westside", city: "Beaverton", whatsappNumber: null },
];

describe("publicEnquirySubmissionSchema", () => {
  it("accepts valid general and contextual payloads with explicit consent", () => {
    const parsed = publicEnquirySubmissionSchema.safeParse({
      student_name: "Avery Student",
      phone: "+1 (415) 555-0123",
      email: "  Avery@Example.TEST ",
      course_slug: "advanced-math",
      branch_ref: "BR-0001",
      message: "Please share schedule details.",
      consent: { contact_allowed: true, privacy_acknowledged: true },
      idempotency_key: "enquiry-12345678",
    });

    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.email, "avery@example.test");
    }
  });

  it("rejects missing required fields, bad phone, missing consent, and unknown fields", () => {
    const missing = publicEnquirySubmissionSchema.safeParse({
      student_name: "",
      phone: "123",
      consent: { contact_allowed: false, privacy_acknowledged: false },
    });
    assert.equal(missing.success, false);
    if (!missing.success) {
      const errors = extractEnquiryFieldErrors(missing.error.issues);
      assert.ok(errors.student_name);
      assert.ok(errors.phone);
      assert.ok(errors.contact_allowed);
      assert.ok(errors.privacy_acknowledged);
    }

    const extraField = publicEnquirySubmissionSchema.safeParse({
      student_name: "Avery",
      phone: "+14155550123",
      institute_slug: "evil-tenant",
      consent: { contact_allowed: true, privacy_acknowledged: true },
    });
    assert.equal(extraField.success, false);
  });
});

describe("course & branch compatibility helpers", () => {
  it("filters compatible branches and drops incompatible preselection", () => {
    assert.deepEqual(
      filterCompatibleBranches(branches, courses, "advanced-math").map((b) => b.branchRef),
      ["BR-0001"]
    );
    assert.equal(isBranchCompatibleWithCourse("BR-0002", courses, "advanced-math"), false);
    assert.equal(isBranchCompatibleWithCourse("BR-0002", courses, "general-science"), true);

    assert.deepEqual(
      resolveInitialEnquirySelection({
        courses,
        branches,
        courseSlugParam: "advanced-math",
        branchRefParam: "BR-0002",
      }),
      { courseSlug: "advanced-math", branchRef: "" }
    );
    assert.deepEqual(
      resolveInitialEnquirySelection({
        courses,
        branches,
        courseSlugParam: "unknown",
        branchRefParam: "BR-0001",
      }),
      { courseSlug: "", branchRef: "BR-0001" }
    );
  });

  it("builds contextual WhatsApp message using only public names", () => {
    assert.equal(
      buildContextualWhatsAppMessage({
        baseMessage: "Hello",
        courseName: "Advanced Math",
        branchName: "Downtown",
      }),
      "Hello (Course: Advanced Math, Branch: Downtown)"
    );
  });
});

describe("attribution sanitization", () => {
  it("strips query/hash, ignores same-origin referrers, and captures supported UTMs", () => {
    assert.equal(sanitizeLandingPath("/courses/math?foo=bar#top"), "/courses/math");
    assert.equal(sanitizeLandingPath("//evil.example/path"), undefined);
    assert.equal(
      sanitizeReferrerUrl("https://google.com/search?q=secret", "https://northside.example"),
      "https://google.com/search"
    );
    assert.equal(
      sanitizeReferrerUrl("https://northside.example/courses", "https://northside.example"),
      undefined
    );
    assert.equal(
      sanitizeReferrerUrl("https://user:pass@evil.example/x"),
      undefined
    );

    assert.deepEqual(
      buildAttributionFromLocation({
        pathname: "/courses/advanced-math",
        search: "?utm_source=search&utm_campaign=fall&ignored=1",
        referrer: "https://ref.example/page?token=abc",
        origin: "https://northside.example",
      }),
      {
        landing_path: "/courses/advanced-math",
        referrer: "https://ref.example/page",
        utm_source: "search",
        utm_campaign: "fall",
      }
    );
  });
});

describe("submitPublicEnquiry", () => {
  it("posts to tenant endpoint with cache: no-store and optional Idempotency-Key header", async () => {
    let seenUrl = "";
    let seenCache: RequestCache | undefined;
    let seenKey: string | null = null;

    globalThis.fetch = async (input, init) => {
      seenUrl = input.toString();
      seenCache = init?.cache;
      seenKey = new Headers(init?.headers).get("Idempotency-Key");
      return new Response(
        JSON.stringify({
          data: { accepted: true, message: "Thank you!", replayed: false },
        }),
        { status: 201, headers: { "content-type": "application/json" } }
      );
    };

    const result = await submitPublicEnquiry(
      "northside-academy",
      {
        student_name: "Avery Student",
        phone: "+14155550123",
        consent: { contact_allowed: true, privacy_acknowledged: true },
      },
      { baseUrl: "http://localhost:4000", idempotencyKey: "key-12345678" }
    );

    assert.equal(
      seenUrl,
      "http://localhost:4000/v1/public/websites/northside-academy/enquiries"
    );
    assert.equal(seenCache, "no-store");
    assert.equal(seenKey, "key-12345678");
    assert.deepEqual(result, {
      accepted: true,
      message: "Thank you!",
      replayed: false,
    });
  });
});
