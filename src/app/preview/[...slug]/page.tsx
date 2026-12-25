import type { Metadata } from "next";
import { PreviewRouteView } from "@/features/preview/components/preview-route-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft Preview",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export interface PreviewSubPageProps {
  params: Promise<{ slug: string[] }>;
}

export default async function PreviewSubPage({ params }: PreviewSubPageProps) {
  const { slug } = await params;
  return <PreviewRouteView segments={slug ?? []} />;
}
