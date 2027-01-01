import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/app/providers";
import { ClerkProvider } from "@clerk/nextjs";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LoadingOverlayProvider } from "@/components/LoadingOverlay";
import Footer from "./Footer";
import ConditionalHeader from "./ConditionalHeader";
import StorefrontScroll from "@/components/StorefrontScroll";
import { Anton, Caveat, DM_Sans, Jost, Permanent_Marker, Ruda } from "next/font/google";

const jost = Jost({ subsets: ["latin"], weight: "400", variable: "--font-jost" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });

// Only the homepage uses the handwritten accents.
const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marker",
  preload: false,
});
const caveat = Caveat({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-caveat",
  preload: false,
});

// Keep the dashboard's existing typefaces out of the storefront preload list.
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  preload: false,
});

const ruda = Ruda({
  subsets: ["latin"],
  variable: "--font-ruda",
  preload: false,
});

const fonts = [jost, anton, marker, caveat, dmSans, ruda].map(font => font.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL("https://www.zellm.shop/"),
  title: {
    default: "Zellm | Jewelry",
    template: "%s | Zellm",                                      // pages with a title
  },
  description:
    "Discover Zellm jewelry, delivered across Pakistan.",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: {
      default: "Zellm | Jewelry",
      template: "%s | Zellm",                                      // pages with a title
    },
    description:
      "Shop Zellm's jewelry collection in Pakistan.",
    url: "https://www.zellm.shop/",
    siteName: "Zellm",
    images: [
      {
        url: "https://i.ibb.co/HsGB4VP/IMG-20250725-WA0125.jpg",
        width: 1200,
        height: 630,
        alt: "Zellm Jewelry",
      },
    ],
    locale: "en_PK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: {
      default: "Zellm | Jewelry",
      template: "%s | Zellm",                                      // pages with a title
    },
    description:
      "Explore Zellm jewelry in Pakistan.",
    images: ["https://i.ibb.co/HsGB4VP/IMG-20250725-WA0125.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" data-scroll-behavior="smooth" className={fonts}>
        <head>
          <meta
            name="google-site-verification"
            content="hxnZjoFR8b1M5i1TXWUEILUTuGQbSOhj4oId4vusrWs"
          />
        </head>
        <body>
          <Providers>
            <ConditionalHeader />

            <LoadingOverlayProvider>
              {children}
            </LoadingOverlayProvider>

            <SpeedInsights />
            <Footer />
            <StorefrontScroll />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
