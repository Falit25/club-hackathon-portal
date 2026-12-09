import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";

export const metadata: Metadata = {
  title: "Blockchain Club VIT Bhopal • 24-Hour Hackathon 2026",
  description:
    "Decentralise. Build. Ship. Official event portal for the Blockchain Club VIT Bhopal 24-Hour Hackathon 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#040406] text-slate-100 font-sans selection:bg-[#F7931A]/30 selection:text-[#FF9F1C]">
        <AuthProvider>
          {children}
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
