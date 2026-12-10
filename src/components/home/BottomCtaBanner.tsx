import React from "react";
import Link from "next/link";

export function BottomCtaBanner() {
  return (
    <section aria-labelledby="cta-heading">
      <div className="rounded-2xl bg-gradient-to-r from-[#FF7A00] via-[#F7931A] to-[#D95B00] p-6 text-center sm:p-12">
        <div className="mx-auto max-w-2xl space-y-4">
          <h2
            id="cta-heading"
            className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
          >
            Ready to build your first Web3 product?
          </h2>
          <p className="text-sm leading-relaxed text-white/90 sm:text-base">
            Registrations are open for teams of 2–4 builders across all
            branches.
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
            <Link
              href="/register"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-white px-5 text-sm font-medium text-[#040406] transition-colors hover:bg-zinc-100 sm:h-10 sm:w-auto"
            >
              Register Your Team
            </Link>
            <Link
              href="/schedule"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-white/35 bg-white/10 px-5 text-sm font-medium text-white transition-colors hover:bg-white/20 sm:h-10 sm:w-auto"
            >
              View Full Schedule
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
