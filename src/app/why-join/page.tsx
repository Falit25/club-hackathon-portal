import Link from "next/link";
import { WhyJoinBento } from "@/components/WhyJoinBento";
import { PageTransition } from "@/components/ui/PageTransition";
import { buttonVariants } from "@/components/ui/Button";

export default function WhyJoinPage() {
  return (
    <PageTransition className="mx-auto w-full max-w-5xl space-y-12 px-4 py-16 sm:px-6 sm:py-24">
      <WhyJoinBento />

      <div className="flex justify-start">
        <Link
          href="/register"
          className={buttonVariants({ variant: "primary", size: "md" })}
        >
          Register Your Team →
        </Link>
      </div>
    </PageTransition>
  );
}
