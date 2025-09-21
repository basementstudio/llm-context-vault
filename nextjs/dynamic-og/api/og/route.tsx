import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";

export const runtime = "edge";
const defaultTitle = "This is a captivating title crafted specifically for the Blog";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const title = getFinalTitle(searchParams.get("title") || defaultTitle, 100)

    const flautaFont = await fetch(
      new URL("./assets/fonts/flauta.ttf", import.meta.url)
    ).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load font: ${res.status}`);
      }
      return res.arrayBuffer();
    });

    const background = await fetch(
      new URL("./assets/images/background.jpg", import.meta.url)
    ).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load background image: ${res.status}`);
      }
      return res.arrayBuffer();
    });

    const getFontSize = () => {
      const length = title.length;

      const fontScaleFactor = 0.7;

      switch (true) {
        case length >= 90:
          return 60 * fontScaleFactor;
        case length >= 80:
          return 64 * fontScaleFactor;
        case length >= 60:
          return 72 * fontScaleFactor;
        case length >= 40:
          return 80 * fontScaleFactor;
        case length >= 30:
          return 88 * fontScaleFactor;
        case length >= 25:
          return 92 * fontScaleFactor;
        case length >= 20:
          return 110 * fontScaleFactor;
        case length >= 10:
          return 120 * fontScaleFactor;
        default:
          return 153 * fontScaleFactor;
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

  // Remove " | Acme" and trim whitespace
  const cleanStr = str.replace(/\s*\|\s*Acme$/, "").trim();
  return cleanStr.length > limit ? `${cleanStr.slice(0, limit)}...` : cleanStr;
};
