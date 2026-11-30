import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, Send, Trash2 } from 'lucide-react';
import type { AppState, PennyMessage } from '../types/purrpenny';
import { PENNY_AVATAR_URL } from './AppShell';
import { SafeImage } from './SafeImage';

interface PennyViewProps {
  state: AppState;
  draftPrompt: string | null;
  onConsumeDraftPrompt: () => void;
  onAddMessages: (userMsg: PennyMessage, pennyMsg: PennyMessage) => void;
  onClearChat: () => void;
}

const STARTER_PROMPTS = [
  'Explain the 50/30/20 rule for ₹35,000/month',
  'How do I build a 750+ CIBIL score as a beginner?',
  'PPF vs. Nifty 50 Index Fund SIP—what is the difference?',
  'How much emergency fund do I need in a metro city?',
];

export function PennyView({
  state,
  draftPrompt,
  onConsumeDraftPrompt,
  onAddMessages,
  onClearChat,
}: PennyViewProps) {
  const [input, setInput] = useState('');
  const [shareBudgetContext, setShareBudgetContext] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingUserMessage, setPendingUserMessage] = useState<PennyMessage | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (draftPrompt) {
      setInput(draftPrompt);
      onConsumeDraftPrompt();
    }
  }, [draftPrompt, onConsumeDraftPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.pennyMessages, pendingUserMessage, isLoading]);

  const totalIncome = state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalSaved = state.savingsGoals.reduce(
    (sum, g) => sum + g.currentAmount,
    0,
  );

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorBanner(null);
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: PennyMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowTime,
    };

    setInput('');
    setPendingUserMessage(userMsg);
    setIsLoading(true);

    try {
      const response = await fetch('/api/penny/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: state.pennyMessages
            .filter((m) => !m.isError)
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content })),
          userContext: shareBudgetContext
            ? {
                name: state.profile.name.trim() || undefined,
                monthlyIncome: totalIncome,
                totalExpenses,
                totalSaved,
                completedLessonsCount:
                  state.gamification.completedLessonIds.length,
              }
            : { name: state.profile.name.trim() || undefined },
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const errorText =
          data.error ||
          'Penny could not respond right now. Please try again in a moment.';
        setErrorBanner(errorText);
        const errReply: PennyMessage = {
          id: `penny-err-${Date.now()}`,
          role: 'penny',
          content: errorText,
          timestamp: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isError: true,
        };
        onAddMessages(userMsg, errReply);
      } else {
        const pennyReply: PennyMessage = {
          id: `penny-${Date.now()}`,
          role: 'penny',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        onAddMessages(userMsg, pennyReply);
      }
    } catch {
      const networkError =
        'Unable to connect to the Purrpenny server right now. Please check your connection and try again.';
      setErrorBanner(networkError);
      onAddMessages(userMsg, {
        id: `penny-err-${Date.now()}`,
        role: 'penny',
        content: networkError,
        timestamp: nowTime,
        isError: true,
      });
    } finally {
      setPendingUserMessage(null);
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const displayedMessages = pendingUserMessage
    ? [...state.pennyMessages, pendingUserMessage]
    : state.pennyMessages;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Penny Header Card */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#5E4585]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <SafeImage
            src={PENNY_AVATAR_URL}
            alt="Penny the cat financial companion"
            fallbackTitle="Penny"
            className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#5E4585]/15"
          />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#241B35]">
              Penny AI Companion
            </h1>
            <p className="text-sm text-[#645878] mt-0.5">
              Plain-language explanations for budgeting, saving, credit, and investing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4F4363] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={shareBudgetContext}
              onChange={(e) => setShareBudgetContext(e.target.checked)}
              className="w-4 h-4 accent-[#5E4585] rounded"
            />
            <span>Use my budget context</span>
          </label>

          {state.pennyMessages.length > 1 && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium text-[#645878] hover:text-[#241B35] hover:bg-[#F3ECFA] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </section>

      {/* Starter Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isLoading}
            onClick={() => void sendMessage(prompt)}
            className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#FAF6FE] border border-[#5E4585]/15 text-xs font-medium text-[#442E66] hover:bg-[#F0E6FA] transition-colors text-left disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <section
        aria-label="Conversation with Penny"
        className="bg-white rounded-3xl border border-[#5E4585]/10 flex flex-col min-h-[420px] max-h-[62vh]"
      >
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {displayedMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-3 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <SafeImage
                    src={PENNY_AVATAR_URL}
                    alt="Penny"
                    fallbackTitle="P"
                    className="w-8 h-8 rounded-xl object-cover shrink-0 border border-[#5E4585]/15 hidden sm:block"
                  />
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#5E4585] text-white'
                      : msg.isError
                        ? 'bg-[#FDF0F3] border border-[#C95B87]/30 text-[#8E2B52]'
                        : 'bg-[#FAF6FE] border border-[#5E4585]/10 text-[#241B35]'
                  }`}
                >
                  <p>{msg.content}</p>
                  <span
                    className={`block text-[11px] mt-1.5 ${
                      isUser ? 'text-white/75' : 'text-[#7C669E]'
                    }`}
                  >
                    {isUser ? state.profile.name.trim() || 'You' : 'Penny'} ·{' '}
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-3 text-sm text-[#645878]">
              <SafeImage
                src={PENNY_AVATAR_URL}
                alt="Penny thinking"
                fallbackTitle="P"
                className="w-8 h-8 rounded-xl object-cover border border-[#5E4585]/15"
              />
              <div className="bg-[#FAF6FE] border border-[#5E4585]/10 rounded-2xl px-4 py-3 text-sm text-[#594D6D]">
                Penny is thinking through a clear explanation...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {errorBanner && (
          <div
            role="alert"
            className="mx-5 mb-3 px-4 py-2.5 rounded-xl bg-[#FDF0F3] border border-[#C95B87]/25 text-xs text-[#8E2B52] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#5E4585]/10 flex items-center gap-3"
        >
          <label className="sr-only" htmlFor="penny-chat-input">
            Ask Penny a financial question
          </label>
          <input
            id="penny-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about budgeting, UPI, SIPs, taxes, or CIBIL..."
            maxLength={1500}
            className="flex-1 px-4 py-3 min-h-[46px] bg-[#FDFBF7] border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] placeholder:text-[#8E7FA5] focus:outline-none focus:border-[#5E4585]"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message to Penny"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Ask Penny</span>
          </button>
        </form>
      </section>

      <p className="text-xs text-[#645878] text-center px-2">
        Educational companion only: Penny explains personal finance concepts simply, never invents financial facts, and never guarantees investment returns.
      </p>
    </div>
  );
}
