import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cat,
  CheckCircle2,
  Flame,
  PieChart,
  Trophy,
} from 'lucide-react';
import { DAILY_CHALLENGES, LESSONS } from '../data/curriculum';
import type { AppState, NavTab } from '../types/purrpenny';
import { formatINR, getLevelInfo, getTodayISO } from '../utils/finance';
import { SafeImage } from './SafeImage';

const HERO_BANNER_URL =
  '/src/assets/images/hero_purrpenny_banner_1796047686931.jpg';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface DashboardViewProps {
  state: AppState;
  onNavigate: (tab: NavTab) => void;
  onOpenLesson: (lessonId: string) => void;
  onDailyCheckIn: () => void;
  onCompleteChallenge: (challengeId: string, selectedChoice: string) => void;
}

export function DashboardView({
  state,
  onNavigate,
  onOpenLesson,
  onDailyCheckIn,
  onCompleteChallenge,
}: DashboardViewProps) {
  const { profile, gamification, transactions, savingsGoals } = state;
  const levelInfo = getLevelInfo(gamification.xp);
  const todayISO = getTodayISO();
  const checkedInToday = gamification.lastCheckInDate === todayISO;

  // Pick active daily challenge (first uncompleted, or rotate)
  const activeChallenge =
    DAILY_CHALLENGES.find(
      (c) => !gamification.completedChallengeIds.includes(c.id),
    ) ?? DAILY_CHALLENGES[0];
  const challengeCompleted = gamification.completedChallengeIds.includes(
    activeChallenge.id,
  );
  const [selectedChoice, setSelectedChoice] = useState<string>(
    activeChallenge.choices[0],
  );

  const nextLesson =
    LESSONS.find((l) => !gamification.completedLessonIds.includes(l.id)) ??
    LESSONS[0];
  const completedCount = gamification.completedLessonIds.length;
  const progressPct = Math.round((completedCount / LESSONS.length) * 100);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalOutflow = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalGoalsSaved = savingsGoals.reduce(
    (sum, g) => sum + g.currentAmount,
    0,
  );

  return (
    <div className="space-y-8">
      {/* Hero Split Banner */}
      <section className="bg-white rounded-3xl border border-[#5E4585]/10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#645878]">
                {profile.city} · Level {levelInfo.current.level}{' '}
                {levelInfo.current.title}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#241B35] mt-2 text-balance">
                {profile.isAuthenticated && profile.name.trim()
                  ? `Welcome back, ${profile.name.trim()}`
                  : 'Welcome to Purrpenny!'}
              </h1>
              <p className="text-base text-[#594D6D] mt-2.5 max-w-xl leading-relaxed">
                Small daily money habits compound faster than you think. Your
                current focus: {profile.primaryGoal}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.id)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E4585]"
              >
                <span>
                  {completedCount === LESSONS.length
                    ? 'Review Lessons'
                    : `Continue: ${nextLesson.topic}`}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('penny')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#F3ECFA] text-[#442E66] text-sm font-semibold hover:bg-[#EAE0F6] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E4585]"
              >
                <Cat className="w-4 h-4" aria-hidden="true" />
                <span>Ask Penny AI</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[200px] lg:min-h-full bg-[#F8F3EC]">
            <SafeImage
              src={HERO_BANNER_URL}
              alt="Cozy desk with pastel lavender notebook, chai mug, coin jar, and resting cat"
              fallbackTitle="Calm Money Workspace"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Metric Strip */}
      <section
        aria-label="Progress and money snapshot"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <div className="flex items-center justify-between text-xs font-medium text-[#645878]">
            <span>Daily Streak</span>
            <Flame className="w-4 h-4 text-[#C95B87]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl font-bold text-[#241B35] mt-2 tabular-nums">
            {gamification.streakDays} days
          </p>
          <p className="text-xs text-[#645878] mt-1">
            {checkedInToday ? 'Checked in today' : 'Check in below for +15 XP'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <div className="flex items-center justify-between text-xs font-medium text-[#645878]">
            <span>Experience Points</span>
            <Trophy className="w-4 h-4 text-[#5E4585]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl font-bold text-[#241B35] mt-2 tabular-nums">
            {gamification.xp} XP
          </p>
          <p className="text-xs text-[#645878] mt-1 tabular-nums">
            {levelInfo.current.nextLevelXp
              ? `${levelInfo.xpForNextLevel} XP to Level ${levelInfo.current.level + 1}`
              : 'Top level reached'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <div className="flex items-center justify-between text-xs font-medium text-[#645878]">
            <span>Curriculum</span>
            <BookOpen className="w-4 h-4 text-[#5E4585]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl font-bold text-[#241B35] mt-2 tabular-nums">
            {completedCount}/{LESSONS.length}
          </p>
          <p className="text-xs text-[#645878] mt-1 tabular-nums">
            {progressPct}% complete
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <div className="flex items-center justify-between text-xs font-medium text-[#645878]">
            <span>Goal Jars Saved</span>
            <PieChart className="w-4 h-4 text-[#2D8A68]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl font-bold text-[#241B35] mt-2 tabular-nums">
            {formatINR(totalGoalsSaved)}
          </p>
          <p className="text-xs text-[#645878] mt-1 tabular-nums">
            {formatINR(Math.max(0, totalIncome - totalOutflow))} net this month
          </p>
        </div>
      </section>

      {/* Streak & Daily Challenge Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Financial Challenge */}
        <section className="lg:col-span-7 bg-[#FAF6FE] rounded-3xl p-6 sm:p-7 border border-[#5E4585]/12">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#5E4585]">
              Daily Financial Challenge · +{activeChallenge.xpReward} XP
            </span>
            {challengeCompleted && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246E53]">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Completed
              </span>
            )}
          </div>

          <h2 className="font-display text-xl font-bold text-[#241B35] mt-2">
            {activeChallenge.title}
          </h2>
          <p className="text-sm text-[#4F4363] mt-2 leading-relaxed">
            {activeChallenge.prompt}
          </p>

          <div className="mt-5 pt-5 border-t border-[#5E4585]/10">
            <p className="text-sm font-medium text-[#241B35] mb-3">
              {activeChallenge.reflectionQuestion}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeChallenge.choices.map((choice) => {
                const isSelected = selectedChoice === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={challengeCompleted}
                    onClick={() => setSelectedChoice(choice)}
                    className={`text-left px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm transition-colors border focus-visible:outline-2 focus-visible:outline-[#5E4585] ${
                      isSelected
                        ? 'bg-white border-[#5E4585] text-[#241B35] font-medium shadow-xs'
                        : 'bg-white/60 border-[#5E4585]/10 text-[#4F4363] hover:bg-white'
                    } ${challengeCompleted ? 'opacity-75 cursor-default' : ''}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>

            {challengeCompleted ? (
              <p className="mt-4 text-sm text-[#246E53] bg-[#EAF6F1] rounded-xl p-3.5 leading-relaxed">
                {activeChallenge.helpfulFeedback}
              </p>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onCompleteChallenge(activeChallenge.id, selectedChoice)
                }
                className="mt-4 inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] transition-colors whitespace-nowrap"
              >
                {activeChallenge.actionLabel}
              </button>
            )}
          </div>
        </section>

        {/* Weekly Streak & Level Card */}
        <section className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#5E4585]/10 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#241B35]">
              Weekly Habit Rhythm
            </h2>
            <p className="text-sm text-[#645878] mt-1">
              Consistency builds financial confidence—5 minutes a day is enough.
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {WEEKDAYS.map((day, idx) => {
              const done = gamification.weekCheckIns[idx] ?? false;
              return (
                <div
                  key={day}
                  className={`flex flex-col items-center justify-center py-2.5 rounded-xl border text-xs ${
                    done
                      ? 'bg-[#FCEBF3] border-[#C95B87]/30 text-[#9B365E] font-semibold'
                      : 'bg-[#FDFBF7] border-[#5E4585]/10 text-[#645878]'
                  }`}
                >
                  <span>{day}</span>
                  <span className="mt-1 text-[11px]">
                    {done ? 'Done' : '—'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#5E4585]/10">
            <div className="flex items-center justify-between text-xs font-medium text-[#645878]">
              <span>
                Level {levelInfo.current.level}: {levelInfo.current.title}
              </span>
              <span className="tabular-nums font-mono">{gamification.xp} XP</span>
            </div>
            <div className="w-full h-2.5 bg-[#F3ECFA] rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-[#C95B87] rounded-full transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={checkedInToday}
            onClick={onDailyCheckIn}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              checkedInToday
                ? 'bg-[#EAF6F1] text-[#246E53] cursor-default'
                : 'bg-[#FCEBF3] text-[#9B365E] hover:bg-[#F6D8E7]'
            }`}
          >
            {checkedInToday
              ? 'Today’s Streak Check-In Recorded'
              : 'Log Today’s Check-In (+15 XP)'}
          </button>
        </section>
      </div>

      {/* Learning Track & Quick Navigation */}
      <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#5E4585]/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#5E4585]/10">
          <div>
            <h2 className="font-display text-xl font-bold text-[#241B35]">
              Your Learning Path
            </h2>
            <p className="text-sm text-[#645878] mt-1">
              {completedCount} of {LESSONS.length} lessons completed · Tailored for Indian young adults
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[#FDFBF7] border border-[#5E4585]/15 text-sm font-medium text-[#4F4363] hover:text-[#241B35] hover:bg-[#F3ECFA] transition-colors whitespace-nowrap"
            >
              Open Budget
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[#F3ECFA] text-sm font-semibold text-[#442E66] hover:bg-[#EAE0F6] transition-colors whitespace-nowrap"
            >
              All Lessons
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#5E4585]/10">
          {LESSONS.slice(0, 4).map((lesson) => {
            const isDone = gamification.completedLessonIds.includes(lesson.id);
            const score = gamification.quizScores[lesson.id];
            return (
              <div
                key={lesson.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#645878]">
                    <span>0{lesson.order}. {lesson.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.durationMinutes} min</span>
                    {isDone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#246E53] font-medium">
                          Completed{typeof score === 'number' ? ` (${score}% quiz)` : ''}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#241B35] mt-1">
                    {lesson.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  className={`shrink-0 px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isDone
                      ? 'bg-[#FDFBF7] border border-[#5E4585]/15 text-[#4F4363] hover:bg-[#F3ECFA]'
                      : 'bg-[#5E4585] text-white hover:bg-[#442E66]'
                  }`}
                >
                  {isDone ? 'Revisit' : `Start · +${lesson.xpReward} XP`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
