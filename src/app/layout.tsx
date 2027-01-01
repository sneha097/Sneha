import type { Metadata, Viewport } from "next";
import "./globals.css";
import { certificates, links, profile, studies } from "@/content/profile";
import { skills } from "@/content/skills";
import { early } from "@/lib/mode";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Sneha Singh, software engineer",
  description: "Full-stack software engineer in Pune, at Infosys. Java, Spring Boot, React, Next.js, TypeScript and Postgres. Walk across her desk to see what she has built.",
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
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressCountry: "IN" },
  knowsAbout: skills.map((s) => s.name),
  alumniOf: studies[2].place,
  hasCredential: certificates,
  sameAs: [links.github, links.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="night" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <link rel="preload" href="/fonts/rubik.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
