export type CharacterState = 'idle' | 'thinking' | 'speaking' | 'happy';

export type CharacterLevel = 1 | 2 | 3;

export interface UserProgress {
  points: number;
  level: CharacterLevel;
  lastLoginDate: string | null;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface FileData {
  name: string;
  headers: string[];
  rows: string[][];
}

export function getLevel(points: number): CharacterLevel {
  if (points >= 301) return 3;
  if (points >= 101) return 2;
  return 1;
}

export function getLevelLabel(level: CharacterLevel): string {
  switch (level) {
    case 1: return 'Novice Analyst';
    case 2: return 'Data Specialist';
    case 3: return 'AI Commander';
  }
}

export function getPointsToNextLevel(points: number): { current: number; needed: number; progress: number } {
  if (points >= 301) return { current: points, needed: 0, progress: 100 };
  if (points >= 101) return { current: points - 101, needed: 200, progress: ((points - 101) / 200) * 100 };
  return { current: points, needed: 100, progress: (points / 100) * 100 };
}
