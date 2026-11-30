import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Calculator,
  PiggyBank,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import type {
  AppState,
  BudgetCategory,
  SavingsGoal,
  Transaction,
  TransactionType,
} from '../types/purrpenny';
import {
  calculateSIPProjection,
  categoryToBucket,
  formatINR,
  getTodayISO,
} from '../utils/finance';

interface BudgetViewProps {
  state: AppState;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (txId: string) => void;
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onContributeGoal: (goalId: string, amount: number) => void;
}

type BudgetSubTab = 'tracker' | 'goals' | 'calculator';

const EXPENSE_CATEGORIES: BudgetCategory[] = [
  'Housing & Rent',
  'Food & Chai',
  'Transport & Metro',
  'Bills & UPI',
  'Shopping & Lifestyle',
  'Savings & SIP',
];

export function BudgetView({
  state,
  onAddTransaction,
  onDeleteTransaction,
  onAddGoal,
  onContributeGoal,
}: BudgetViewProps) {
  const [subTab, setSubTab] = useState<BudgetSubTab>('tracker');

  // Transaction form state
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState<BudgetCategory>('Food & Chai');
  const [txDate, setTxDate] = useState(getTodayISO());
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense'>('all');

  // New goal form state
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDate, setGoalDate] = useState('2027-08-01');
  const [customDeposit, setCustomDeposit] = useState<Record<string, string>>({});

  // Interactive Calculator state
  const [calcIncome, setCalcIncome] = useState(
    state.profile.monthlyIncomeTarget || 40000,
  );
  const [needsPct, setNeedsPct] = useState(50);
  const [wantsPct, setWantsPct] = useState(30);
  const savingsPct = Math.max(0, 100 - needsPct - wantsPct);

  const [sipMonthly, setSipMonthly] = useState(3000);
  const [sipYears, setSipYears] = useState(10);
  const [sipRate, setSipRate] = useState(11);

  const summary = useMemo(() => {
    const income = state.transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const needs = state.transactions
      .filter((t) => t.type === 'expense' && t.bucket === 'needs')
      .reduce((sum, t) => sum + t.amount, 0);
    const wants = state.transactions
      .filter((t) => t.type === 'expense' && t.bucket === 'wants')
      .reduce((sum, t) => sum + t.amount, 0);
    const savings = state.transactions
      .filter((t) => t.type === 'expense' && t.bucket === 'savings')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalOutflow = needs + wants + savings;
    const remaining = income - totalOutflow;
    const savingsRate =
      income > 0 ? Math.round(((savings + Math.max(0, remaining)) / income) * 100) : 0;

    return { income, needs, wants, savings, totalOutflow, remaining, savingsRate };
  }, [state.transactions]);

  const categoryBreakdown = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const tx of state.transactions) {
      if (tx.type === 'expense') {
        totals[tx.category] = (totals[tx.category] ?? 0) + tx.amount;
      }
    }
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [state.transactions]);

  const filteredTransactions = useMemo(() => {
    return state.transactions
      .filter((t) => txFilter === 'all' || t.type === txFilter)
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, txFilter]);

  const sipProjection = useMemo(
    () => calculateSIPProjection(sipMonthly, sipRate, sipYears),
    [sipMonthly, sipRate, sipYears],
  );

  const handleTxSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(txAmount);
    if (!txTitle.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return;
    }
    const resolvedCategory: BudgetCategory =
      txType === 'income' ? 'Salary & Income' : txCategory;
    onAddTransaction({
      title: txTitle.trim(),
      amount: Math.round(numericAmount),
      type: txType,
      category: resolvedCategory,
      bucket: txType === 'income' ? 'income' : categoryToBucket(resolvedCategory),
      date: txDate || getTodayISO(),
    });
    setTxTitle('');
    setTxAmount('');
  };

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const targetNum = Number(goalTarget);
    if (!goalTitle.trim() || !Number.isFinite(targetNum) || targetNum < 500) {
      return;
    }
    onAddGoal({
      title: goalTitle.trim(),
      targetAmount: Math.round(targetNum),
      currentAmount: 0,
      targetDate: goalDate,
      category: 'Personal Goal',
    });
    setGoalTitle('');
    setGoalTarget('');
  };

  const handleNeedsSlider = (val: number) => {
    const clampedNeeds = Math.min(80, Math.max(20, val));
    const maxWants = 100 - clampedNeeds;
    setNeedsPct(clampedNeeds);
    if (wantsPct > maxWants) {
      setWantsPct(maxWants);
    }
  };

  const handleWantsSlider = (val: number) => {
    const maxWants = 100 - needsPct;
    setWantsPct(Math.min(maxWants, Math.max(0, val)));
  };

  return (
    <div className="space-y-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5E4585]">
            Monthly Cashflow & Planning
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241B35] mt-1">
            Budgeting & Savings Jars
          </h1>
        </div>

        {/* Sub-navigation Tabs */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#F3ECFA] rounded-xl self-start"
          role="tablist"
          aria-label="Budgeting tools"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'tracker'}
            onClick={() => setSubTab('tracker')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'tracker'
                ? 'bg-white text-[#241B35] shadow-xs'
                : 'text-[#594D6D] hover:text-[#241B35]'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tracker</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'goals'}
            onClick={() => setSubTab('goals')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'goals'
                ? 'bg-white text-[#241B35] shadow-xs'
                : 'text-[#594D6D] hover:text-[#241B35]'
            }`}
          >
            <PiggyBank className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Savings Goals</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'calculator'}
            onClick={() => setSubTab('calculator')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'calculator'
                ? 'bg-white text-[#241B35] shadow-xs'
                : 'text-[#594D6D] hover:text-[#241B35]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Calculator</span>
          </button>
        </div>
      </header>

      {/* Top Cashflow Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <p className="text-xs font-medium text-[#645878]">Monthly Income</p>
          <p className="font-display text-2xl font-bold text-[#241B35] mt-1.5 tabular-nums">
            {formatINR(summary.income)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <p className="text-xs font-medium text-[#645878]">Spent & SIPs</p>
          <p className="font-display text-2xl font-bold text-[#241B35] mt-1.5 tabular-nums">
            {formatINR(summary.totalOutflow)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <p className="text-xs font-medium text-[#645878]">Unallocated Cash</p>
          <p
            className={`font-display text-2xl font-bold mt-1.5 tabular-nums ${
              summary.remaining >= 0 ? 'text-[#246E53]' : 'text-[#A63A63]'
            }`}
          >
            {formatINR(summary.remaining)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#5E4585]/10">
          <p className="text-xs font-medium text-[#645878]">Savings Potential</p>
          <p className="font-display text-2xl font-bold text-[#5E4585] mt-1.5 tabular-nums">
            {summary.savingsRate}%
          </p>
        </div>
      </section>

      {/* TAB 1: TRACKER */}
      {subTab === 'tracker' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Transaction + 50/30/20 Health */}
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleTxSubmit}
              className="bg-white rounded-3xl p-6 border border-[#5E4585]/10 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#241B35]">
                Log Income or Expense
              </h2>

              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F3ECFA] rounded-xl">
                <button
                  type="button"
                  onClick={() => setTxType('expense')}
                  className={`py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    txType === 'expense'
                      ? 'bg-white text-[#241B35] shadow-xs'
                      : 'text-[#594D6D]'
                  }`}
                >
                  Expense / SIP
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('income')}
                  className={`py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    txType === 'income'
                      ? 'bg-white text-[#241B35] shadow-xs'
                      : 'text-[#594D6D]'
                  }`}
                >
                  Income
                </button>
              </div>

              <div>
                <label
                  htmlFor="tx-title"
                  className="block text-xs font-medium text-[#4F4363] mb-1.5"
                >
                  Description
                </label>
                <input
                  id="tx-title"
                  type="text"
                  required
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  placeholder="e.g., Metro recharge, Filter coffee, Stipend"
                  className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tx-amount"
                    className="block text-xs font-medium text-[#4F4363] mb-1.5"
                  >
                    Amount (₹)
                  </label>
                  <input
                    id="tx-amount"
                    type="number"
                    min={1}
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="500"
                    className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] tabular-nums focus:outline-none focus:border-[#5E4585]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tx-date"
                    className="block text-xs font-medium text-[#4F4363] mb-1.5"
                  >
                    Date
                  </label>
                  <input
                    id="tx-date"
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
                  />
                </div>
              </div>

              {txType === 'expense' && (
                <div>
                  <label
                    htmlFor="tx-category"
                    className="block text-xs font-medium text-[#4F4363] mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="tx-category"
                    value={txCategory}
                    onChange={(e) =>
                      setTxCategory(e.target.value as BudgetCategory)
                    }
                    className="w-full px-3.5 py-2.5 min-h-[42px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Entry</span>
              </button>
            </form>

            {/* Category Breakdown */}
            <section className="bg-[#FAF6FE] rounded-3xl p-6 border border-[#5E4585]/12 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#241B35]">
                Spending Categories
              </h2>
              {categoryBreakdown.length === 0 ? (
                <p className="text-sm text-[#645878]">
                  Add an expense to see how your categories compare.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {categoryBreakdown.map(([cat, amt]) => {
                    const share =
                      summary.totalOutflow > 0
                        ? Math.round((amt / summary.totalOutflow) * 100)
                        : 0;
                    return (
                      <div key={cat}>
                        <div className="flex items-center justify-between text-xs font-medium text-[#3E3352] tabular-nums">
                          <span>{cat}</span>
                          <span>
                            {formatINR(amt)} ({share}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-white rounded-full overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-[#6D4C9E] rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, share)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Ledger List */}
          <section className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#5E4585]/10">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#5E4585]/10">
              <h2 className="font-display text-lg font-bold text-[#241B35]">
                Recent Entries
              </h2>
              <div className="inline-flex items-center gap-1 p-1 bg-[#FDFBF7] border border-[#5E4585]/10 rounded-xl">
                {(['all', 'expense', 'income'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTxFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                      txFilter === f
                        ? 'bg-[#5E4585] text-white'
                        : 'text-[#594D6D] hover:text-[#241B35]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#645878]">
                No entries in this view yet. Log your first income or expense on the left.
              </p>
            ) : (
              <div className="divide-y divide-[#5E4585]/10">
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <div
                      key={tx.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#241B35] truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs text-[#645878] mt-0.5">
                          {tx.category} · {tx.date}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            isIncome ? 'text-[#246E53]' : 'text-[#241B35]'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label={`Delete ${tx.title}`}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#8E7FA5] hover:text-[#A63A63] hover:bg-[#FDF0F3] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: SAVINGS GOALS */}
      {subTab === 'goals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {state.savingsGoals.map((goal) => {
              const pct = Math.min(
                100,
                Math.round((goal.currentAmount / goal.targetAmount) * 100),
              );
              const remaining = Math.max(
                0,
                goal.targetAmount - goal.currentAmount,
              );
              const customVal = customDeposit[goal.id] ?? '';

              return (
                <article
                  key={goal.id}
                  className="bg-white rounded-3xl p-6 border border-[#5E4585]/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#645878]">
                      {goal.category} · Target {goal.targetDate}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#241B35] mt-1.5">
                      {goal.title}
                    </h2>

                    <div className="flex items-baseline justify-between mt-4 tabular-nums">
                      <span className="font-display text-xl font-bold text-[#5E4585]">
                        {formatINR(goal.currentAmount)}
                      </span>
                      <span className="text-xs text-[#645878]">
                        of {formatINR(goal.targetAmount)} ({pct}%)
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-[#F3ECFA] rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-[#C95B87] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#645878] mt-2 tabular-nums">
                      {remaining === 0
                        ? 'Goal reached!'
                        : `${formatINR(remaining)} left to reach target`}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#5E4585]/10 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onContributeGoal(goal.id, 500)}
                        className="flex-1 py-2 min-h-[40px] rounded-xl bg-[#FAF6FE] border border-[#5E4585]/15 text-xs font-semibold text-[#442E66] hover:bg-[#F0E6FA] transition-colors tabular-nums"
                      >
                        + ₹500
                      </button>
                      <button
                        type="button"
                        onClick={() => onContributeGoal(goal.id, 2000)}
                        className="flex-1 py-2 min-h-[40px] rounded-xl bg-[#FAF6FE] border border-[#5E4585]/15 text-xs font-semibold text-[#442E66] hover:bg-[#F0E6FA] transition-colors tabular-nums"
                      >
                        + ₹2,000
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={50}
                        value={customVal}
                        onChange={(e) =>
                          setCustomDeposit((prev) => ({
                            ...prev,
                            [goal.id]: e.target.value,
                          }))
                        }
                        placeholder="Custom ₹"
                        aria-label={`Custom deposit for ${goal.title}`}
                        className="flex-1 min-w-0 px-3 py-2 min-h-[40px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-xs text-[#241B35] tabular-nums focus:outline-none focus:border-[#5E4585]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const num = Number(customVal);
                          if (Number.isFinite(num) && num > 0) {
                            onContributeGoal(goal.id, Math.round(num));
                            setCustomDeposit((prev) => ({
                              ...prev,
                              [goal.id]: '',
                            }));
                          }
                        }}
                        className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#5E4585] text-white text-xs font-semibold hover:bg-[#442E66] transition-colors whitespace-nowrap"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <form
            onSubmit={handleGoalSubmit}
            className="lg:col-span-4 bg-[#FAF6FE] rounded-3xl p-6 border border-[#5E4585]/12 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#241B35]">
              Create a Savings Jar
            </h2>
            <div>
              <label
                htmlFor="goal-title"
                className="block text-xs font-medium text-[#4F4363] mb-1.5"
              >
                Goal Name
              </label>
              <input
                id="goal-title"
                type="text"
                required
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g., Bike Downpayment, Solo Trip"
                className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
              />
            </div>

            <div>
              <label
                htmlFor="goal-target"
                className="block text-xs font-medium text-[#4F4363] mb-1.5"
              >
                Target Amount (₹)
              </label>
              <input
                id="goal-target"
                type="number"
                min={500}
                required
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="25000"
                className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] tabular-nums focus:outline-none focus:border-[#5E4585]"
              />
            </div>

            <div>
              <label
                htmlFor="goal-date"
                className="block text-xs font-medium text-[#4F4363] mb-1.5"
              >
                Target Date
              </label>
              <input
                id="goal-date"
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] focus:outline-none focus:border-[#5E4585]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] transition-colors"
            >
              Add Savings Goal
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: INTERACTIVE CALCULATORS */}
      {subTab === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Interactive 50/30/20 Split Calculator */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#5E4585]/10 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#241B35]">
                Interactive 50/30/20 Calculator
              </h2>
              <p className="text-sm text-[#645878] mt-1">
                Slide your monthly in-hand income and bucket ratios to see your exact rupee plan.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-[#3E3352] mb-1.5 tabular-nums">
                  <label htmlFor="calc-income">Monthly In-Hand Income</label>
                  <span className="font-mono font-semibold text-[#5E4585]">
                    {formatINR(calcIncome)}
                  </span>
                </div>
                <input
                  id="calc-income"
                  type="range"
                  min={10000}
                  max={200000}
                  step={1000}
                  value={calcIncome}
                  onChange={(e) => setCalcIncome(Number(e.target.value))}
                  className="w-full accent-[#5E4585]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[#3E3352] mb-1.5 tabular-nums">
                  <label htmlFor="calc-needs">Needs Target ({needsPct}%)</label>
                  <span className="font-mono">
                    {formatINR((calcIncome * needsPct) / 100)}
                  </span>
                </div>
                <input
                  id="calc-needs"
                  type="range"
                  min={20}
                  max={80}
                  step={1}
                  value={needsPct}
                  onChange={(e) => handleNeedsSlider(Number(e.target.value))}
                  className="w-full accent-[#5E4585]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[#3E3352] mb-1.5 tabular-nums">
                  <label htmlFor="calc-wants">Wants Target ({wantsPct}%)</label>
                  <span className="font-mono">
                    {formatINR((calcIncome * wantsPct) / 100)}
                  </span>
                </div>
                <input
                  id="calc-wants"
                  type="range"
                  min={0}
                  max={100 - needsPct}
                  step={1}
                  value={wantsPct}
                  onChange={(e) => handleWantsSlider(Number(e.target.value))}
                  className="w-full accent-[#C95B87]"
                />
              </div>
            </div>

            <div className="bg-[#FAF6FE] rounded-2xl p-4 border border-[#5E4585]/10 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs text-[#645878]">Needs ({needsPct}%)</p>
                <p className="font-display text-base sm:text-lg font-bold text-[#241B35] mt-1 tabular-nums">
                  {formatINR((calcIncome * needsPct) / 100)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#645878]">Wants ({wantsPct}%)</p>
                <p className="font-display text-base sm:text-lg font-bold text-[#9B365E] mt-1 tabular-nums">
                  {formatINR((calcIncome * wantsPct) / 100)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#645878]">
                  Savings ({savingsPct}%)
                </p>
                <p className="font-display text-base sm:text-lg font-bold text-[#246E53] mt-1 tabular-nums">
                  {formatINR((calcIncome * savingsPct) / 100)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setNeedsPct(50);
                setWantsPct(30);
              }}
              className="text-xs font-semibold text-[#5E4585] hover:underline"
            >
              Reset to classic 50 / 30 / 20 split
            </button>
          </section>

          {/* Educational SIP Compounding Explorer */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-[#5E4585]/10 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#241B35]">
                SIP Compounding Explorer
              </h2>
              <p className="text-sm text-[#645878] mt-1">
                See how small monthly contributions behave over time using illustrative math.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-[#3E3352] mb-1.5 tabular-nums">
                  <label htmlFor="sip-monthly">Monthly SIP Amount</label>
                  <span className="font-mono font-semibold text-[#5E4585]">
                    {formatINR(sipMonthly)}
                  </span>
                </div>
                <input
                  id="sip-monthly"
                  type="range"
                  min={500}
                  max={25000}
                  step={500}
                  value={sipMonthly}
                  onChange={(e) => setSipMonthly(Number(e.target.value))}
                  className="w-full accent-[#5E4585]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[#3E3352] mb-1.5 tabular-nums">
                  <label htmlFor="sip-years">Time Horizon</label>
                  <span className="font-mono">{sipYears} years</span>
                </div>
                <input
                  id="sip-years"
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={sipYears}
                  onChange={(e) => setSipYears(Number(e.target.value))}
                  className="w-full accent-[#5E4585]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[#3E3352] mb-1.5 tabular-nums">
                  <label htmlFor="sip-rate">
                    Illustrative Annual Return
                  </label>
                  <span className="font-mono">{sipRate}% p.a.</span>
                </div>
                <input
                  id="sip-rate"
                  type="range"
                  min={5}
                  max={14}
                  step={0.5}
                  value={sipRate}
                  onChange={(e) => setSipRate(Number(e.target.value))}
                  className="w-full accent-[#C95B87]"
                />
              </div>
            </div>

            <div className="bg-[#FAF6FE] rounded-2xl p-4 border border-[#5E4585]/10 space-y-3">
              <div className="flex justify-between text-sm tabular-nums">
                <span className="text-[#645878]">Total Money Put In</span>
                <span className="font-mono font-medium text-[#241B35]">
                  {formatINR(sipProjection.invested)}
                </span>
              </div>
              <div className="flex justify-between text-sm tabular-nums">
                <span className="text-[#645878]">Illustrative Growth</span>
                <span className="font-mono font-medium text-[#246E53]">
                  +{formatINR(sipProjection.estimatedGain)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#5E4585]/10 flex justify-between items-baseline tabular-nums">
                <span className="text-sm font-semibold text-[#241B35]">
                  Illustrative Value
                </span>
                <span className="font-display text-xl font-bold text-[#5E4585]">
                  {formatINR(sipProjection.estimatedValue)}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#645878] leading-relaxed">
              Educational illustration only: real market returns fluctuate year to year and are never guaranteed.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
