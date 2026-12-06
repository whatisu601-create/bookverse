import BookVerseWorld from "@/components/BookVerseWorld";\nimport type { Metadata } from "next";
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
      <body><div className="world-shell"><BookVerseWorld /><div className="world-atmosphere" aria-hidden="true"><span className="world-orbit world-orbit-one" /><span className="world-orbit world-orbit-two" /><span className="world-light world-light-one" /><span className="world-light world-light-two" /><span className="world-floor" /></div><div className="world-content">{children}</div></div></body>
    </html>
  );
}
