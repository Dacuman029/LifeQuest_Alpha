import { Task, User } from './types';

// Unified XP Formula and Motivational Science
// XP_total = (B_action * D + V_variables) * HB_multiplier

// Constants
const BASE_XP_ACTION = 50;
const DIFFICULTY_WEIGHTS: Record<string, number> = {
  'Easy': 1.0,
  'Medium': 2.0, // Interpolated as the spec only gave Easy(1.0) and Hard(3.0)
  'Hard': 3.0,
  'N/A': 0
};

const HB_MULTIPLIER_ACTIVE = 1.5;
const HB_MULTIPLIER_INACTIVE = 1.0;

// FIPS Pillars
export type Pillar = 'Financial' | 'Intellectual' | 'Physical' | 'Spiritual';

// Map task categories to Pillars
export const CATEGORY_TO_PILLAR: Record<string, Pillar> = {
  'Finance': 'Financial',
  'Career': 'Financial', // Or Intellectual
  'Education': 'Intellectual',
  'Mental Wellness': 'Spiritual',
  'Health': 'Physical',
  'Social': 'Spiritual', // As per spec "Social Connection Quests"
  'Hobbies': 'Intellectual', // Default mapping, could be flexible
  'Home': 'Physical', // Or Financial (asset management)
  'Reward': 'Spiritual' // Enjoyment
};

export interface XPVariables {
  streakBonus?: number;
  comboBonus?: number;
  timelyCompletion?: boolean; // Chronos Bonus
}

export interface HolisticStatus {
  financial: boolean;
  intellectual: boolean;
  physical: boolean;
  spiritual: boolean;
  lastUpdated: Date;
}

/**
 * Calculates the XP for a given action.
 */
export function calculateXP(
  difficulty: string,
  variables: XPVariables = {},
  holisticStatus?: HolisticStatus
): { totalXP: number; breakdown: any } {
  const D = DIFFICULTY_WEIGHTS[difficulty] || 1.0;
  const B_action = BASE_XP_ACTION;

  let V_variables = 0;
  if (variables.streakBonus) V_variables += variables.streakBonus;
  if (variables.comboBonus) V_variables += variables.comboBonus;
  if (variables.timelyCompletion) V_variables += Math.floor(B_action * 0.1); // 10% Chronos Bonus

  const isHolisticActive = checkHolisticBonusActive(holisticStatus);
  const HB_multiplier = isHolisticActive ? HB_MULTIPLIER_ACTIVE : HB_MULTIPLIER_INACTIVE;

  const totalXP = Math.floor((B_action * D + V_variables) * HB_multiplier);

  return {
    totalXP,
    breakdown: {
      base: B_action,
      difficultyMultiplier: D,
      variables: V_variables,
      holisticMultiplier: HB_multiplier,
      isHolisticActive
    }
  };
}

/**
 * Checks if the Holistic Bonus (x1.5) should be active.
 * Grants multiplier if user has logged activity in 3 or more FIPS pillars within preceding 48 hours.
 */
export function checkHolisticBonusActive(status?: HolisticStatus): boolean {
  if (!status) return false;

  // Check if status is within 48 hours (handled by caller usually, but good to check)
  const now = new Date();
  const diffHours = (now.getTime() - status.lastUpdated.getTime()) / (1000 * 60 * 60);
  if (diffHours > 48) return false;

  let activePillars = 0;
  if (status.financial) activePillars++;
  if (status.intellectual) activePillars++;
  if (status.physical) activePillars++;
  if (status.spiritual) activePillars++;

  return activePillars >= 3;
}

/**
 * Updates the holistic status based on a new task completion.
 * This should be called when a task is completed.
 */
export function updateHolisticStatus(
  currentStatus: HolisticStatus,
  taskCategory: string
): HolisticStatus {
  const pillar = CATEGORY_TO_PILLAR[taskCategory];
  if (!pillar) return currentStatus;

  const newStatus = { ...currentStatus, lastUpdated: new Date() };

  // Logic to reset pillars if too old could be complex,
  // but here we just mark the current one as active.
  // A more complex system would track timestamps for each pillar.
  // For MVP, let's assume we are updating the status 'snapshot'
  // and we rely on the backend/store to reset these flags periodically or check timestamps.

  switch (pillar) {
    case 'Financial': newStatus.financial = true; break;
    case 'Intellectual': newStatus.intellectual = true; break;
    case 'Physical': newStatus.physical = true; break;
    case 'Spiritual': newStatus.spiritual = true; break;
  }

  return newStatus;
}
