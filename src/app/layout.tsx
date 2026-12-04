import { GeistSans } from "geist/font/sans"
import type { Metadata } from "next"
import "./globals.css"

import Footer from "@/components/ui/Footer"
import { NavBar } from "@/components/ui/Navbar"
import { siteConfig } from "./siteConfig"

export const metadata: Metadata = {
  metadataBase: new URL("https://ecovitai.com"),
  title: `${siteConfig.name} — Power & Tariff Underwriting for AI Campuses`,
  description: siteConfig.description,
  keywords: [
    "AI Data Center Power",
    "Large Load Tariff",
    "Grid Flexibility Underwriting",
    "Dominion GS-5",
    "EIA-930",
  ],
  authors: [
    {
      name: "EcoVitAI",
      url: "https://ecovitai.com",
    },
  ],
  creator: "EcoVitAI",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: `${siteConfig.name} — Power & Tariff Underwriting for AI Campuses`,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Power & Tariff Underwriting for AI Campuses`,
    description: siteConfig.description,
  },
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${GeistSans.className} min-h-screen overflow-x-hidden scroll-auto bg-gray-50 antialiased selection:bg-orange-100 selection:text-orange-600`}
      >
        <NavBar />
        {children}
        <Footer />
      </body>
    </html>
  )
}
