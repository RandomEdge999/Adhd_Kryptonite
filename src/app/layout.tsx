import type { Metadata } from "next";
import { Space_Grotesk, Literata } from "next/font/google";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/opendyslexic/400.css";
import "@fontsource/opendyslexic/700.css";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const literata = Literata({
  subsets: ["latin"],
  variable: "--font-reading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ADHD Kryptonite - Distraction-Free Reading",
  description: "A focused reading workspace with narration, synced highlighting, and ADHD-friendly tools for better comprehension.",
  keywords: ["ADHD", "reading", "focus", "narration", "accessibility", "reader view"],
  authors: [{ name: "ADHD Kryptonite" }],
  openGraph: {
    title: "ADHD Kryptonite - Distraction-Free Reading",
    description: "Read any article with narration, synced highlighting, and ADHD-friendly focus tools.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} ${literata.variable}`}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
