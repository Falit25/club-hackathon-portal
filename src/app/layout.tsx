import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "Blockchain Club Hackathon 2026",
  description: "24-hour Web3 hackathon portal for Blockchain Club VIT Bhopal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#040406] text-zinc-100 font-sans selection:bg-[#F7931A]/30 selection:text-[#FF9F1C]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
