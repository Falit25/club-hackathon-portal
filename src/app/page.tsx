import { Navbar } from "@/components/Navbar";
import { MemberDashboardBanner } from "@/components/MemberDashboardBanner";
import { EventHeader } from "@/components/EventHeader";
import { WhyJoinBento } from "@/components/WhyJoinBento";
import { TechMarquee } from "@/components/TechMarquee";
import { ScheduleTimeline } from "@/components/ScheduleTimeline";
import { PortalWorkspace } from "@/components/PortalWorkspace";
import { SpaceSceneWrapper } from "@/components/SpaceSceneWrapper";

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#040406] text-zinc-100">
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
      <EventHeader />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 space-y-24 px-4 py-16 sm:px-6 sm:py-24">
        <WhyJoinBento />
        <TechMarquee />
        <ScheduleTimeline />
        <PortalWorkspace />
      </main>

      <footer className="relative z-10 border-t border-white/[0.08] bg-[#040406]/80 py-8 text-center text-xs sm:text-sm text-zinc-500 backdrop-blur-md">
        <span className="font-medium text-zinc-300">
          Blockchain Club VIT Bhopal
        </span>{" "}
        • 24-Hour Hackathon 2026
      </footer>
    </div>
  );
}
