import { z } from "zod";

export const ENQUIRY_MAX_BODY_BYTES = 32 * 1024;

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

const cleanText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .refine(
      (value) => !hasControlChars(value),
      `${label} contains unsupported characters.`
    );

const optionalCleanAttribution = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !hasControlChars(value), "Unsupported characters")
    .transform((value) => value || null)
    .optional();

export const enquiryPhoneSchema = z
  .string()
  .trim()
  .min(1, "Please enter a mobile number.")
  .max(40, "Mobile number must be 40 characters or fewer.")
  .refine((value) => {
    if (!/^[+\d\s().-]+$/.test(value)) {
      return false;
    }
    const digits = value.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15;
  }, "Enter a valid mobile number with 7 to 15 digits.");

export const enquiryEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(320, "Email address must be 320 characters or fewer.")
  .email("Enter a valid email address.");

export const enquiryAttributionSchema = z
  .object({
    hostname: z.string().trim().max(300).optional(),
    landing_path: z.string().trim().max(1000).optional(),
    referrer: z.string().trim().max(2000).optional(),
    utm_source: optionalCleanAttribution(200),
    utm_medium: optionalCleanAttribution(200),
    utm_campaign: optionalCleanAttribution(200),
    utm_content: optionalCleanAttribution(200),
    utm_term: optionalCleanAttribution(200),
  })
  .strict();

/**
 * Exact mirror of studentconnect-backend websitePublicEnquirySchema
 * (studentconnect-backend/src/modules/websites/website-enquiries.schema.ts).
 */
export const publicEnquirySubmissionSchema = z
  .object({
    student_name: cleanText(200, "Student name").min(
      1,
      "Please enter the student's full name."
    ),
    phone: enquiryPhoneSchema,
    email: enquiryEmailSchema.optional(),
    course_slug: z
      .string()
      .trim()
      .min(3)
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Select a valid course.")
      .optional(),
    branch_ref: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[A-Za-z0-9-]+$/, "Select a valid branch.")
      .optional(),
    message: cleanText(4000, "Message").optional(),
    consent: z
      .object({
        contact_allowed: z.literal(true, {
          message: "Please confirm we may contact you regarding this enquiry.",
        }),
        privacy_acknowledged: z.literal(true, {
          message: "Please acknowledge the privacy policy before submitting.",
        }),
      })
      .strict(),
    attribution: enquiryAttributionSchema.optional(),
    idempotency_key: z.string().trim().min(8).max(160).optional(),
    honeypot: z.string().max(200).optional(),
  })
  .strict();

export const publicEnquiryResponseSchema = z.object({
  accepted: z.literal(true),
  message: z.string().min(1),
  replayed: z.boolean(),
});

export interface EnquiryFieldErrors {
  student_name?: string;
  phone?: string;
  email?: string;
  course_slug?: string;
  branch_ref?: string;
  message?: string;
  contact_allowed?: string;
  privacy_acknowledged?: string;
}

export function extractEnquiryFieldErrors(
  issues: readonly z.core.$ZodIssue[]
): EnquiryFieldErrors {
  const errors: EnquiryFieldErrors = {};

  for (const issue of issues) {
    const key = issue.path.join(".");
    if (key === "student_name" && !errors.student_name) {
      errors.student_name = issue.message;
    } else if (key === "phone" && !errors.phone) {
      errors.phone = issue.message;
    } else if (key === "email" && !errors.email) {
      errors.email = issue.message;
    } else if (key === "course_slug" && !errors.course_slug) {
      errors.course_slug = issue.message;
    } else if (key === "branch_ref" && !errors.branch_ref) {
      errors.branch_ref = issue.message;
    } else if (key === "message" && !errors.message) {
      errors.message = issue.message;
    } else if (key === "consent.contact_allowed" && !errors.contact_allowed) {
      errors.contact_allowed = issue.message;
    } else if (
      key === "consent.privacy_acknowledged" &&
      !errors.privacy_acknowledged
    ) {
      errors.privacy_acknowledged = issue.message;
    }
  }

  return errors;
}
