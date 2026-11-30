import type { ReactNode } from 'react';
import {
  BookOpen,
  Cat,
  Flame,
  Home,
  PieChart,
  User,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/purrpenny';
import { getLevelInfo } from '../utils/finance';
import { SafeImage } from './SafeImage';

export const PENNY_AVATAR_URL =
  '/src/assets/images/penny_mascot_avatar_1796047685684.jpg';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userName: string;
  xp: number;
  streakDays: number;
  toastMessage: string | null;
  onDismissToast: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'learn', label: 'Learn', shortLabel: 'Learn', icon: BookOpen },
  { id: 'penny', label: 'Penny AI', shortLabel: 'Penny', icon: Cat },
  { id: 'budget', label: 'Budgeting', shortLabel: 'Budget', icon: PieChart },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

export function AppShell({
  activeTab,
  onSelectTab,
  userName,
  xp,
  streakDays,
  toastMessage,
  onDismissToast,
  children,
}: AppShellProps) {
  const levelInfo = getLevelInfo(xp);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#241B35] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#FAF6FE] border-r border-[#5E4585]/10 px-5 py-6 justify-between z-30">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-3 w-full text-left rounded-2xl p-2 -ml-2 hover:bg-[#F1E8FA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E4585]"
          >
            <SafeImage
              src={PENNY_AVATAR_URL}
              alt="Penny the cat mascot"
              fallbackTitle="Penny"
              className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#5E4585]/15"
            />
            <span className="font-display text-xl font-bold tracking-tight text-[#241B35] whitespace-nowrap">
              Purrpenny
            </span>
          </button>

          <nav className="mt-8 space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E4585] ${
                    isActive
                      ? 'bg-[#5E4585] text-white shadow-sm'
                      : 'text-[#4F4363] hover:bg-[#EFE6FA] hover:text-[#241B35]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Learner Summary */}
        <div className="bg-white rounded-2xl p-4 border border-[#5E4585]/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#241B35] truncate">
              {userName.trim() || 'Guest Learner'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B84A77] tabular-nums shrink-0">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              {streakDays}d
            </span>
          </div>
          <p className="text-xs text-[#645878] mt-1">
            Level {levelInfo.current.level} · {levelInfo.current.title}
          </p>
          <div
            className="w-full h-2 bg-[#F3ECFA] rounded-full overflow-hidden mt-3"
            role="progressbar"
            aria-valuenow={levelInfo.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Level XP progress"
          >
            <div
              className="h-full bg-[#6D4C9E] rounded-full transition-all duration-300"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-[#645878] tabular-nums">
            <span>{xp} XP</span>
            <span>
              {levelInfo.current.nextLevelXp
                ? `${levelInfo.xpForNextLevel} to next`
                : 'Max level'}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header (< 15% cap) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#FDFBF7]/92 backdrop-blur-md border-b border-[#5E4585]/10 px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2.5 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#5E4585] rounded-lg"
        >
          <SafeImage
            src={PENNY_AVATAR_URL}
            alt="Penny mascot"
            fallbackTitle="P"
            className="w-8 h-8 rounded-lg object-cover border border-[#5E4585]/15"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#241B35] whitespace-nowrap">
            Purrpenny
          </span>
        </button>

        <div className="flex items-center gap-3 text-xs font-medium text-[#4F4363] tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#B84A77]">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            {streakDays}d
          </span>
          <span aria-hidden="true" className="text-[#C8B9DC]">
            ·
          </span>
          <span className="font-mono text-[#5E4585] font-semibold">
            {xp} XP
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="mb-6 bg-[#F3ECFA] border border-[#5E4585]/20 text-[#241B35] rounded-2xl px-4 py-3 flex items-center justify-between gap-4"
            >
              <p className="text-sm font-medium">{toastMessage}</p>
              <button
                type="button"
                onClick={onDismissToast}
                aria-label="Dismiss notification"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/70 text-[#5E4585] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#5E4585]/10 grid grid-cols-5 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[#5E4585] ${
                isActive
                  ? 'text-[#5E4585] font-semibold'
                  : 'text-[#645878] hover:text-[#241B35]'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                aria-hidden="true"
              />
              <span className="text-[11px] leading-tight mt-0.5 whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
