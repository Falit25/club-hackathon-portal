import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SpaceSceneWrapper } from "@/components/SpaceSceneWrapper";
import { Navbar } from "@/components/Navbar";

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
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="dark h-full antialiased"
    >
      <body className="relative min-h-screen flex flex-col overflow-x-clip bg-[#040406] text-zinc-100 font-sans selection:bg-[#F7931A]/30 selection:text-[#FF9F1C]">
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

          <main className="relative z-10 flex flex-1 flex-col">
            {children}
          </main>

          <footer className="relative z-10 border-t border-white/[0.08] bg-[#040406]/85 backdrop-blur-md">
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 sm:py-12">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-white">
                  Blockchain Club VIT Bhopal
                </p>
                <p className="max-w-xs text-xs leading-relaxed text-zinc-500 sm:text-sm">
                  Student-led Web3 engineering collective hosting the 24-Hour
                  Hackathon on Dec 19–20, 2026.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-zinc-300 sm:text-sm">
                  Portal
                </p>
                <ul className="space-y-2 text-xs text-zinc-500 sm:text-sm">
                  <li>
                    <Link
                      href="/why-join"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Why Join
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tracks"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Tracks
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/schedule"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Schedule
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/register"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Register
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-zinc-300 sm:text-sm">
                  Account
                </p>
                <ul className="space-y-2 text-xs text-zinc-500 sm:text-sm">
                  <li>
                    <Link
                      href="/login"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/signup"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Sign Up
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin"
                      className="inline-block py-0.5 transition-colors hover:text-white"
                    >
                      Admin Console
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
