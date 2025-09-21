# Dynamic OG Image Generator

A complete Next.js solution for generating dynamic Open Graph (OG) images with custom titles, fonts, and backgrounds. This system automatically creates social media preview images for your pages without requiring manual image creation.

## Features

- 🎨 **Dynamic OG Images**: Generate custom OG images with dynamic titles
- 🔤 **Custom Fonts**: Support for custom fonts (Flauta included)
- 🖼️ **Background Images**: Custom background images for OG cards
- 📱 **Responsive Design**: Optimized for social media platforms (1200x630px)
- ⚡ **Edge Runtime**: Fast image generation using Next.js Edge Runtime
- 🎯 **SEO Optimized**: Automatic metadata generation with proper Open Graph tags
- 🔄 **Auto-scaling Text**: Font size automatically adjusts based on title length

## Project Structure

```
dynamic-og/
├── api/
│   └── og/
│       ├── route.tsx          # OG image generation endpoint
│       └── assets/
│           ├── fonts/
│           │   └── flauta.ttf # Custom font file
│           └── images/
│               └── background.jpg # Background image
├── lib/
│   └── metadata.ts            # Metadata generation utility
└── README.md
```

## Step-by-Step Implementation Guide

### 1. Create the API Route

Create the OG image generation endpoint at `app/api/og/route.tsx`:

```typescript
import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";

export const runtime = "edge";
const defaultTitle = "Your Default Title Here";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const title = getFinalTitle(searchParams.get("title") || defaultTitle, 100);

    // Load custom font
    const flautaFont = await fetch(
      new URL("./assets/fonts/flauta.ttf", import.meta.url)
    ).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load font: ${res.status}`);
      }
      return res.arrayBuffer();
    });

    // Load background image
    const background = await fetch(
      new URL("./assets/images/background.jpg", import.meta.url)
    ).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load background image: ${res.status}`);
      }
      return res.arrayBuffer();
    });

    // Dynamic font sizing based on title length
    const getFontSize = () => {
      const length = title.length;
      const fontScaleFactor = 0.7;

      switch (true) {
        case length >= 90: return 60 * fontScaleFactor;
        case length >= 80: return 64 * fontScaleFactor;
        case length >= 60: return 72 * fontScaleFactor;
        case length >= 40: return 80 * fontScaleFactor;
        case length >= 30: return 88 * fontScaleFactor;
        case length >= 25: return 92 * fontScaleFactor;
        case length >= 20: return 110 * fontScaleFactor;
        case length >= 10: return 120 * fontScaleFactor;
        default: return 153 * fontScaleFactor;
      }
    };

    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            color: "#FF5E00",
            width: "100%",
            height: "100%",
            fontFamily: "Flauta",
            backgroundImage: `url(data:image/jpeg;base64,${Buffer.from(
              background
            ).toString("base64")})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "248px 92px 132px",
            }}
          >
            <div
              style={{
                display: "flex",
                width: "886px",
                backgroundColor: "rgba(0, 0, 0, 0.4)",
                padding: "6px 10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: "100%",
                  border: "1px solid #FF5E00",
                  padding: "16px 32px",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: getFontSize(),
                    lineHeight: 1.1,
                    letterSpacing: "-0.04em",
                    textWrap: 'pretty',
                    textAlign: "center",
                  }}
                >
                  {title}
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 642,
        fonts: [
          {
            name: "Flauta",
            data: flautaFont,
            style: "normal",
          },
        ],
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=86400",
        },
      }
    );
  } catch (e: unknown) {
    if (e instanceof Error) {
      console.error(`Failed to generate OG image: ${e.message}`);
    } else {
      console.error("An unknown error occurred while generating OG image");
    }

    return new Response("Failed to generate the image", {
      status: 500,
    });
  }
}

const getFinalTitle = (str: string | null | undefined, limit: number) => {
  if (!str) return defaultTitle;
  
  // Remove site name suffix and trim whitespace
  const cleanStr = str.replace(/\s*\|\s*YourSiteName$/, "").trim();
  return cleanStr.length > limit ? `${cleanStr.slice(0, limit)}...` : cleanStr;
};
```

### 3. Add Assets

#### 3.1 Custom Font
- Place your custom font file at `app/api/og/assets/fonts/flauta.ttf`
- Supported formats: `.ttf`, `.otf`
- Update the font name in the code if using a different font

#### 3.2 Background Image
- Place your background image at `app/api/og/assets/images/background.jpg`
- Recommended size: 1200x630px or larger
- Supported formats: `.jpg`, `.jpeg`, `.png`
- The image will be automatically resized and cropped to fit

### 4. Create Metadata Utility

Create `lib/metadata.ts` for generating page metadata:

```typescript
"use server";

