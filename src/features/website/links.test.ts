import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatPublicAddress,
  getEnquiryCtaHref,
  getNavigationHref,
  getSafeSocialLinks,
  getVisibleNavigation,
  isValidAssetUuid,
  resolvePublicAssetProxySrc,
  validateExternalHttpUrl,
} from "./links.ts";
import type { PublicWebsiteConfig } from "./types.ts";

describe("navigation helpers", () => {
  it("maps only approved navigable page IDs to fixed routes", () => {
    assert.equal(getNavigationHref("home"), "/");
    assert.equal(getNavigationHref("about"), "/about");
    assert.equal(getNavigationHref("courses"), "/courses");
    assert.equal(getNavigationHref("faculty"), "/faculty");
    assert.equal(getNavigationHref("achievements"), "/achievements");
    assert.equal(getNavigationHref("contact"), "/contact");
    assert.equal(getNavigationHref("course_details"), null);
    assert.equal(getNavigationHref("privacy"), null);
    assert.equal(getNavigationHref("https://evil.example"), null);
  });

  it("filters hidden, unsupported, duplicate, and control-char nav entries while preserving order", () => {
    const visible = getVisibleNavigation([
      { page: "courses", label: "Programs", visible: true },
      { page: "home", label: "Home", visible: true },
      { page: "faculty", label: "Faculty", visible: false },
      { page: "courses", label: "Duplicate", visible: true },
      { page: "evil", label: "Injected", visible: true },
      { page: "about", label: "Bad\nLabel", visible: true },
      { page: "contact", label: "  Reach Us  ", visible: true },
    ]);

    assert.deepEqual(visible, [
      { page: "courses", href: "/courses", label: "Programs" },
      { page: "home", href: "/", label: "Home" },
      { page: "contact", href: "/contact", label: "Reach Us" },
    ]);
  });
});

describe("public asset proxy helpers", () => {
  const validAssetId = "2f58c36e-3ca3-4fc2-8a10-b3288ec67131";

  it("maps valid same-tenant asset paths to the local no-store proxy", () => {
    assert.equal(isValidAssetUuid(validAssetId), true);
    assert.equal(isValidAssetUuid("../secret"), false);
    assert.deepEqual(
      resolvePublicAssetProxySrc(
        `/v1/public/websites/northside-academy/assets/${validAssetId}`,
        "northside-academy"
      ),
      {
        assetId: validAssetId,
        src: `/api/website-assets/${validAssetId}`,
      }
    );
  });

  it("rejects cross-tenant, external, signed, and storage asset URLs", () => {
    const rejected = [
      null,
      `/v1/public/websites/riverdale-institute/assets/${validAssetId}`,
      `https://example.supabase.co/storage/v1/object/sign/bucket/${validAssetId}`,
      `/v1/public/websites/northside-academy/assets/not-a-uuid`,
      `javascript:alert(1)`,
      `/api/website-assets/${validAssetId}`,
    ];

    for (const candidate of rejected) {
      assert.equal(
        resolvePublicAssetProxySrc(candidate, "northside-academy"),
        null,
        `expected null for ${String(candidate)}`
      );
    }
  });
});

describe("contact and external link validators", () => {
  it("builds safe tel:, mailto:, and WhatsApp links", () => {
    assert.equal(buildTelHref("+1 (415) 555-0123"), "tel:+14155550123");
    assert.equal(buildTelHref("javascript:alert(1)"), null);
    assert.equal(buildTelHref("123"), null);

    assert.equal(buildMailtoHref(" admissions@northside.example "), "mailto:admissions@northside.example");
    assert.equal(buildMailtoHref("not-an-email"), null);

    assert.equal(
      buildWhatsAppHref("+1 415 555 0123", "Hello there"),
      "https://wa.me/14155550123?text=Hello+there"
    );
    assert.equal(buildWhatsAppHref("12345", "Hi"), null);
  });

  it("rejects unsafe schemes and credentialed social URLs", () => {
    assert.equal(validateExternalHttpUrl("https://instagram.com/northside"), "https://instagram.com/northside");
    assert.equal(validateExternalHttpUrl("http://facebook.com/northside"), "http://facebook.com/northside");
    assert.equal(validateExternalHttpUrl("javascript:alert(1)"), null);
    assert.equal(validateExternalHttpUrl("data:text/html,<script>"), null);
    assert.equal(validateExternalHttpUrl("https://user:pass@example.com"), null);

    const safe = getSafeSocialLinks([
      { platform: "instagram", url: "https://instagram.com/northside" },
      { platform: "youtube", url: "javascript:alert(1)" },
    ]);
    assert.deepEqual(safe, [
      { platform: "instagram", url: "https://instagram.com/northside" },
    ]);
  });

  it("formats only non-empty address parts and gates enquiry CTA on config flags", () => {
    const contact = {
      phone: null,
      email: null,
      address: "100 Main St",
      city: "Portland",
      state: null,
      postal_code: "97201",
      country_code: "US",
      whatsapp_number: null,
      whatsapp_message: "",
      social_links: [],
    };
    assert.equal(formatPublicAddress(contact), "100 Main St, Portland, 97201");
    assert.equal(
      formatPublicAddress({
        ...contact,
        address: null,
        city: null,
        state: null,
        postal_code: null,
      }),
      null
    );

    const baseConfig = {
      header: { show_enquiry_cta: true },
      lead_generation: { enabled: true },
    } as PublicWebsiteConfig;
    assert.equal(getEnquiryCtaHref(baseConfig), "/contact");
    assert.equal(
      getEnquiryCtaHref({
        ...baseConfig,
        lead_generation: { ...baseConfig.lead_generation, enabled: false },
      }),
      null
    );
    assert.equal(
      getEnquiryCtaHref({
        ...baseConfig,
        header: { ...baseConfig.header, show_enquiry_cta: false },
      }),
      null
    );
  });
});
