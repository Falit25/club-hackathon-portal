"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { TiltCard } from "@/components/TiltCard";

type ScheduleCategory = "Day 1" | "Day 2" | "Judging";
type FilterOption = "All" | ScheduleCategory;

interface Milestone {
  id: string;
  time: string;
  title: string;
  description: string;
  category: ScheduleCategory;
  location: string;
}

const MILESTONES: Milestone[] = [
  {
    id: "checkin",
    time: "Day 1 • 09:00 AM",
    title: "Check-in & Opening Ceremony",
    description:
      "Team badge pickup, swag distribution, keynote kickoff, and track briefings.",
    category: "Day 1",
    location: "Main Auditorium",
  },
  {
    id: "hacking-begins",
    time: "Day 1 • 10:30 AM",
    title: "Hacking Begins",
    description:
      "Official start of the 24-hour build sprint. Repos initialized and API keys distributed.",
    category: "Day 1",
    location: "Innovation Hall",
  },
  {
    id: "mentor-checkin",
    time: "Day 1 • 04:00 PM",
    title: "Mentor Check-in",
    description:
      "1-on-1 architecture, smart contract security, and UX feedback with industry mentors.",
    category: "Day 1",
    location: "Mentor Pods A–D",
  },
  {
    id: "mid-eval",
    time: "Day 2 • 12:00 AM",
    title: "Midnight Mid-Evaluation",
    description:
      "Quick checkpoint demos to verify core prototype progress and unblock technical hurdles.",
    category: "Day 2",
    location: "Innovation Hall",
  },
  {
    id: "code-freeze",
    time: "Day 2 • 10:30 AM",
    title: "Code Freeze & Submission",
    description:
      "Hard deadline for GitHub repo push, Vercel deployment link, and pitch deck upload.",
    category: "Day 2",
    location: "Devpost / Portal",
  },
  {
    id: "final-pitch",
    time: "Day 2 • 12:00 PM",
    title: "Final Pitch & Judging",
    description:
      "3-minute live product demos followed by 2-minute Q&A with the judging panel and awards.",
    category: "Judging",
    location: "Main Auditorium",
  },
];

const FILTERS: FilterOption[] = ["All", "Day 1", "Day 2", "Judging"];

const CATEGORY_STYLES: Record<ScheduleCategory, string> = {
  "Day 1": "border-[#F7931A]/40 bg-[#F7931A]/10 text-[#FF9F1C]",
  "Day 2": "border-orange-400/40 bg-orange-500/10 text-orange-300",
  Judging: "border-amber-300/40 bg-amber-400/15 text-amber-200",
};

export function ScheduleTimeline() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("All");
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 60%"],
  });

  const beamScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const filteredMilestones =
    activeFilter === "All"
      ? MILESTONES
      : MILESTONES.filter((item) => item.category === activeFilter);

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-heading"
      className="relative space-y-10"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9F1C]">
            24-Hour Run of Show
          </p>
          <h2
            id="schedule-heading"
            className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            Event Schedule
          </h2>
          <p className="text-sm text-slate-400">
            Track every milestone from genesis block to final demo.
          </p>
        </div>

        {/* Filter Pills with Framer Motion layoutId */}
        <div
          role="tablist"
          aria-label="Filter schedule milestones"
          className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-xl"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive ? "text-[#040406]" : "text-slate-300 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="scheduleFilterPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] shadow-[0_0_20px_rgba(247,147,26,0.45)]"
                  />
                )}
                <span className="relative z-10">{filter}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Glowing Timeline */}
      <div ref={timelineRef} className="relative pl-8 sm:pl-12">
        {/* Static track line */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-3 top-2 w-[2px] rounded-full bg-white/10 sm:left-5"
        />

        {/* Scroll-driven glowing orange beam */}
        <motion.div
          aria-hidden="true"
          style={{ scaleY: beamScaleY, transformOrigin: "top" }}
          className="absolute bottom-2 left-3 top-2 w-[2px] rounded-full bg-gradient-to-b from-[#FF9F1C] via-[#F7931A] to-[#FF6B00] shadow-[0_0_16px_rgba(247,147,26,0.8)] sm:left-5"
        />

        <div className="space-y-6" style={{ perspective: 1000 }}>
          {filteredMilestones.map((milestone, idx) => (
            <motion.div
              key={milestone.id}
              initial={{ opacity: 0, y: 26, rotateX: 8 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              {/* Glowing timeline node */}
              <span
                aria-hidden="true"
                className="absolute -left-[25px] top-6 flex h-4 w-4 items-center justify-center rounded-full border border-[#F7931A] bg-[#040406] shadow-[0_0_14px_rgba(247,147,26,0.8)] sm:-left-[35px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF9F1C]" />
              </span>

              <TiltCard className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#FF9F1C]">
                      {milestone.time}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        CATEGORY_STYLES[milestone.category]
                      }`}
                    >
                      {milestone.category}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    <span className="text-slate-500">Location: </span>
                    <span className="font-medium text-slate-200">
                      {milestone.location}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold text-white transition-colors group-hover:text-[#FF9F1C] sm:text-xl">
                  {milestone.title}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {milestone.description}
                </p>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
