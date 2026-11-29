import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { DESCRIPTOR, ORGANIZATION } from "@/lib/site/links";
import { hexOf } from "@/styles/palette";

export const metadata: Metadata = {
  title: { default: ORGANIZATION, template: `%s | ${ORGANIZATION}` },
  description: DESCRIPTOR,
  openGraph: { siteName: ORGANIZATION, title: ORGANIZATION, description: DESCRIPTOR, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: hexOf("brand", 900),
  width: "device-width",
  initialScale: 1,
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-site className="flex min-h-dvh flex-col bg-frame font-site text-frame-text">
      <SiteHeader />
      <main id="content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
