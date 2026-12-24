export type PublicWebsiteAvailability =
  | "available"
  | "not_found"
  | "unavailable"
  | "service_error";

export interface ResolvedWebsiteContext {
  slug: string;
  requestedHostname: string;
  primaryHostname: string;
  redirectRequired: boolean;
  availability: "available";
}

export type WebsiteLookupResult =
  | {
      status: "available";
      website: ResolvedWebsiteContext;
    }
  | {
      status: "not_found";
      requestedHostname: string | null;
    }
  | {
      status: "unavailable";
      requestedHostname: string | null;
    }
  | {
      status: "service_error";
      requestedHostname: string | null;
      errorCode: string;
    };

export type WebsiteRouteResolution =
  | {
      status: "available";
      website: ResolvedWebsiteContext;
    }
  | {
      status: "redirect";
      website: ResolvedWebsiteContext;
      destination: string;
    }
  | {
      status: "not_found";
      requestedHostname: string | null;
    }
  | {
      status: "unavailable";
      requestedHostname: string | null;
    }
  | {
      status: "service_error";
      requestedHostname: string | null;
      errorCode: string;
    };

/**
 * Thrown strictly when upstream resolution fails unexpectedly (rate limit, 5xx,
 * timeout, network outage, malformed payload, or hostname mismatch).
 * The public message is intentionally generic so error boundaries never leak
 * internal operational details.
 */
export class WebsiteServiceError extends Error {
  readonly code: string;

  constructor(code: string) {
    super("Temporary service error");
    this.name = "WebsiteServiceError";
    this.code = code;
  }
}
