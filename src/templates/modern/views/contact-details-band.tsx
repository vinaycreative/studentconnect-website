import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ResponsiveGrid, Section } from "@/components/common/section";
import { Card, CardContent } from "@/components/ui/card";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatPublicAddress,
  type PublicWebsiteConfig,
} from "@/features/website";

export interface ContactDetailsBandProps {
  config: PublicWebsiteConfig;
  previewMode?: boolean;
}

export function ContactDetailsBand({
  config,
  previewMode = false,
}: ContactDetailsBandProps) {
  const phoneHref = config.lead_generation.mobile_call_enabled
    ? buildTelHref(config.contact.phone)
    : null;
  const emailHref = config.lead_generation.email_enabled
    ? buildMailtoHref(config.contact.email)
    : null;
  const whatsAppHref = config.lead_generation.floating_whatsapp_enabled
    ? buildWhatsAppHref(
        config.contact.whatsapp_number,
        config.contact.whatsapp_message
      )
    : null;
  const address = formatPublicAddress(config.contact);

  const items = [
    phoneHref && config.contact.phone
      ? {
          key: "phone",
          label: "Phone",
          value: config.contact.phone.trim(),
          href: phoneHref,
          external: false,
          icon: Phone,
        }
      : null,
    emailHref && config.contact.email
      ? {
          key: "email",
          label: "Email",
          value: config.contact.email.trim(),
          href: emailHref,
          external: false,
          icon: Mail,
        }
      : null,
    whatsAppHref
      ? {
          key: "whatsapp",
          label: "WhatsApp",
          value: "Chat on WhatsApp",
          href: whatsAppHref,
          external: true,
          icon: MessageCircle,
        }
      : null,
    address
      ? {
          key: "address",
          label: "Address",
          value: address,
          href: null,
          external: false,
          icon: MapPin,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  if (items.length === 0) {
    return null;
  }

  const columns: 2 | 3 | 4 =
    items.length === 2 ? 2 : items.length === 3 ? 3 : 4;

  return (
    <Section tone="default" spacing="compact" data-view="contact-details">
      <ResponsiveGrid columns={columns}>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.key}>
              <CardContent className="flex flex-col gap-2.5 p-5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                {item.href ? (
                  previewMode ? (
                    <span
                      aria-disabled="true"
                      title="Disabled in draft preview"
                      className="cursor-not-allowed break-all text-sm font-medium text-muted-foreground"
                    >
                      {item.value}
                    </span>
                  ) : (
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className="break-all text-sm font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.value}
                    </a>
                  )
                ) : (
                  <p className="text-sm font-medium text-foreground">
                    {item.value}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </ResponsiveGrid>
    </Section>
  );
}
