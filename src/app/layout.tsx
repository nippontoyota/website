import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-tesla",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export const metadata: Metadata = {
  title: "Nippon Toyota | Official Toyota Dealer in Kerala",
  description: "Welcome to Nippon Toyota. Explore the latest Toyota cars, book a test drive, and get the best deals on your next vehicle in Kerala.",
  keywords: ["Toyota", "Nippon Toyota", "Toyota Dealer Kerala", "Fortuner", "Innova", "Buy Toyota"],
  openGraph: {
    title: "Nippon Toyota | Official Toyota Dealer",
    description: "Welcome to Nippon Toyota. Explore the latest Toyota cars, book a test drive, and get the best deals on your next vehicle.",
    url: "https://www.nippontoyota.co.in",
    siteName: "Nippon Toyota",
    images: [
      {
        url: "/nippon-toyota.png",
        width: 800,
        height: 600,
        alt: "Nippon Toyota Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nippon Toyota | Official Toyota Dealer",
    description: "Welcome to Nippon Toyota. Explore the latest Toyota cars and book a test drive today.",
    images: ["/nippon-toyota.png"],
  },
  icons: {
    icon: "/nippon-toyota.png",
    shortcut: "/nippon-toyota.png",
    apple: "/nippon-toyota.png",
  },
};

import GlobalLeadModal from "@/components/GlobalLeadModal";
import ExitIntentModal from "@/components/ExitIntentModal";
import MotionProvider from "@/components/MotionProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased overflow-x-clip w-full bg-white text-zinc-900`}
    >
      <body className="min-h-full flex flex-col font-sans text-zinc-900 bg-white overflow-x-clip w-full">
        <MotionProvider>
          {children}
          <GlobalLeadModal />
          <ExitIntentModal />
        </MotionProvider>
      </body>
    </html>
  );
}
