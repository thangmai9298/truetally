import type { Metadata, Viewport } from "next";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/inter/200.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getAllArticles } from "@/lib/content";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  SILOS,
} from "@/lib/site";

export const viewport: Viewport = {
  themeColor: "#fbf8f6",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: `${SITE_NAME} Testing Lab` }],
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const entries = getAllArticles().map((article) => ({
    title: article.frontmatter.title,
    urlPath: article.urlPath,
    siloLabel: SILOS[article.silo].shortLabel,
    score: article.frontmatter.tallyScore,
  }));

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col overflow-x-clip bg-cream-paper text-ink-black antialiased">
        <Header entries={entries} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
