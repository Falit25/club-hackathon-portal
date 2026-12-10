import { ScheduleTimeline } from "@/components/ScheduleTimeline";
import { PageTransition } from "@/components/ui/PageTransition";

export default function SchedulePage() {
  return (
    <PageTransition className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:py-24">
      <ScheduleTimeline />
    </PageTransition>
  );
}
