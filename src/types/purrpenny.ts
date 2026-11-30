export type NavTab = 'dashboard' | 'learn' | 'penny' | 'budget' | 'profile';

export type LessonLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TopicCategory =
  | 'Budgeting'
  | 'Saving'
  | 'Banking'
  | 'Credit'
  | 'Taxes'
  | 'Investing'
  | 'Personal Finance';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonSection {
  heading: string;
  body: string;
  indiaExample: string;
  tip: string;
}

export interface Lesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  topic: TopicCategory;
  level: LessonLevel;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  keyTakeaways: string[];
  sections: LessonSection[];
  quiz: QuizQuestion[];
}

export type TransactionType = 'income' | 'expense';

export type BudgetCategory =
  | 'Housing & Rent'
  | 'Food & Chai'
  | 'Transport & Metro'
  | 'Bills & UPI'
  | 'Shopping & Lifestyle'
  | 'Savings & SIP'
  | 'Salary & Income';

export type BudgetBucket = 'needs' | 'wants' | 'savings' | 'income';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: BudgetCategory;
  bucket: BudgetBucket;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  prompt: string;
  actionLabel: string;
  xpReward: number;
  reflectionQuestion: string;
  choices: string[];
  helpfulFeedback: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  criteriaText: string;
  iconKey:
    | 'book'
    | 'flame'
    | 'wallet'
    | 'target'
    | 'award'
    | 'cat'
    | 'shield'
    | 'sprout';
}

export interface PennyMessage {
  id: string;
  role: 'user' | 'penny';
  content: string;
  timestamp: string;
  isError?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  city: string;
  monthlyIncomeTarget: number;
  primaryGoal: string;
  joinedDate: string;
  isAuthenticated?: boolean;
  // Future Supabase integration metadata
  authProvider?: 'local' | 'supabase';
}

export interface GamificationState {
  xp: number;
  streakDays: number;
  lastCheckInDate: string; // YYYY-MM-DD
  weekCheckIns: boolean[]; // Mon..Sun
  completedLessonIds: string[];
  quizScores: Record<string, number>; // lessonId -> percentage 0..100
  completedChallengeIds: string[];
  unlockedBadgeIds: string[];
  pennyQuestionsAsked: number;
}

export interface AppState {
  profile: UserProfile;
  gamification: GamificationState;
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  pennyMessages: PennyMessage[];
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextLevelXp: number | null;
}
