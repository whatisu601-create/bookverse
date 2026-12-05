import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BOOKVERSE — Digital Books for Curious Minds",
    template: "%s | BOOKVERSE",
  },
  description:
    "Discover thoughtful digital books, practical ideas, and fresh perspectives at BOOKVERSE.",
  applicationName: "BOOKVERSE",
  openGraph: {
    title: "BOOKVERSE — Digital Books for Curious Minds",
    description:
      "A considered collection of digital books for curious minds and independent thinkers.",
    siteName: "BOOKVERSE",
    type: "website",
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
