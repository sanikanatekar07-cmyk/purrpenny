import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BudgetView } from './components/BudgetView';
import { DashboardView } from './components/DashboardView';
import { LearnView } from './components/LearnView';
import { PennyView } from './components/PennyView';
import { ProfileView } from './components/ProfileView';
import { BADGES, INITIAL_APP_STATE, LESSONS } from './data/curriculum';
import { purrpennyRepo } from './services/storage';
import type {
  AppState,
  NavTab,
  PennyMessage,
  SavingsGoal,
  Transaction,
  UserProfile,
} from './types/purrpenny';
import { evaluateUnlockedBadges, getTodayISO } from './utils/finance';

export default function App() {
  const [state, setState] = useState<AppState>(INITIAL_APP_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [pennyDraftPrompt, setPennyDraftPrompt] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    purrpennyRepo.loadState().then((loaded) => {
      if (active) {
        setState(loaded);
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      void purrpennyRepo.saveState(state);
    }
  }, [state, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const applyStateUpdate = (
    updater: (prev: AppState) => AppState,
    toastPrefix?: string,
  ) => {
    setState((prev) => {
      const next = updater(prev);
      const updatedBadges = evaluateUnlockedBadges(next);
      const newlyUnlocked = updatedBadges.filter(
        (id) => !prev.gamification.unlockedBadgeIds.includes(id),
      );
      if (newlyUnlocked.length > 0) {
        const badgeNames = newlyUnlocked
          .map((id) => BADGES.find((b) => b.id === id)?.title ?? id)
          .join(', ');
        showToast(
          toastPrefix
            ? `${toastPrefix} · New badge unlocked: ${badgeNames}`
            : `New badge unlocked: ${badgeNames}`,
        );
      } else if (toastPrefix) {
        showToast(toastPrefix);
      }
      return {
        ...next,
        gamification: {
          ...next.gamification,
          unlockedBadgeIds: updatedBadges,
        },
      };
    });
  };

  const handleOpenLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setActiveTab('learn');
  };

  const handleDailyCheckIn = () => {
    const today = getTodayISO();
    if (state.gamification.lastCheckInDate === today) return;

    applyStateUpdate((prev) => {
      const dayIdx = (new Date().getDay() + 6) % 7; // Mon=0 .. Sun=6
      const nextWeek = [...prev.gamification.weekCheckIns];
      nextWeek[dayIdx] = true;
      return {
        ...prev,
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + 15,
          streakDays: prev.gamification.streakDays + 1,
          lastCheckInDate: today,
          weekCheckIns: nextWeek,
        },
      };
    }, '+15 XP for today’s habit check-in!');
  };

  const handleCompleteChallenge = (
    challengeId: string,
    _selectedChoice: string,
  ) => {
    if (state.gamification.completedChallengeIds.includes(challengeId)) return;

    applyStateUpdate(
      (prev) => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + 50,
          completedChallengeIds: [
            ...prev.gamification.completedChallengeIds,
            challengeId,
          ],
        },
      }),
      'Daily challenge completed! +50 XP earned.',
    );
  };

  const handleCompleteLesson = (lessonId: string, quizScorePercent: number) => {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    const reward = lesson?.xpReward ?? 60;
    const isFirstTime = !state.gamification.completedLessonIds.includes(lessonId);

    applyStateUpdate((prev) => {
      const prevBest = prev.gamification.quizScores[lessonId] ?? 0;
      return {
        ...prev,
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + (isFirstTime ? reward : 15),
          completedLessonIds: isFirstTime
            ? [...prev.gamification.completedLessonIds, lessonId]
            : prev.gamification.completedLessonIds,
          quizScores: {
            ...prev.gamification.quizScores,
            [lessonId]: Math.max(prevBest, quizScorePercent),
          },
        },
      };
    }, isFirstTime ? `Lesson complete! +${reward} XP earned.` : 'Quiz refreshed! +15 bonus XP.');
  };

  const handleAddTransaction = (tx: Omit<Transaction, 'id'>) => {
    applyStateUpdate(
      (prev) => ({
        ...prev,
        transactions: [
          { ...tx, id: `tx-${Date.now()}` },
          ...prev.transactions,
        ],
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + 10,
        },
      }),
      'Entry logged (+10 XP)',
    );
  };

  const handleDeleteTransaction = (txId: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== txId),
    }));
  };

  const handleAddGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    applyStateUpdate(
      (prev) => ({
        ...prev,
        savingsGoals: [
          ...prev.savingsGoals,
          { ...goal, id: `goal-${Date.now()}` },
        ],
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + 20,
        },
      }),
      `New savings jar "${goal.title}" created (+20 XP)`,
    );
  };

  const handleContributeGoal = (goalId: string, amount: number) => {
    applyStateUpdate(
      (prev) => ({
        ...prev,
        savingsGoals: prev.savingsGoals.map((g) =>
          g.id === goalId
            ? { ...g, currentAmount: g.currentAmount + amount }
            : g,
        ),
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + 15,
        },
      }),
      `Added ₹${amount.toLocaleString('en-IN')} to your jar (+15 XP)!`,
    );
  };

  const handleAddPennyMessages = (
    userMsg: PennyMessage,
    pennyMsg: PennyMessage,
  ) => {
    applyStateUpdate((prev) => ({
      ...prev,
      pennyMessages: [...prev.pennyMessages, userMsg, pennyMsg],
      gamification: {
        ...prev.gamification,
        pennyQuestionsAsked: pennyMsg.isError
          ? prev.gamification.pennyQuestionsAsked
          : prev.gamification.pennyQuestionsAsked + 1,
      },
    }));
  };

  const handleClearPennyChat = () => {
    setState((prev) => ({
      ...prev,
      pennyMessages: INITIAL_APP_STATE.pennyMessages,
    }));
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  };

  const handleResetAllData = () => {
    void purrpennyRepo.resetState().then((fresh) => {
      setState(fresh);
      setSelectedLessonId(null);
      showToast('Demo progress reset to fresh sample data.');
    });
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab !== 'learn') {
          setSelectedLessonId(null);
        }
      }}
      userName={state.profile.name}
      xp={state.gamification.xp}
      streakDays={state.gamification.streakDays}
      toastMessage={toastMessage}
      onDismissToast={() => setToastMessage(null)}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          state={state}
          onNavigate={setActiveTab}
          onOpenLesson={handleOpenLesson}
          onDailyCheckIn={handleDailyCheckIn}
          onCompleteChallenge={handleCompleteChallenge}
        />
      )}

      {activeTab === 'learn' && (
        <LearnView
          completedLessonIds={state.gamification.completedLessonIds}
          quizScores={state.gamification.quizScores}
          selectedLessonId={selectedLessonId}
          onSelectLesson={setSelectedLessonId}
          onCompleteLesson={handleCompleteLesson}
          onAskPennyTopic={(topicPrompt) => {
            setPennyDraftPrompt(topicPrompt);
            setActiveTab('penny');
          }}
        />
      )}

      {activeTab === 'penny' && (
        <PennyView
          state={state}
          draftPrompt={pennyDraftPrompt}
          onConsumeDraftPrompt={() => setPennyDraftPrompt(null)}
          onAddMessages={handleAddPennyMessages}
          onClearChat={handleClearPennyChat}
        />
      )}

      {activeTab === 'budget' && (
        <BudgetView
          state={state}
          onAddTransaction={handleAddTransaction}
          onDeleteTransaction={handleDeleteTransaction}
          onAddGoal={handleAddGoal}
          onContributeGoal={handleContributeGoal}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileView
          state={state}
          onUpdateProfile={handleUpdateProfile}
          onResetAllData={handleResetAllData}
        />
      )}
    </AppShell>
  );
}
