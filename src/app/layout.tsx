import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/providers/CartProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BakeBox | Freshly Baked. Beautifully Delivered.",
    template: "%s | BakeBox Pakistan",
  },
  description:
    "Pakistan's luxury online artisan bakery & patisserie. Handcrafted birthday cakes, wedding tiers, Belgian brownies, gourmet gift boxes, and bespoke custom cakes delivered fresh across Lahore, Karachi, and Islamabad.",
  keywords: [
    "online bakery Pakistan",
    "custom cakes Lahore",
    "luxury cakes Karachi",
    "birthday cakes Islamabad",
    "BakeBox",
    "wedding cakes Pakistan",
    "bakery gift boxes",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF5EE] text-[#3B2318]">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloat />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#FFFDF9",
                color: "#3B2318",
                border: "1px solid #E8DDD0",
              },
            }}
          />
        </CartProvider>
      </body>
    </html>
  );
}
