import { RANK_THRESHOLDS, XP_PER_LEVEL } from '../config/constants';

export const getRankFromXP = (xp) => {
  const ranks = Object.entries(RANK_THRESHOLDS)
    .sort(([, a], [, b]) => b - a)
    .find(([, threshold]) => xp >= threshold);
  
  return ranks ? ranks : 'Novice';
};

export const getNextRankThreshold = (currentXP) => {
  const thresholds = Object.values(RANK_THRESHOLDS)
    .sort((a, b) => a - b)
    .find(t => t > currentXP);
  
  return thresholds || 2000;
};

export const getXPToNextLevel = (xp) => {
  const nextLevelXP = (Math.floor(xp / XP_PER_LEVEL) + 1) * XP_PER_LEVEL;
  return nextLevelXP - xp;
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US').format(num);
};

export const getProgressPercentage = (current, max) => {
  return Math.min((current / max) * 100, 100);
};
