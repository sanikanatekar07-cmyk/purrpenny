import { useState } from 'react';
import type { FormEvent } from 'react';
import { Award, CheckCircle2, RotateCcw } from 'lucide-react';
import { BADGES, LESSONS } from '../data/curriculum';
import type { AppState, UserProfile } from '../types/purrpenny';
import { formatINR, getLevelInfo } from '../utils/finance';
import { PENNY_AVATAR_URL } from './AppShell';
import { BadgeIcon } from './BadgeIcon';
import { SafeImage } from './SafeImage';

interface ProfileViewProps {
  state: AppState;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onResetAllData: () => void;
}

export function ProfileView({
  state,
  onUpdateProfile,
  onResetAllData,
}: ProfileViewProps) {
  const { profile, gamification } = state;
  const levelInfo = getLevelInfo(gamification.xp);

  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [incomeTarget, setIncomeTarget] = useState(
    String(profile.monthlyIncomeTarget),
  );
  const [primaryGoal, setPrimaryGoal] = useState(profile.primaryGoal);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const quizValues = Object.values(gamification.quizScores);
  const avgQuizScore =
    quizValues.length > 0
      ? Math.round(quizValues.reduce((s, v) => s + v, 0) / quizValues.length)
      : 0;

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericIncome = Number(incomeTarget);
    onUpdateProfile({
      name: trimmedName,
      isAuthenticated: Boolean(trimmedName),
      city: city.trim() || 'India',
      monthlyIncomeTarget:
        Number.isFinite(numericIncome) && numericIncome > 0
          ? Math.round(numericIncome)
          : profile.monthlyIncomeTarget,
      primaryGoal: primaryGoal.trim() || profile.primaryGoal,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#5E4585]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <SafeImage
            src={PENNY_AVATAR_URL}
            alt="Purrpenny profile avatar"
            fallbackTitle={profile.name.trim() || 'Purrpenny'}
            className="w-16 h-16 rounded-2xl object-cover border border-[#5E4585]/15 shrink-0"
          />
          <div>
            <p className="text-xs font-medium text-[#5E4585]">
              Level {levelInfo.current.level} · {levelInfo.current.title}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#241B35] mt-0.5">
              {profile.name.trim() || 'Guest Learner'}
            </h1>
            <p className="text-sm text-[#645878]">
              {profile.city} · Member since {profile.joinedDate}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 text-center sm:text-right">
          <div>
            <p className="text-xs text-[#645878]">Total XP</p>
            <p className="font-display text-xl font-bold text-[#241B35] tabular-nums">
              {gamification.xp}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#645878]">Streak</p>
            <p className="font-display text-xl font-bold text-[#9B365E] tabular-nums">
              {gamification.streakDays}d
            </p>
          </div>
          <div>
            <p className="text-xs text-[#645878]">Badges</p>
            <p className="font-display text-xl font-bold text-[#5E4585] tabular-nums">
              {gamification.unlockedBadgeIds.length}/{BADGES.length}
            </p>
          </div>
        </div>
      </section>

      {/* Learning Stats + Profile Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#5E4585]/10 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#241B35]">
              Personal Details
            </h2>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#246E53]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Saved
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-medium text-[#4F4363] mb-1.5"
              >
                First Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] placeholder:text-[#8E7FA5] focus:outline-none focus:border-[#5E4585]"
              />
            </div>

            <div>
              <label
                htmlFor="prof-city"
                className="block text-xs font-medium text-[#4F4363] mb-1.5"
              >
                City
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prof-income"
              className="block text-xs font-medium text-[#4F4363] mb-1.5"
            >
              Monthly In-Hand Target (₹)
            </label>
            <input
              id="prof-income"
              type="number"
              min={1000}
              value={incomeTarget}
              onChange={(e) => setIncomeTarget(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] tabular-nums focus:outline-none focus:border-[#5E4585]"
            />
          </div>

          <div>
            <label
              htmlFor="prof-goal"
              className="block text-xs font-medium text-[#4F4363] mb-1.5"
            >
              Primary Money Focus
            </label>
            <input
              id="prof-goal"
              type="text"
              value={primaryGoal}
              onChange={(e) => setPrimaryGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] transition-colors"
          >
            Save Profile
          </button>
        </form>

        {/* Learning Statistics */}
        <section className="lg:col-span-6 bg-[#FAF6FE] rounded-3xl p-6 border border-[#5E4585]/12 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#241B35]">
            Learning Statistics
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-[#5E4585]/10">
              <p className="text-xs text-[#645878]">Lessons Completed</p>
              <p className="font-display text-2xl font-bold text-[#241B35] mt-1 tabular-nums">
                {gamification.completedLessonIds.length} / {LESSONS.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#5E4585]/10">
              <p className="text-xs text-[#645878]">Avg Quiz Accuracy</p>
              <p className="font-display text-2xl font-bold text-[#246E53] mt-1 tabular-nums">
                {avgQuizScore}%
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#5E4585]/10">
              <p className="text-xs text-[#645878]">Challenges Done</p>
              <p className="font-display text-2xl font-bold text-[#241B35] mt-1 tabular-nums">
                {gamification.completedChallengeIds.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#5E4585]/10">
              <p className="text-xs text-[#645878]">Monthly Target</p>
              <p className="font-display text-xl font-bold text-[#5E4585] mt-1 tabular-nums">
                {formatINR(profile.monthlyIncomeTarget)}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#5E4585]/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#645878]">
              Stored locally in your browser via a repository interface ready for Supabase sync.
            </p>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B365E] hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Demo Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#C95B87] text-white text-xs font-semibold"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#5E4585]/15 text-xs font-medium text-[#4F4363]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Achievement Badges Gallery */}
      <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#5E4585]/10 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#241B35]">
              Achievement Badges
            </h2>
            <p className="text-sm text-[#645878] mt-0.5">
              Unlock milestones automatically as you learn, track rupees, and ask Penny questions.
            </p>
          </div>
          <Award className="w-6 h-6 text-[#5E4585] shrink-0" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            const unlocked = gamification.unlockedBadgeIds.includes(badge.id);
            return (
              <article
                key={badge.id}
                className={`rounded-2xl p-4 border transition-colors ${
                  unlocked
                    ? 'bg-[#FAF6FE] border-[#5E4585]/20'
                    : 'bg-[#FDFBF7] border-[#5E4585]/10 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      unlocked
                        ? 'bg-[#5E4585] text-white'
                        : 'bg-[#EFE8F8] text-[#7C669E]'
                    }`}
                  >
                    <BadgeIcon iconKey={badge.iconKey} className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      unlocked ? 'text-[#246E53]' : 'text-[#7C669E]'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>

                <h3 className="font-display text-sm font-bold text-[#241B35] mt-3">
                  {badge.title}
                </h3>
                <p className="text-xs text-[#594D6D] mt-1 leading-relaxed">
                  {badge.description}
                </p>
                <p className="text-[11px] font-medium text-[#645878] mt-2.5">
                  {unlocked ? 'Earned' : `Goal: ${badge.criteriaText}`}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
