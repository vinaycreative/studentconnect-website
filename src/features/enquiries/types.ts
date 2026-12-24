export interface EnquiryCourseOption {
  slug: string;
  name: string;
  availableBranchCodes: string[];
}

export interface EnquiryBranchOption {
  branchRef: string;
  name: string;
  city: string;
  whatsappNumber: string | null;
}

export interface EnquiryAttribution {
  hostname?: string;
  landing_path?: string;
  referrer?: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
}

export interface EnquirySubmissionPayload {
  student_name: string;
  phone: string;
  email?: string;
  course_slug?: string;
  branch_ref?: string;
  message?: string;
  consent: {
    contact_allowed: true;
    privacy_acknowledged: true;
  };
  attribution?: EnquiryAttribution;
  idempotency_key?: string;
  honeypot?: string;
}

export interface EnquirySubmissionResponse {
  accepted: true;
  message: string;
  replayed: boolean;
}
