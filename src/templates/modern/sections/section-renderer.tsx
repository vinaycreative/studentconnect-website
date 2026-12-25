import type {
  EnquiryBranchOption,
  EnquiryCourseOption,
} from "@/features/enquiries";
import { Container } from "@/components/common/container";
import type { PublicPageSection, PublicWebsiteConfig } from "@/features/website";
import { AboutSection } from "./about-section";
import { AchievementsSection } from "./achievements-section";
import { AdmissionEnquirySection } from "./admission-enquiry-section";
import { BranchesSection } from "./branches-section";
import { FacultyShowcaseSection } from "./faculty-showcase-section";
import { FeaturedCoursesSection } from "./featured-courses-section";
import { buildSectionContext, getSectionTone } from "./format-helpers";
import { HeroSection } from "./hero-section";
import { InstituteHighlightsSection } from "./institute-highlights-section";
import { TestimonialsSection } from "./testimonials-section";
import { WhyChooseUsSection } from "./why-choose-us-section";

export interface SectionRendererProps {
  config: PublicWebsiteConfig;
  sections: readonly PublicPageSection[];
  /** Pass true for homepage where the first hero section should own `<h1>`. */
  promoteHeroHeading?: boolean;
  enquiryCourses?: readonly EnquiryCourseOption[];
  enquiryBranches?: readonly EnquiryBranchOption[];
  initialCourseSlug?: string | null;
  initialBranchRef?: string | null;
  previewMode?: boolean;
}

function sectionHasRenderableContent(section: PublicPageSection): boolean {
  switch (section.type) {
    case "hero":
    case "admission_enquiry":
      return true;
    case "institute_highlights":
      return section.items.some((item) => item.label.trim() && item.value.trim());
    case "why_choose_us":
      return section.items.some((item) => item.title.trim() || item.description.trim());
    case "about":
      return Boolean(
        section.heading?.trim() ||
          section.description?.trim() ||
          section.introduction?.trim() ||
          section.vision?.trim() ||
          section.mission?.trim() ||
          section.teaching_approach?.trim() ||
          section.facilities.length > 0 ||
          section.image_url
      );
    case "featured_courses":
      return section.courses.length > 0;
    case "faculty_showcase":
      return section.faculty.length > 0;
    case "achievements":
      return section.achievements.length > 0;
    case "testimonials":
      return section.testimonials.length > 0;
    case "branches":
      return section.branches.length > 0;
    case "unsupported":
      return false;
  }
}

/**
 * Pure typed section-to-component mapper for the `modern` template.
 * Contains no data fetching or server-only APIs so it can be reused directly
 * for subpages (WEB-FE-05) and future authenticated CRM preview (WEB-FE-08).
 */
export function SectionRenderer({
  config,
  sections,
  promoteHeroHeading = false,
  enquiryCourses,
  enquiryBranches,
  initialCourseSlug,
  initialBranchRef,
  previewMode = false,
}: SectionRendererProps) {
  const context = buildSectionContext(config, {
    enquiryCourses,
    enquiryBranches,
    initialCourseSlug,
    initialBranchRef,
    previewMode,
  });
  const renderable = sections.filter(sectionHasRenderableContent);

  if (renderable.length === 0) {
    return (
      <section className="w-full bg-surface-tinted py-16 md:py-24">
        <Container size="narrow" className="max-w-2xl text-center">
          <h1 className="font-display text-3xl font-[var(--heading-weight)] tracking-tight md:text-4xl">
            {config.branding.display_name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Published content for this page is not available yet.
          </p>
        </Container>
      </section>
    );
  }

  const firstHeroIndex = renderable.findIndex((s) => s.type === "hero");
  const toneByIndex = renderable.reduce<Array<"default" | "tinted">>(
    (acc, section) => {
      if (section.type === "hero") {
        acc.push("default");
      } else {
        const nonHeroCount = acc.filter((_, idx) => renderable[idx]?.type !== "hero").length;
        acc.push(getSectionTone(nonHeroCount));
      }
      return acc;
    },
    []
  );

  return (
    <>
      {promoteHeroHeading && firstHeroIndex === -1 ? (
        <h1 className="sr-only">{config.branding.display_name}</h1>
      ) : null}

      {renderable.map((section, index) => {
        if (section.type === "hero") {
          return (
            <HeroSection
              key={`hero-${index}`}
              section={section}
              context={context}
              isPrimaryHeading={promoteHeroHeading && index === firstHeroIndex}
            />
          );
        }

        const tone = toneByIndex[index] ?? "default";

        switch (section.type) {
          case "institute_highlights":
            return (
              <InstituteHighlightsSection
                key={`institute_highlights-${index}`}
                section={section}
                tone={tone}
              />
            );
          case "about":
            return (
              <AboutSection
                key={`about-${index}`}
                section={section}
                context={context}
                tone={tone}
              />
            );
          case "featured_courses":
            return (
              <FeaturedCoursesSection
                key={`featured_courses-${index}`}
                section={section}
                context={context}
                tone={tone}
              />
            );
          case "why_choose_us":
            return (
              <WhyChooseUsSection
                key={`why_choose_us-${index}`}
                section={section}
                tone={tone}
              />
            );
          case "faculty_showcase":
            return (
              <FacultyShowcaseSection
                key={`faculty_showcase-${index}`}
                section={section}
                context={context}
                tone={tone}
              />
            );
          case "achievements":
            return (
              <AchievementsSection
                key={`achievements-${index}`}
                section={section}
                tone={tone}
              />
            );
          case "testimonials":
            return (
              <TestimonialsSection
                key={`testimonials-${index}`}
                section={section}
                tone={tone}
              />
            );
          case "branches":
            return (
              <BranchesSection
                key={`branches-${index}`}
                section={section}
                context={context}
                tone={tone}
              />
            );
          case "admission_enquiry":
            return (
              <AdmissionEnquirySection
                key={`admission_enquiry-${index}`}
                section={section}
                context={context}
                tone={tone}
              />
            );
          case "unsupported":
            return null;
        }
      })}
    </>
  );
}
