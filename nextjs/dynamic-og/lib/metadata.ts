"use server";

import type { Metadata } from "next";

const SITE_CONFIG = {
  fullName: "Acme",
  url: "https://acme.com",
  description: "Acme is a company that makes widgets.",
}

/**
 * Generate dynamic metadata for any page
 */
export async function createMetadata({
  title,
  ogTitle,
  description,
  image,
  pathname,
  canonical,
}: {
  title?: string;
  ogTitle?: string;
  description?: string;
  image?: string;
  pathname?: string;
  defaultOgImage?: boolean;
  canonical?: string;
}): Promise<Metadata> {
  // Use the provided description or fallback to site default
  const metaDescription = description ?? SITE_CONFIG.description;

  const getOgTitle = () => {
    const _ogTitle = ogTitle ?? title;

    if (!_ogTitle) {
      return "";
    }

    return `?title=${encodeURIComponent(_ogTitle)}`;
  };

  const generatedOgImage = `${SITE_CONFIG.url}/api/og${getOgTitle()}`;

  // Use provided image or fallback to site default
  const ogImage = image ?? generatedOgImage;

  // URL composition
  const url = pathname
    ? `${SITE_CONFIG.url}${pathname.startsWith("/") ? "" : "/"}${pathname}`
    : SITE_CONFIG.url;

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title: title,
    description: metaDescription,
    keywords: [
      "AI-powered sales platform",
      "Agentic CRM",
      "Revenue operating system",
      "Warehouse-native solution",
      "Customer knowledge graph",
    ],
    authors: [{ name: "Rox Team" }],
    icons: {
      icon: [
        {
          url: "/favicon.svg",
          sizes: "any",
          type: "image/svg+xml",
        },
        {
          url: "/favicon-96x96-dark.png",
          sizes: "96x96",
          type: "image/png",
          media: "(prefers-color-scheme: dark)",
        },
        {
          url: "/favicon-96x96-light.png",
          sizes: "96x96",
          type: "image/png",
          media: "(prefers-color-scheme: light)",
        },
      ],
      other: [{ rel: "mask-icon", url: "/favicon.ico", color: "#f6f6f6" }],
    },
    manifest: "/site.webmanifest",
    applicationName: SITE_CONFIG.fullName,
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      title: title,
      description: metaDescription,
      siteName: SITE_CONFIG.fullName,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: metaDescription,
      images: [ogImage],
    },
    alternates: {
      canonical: canonical ?? "/",
    },
  };
}
