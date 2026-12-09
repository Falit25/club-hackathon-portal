export const PROBLEM_TRACKS = [
  "DeFi & Payments",
  "ZK & Privacy",
  "Web3 Gaming",
  "AI x Blockchain",
  "Open Innovation",
] as const;

export type ProblemTrack = (typeof PROBLEM_TRACKS)[number];

export interface TeamRegistration {
  id: string;
  teamName: string;
  leaderName: string;
  leaderEmail: string;
  teamSize: number;
  problemTrack: ProblemTrack;
  registeredAt: string;
}
