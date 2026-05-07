import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/header";

export const metadata: Metadata = {
  title: "Payment Gateway",
  description: "Divyansh Kanojia SoulLab Assignment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-white">
        <Header />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
