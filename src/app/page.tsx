import { EventHeader } from "@/components/EventHeader";
import { HomeCountdownStrip } from "@/components/home/HomeCountdownStrip";
import { ImpactStatsStrip } from "@/components/home/ImpactStatsStrip";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { DifferentiatorsSection } from "@/components/home/DifferentiatorsSection";
import { DualTechMarquee } from "@/components/home/DualTechMarquee";
import { ProjectBlueprintsSection } from "@/components/home/ProjectBlueprintsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { BottomCtaBanner } from "@/components/home/BottomCtaBanner";

export default function Home() {
  return (
    <div className="flex flex-col overflow-x-clip">
      <EventHeader />
      <HomeCountdownStrip />

      <div className="mx-auto w-full max-w-5xl space-y-14 px-4 py-10 sm:space-y-20 sm:px-6 sm:py-16 lg:space-y-24 lg:py-20">
        <ImpactStatsStrip />
        <HowItWorksSection />
        <DifferentiatorsSection />
        <DualTechMarquee />
        <ProjectBlueprintsSection />
        <FaqSection />
        <BottomCtaBanner />
      </div>
    </div>
  );
}
