import type { EnquiryBranchOption, EnquiryCourseOption } from "./types.ts";

/**
 * Returns branches compatible with the selected course.
 * When no course is selected (or the course lists no branch restriction),
 * all eligible branches remain selectable.
 */
export function filterCompatibleBranches(
  branches: readonly EnquiryBranchOption[],
  courses: readonly EnquiryCourseOption[],
  selectedCourseSlug: string
): EnquiryBranchOption[] {
  if (!selectedCourseSlug) {
    return [...branches];
  }
  const course = courses.find((item) => item.slug === selectedCourseSlug);
  if (!course || course.availableBranchCodes.length === 0) {
    return [...branches];
  }
  const allowed = new Set(course.availableBranchCodes);
  return branches.filter((branch) => allowed.has(branch.branchRef));
}

export function isBranchCompatibleWithCourse(
  branchRef: string,
  courses: readonly EnquiryCourseOption[],
  selectedCourseSlug: string
): boolean {
  if (!branchRef || !selectedCourseSlug) {
    return true;
  }
  const course = courses.find((item) => item.slug === selectedCourseSlug);
  if (!course || course.availableBranchCodes.length === 0) {
    return true;
  }
  return course.availableBranchCodes.includes(branchRef);
}

/**
 * Resolves valid preselected course and branch query values strictly against
 * eligible published options. Incompatible or unknown values are dropped cleanly.
 */
export function resolveInitialEnquirySelection(input: {
  courses: readonly EnquiryCourseOption[];
  branches: readonly EnquiryBranchOption[];
  courseSlugParam?: string | null;
  branchRefParam?: string | null;
}): { courseSlug: string; branchRef: string } {
  const validCourse =
    input.courseSlugParam &&
    input.courses.some((item) => item.slug === input.courseSlugParam)
      ? input.courseSlugParam
      : "";

  const candidateBranch =
    input.branchRefParam &&
    input.branches.some((item) => item.branchRef === input.branchRefParam)
      ? input.branchRefParam
      : "";

  const validBranch =
    candidateBranch &&
    isBranchCompatibleWithCourse(candidateBranch, input.courses, validCourse)
      ? candidateBranch
      : "";

  return { courseSlug: validCourse, branchRef: validBranch };
}

/**
 * Formats a contextual WhatsApp message using only public course/branch names
 * (never personal enquiry form data).
 */
export function buildContextualWhatsAppMessage(input: {
  baseMessage?: string | null;
  courseName?: string | null;
  branchName?: string | null;
}): string {
  const base = input.baseMessage?.trim() || "Hello, I would like to know more.";
  const extras = [
    input.courseName?.trim() ? `Course: ${input.courseName.trim()}` : "",
    input.branchName?.trim() ? `Branch: ${input.branchName.trim()}` : "",
  ].filter(Boolean);

  if (extras.length === 0) {
    return base.slice(0, 500);
  }
  return `${base} (${extras.join(", ")})`.slice(0, 500);
}
