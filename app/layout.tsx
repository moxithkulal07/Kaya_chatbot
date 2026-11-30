import type { Metadata, Viewport } from "next";
import { EmeraldBackground } from "@/components/background/EmeraldBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAYA AI — Intelligence with a little personality",
  description:
    "KAYA is a futuristic, multi-provider AI companion built with personality, sharp reasoning, coding assistance, and creative flair.",
};

export const viewport: Viewport = {
  themeColor: "#030406",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark">
      <body className="min-h-full flex flex-col bg-[#030406] text-[#f2f4f7] antialiased selection:bg-emerald-500/30 selection:text-emerald-100">
        <EmeraldBackground />
        {children}
      </body>
    </html>
  );
}
