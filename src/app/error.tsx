"use client";

import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import { Button } from "@/components/ui/button";

export default function GlobalSegmentError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <WebsiteStatusScreen
      variant="service_error"
      action={
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
      }
    />
  );
}
