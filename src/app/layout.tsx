import type { Metadata, Viewport } from "next";
import "./globals.css";
import { certificates, links, profile, studies } from "@/content/profile";
import { early } from "@/lib/mode";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Sneha Singh, software engineer",
  description: "Software engineer in Pune. Walk across her desk to see her skills, experience, education and projects.",
  openGraph: { type: "website", siteName: profile.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#10182f", viewportFit: "cover" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "System Engineer",
  worksFor: { "@type": "Organization", name: "Infosys" },
  url: site,
  alumniOf: studies[2].place,
  hasCredential: certificates,
  sameAs: [links.github, links.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
