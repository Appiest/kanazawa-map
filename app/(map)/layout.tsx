import type { Metadata, Viewport } from "next";
import { MapResourceHints } from "@/components/map/MapResourceHints";
import { APP_NAME } from "@/lib/config";
import { SITE } from "@/lib/content";
import { hexOf } from "@/styles/palette";

export const metadata: Metadata = {
  title: APP_NAME,
  description: SITE.tagline,
  openGraph: {
    title: APP_NAME,
    description: SITE.tagline,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: hexOf("brand", 900),
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MapResourceHints />
      {children}
    </>
  );
}
