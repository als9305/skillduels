export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const APP_NAME = 'SkillDuels';

export const RANKS = {
  NOVICE: 'Novice',
  BRONZE: 'Bronze',
  SILVER: 'Silver',
  GOLD: 'Gold',
  PLATINUM: 'Platinum',
  DIAMOND: 'Diamond',
  GRANDMASTER: 'Grandmaster'
};

export const RANK_THRESHOLDS = {
  NOVICE: 0,
  BRONZE: 100,
  SILVER: 300,
  GOLD: 600,
  PLATINUM: 1000,
  DIAMOND: 1500,
  GRANDMASTER: 2000
};

export const XP_PER_LEVEL = 500;
