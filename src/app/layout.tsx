import type { Metadata } from "next";
import { getFontClassName } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudentConnect Website",
  description: "Shared multi-tenant public website application for StudentConnect institutes.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${getFontClassName("modern-sans")} h-full antialiased`}
      data-font="modern-sans"
      data-appearance="clean"
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}
