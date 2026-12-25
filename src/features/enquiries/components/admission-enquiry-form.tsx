"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePreviewMode } from "@/features/preview/preview-context";
import type { PublicPrivacySection } from "@/features/website";
import { PrivacyPolicyDialog } from "@/templates/modern/privacy-policy-dialog";
import { readSessionAttribution } from "../attribution";
import {
  filterCompatibleBranches,
  isBranchCompatibleWithCourse,
  resolveInitialEnquirySelection,
} from "../options";
import {
  extractEnquiryFieldErrors,
  publicEnquirySubmissionSchema,
  type EnquiryFieldErrors,
} from "../schema";
import type {
  EnquiryBranchOption,
  EnquiryCourseOption,
  EnquirySubmissionPayload,
} from "../types";

export interface AdmissionEnquiryFormProps {
  displayName: string;
  enabled: boolean;
  successMessage: string;
  privacySections: PublicPrivacySection[];
  courses?: readonly EnquiryCourseOption[];
  branches?: readonly EnquiryBranchOption[];
  initialCourseSlug?: string | null;
  initialBranchRef?: string | null;
  submitLabel?: string;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `enquiry-${crypto.randomUUID()}`;
  }
  return `enquiry-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function AdmissionEnquiryForm({
  displayName,
  enabled,
  successMessage,
  privacySections,
  courses = [],
  branches = [],
  initialCourseSlug,
  initialBranchRef,
  submitLabel = "Submit enquiry",
}: AdmissionEnquiryFormProps) {
  const previewMode = usePreviewMode();
  const idPrefix = useId();
  const initialSelection = useMemo(
    () =>
      resolveInitialEnquirySelection({
        courses,
        branches,
        courseSlugParam: initialCourseSlug,
        branchRefParam: initialBranchRef,
      }),
    [courses, branches, initialCourseSlug, initialBranchRef]
  );

  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [courseSlug, setCourseSlug] = useState(initialSelection.courseSlug);
  const [branchRef, setBranchRef] = useState(initialSelection.branchRef);
  const [message, setMessage] = useState("");
  const [contactAllowed, setContactAllowed] = useState(false);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  // Memory-only idempotency key (never stored in localStorage/sessionStorage).
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const lastIdentityRef = useRef<string>("");

  const compatibleBranches = useMemo(
    () => filterCompatibleBranches(branches, courses, courseSlug),
    [branches, courses, courseSlug]
  );

  const canSubmitOnline = enabled && privacySections.length > 0;

  if (!canSubmitOnline) {
    return (
      <div
        role="status"
        className="rounded-[var(--radius-card)] border border-border bg-surface-tinted p-5 text-sm text-muted-foreground"
      >
        Online admission enquiries are not currently available. Please use the
        published contact options to reach {displayName}.
      </div>
    );
  }

  if (submittedMessage) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="space-y-4 rounded-[var(--radius-card)] border border-success/30 bg-success-subtle p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-success"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-foreground">
              Enquiry received
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {submittedMessage}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setStudentName("");
            setPhone("");
            setEmail("");
            setMessage("");
            setContactAllowed(false);
            setPrivacyAcknowledged(false);
            setHoneypot("");
            setFieldErrors({});
            setFormError(null);
            setSubmittedMessage(null);
            lastIdentityRef.current = "";
            idempotencyKeyRef.current = generateIdempotencyKey();
          }}
        >
          Send another enquiry
        </Button>
      </div>
    );
  }

  const handleCourseChange = (nextSlug: string) => {
    setCourseSlug(nextSlug);
    if (
      branchRef &&
      !isBranchCompatibleWithCourse(branchRef, courses, nextSlug)
    ) {
      setBranchRef("");
    }
    if (fieldErrors.course_slug || fieldErrors.branch_ref) {
      setFieldErrors((prev) => ({
        ...prev,
        course_slug: undefined,
        branch_ref: undefined,
      }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (previewMode.enabled) {
      setFormError(null);
      setFieldErrors({});
      setPreviewNotice("Preview mode: enquiry submission is disabled.");
      return;
    }
    if (isSubmitting) {
      return;
    }

    setPreviewNotice(null);
    setFormError(null);
    setFieldErrors({});

    const normalizedName = studentName.trim();
    const normalizedPhone = phone.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const identitySignature = `${normalizedName}|${normalizedPhone}|${normalizedEmail}`;

    if (lastIdentityRef.current && lastIdentityRef.current !== identitySignature) {
      idempotencyKeyRef.current = generateIdempotencyKey();
    }
    lastIdentityRef.current = identitySignature;

    const attribution = readSessionAttribution();

    const candidatePayload = {
      student_name: studentName,
      phone,
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      ...(courseSlug ? { course_slug: courseSlug } : {}),
      ...(branchRef ? { branch_ref: branchRef } : {}),
      ...(message.trim() ? { message: message.trim() } : {}),
      consent: {
        contact_allowed: contactAllowed,
        privacy_acknowledged: privacyAcknowledged,
      },
      ...(attribution ? { attribution } : {}),
      idempotency_key: idempotencyKeyRef.current,
      ...(honeypot ? { honeypot } : {}),
    };

    const parsed = publicEnquirySubmissionSchema.safeParse(candidatePayload);
    if (!parsed.success) {
      setFieldErrors(extractEnquiryFieldErrors(parsed.error.issues));
      setFormError("Please review the highlighted fields and try again.");
      return;
    }

    const payload: EnquirySubmissionPayload = parsed.data;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
        cache: "no-store",
      });

      const body = (await response.json().catch(() => null)) as
        | { data?: { accepted?: boolean; message?: string } }
        | { error?: { code?: string; message?: string; fieldErrors?: EnquiryFieldErrors } }
        | null;

      if (!response.ok) {
        const errPayload = body && "error" in body ? body.error : undefined;
        if (errPayload?.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setFormError(
          errPayload?.message ||
            "We could not submit your enquiry right now. Please try again."
        );
        return;
      }

      const dataPayload = body && "data" in body ? body.data : undefined;
      if (dataPayload?.accepted) {
        setSubmittedMessage(dataPayload.message?.trim() || successMessage);
      } else {
        setFormError(
          "We could not confirm your submission. Please try again shortly."
        );
      }
    } catch {
      setFormError(
        "Unable to connect right now. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const nameId = `${idPrefix}-name`;
  const phoneId = `${idPrefix}-phone`;
  const emailId = `${idPrefix}-email`;
  const courseId = `${idPrefix}-course`;
  const branchId = `${idPrefix}-branch`;
  const messageId = `${idPrefix}-message`;
  const contactConsentId = `${idPrefix}-contact-consent`;
  const privacyConsentId = `${idPrefix}-privacy-consent`;
  const honeypotId = `${idPrefix}-company`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
      aria-label={`Admission enquiry form for ${displayName}`}
    >
      {previewNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-border bg-surface-tinted px-4 py-3 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{previewNotice}</span>
        </div>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-destructive/30 bg-destructive-subtle px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      {/* Hidden honeypot field for basic automated spam filtering */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={honeypotId}>Leave this field blank</label>
        <input
          id={honeypotId}
          name="website_company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={nameId} required>
            Student full name
          </Label>
          <Input
            id={nameId}
            name="student_name"
            type="text"
            autoComplete="name"
            required
            maxLength={200}
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            aria-invalid={Boolean(fieldErrors.student_name)}
            aria-describedby={fieldErrors.student_name ? `${nameId}-err` : undefined}
            disabled={isSubmitting}
          />
          {fieldErrors.student_name ? (
            <p id={`${nameId}-err`} className="text-xs text-destructive">
              {fieldErrors.student_name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={phoneId} required>
            Mobile number
          </Label>
          <Input
            id={phoneId}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={40}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? `${phoneId}-err` : undefined}
            disabled={isSubmitting}
          />
          {fieldErrors.phone ? (
            <p id={`${phoneId}-err`} className="text-xs text-destructive">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={emailId}>Email address (optional)</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={320}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? `${emailId}-err` : undefined}
          disabled={isSubmitting}
        />
        {fieldErrors.email ? (
          <p id={`${emailId}-err`} className="text-xs text-destructive">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      {courses.length > 0 || branches.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {courses.length > 0 ? (
            <div className="space-y-1.5">
              <Label htmlFor={courseId}>Interested course (optional)</Label>
              <Select
                id={courseId}
                name="course_slug"
                value={courseSlug}
                onChange={(event) => handleCourseChange(event.target.value)}
                aria-invalid={Boolean(fieldErrors.course_slug)}
                disabled={isSubmitting}
              >
                <option value="">General enquiry</option>
                {courses.map((course) => (
                  <option key={course.slug} value={course.slug}>
                    {course.name}
                  </option>
                ))}
              </Select>
              {fieldErrors.course_slug ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.course_slug}
                </p>
              ) : null}
            </div>
          ) : null}

          {branches.length > 0 ? (
            <div className="space-y-1.5">
              <Label htmlFor={branchId}>Preferred branch (optional)</Label>
              <Select
                id={branchId}
                name="branch_ref"
                value={branchRef}
                onChange={(event) => setBranchRef(event.target.value)}
                aria-invalid={Boolean(fieldErrors.branch_ref)}
                disabled={isSubmitting}
              >
                <option value="">No preference</option>
                {compatibleBranches.map((branch) => (
                  <option key={branch.branchRef} value={branch.branchRef}>
                    {[branch.name, branch.city].filter(Boolean).join(", ")}
                  </option>
                ))}
              </Select>
              {fieldErrors.branch_ref ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.branch_ref}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor={messageId}>Message (optional)</Label>
        <Textarea
          id={messageId}
          name="message"
          rows={3}
          maxLength={4000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? `${messageId}-err` : undefined}
          disabled={isSubmitting}
        />
        {fieldErrors.message ? (
          <p id={`${messageId}-err`} className="text-xs text-destructive">
            {fieldErrors.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-3 rounded-[var(--radius-control)] border border-border bg-surface-tinted p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          We use these details solely to respond to your admission enquiry. If
          the prospective student is a minor, please involve a parent or
          guardian.
        </p>

        <div className="space-y-1">
          <div className="flex items-start gap-2.5">
            <Checkbox
              id={contactConsentId}
              checked={contactAllowed}
              onChange={(event) => setContactAllowed(event.target.checked)}
              aria-invalid={Boolean(fieldErrors.contact_allowed)}
              disabled={isSubmitting}
              className="mt-0.5"
            />
            <Label
              htmlFor={contactConsentId}
              required
              className="cursor-pointer font-normal leading-snug text-foreground"
            >
              I agree to be contacted by {displayName} regarding this admission
              enquiry.
            </Label>
          </div>
          {fieldErrors.contact_allowed ? (
            <p className="pl-7 text-xs text-destructive">
              {fieldErrors.contact_allowed}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <div className="flex items-start gap-2.5">
            <Checkbox
              id={privacyConsentId}
              checked={privacyAcknowledged}
              onChange={(event) => setPrivacyAcknowledged(event.target.checked)}
              aria-invalid={Boolean(fieldErrors.privacy_acknowledged)}
              disabled={isSubmitting}
              className="mt-0.5"
            />
            <div className="space-y-1">
              <Label
                htmlFor={privacyConsentId}
                required
                className="cursor-pointer font-normal leading-snug text-foreground"
              >
                I have read and acknowledge the privacy notice.
              </Label>
              <div>
                <PrivacyPolicyDialog
                  displayName={displayName}
                  sections={privacySections}
                />
              </div>
            </div>
          </div>
          {fieldErrors.privacy_acknowledged ? (
            <p className="pl-7 text-xs text-destructive">
              {fieldErrors.privacy_acknowledged}
            </p>
          ) : null}
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        className="min-h-[44px] w-full sm:w-auto"
      >
        {isSubmitting ? "Submitting..." : submitLabel}
      </Button>
    </form>
  );
}
