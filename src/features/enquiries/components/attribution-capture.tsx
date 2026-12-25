"use client";

import { useEffect } from "react";
import { captureSessionAttribution } from "../attribution";

/**
 * Captures non-PII entry attribution (`landing_path`, external `referrer`,
 * and UTM parameters) once per browser session for enquiry submissions.
 * Never records personal information or form data.
 */
export function AttributionCapture() {
  useEffect(() => {
    captureSessionAttribution();
  }, []);

  return null;
}
