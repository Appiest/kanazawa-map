import type { Metadata } from "next";
import { fontVariables } from "@/styles/fonts";
import { publicOrigin } from "@/lib/paths";
import "./theme.css";

const origin = publicOrigin();

export const metadata: Metadata = {
  ...(origin ? { metadataBase: new URL(origin) } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-bg-page text-text-body antialiased">{children}</body>
    </html>
  );
}
