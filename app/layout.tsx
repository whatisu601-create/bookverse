import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://bookverse-actmen.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BOOKVERSE — Digital Books for Curious Minds",
    template: "%s | BOOKVERSE",
  },
  description:
    "Discover thoughtful digital books, practical ideas, and fresh perspectives at BOOKVERSE.",
  applicationName: "BOOKVERSE",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "BOOKVERSE — Digital Books for Curious Minds",
    description:
      "A considered collection of digital books for curious minds and independent thinkers.",
    siteName: "BOOKVERSE",
    url: siteUrl,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "BOOKVERSE — Digital Books for Curious Minds",
    description:
      "A considered collection of digital books for curious minds and independent thinkers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
