import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { OAuthCodeRedirectBoundary } from "@/components/OAuthCodeRedirectBoundary";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GreenSkn Smart Capture",
  description: "Agricultural R&D image capture and Google Drive upload platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <OAuthCodeRedirectBoundary />
        {children}
      </body>
    </html>
  );
}
