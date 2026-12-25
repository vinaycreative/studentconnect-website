import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  prefixPreviewHref,
  resolveDisplayAssetSrc,
} from "@/features/preview/helpers";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  PUBLIC_PAGE_ROUTES,
  validateExternalHttpUrl,
  type BranchesSectionData,
} from "@/features/website";
import { formatOpeningHours, type SectionRenderContext } from "./format-helpers";

export interface BranchesSectionProps {
  section: BranchesSectionData;
  context: SectionRenderContext;
  tone: "default" | "tinted";
}

export function BranchesSection({
  section,
  context,
  tone,
}: BranchesSectionProps) {
  if (section.branches.length === 0) {
    return null;
  }

  const columns: 2 | 3 =
    section.branches.length === 2 || section.layout === "split" ? 2 : 3;
  const isCentered = section.layout === "centered";
  const isMinimal = section.layout === "minimal";

  return (
    <Section
      tone={tone}
      data-section-type="branches"
      data-section-layout={section.layout}
    >
      <div className="space-y-8">
        <SectionHeading
          title={section.heading?.trim() || "Our Branches"}
          description={section.description?.trim() || undefined}
          align={isCentered ? "center" : "left"}
        />

        <ResponsiveGrid columns={columns}>
          {section.branches.map((branch, index) => {
            const coverAsset = resolveDisplayAssetSrc(
              branch.cover_image_url,
              context.slug,
              context.previewMode
            );
            const addressParts = [
              branch.address.trim(),
              [branch.city, branch.state, branch.postal_code]
                .map((part) => part.trim())
                .filter(Boolean)
                .join(", "),
            ].filter(Boolean);
            const addressText = addressParts.join(", ");

            const phoneHref = buildTelHref(branch.public_phone);
            const emailHref = buildMailtoHref(branch.public_email);
            const whatsAppHref = buildWhatsAppHref(
              branch.whatsapp_number,
              context.contact.whatsapp_message
            );
            const mapsHref = validateExternalHttpUrl(branch.maps_url);
            const hours = formatOpeningHours(branch.opening_hours);

            return (
              <Card key={`${branch.name}-${index}`} className="overflow-hidden">
                {!isMinimal && coverAsset ? (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted">
                    <PublicAssetImage
                      src={coverAsset.src}
                      alt={branch.cover_image_alt_text?.trim() || branch.name}
                      width={640}
                      height={400}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <CardHeader>
                  <CardTitle className="text-lg">{branch.name}</CardTitle>
                  {branch.description.trim() ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {branch.description}
                    </p>
                  ) : null}
                </CardHeader>

                <CardContent className="flex-1 space-y-3 text-sm text-muted-foreground">
                  {addressText ? (
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{addressText}</span>
                    </p>
                  ) : null}
                  {phoneHref && branch.public_phone ? (
                    <p>
                      {context.previewMode ? (
                        <span
                          aria-disabled="true"
                          title="Disabled in draft preview"
                          className="inline-flex cursor-not-allowed items-center gap-2 rounded-sm"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{branch.public_phone}</span>
                        </span>
                      ) : (
                        <a
                          href={phoneHref}
                          className="inline-flex items-center gap-2 rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{branch.public_phone}</span>
                        </a>
                      )}
                    </p>
                  ) : null}
                  {emailHref && branch.public_email ? (
                    <p>
                      {context.previewMode ? (
                        <span
                          aria-disabled="true"
                          title="Disabled in draft preview"
                          className="inline-flex cursor-not-allowed items-center gap-2 break-all rounded-sm"
                        >
                          <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{branch.public_email}</span>
                        </span>
                      ) : (
                        <a
                          href={emailHref}
                          className="inline-flex items-center gap-2 break-all rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{branch.public_email}</span>
                        </a>
                      )}
                    </p>
                  ) : null}
                  {whatsAppHref ? (
                    <p>
                      {context.previewMode ? (
                        <span
                          aria-disabled="true"
                          title="Disabled in draft preview"
                          className="inline-flex cursor-not-allowed items-center gap-2 rounded-sm"
                        >
                          <MessageCircle className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </span>
                      ) : (
                        <a
                          href={whatsAppHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <MessageCircle className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </p>
                  ) : null}
                  {!isMinimal && hours.length > 0 ? (
                    <div className="space-y-1.5 pt-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Opening Hours
                      </p>
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                        {hours.map((row) => (
                          <div key={row.day} className="contents">
                            <dt className="font-medium text-foreground">{row.day}</dt>
                            <dd className="text-right text-muted-foreground">{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ) : null}
                </CardContent>

                <CardFooter className="flex-wrap gap-2 pt-2">
                  {mapsHref ? (
                    context.previewMode ? (
                      <span
                        aria-disabled="true"
                        title="Disabled in draft preview"
                        className={`${buttonVariants({ variant: "outline", size: "sm" })} cursor-not-allowed opacity-70`}
                      >
                        Open map
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Open map
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )
                  ) : null}
                  {context.hasContactPage ? (
                    <Link
                      href={prefixPreviewHref(
                        `${PUBLIC_PAGE_ROUTES.contact}?branch=${encodeURIComponent(branch.branch_ref)}`,
                        context.basePath ?? ""
                      )}
                      className={buttonVariants({ variant: "default", size: "sm" })}
                    >
                      Enquire
                    </Link>
                  ) : null}
                </CardFooter>
              </Card>
            );
          })}
        </ResponsiveGrid>
      </div>
    </Section>
  );
}
