import { LEVELS } from '../data/curriculum';
import type {
  AppState,
  BudgetBucket,
  BudgetCategory,
  LevelInfo,
} from '../types/purrpenny';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function getLevelInfo(xp: number): {
  current: LevelInfo;
  progressPercent: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
} {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  if (current.nextLevelXp === null) {
    return {
      current,
      progressPercent: 100,
      xpIntoLevel: xp - current.minXp,
      xpForNextLevel: 0,
    };
  }
  const span = current.nextLevelXp - current.minXp;
  const into = Math.max(0, xp - current.minXp);
  const progressPercent = Math.min(100, Math.round((into / span) * 100));
  return {
    current,
    progressPercent,
    xpIntoLevel: into,
    xpForNextLevel: current.nextLevelXp - xp,
  };
}

export function categoryToBucket(category: BudgetCategory): BudgetBucket {
  switch (category) {
    case 'Salary & Income':
      return 'income';
    case 'Savings & SIP':
      return 'savings';
    case 'Shopping & Lifestyle':
      return 'wants';
    default:
      return 'needs';
  }
}

export function evaluateUnlockedBadges(state: AppState): string[] {
  const unlocked = new Set(state.gamification.unlockedBadgeIds);

  if (state.gamification.completedLessonIds.length >= 1) {
    unlocked.add('first-lesson');
  }
  if (state.gamification.streakDays >= 3) {
    unlocked.add('streak-3');
  }
  if (state.transactions.length >= 5) {
    unlocked.add('budget-tracker');
  }
  const totalGoalSaved = state.savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);
  if (totalGoalSaved >= 10000) {
    unlocked.add('goal-getter');
  }
  if (Object.values(state.gamification.quizScores).some((score) => score === 100)) {
    unlocked.add('quiz-ace');
  }
  if (state.gamification.pennyQuestionsAsked >= 1) {
    unlocked.add('penny-pal');
  }
  if (
    state.gamification.completedLessonIds.includes('banking-upi-safety') &&
    state.gamification.completedLessonIds.includes('credit-cibil-mastery')
  ) {
    unlocked.add('credit-shield');
  }
  if (state.gamification.completedLessonIds.includes('investing-sip-index')) {
    unlocked.add('sip-sprout');
  }

  return Array.from(unlocked);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateSIPProjection(
  monthlyAmount: number,
  annualRatePercent: number,
  years: number,
): { invested: number; estimatedValue: number; estimatedGain: number } {
  const months = Math.max(1, Math.round(years * 12));
  const invested = monthlyAmount * months;
  const r = annualRatePercent / 12 / 100;
  if (r <= 0) {
    return { invested, estimatedValue: invested, estimatedGain: 0 };
  }
  const fv = monthlyAmount * (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
  const estimatedValue = Math.round(fv);
  return {
    invested,
    estimatedValue,
    estimatedGain: Math.max(0, estimatedValue - invested),
  };
}
