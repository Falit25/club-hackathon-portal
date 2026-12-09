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
    <div className="relative min-h-screen flex flex-col bg-[#040406] text-slate-100">
      {/* Fixed 3D WebGL Starfield & Scroll-Driven Blockchain Coin */}
      <SpaceSceneWrapper />

      {/* Warm Amber/Orange Horizon Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#F7931A]/12 blur-[140px]" />
        <div className="absolute -bottom-48 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[#FF6B00]/15 blur-[160px]" />
      </div>

      <Navbar />
      <MemberDashboardBanner />
      <EventHeader />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-24 px-4 py-16 sm:px-6 lg:px-8">
        <WhyJoinBento />
        <TechMarquee />
        <ScheduleTimeline />
        <PortalWorkspace />
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#040406]/80 py-8 text-center text-xs text-slate-400 backdrop-blur-xl">
        <span className="font-semibold text-white">
          Blockchain Club VIT Bhopal
        </span>{" "}
        • 24-Hour Hackathon 2026 • Decentralise . Build . Ship .
      </footer>
    </div>
  );
}
