import {
  formatPublicAddress,
  getSafeSocialLinks,
} from "./links.ts";
import type { PublicCourse } from "./page.types.ts";
import {
  buildCanonicalOrigin,
  resolveAbsolutePublicAssetUrl,
} from "./seo.ts";
import type { PublicWebsiteConfig } from "./types.ts";

/**
 * Safely serializes JSON-LD to prevent `</script>` breakout and HTML/JS injection.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

function currencyFromCountryCode(countryCode?: string): string {
  if (countryCode === "IN") return "INR";
  if (countryCode === "GB") return "GBP";
  return "USD";
}

export function buildOrganizationJsonLd(
  config: PublicWebsiteConfig
): Record<string, unknown> | null {
  const origin = buildCanonicalOrigin(config.effective_primary_hostname);
  if (!origin) {
    return null;
  }

  const logo = resolveAbsolutePublicAssetUrl(
    config.effective_primary_hostname,
    config.branding.logo_url,
    config.slug
  );
  const sameAs = getSafeSocialLinks(config.contact.social_links).map(
    (link) => link.url
  );
  const addressText = formatPublicAddress(config.contact);

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: config.branding.display_name,
    url: `${origin}/`,
  };

  if (config.footer.institute_description.trim()) {
    schema.description = config.footer.institute_description.trim();
  }
  if (logo) {
    schema.logo = logo;
  }
  if (config.contact.phone?.trim()) {
    schema.telephone = config.contact.phone.trim();
  }
  if (config.contact.email?.trim()) {
    schema.email = config.contact.email.trim();
  }
  if (addressText) {
    schema.address = {
      "@type": "PostalAddress",
      ...(config.contact.address?.trim()
        ? { streetAddress: config.contact.address.trim() }
        : {}),
      ...(config.contact.city?.trim()
        ? { addressLocality: config.contact.city.trim() }
        : {}),
      ...(config.contact.state?.trim()
        ? { addressRegion: config.contact.state.trim() }
        : {}),
      ...(config.contact.postal_code?.trim()
        ? { postalCode: config.contact.postal_code.trim() }
        : {}),
      ...(config.contact.country_code?.trim()
        ? { addressCountry: config.contact.country_code.trim() }
        : {}),
    };
  }
  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }

  return schema;
}

export function buildWebSiteJsonLd(
  config: PublicWebsiteConfig
): Record<string, unknown> | null {
  const origin = buildCanonicalOrigin(config.effective_primary_hostname);
  if (!origin) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: config.branding.display_name,
    url: `${origin}/`,
  };
}

export function buildWebPageJsonLd(input: {
  type: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  name: string;
  description?: string | null;
  canonicalUrl: string;
  siteName: string;
  siteUrl: string;
}): Record<string, unknown> {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": input.type,
    name: input.name,
    url: input.canonicalUrl,
    isPartOf: {
      "@type": "WebSite",
      name: input.siteName,
      url: input.siteUrl,
    },
  };
  if (input.description?.trim()) {
    schema.description = input.description.trim();
  }
  return schema;
}

export function buildBreadcrumbJsonLd(
  primaryHostname: string,
  items: ReadonlyArray<{ name: string; path: string }>
): Record<string, unknown> | null {
  const origin = buildCanonicalOrigin(primaryHostname);
  if (!origin || items.length < 2) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, origin).toString(),
    })),
  };
}

export function buildCourseJsonLd(input: {
  config: PublicWebsiteConfig;
  course: PublicCourse;
  canonicalUrl: string;
}): Record<string, unknown> | null {
  const origin = buildCanonicalOrigin(input.config.effective_primary_hostname);
  if (!origin) {
    return null;
  }

  const image = resolveAbsolutePublicAssetUrl(
    input.config.effective_primary_hostname,
    input.course.cover_image_url,
    input.config.slug
  );

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: input.course.name,
    description:
      input.course.short_description.trim() || input.course.description.trim(),
    url: input.canonicalUrl,
    provider: {
      "@type": "EducationalOrganization",
      name: input.config.branding.display_name,
      url: `${origin}/`,
    },
  };

  if (image) {
    schema.image = image;
  }

  // Only emit Offer when marketing price is explicitly published (never operational fees).
  if (
    input.course.price.mode !== "hidden" &&
    input.course.price.amount !== null &&
    Number.isFinite(input.course.price.amount)
  ) {
    schema.offers = {
      "@type": "Offer",
      price: input.course.price.amount,
      priceCurrency: currencyFromCountryCode(input.config.contact.country_code),
    };
  }

  return schema;
}
