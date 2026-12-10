export type ScheduleCategory = "Day 1" | "Day 2" | "Judging";

export interface ScheduleMilestone {
  id: string;
  time: string;
  title: string;
  description: string;
  category: ScheduleCategory;
  location: string;
}

export const SCHEDULE_MILESTONES: ScheduleMilestone[] = [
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
