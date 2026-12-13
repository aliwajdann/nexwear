import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/app/providers";
import { ClerkProvider } from "@clerk/nextjs";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LoadingOverlayProvider } from "@/components/LoadingOverlay";
import Footer from "./Footer";
import ConditionalHeader from "./ConditionalHeader";
import StorefrontScroll from "@/components/StorefrontScroll";
import { DM_Sans, Ruda } from 'next/font/google';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ruda = Ruda({
  subsets: ['latin'],
  variable: '--font-ruda',
  display: 'swap',
});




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
      <html lang="en" data-scroll-behavior="smooth" className={`${dmSans.variable} ${ruda.variable}`}>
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
