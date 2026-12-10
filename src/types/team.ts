export const PROBLEM_TRACKS = [
  "DeFi & Payments",
  "ZK & Privacy",
  "Web3 Gaming",
  "AI x Blockchain",
  "Open Innovation",
] as const;

export type ProblemTrack = (typeof PROBLEM_TRACKS)[number];

export type StageStatus = "pending" | "passed" | "failed";

export interface PortalSettings {
  registrationsOpen: boolean;
  hackathonStartAt: string;
  stage1Locked: boolean;
  stage2Locked: boolean;
  stage3Locked: boolean;
  winnersLocked: boolean;
}

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  registrationsOpen: true,
  hackathonStartAt: "2026-12-19T09:00:00+05:30",
  stage1Locked: false,
  stage2Locked: false,
  stage3Locked: false,
  winnersLocked: false,
};

export interface TeamRegistration {
  id: string;
  teamName: string;
  leaderName: string;
  leaderEmail: string;
  teamSize: number;
  problemTrack: ProblemTrack;
  registeredAt: string;
  projectTitle?: string | null;
  githubUrl?: string | null;
  demoUrl?: string | null;
  stage1Status?: StageStatus;
  stage2Status?: StageStatus;
  stage3Status?: StageStatus;
  winnerRank?: number | null;
}
