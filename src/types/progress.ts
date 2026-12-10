import type { LabId } from '../components/MiniLabSection';

export type CreationPlatform = 'Scratch' | 'Code.org' | 'CodeCombat' | 'Roblox Studio' | 'Python';

export type BeltId = 'blanche' | 'jaune' | 'verte' | 'bleue' | 'noire';

export const ALLOWED_BELT_IDS: BeltId[] = ['blanche', 'jaune', 'verte', 'bleue', 'noire'];

export interface CreationEntry {
  id: string;
  platform: CreationPlatform;
  title: string;
  note: string;
  createdAt: string;
}

export interface DuelStats {
  gamesPlayed: number;
  childWins: number;
  parentWins: number;
  draws: number;
  bestChildScore: number;
  lastPlayedAt: string;
}

export interface SessionLogEntry {
  id: string;
  dateIso: string; // YYYY-MM-DD
  title: string;
  minutes: number;
}

export interface StoredProgress {
  completedMilestones: string[];
  triedPlatforms: string[];
  completedLabs: LabId[];
  checkedCharterIds: string[];
  checkedHomeIds: string[];
  explorerName: string;
  creations: CreationEntry[];
  duelStats: DuelStats;
  sessionHistory: SessionLogEntry[];
  earnedBelts: BeltId[];
}

export interface ChildProfile {
  id: string;
  progress: StoredProgress;
}

export interface FamilyWorkspaceState {
  activeProfileId: string;
  profiles: ChildProfile[];
  soundEnabled: boolean;
  readingComfort: boolean;
  parentPinHash: string | null;
}

export const CREATION_PLATFORMS: CreationPlatform[] = [
  'Scratch',
  'Code.org',
  'CodeCombat',
  'Roblox Studio',
  'Python',
];

export const DEFAULT_DUEL_STATS: DuelStats = {
  gamesPlayed: 0,
  childWins: 0,
  parentWins: 0,
  draws: 0,
  bestChildScore: 0,
  lastPlayedAt: '',
};

export const DEFAULT_PROGRESS: StoredProgress = {
  completedMilestones: [],
  triedPlatforms: [],
  completedLabs: [],
  checkedCharterIds: [],
  checkedHomeIds: [],
  explorerName: '',
  creations: [],
  duelStats: { ...DEFAULT_DUEL_STATS },
  sessionHistory: [],
  earnedBelts: [],
};
