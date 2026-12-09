import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SpaceSceneWrapper } from "@/components/SpaceSceneWrapper";
import { Navbar } from "@/components/Navbar";
import { MemberDashboardBanner } from "@/components/MemberDashboardBanner";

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
      <body className="relative min-h-screen flex flex-col bg-[#040406] text-zinc-100 font-sans selection:bg-[#F7931A]/30 selection:text-[#FF9F1C]">
        <AuthProvider>
          <SpaceSceneWrapper />

          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          >
            <div className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#F7931A]/10 blur-[140px]" />
            <div className="absolute -bottom-48 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[#FF6B00]/10 blur-[160px]" />
          </div>

          <Navbar />
          <MemberDashboardBanner />

          <main className="relative z-10 flex flex-1 flex-col">
            {children}
          </main>

          <footer className="relative z-10 border-t border-white/[0.08] bg-[#040406]/80 py-8 text-center text-xs sm:text-sm text-zinc-500 backdrop-blur-md">
            <span className="font-medium text-zinc-300">
              Blockchain Club VIT Bhopal
            </span>{" "}
            • 24-Hour Hackathon 2026
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
