import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { ThemeProvider } from "@/lib/theme/ThemeContext";
import {
  MotionRoot,
  ScrollProgressBar,
} from "@/components/motion/MotionPrimitives";
import { CommandPalette } from "@/components/ui/CommandPalette";

export const metadata: Metadata = {
  title: "Bridge3 Academy — Structured Web3 Education for Africa",
  description:
    "From zero knowledge to verified certification. Learn blockchain, DeFi, smart contracts, and career-ready Web3 skills without tutorial chaos.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&f[]=satoshi@400,500,700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('b3_theme');
                const d = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (t === 'light' || (t === 'system' && !d)) {
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="relative min-h-screen overflow-x-hidden">
        {/* Global SVG texture grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[999] bg-grain no-print"
        />
        <ThemeProvider>
          <MotionRoot>
            <ScrollProgressBar />
            <Header />
            <main>{children}</main>
            <Footer />
            <CommandPalette />
          </MotionRoot>
        </ThemeProvider>
      </body>
    </html>
  );
}
