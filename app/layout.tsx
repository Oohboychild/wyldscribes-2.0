import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "WyldScribes — Where Every Story Finds Its Voice",
    template: "%s | WyldScribes",
  },
  description:
    "A premium digital publishing platform for stories about mental health, emotional well-being, and the human experience.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      {/* 
        min-h-screen makes the body at least the height of the screen.
        flex-col allows us to stack children vertically.
      */}
      <body className="min-h-screen antialiased flex flex-col">
        <Navbar />
        {/* 
          flex-1 tells main to take up all remaining space.
          This pushes the footer down to the bottom.
        */}
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}