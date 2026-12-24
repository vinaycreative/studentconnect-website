import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignSystemShowcase } from "@/components/design-system/design-system-showcase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Design System Showcase | StudentConnect Website",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  // Never expose internal design-system fixtures on production institute domains.
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DesignSystemShowcase />;
}
