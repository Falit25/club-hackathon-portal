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
    title: "Check-in & Opening",
    description: "Badge pickup, keynote kickoff, and track briefings.",
    category: "Day 1",
    location: "Main Auditorium",
  },
  {
    id: "hacking-begins",
    time: "Day 1 • 10:30 AM",
    title: "Hacking Begins",
    description: "Official start of the 24-hour build sprint.",
    category: "Day 1",
    location: "Innovation Hall",
  },
  {
    id: "mentor-checkin",
    time: "Day 1 • 04:00 PM",
    title: "Mentor Check-in",
    description: "1-on-1 architecture and security feedback with mentors.",
    category: "Day 1",
    location: "Mentor Pods A–D",
  },
  {
    id: "mid-eval",
    time: "Day 2 • 12:00 AM",
    title: "Mid-Evaluation",
    description: "Short checkpoint demos to review prototype progress.",
    category: "Day 2",
    location: "Innovation Hall",
  },
  {
    id: "code-freeze",
    time: "Day 2 • 10:30 AM",
    title: "Code Freeze",
    description: "Final deadline for GitHub repo and deployment links.",
    category: "Day 2",
    location: "Portal",
  },
  {
    id: "final-pitch",
    time: "Day 2 • 12:00 PM",
    title: "Final Pitch & Judging",
    description: "3-minute product demos and 2-minute Q&A with judges.",
    category: "Judging",
    location: "Main Auditorium",
  },
];

const FILTERS: FilterOption[] = ["All", "Day 1", "Day 2", "Judging"];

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
      className="relative space-y-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="schedule-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          Schedule
        </h2>

        <div
          role="tablist"
          aria-label="Filter schedule milestones"
          className="flex w-full gap-1 overflow-x-auto rounded-lg border border-white/[0.08] bg-[#0B0B0F]/75 p-1 backdrop-blur-md sm:inline-flex sm:w-auto"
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
                className={`relative h-9 flex-1 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition-colors sm:flex-none sm:px-3.5 ${
                  isActive ? "text-[#040406]" : "text-zinc-400 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="scheduleFilterPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[#F7931A]"
                  />
                )}
                <span className="relative z-10">{filter}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div ref={timelineRef} className="relative pl-6 sm:pl-12">
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-2 top-2 w-[2px] rounded-full bg-white/10 sm:left-5"
        />

        <motion.div
          aria-hidden="true"
          style={{ scaleY: beamScaleY, transformOrigin: "top" }}
          className="absolute bottom-2 left-2 top-2 w-[2px] rounded-full bg-[#F7931A] sm:left-5"
        />

        <div className="space-y-4" style={{ perspective: 1000 }}>
          {filteredMilestones.map((milestone, idx) => (
            <motion.div
              key={milestone.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[22px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#F7931A] bg-[#040406] sm:-left-[35px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A]" />
              </span>

              <TiltCard className="p-4 sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-medium text-[#F7931A] sm:text-sm">
                      {milestone.time}
                    </span>
                    <span className="text-xs text-zinc-500 sm:text-sm">
                      {milestone.category}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-500 sm:text-sm">
                    {milestone.location}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                  {milestone.title}
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-zinc-400 sm:text-base">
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
