export enum EnhancementResult {
  SUCCESS = 'SUCCESS',
  FAIL = 'FAIL',
  DOWNGRADE = 'DOWNGRADE',
  BREAK = 'BREAK'
}

export interface Sword {
  level: number;
  name: string;
  description: string;
  isBroken: boolean;
  power: number; // Gold per click
}

export interface EnhancementConfig {
  cost: number;
  successRate: number;
  keepOnFail: boolean; // If false, downgrades or breaks
  breakChance: number; // Only applies if keepOnFail is false
}

export interface LogEntry {
  id: string;
  message: string;
  type: 'success' | 'fail' | 'info' | 'danger';
  timestamp: number;
}

export interface GameStats {
  totalClicks: number;
  totalEnhances: number;
  totalFailures: number;
  totalBreaks: number;
  totalSold: number;
  maxLevel: number;
  totalGoldEarned: number;
}

export type AchievementCategory = 'level' | 'click' | 'enhance' | 'fail' | 'break' | 'sell' | 'gold' | 'collection';

export interface Achievement {
  id: string;
  category: AchievementCategory;
  target: number;
  title: string;
  description: string;
  isUnlocked: boolean;
  unlockedAt?: number;
}

export interface CollectionItem {
  id: string; // Unique ID (usually level)
  level: number;
  name: string;
  description: string;
  obtainedAt: number;
}