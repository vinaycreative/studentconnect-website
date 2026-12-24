import { lookupPublicCourses, lookupPublicPage } from "../website/resolve.ts";
import type { EnquiryBranchOption, EnquiryCourseOption } from "./types.ts";

/**
 * Loads eligible published course and branch options for enquiry form dropdowns.
 * Silently returns empty lists when the corresponding page is disabled so general
 * enquiries continue to work cleanly.
 */
export async function loadEnquiryFormOptions(slug: string): Promise<{
  courses: EnquiryCourseOption[];
  branches: EnquiryBranchOption[];
}> {
  const [coursesResult, contactPage] = await Promise.all([
    lookupPublicCourses(slug, 50, 0),
    lookupPublicPage(slug, "contact"),
  ]);

  const courses: EnquiryCourseOption[] =
    coursesResult.status === "available"
      ? coursesResult.data.items.map((course) => ({
          slug: course.slug,
          name: course.name,
          availableBranchCodes: [...course.available_branch_codes],
        }))
      : [];

  const branches: EnquiryBranchOption[] = [];
  const seenBranch = new Set<string>();
  if (contactPage.status === "available") {
    for (const section of contactPage.data.sections) {
      if (section.type === "branches") {
        for (const branch of section.branches) {
          if (!seenBranch.has(branch.branch_ref)) {
            seenBranch.add(branch.branch_ref);
            branches.push({
              branchRef: branch.branch_ref,
              name: branch.name,
              city: branch.city,
              whatsappNumber: branch.whatsapp_number,
            });
          }
        }
      }
    }
  }

  return { courses, branches };
}