import type { Metadata } from "next";

const SITE_CONFIG = {
  fullName: "Your Site Name",
  url: "https://yoursite.com",
  description: "Your site description for SEO.",
}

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
  canonical?: string;
}): Promise<Metadata> {
  const metaDescription = description ?? SITE_CONFIG.description;

  const getOgTitle = () => {
    const _ogTitle = ogTitle ?? title;
    if (!_ogTitle) return "";
    return `?title=${encodeURIComponent(_ogTitle)}`;
  };

  const generatedOgImage = `${SITE_CONFIG.url}/api/og${getOgTitle()}`;
  const ogImage = image ?? generatedOgImage;

  const url = pathname
    ? `${SITE_CONFIG.url}${pathname.startsWith("/") ? "" : "/"}${pathname}`
    : SITE_CONFIG.url;

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title: title,
    description: metaDescription,
    keywords: [
      "Your", "relevant", "keywords", "here"
    ],
    authors: [{ name: "Your Name" }],
    icons: {
      icon: [
        {
          url: "/favicon.svg",
          sizes: "any",
          type: "image/svg+xml",
        },
      ],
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
```

### 5. Configure Your Site

Update the `SITE_CONFIG` object in `lib/metadata.ts`:

```typescript
const SITE_CONFIG = {
  fullName: "Your Company Name",        // Your site/company name
  url: "https://yoursite.com",          // Your domain
  description: "Your site description", // Default meta description
}
```

### 6. Use in Your Pages

```typescript
// app/blog/[slug]/page.tsx
import { createMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  
  return createMetadata({
    title: post.title,
    description: post.excerpt,
    pathname: `/blog/${params.slug}`,
  });
}

export default function BlogPost({ params }: { params: { slug: string } }) {
  // Your component
}
```

### 7. Customization Options

#### 7.1 Styling the OG Image

Modify the JSX in `route.tsx` to customize:
- **Colors**: Change `color: "#FF5E00"` and border colors
- **Layout**: Adjust padding, margins, and positioning
- **Typography**: Modify font size, line height, letter spacing
- **Background**: Change background image or add gradients

#### 7.2 Font Size Scaling

Adjust the `getFontSize()` function to change how text scales:
- Modify `fontScaleFactor` for overall scaling
- Add/remove breakpoints for different title lengths
- Change the base font sizes for each breakpoint

#### 7.3 Adding More Assets

To add additional fonts or images:
1. Place files in the appropriate `assets/` subdirectory
2. Load them in the `GET` function using `fetch()`
3. Reference them in the JSX or font configuration

### 8. Testing

#### 8.1 Test the OG Image Endpoint

Visit your OG image endpoint directly:
```
https://yoursite.com/api/og
https://yoursite.com/api/og?title=Your%20Custom%20Title
```

#### 8.2 Test Social Media Sharing

Use these tools to preview your OG images:
- [OGraph Previewer](https://chromewebstore.google.com/detail/ograph-previewer/ggcfeakcnodgcmmllfdbmngekljbhiim?pli=1)
- [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
- [Twitter Card Validator](https://cards-dev.twitter.com/validator)
- [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/)

### 9. Performance Optimization

#### 9.1 Caching
The system includes automatic caching with `Cache-Control: public, max-age=86400` (24 hours).

#### 9.2 Edge Runtime
Using `export const runtime = "edge"` ensures fast image generation.

#### 9.3 Image Optimization
- Use optimized background images (compressed by a tool like [TinyPNG](https://tinypng.com/))
- Keep font files as small as possible
- Consider using system fonts for better performance

### 10. Troubleshooting

#### Common Issues:

1. **Font not loading**: Ensure the font file path is correct and the file exists
2. **Background image not showing**: Check the image path and format
3. **Text not fitting**: Adjust the font size scaling or container dimensions
4. **OG image not updating**: Clear your browser cache and social media cache

#### Debug Mode:
Add console logs to debug issues:
```typescript
console.log('Title:', title);
console.log('Font loaded:', !!flautaFont);
console.log('Background loaded:', !!background);
```

## Example Usage

Once implemented, your OG images will be automatically generated for any page that uses the `createMetadata` function. The system will:

1. Take the page title
2. Generate a custom OG image with that title
3. Include the image in the page's metadata
4. Display the image when shared on social media

## License

This implementation is provided as-is for educational and commercial use. Customize the styling, fonts, and images to match your brand.
