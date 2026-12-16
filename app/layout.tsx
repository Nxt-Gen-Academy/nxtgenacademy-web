import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit, JetBrains_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";
import IntroReveal from "./components/IntroReveal";
import { Toaster } from "@/components/ui/sonner";
import Providers from "./components/Providers";

const sansFont = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const displayFont = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NxtGen Academy | Engineering Tech Careers",
  description: "Invest in your future with transparent pricing and outcome-driven programs tailored to your learning needs and career goals. Build an investor-grade portfolio.",
  metadataBase: new URL("https://nxtgenacademy.com"),
  openGraph: {
    title: "NxtGen Academy | Premium Tech Education",
    description: "Accelerate your career with our flagship programs in Analytics, AI, and Product Management.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NxtGen Academy",
    description: "Accelerate your career with our flagship programs in Analytics, AI, and Product Management.",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sansFont.variable} ${displayFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <NextTopLoader
          color="#005bd2"
          height={3}
          showSpinner={false}
          shadow="0 0 10px #005bd2,0 0 5px #005bd2"
        />
        <IntroReveal />
        <Providers>
          {children}
        </Providers>
        <Toaster />
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      )}
    </html>
  );
}
