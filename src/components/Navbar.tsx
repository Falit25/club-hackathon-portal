"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Button, buttonVariants } from "@/components/ui/Button";

const DESKTOP_LINKS = [
  { href: "/why-join", label: "Why Join" },
  { href: "/tracks", label: "Tracks" },
  { href: "/schedule", label: "Schedule" },
  { href: "/register", label: "Register" },
];

export function Navbar() {
  const portalStatus = process.env.NEXT_PUBLIC_PORTAL_STATUS;
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [openForPath, setOpenForPath] = useState<string | null>(null);

  const mobileOpen = openForPath === pathname;

  const toggleDrawer = () => {
    setOpenForPath((prev) => (prev === pathname ? null : pathname));
  };

  const closeDrawer = () => {
    setOpenForPath(null);
  };

  const handleLogout = async () => {
    closeDrawer();
    await logout();
    if (pathname === "/dashboard") {
      router.push("/login");
    }
  };

  const desktopNavLinks =
    !loading && user
      ? [...DESKTOP_LINKS, { href: "/dashboard", label: "Dashboard" }]
      : DESKTOP_LINKS;

  const mobileNavLinks = [{ href: "/", label: "Home" }, ...desktopNavLinks];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#040406]/85 backdrop-blur-md">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-6"
      >
        <Link
          href="/"
          onClick={closeDrawer}
          className="flex min-w-0 shrink-0 items-center gap-2"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F7931A]/40 bg-[#F7931A]/15">
            <span className="font-mono text-xs font-semibold text-[#F7931A]">
              BC
            </span>
          </div>
          <span className="whitespace-nowrap text-xs font-semibold tracking-[-0.01em] text-white sm:text-sm">
            Blockchain Club
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {desktopNavLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex h-9 items-center px-3 text-sm font-medium transition-colors ${
                  isActive ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[15px] h-[2px] rounded-full bg-[#F7931A]"
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            data-testid="portal-status-badge"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F7931A]/30 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-200 sm:gap-2 sm:px-3"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F7931A] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F7931A]" />
            </span>
            <span className="max-w-[116px] truncate sm:max-w-none">
              {portalStatus}
            </span>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {!loading && user ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex h-9 max-w-[140px] items-center rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-white/20"
                >
                  <span className="truncate">
                    {user.fullName || user.email}
                  </span>
                </Link>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonVariants({ variant: "secondary", size: "sm" })}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={toggleDrawer}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/[0.08] md:hidden"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {mobileOpen ? (
                <path d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#07070A]/95 backdrop-blur-xl md:hidden"
          >
            <div className="px-4 py-4">
              <div className="flex flex-col gap-1">
                {mobileNavLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeDrawer}
                      className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#F7931A]/15 text-white"
                          : "text-zinc-300 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A]" />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-white/[0.08] pt-4">
                {!loading && user ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs">
                      <span className="min-w-0 truncate font-medium text-zinc-100">
                        {user.fullName || user.email}
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[#F7931A]">
                        {user.role}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="md"
                      className="w-full"
                      onClick={handleLogout}
                    >
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/login"
                      onClick={closeDrawer}
                      className={buttonVariants({
                        variant: "secondary",
                        size: "md",
                        className: "w-full",
                      })}
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      onClick={closeDrawer}
                      className={buttonVariants({
                        variant: "primary",
                        size: "md",
                        className: "w-full",
                      })}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
