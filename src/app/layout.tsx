import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/layouts/site-footer";
import { SiteHeader } from "@/components/layouts/site-header";
import { Analytics } from "@/components/analytics/analytics";
import { createMetadata, getSiteUrl } from "@/lib/seo";
import { company } from "@/lib/company";

export const metadata: Metadata = createMetadata({});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const siteUrl = getSiteUrl()?.origin;
  const structuredData = { "@context": "https://schema.org", "@graph": [{ "@type": "Organization", name: company.legalName, alternateName: company.brandName, url: siteUrl, address: { "@type": "PostalAddress", addressLocality: company.city, addressCountry: company.countryCode }, ...(company.email ? { email: company.email } : {}), description: "Product development, private label and packaging solutions for skincare, peptide and professional projects." }, { "@type": "WebSite", name: company.brandName, url: siteUrl }] };
  return <html lang="en"><body className="flex min-h-screen flex-col"><SiteHeader /><main className="flex-1">{children}</main><SiteFooter /><Analytics /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} /></body></html>;
}
