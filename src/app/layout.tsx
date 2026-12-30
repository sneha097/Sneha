import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-latin/standard.css";
import "@fontsource/kalam/latin-700.css";
import "./globals.css";
import { links, profile } from "@/content/profile";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Sneha Singh, software engineer",
  description: "Walk across Sneha's desk. She's two centimetres tall, and everything on it is something she built.",
  openGraph: { type: "website", siteName: profile.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffd9ac", viewportFit: "cover" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "System Engineer",
  worksFor: { "@type": "Organization", name: "Infosys" },
  url: site,
  sameAs: [links.github, links.linkedin, links.leetcode],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
