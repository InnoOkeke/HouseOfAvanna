import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { StoreHydrator } from "@/components/layout/StoreHydrator";

const bodoni = localFont({
  src: [
    { path: "./fonts/bodoni-regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/bodoni-italic.ttf", weight: "400", style: "italic" },
  ],
  variable: "--font-bodoni",
  display: "swap",
});

const jakarta = localFont({
  src: [
    { path: "./fonts/segoe-regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/segoe-semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/segoe-bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "House of Avanna — Luxury Hair Salon · Wigs & Revamps · Makeup Artistry",
  description:
    "Modern luxury hair salon, virgin wigs & raw hair bundles, bespoke wig revamps, hair care accessories, and bridal/editorial makeup artistry.",
  icons: {
    icon: "/brand/favicon-32x32.png",
    apple: "/brand/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F5F2EC] text-[#111111] antialiased flex flex-col">
        <StoreHydrator />
        <Navbar />
        <CartDrawer />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
