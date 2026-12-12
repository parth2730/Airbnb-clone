import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthModal } from "@/components/AuthModal";
import { ComingSoonModal } from "@/components/ComingSoonModal";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { ThemedToaster, ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Airbnb India | Holiday Homes, Villas, Cabins & Experiences",
  description:
    "Discover unique villas, heritage havelis, mountain cabins, and beachfront stays across India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-white text-[#222222] antialiased transition-colors duration-200">
        <ThemeProvider>
          <AuthProvider>
            <Suspense fallback={<div className="h-20 border-b border-[#EBEBEB] bg-white" />}>
              <Navbar />
            </Suspense>
            <main className="min-h-[calc(100vh-80px)]">{children}</main>
            <Footer />
            <AuthModal />
            <ComingSoonModal />
            <ThemedToaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
