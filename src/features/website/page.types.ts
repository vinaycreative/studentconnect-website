export type SectionLayout =
  | "standard"
  | "split"
  | "centered"
  | "cards"
  | "minimal";

export type HeroCtaAction = "contact" | "courses" | "enquiry";

export type HighlightIconKey =
  | "experience"
  | "students"
  | "awards"
  | "faculty"
  | "branches"
  | "custom";

export type TestimonialPresentation = "cards" | "quotes" | "carousel";

export type AdmissionEnquiryPresentation = "button" | "compact" | "full";

export interface PublicPageSeo {
  title: string;
  description: string | null;
  canonical_url: string;
  social_image_url: string | null;
  indexing_enabled: boolean;
  robots: string;
}

export interface PublicTextItem {
  title: string;
  description: string;
}

export interface PublicHighlightItem {
  label: string;
  value: string;
  icon?: HighlightIconKey;
}

export interface PublicCourse {
  slug: string;
  name: string;
  short_description: string;
  duration: {
    value: number | null;
    unit: string | null;
  };
  description: string;
  eligibility: string | null;
  highlights: PublicTextItem[];
  cover_image_url: string | null;
  cover_image_alt_text: string | null;
  price: {
    mode: "hidden" | "starting_from" | "fixed";
    amount: number | null;
  };
  available_branch_codes: string[];
  enquiry_reference: {
    course_slug: string;
    branch_codes: string[];
  };
  seo?: PublicPageSeo;
}

export interface PublicFaculty {
  display_name: string;
  designation: string;
  qualification: string;
  experience_years: number | null;
  specializations: string[];
  biography: string;
  photo_url: string | null;
  photo_alt_text: string | null;
}

export interface PublicAchievement {
  category: string;
  title: string;
  achievement_source: string | null;
  description: string | null;
  year: number | null;
  marketing_description: string | null;
}

export interface PublicTestimonial {
  author_name: string;
  author_type: "student" | "parent";
  text: string;
  course_or_designation: string | null;
  rating: number | null;
  photo_url: null;
}

export interface PublicOpeningHoursDay {
  closed: boolean;
  open: string | null;
  close: string | null;
}

export interface PublicBranch {
  branch_ref: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  description: string;
  public_phone: string | null;
  public_email: string | null;
  whatsapp_number: string | null;
  opening_hours: Record<string, PublicOpeningHoursDay>;
  maps_url: string | null;
  cover_image_url: string | null;
  cover_image_alt_text: string | null;
}

interface SectionBase {
  layout: SectionLayout;
  heading: string | null;
  description: string | null;
}

export interface HeroSectionData extends SectionBase {
  type: "hero";
  cta_label: string | null;
  cta_action: HeroCtaAction | null;
  image_url: string | null;
  image_alt_text: string | null;
}

export interface InstituteHighlightsSectionData extends SectionBase {
  type: "institute_highlights";
  items: PublicHighlightItem[];
}

export interface AboutSectionData extends SectionBase {
  type: "about";
  introduction: string | null;
  vision: string | null;
  mission: string | null;
  teaching_approach: string | null;
  facilities: PublicTextItem[];
  image_url: string | null;
  image_alt_text: string | null;
}

export interface FeaturedCoursesSectionData extends SectionBase {
  type: "featured_courses";
  courses: PublicCourse[];
}

export interface WhyChooseUsSectionData extends SectionBase {
  type: "why_choose_us";
  items: PublicTextItem[];
}

export interface FacultyShowcaseSectionData extends SectionBase {
  type: "faculty_showcase";
  faculty: PublicFaculty[];
}

export interface AchievementsSectionData extends SectionBase {
  type: "achievements";
  achievements: PublicAchievement[];
}

export interface TestimonialsSectionData extends SectionBase {
  type: "testimonials";
  presentation: TestimonialPresentation;
  testimonials: PublicTestimonial[];
}

export interface BranchesSectionData extends SectionBase {
  type: "branches";
  branches: PublicBranch[];
}

export interface AdmissionEnquirySectionData extends SectionBase {
  type: "admission_enquiry";
  cta_label: string;
  presentation: AdmissionEnquiryPresentation;
}

export interface UnsupportedSectionData {
  type: "unsupported";
  rawType: string;
}

export type PublicPageSection =
  | HeroSectionData
  | InstituteHighlightsSectionData
  | AboutSectionData
  | FeaturedCoursesSectionData
  | WhyChooseUsSectionData
  | FacultyShowcaseSectionData
  | AchievementsSectionData
  | TestimonialsSectionData
  | BranchesSectionData
  | AdmissionEnquirySectionData
  | UnsupportedSectionData;

export interface PublicPagePayload {
  page: string;
  title: string | null;
  seo: PublicPageSeo;
  sections: PublicPageSection[];
}

export type PublicPageLookupResult =
  | {
      status: "available";
      data: PublicPagePayload;
    }
  | {
      status: "not_found";
      slug: string;
      page: string;
    }
  | {
      status: "unavailable";
      slug: string;
      page: string;
    }
  | {
      status: "service_error";
      slug: string;
      page: string;
      errorCode: string;
    };
