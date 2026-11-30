import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Cat,
  CheckCircle2,
  Search,
  XCircle,
} from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import type { Lesson, LessonLevel } from '../types/purrpenny';
import { SafeImage } from './SafeImage';

const LEARN_BANNER_URL =
  '/src/assets/images/lesson_investing_growth_1796047686197.jpg';

interface LearnViewProps {
  completedLessonIds: string[];
  quizScores: Record<string, number>;
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string | null) => void;
  onCompleteLesson: (lessonId: string, quizScorePercent: number) => void;
  onAskPennyTopic: (topicPrompt: string) => void;
}

const LEVEL_FILTERS: Array<'All' | LessonLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function LearnView({
  completedLessonIds,
  quizScores,
  selectedLessonId,
  onSelectLesson,
  onCompleteLesson,
  onAskPennyTopic,
}: LearnViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | LessonLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeLesson: Lesson | undefined = useMemo(
    () => LESSONS.find((l) => l.id === selectedLessonId),
    [selectedLessonId],
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LESSONS.filter((lesson) => {
      const matchesLevel =
        levelFilter === 'All' || lesson.level === levelFilter;
      const matchesSearch =
        !q ||
        lesson.title.toLowerCase().includes(q) ||
        lesson.topic.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q);
      return matchesLevel && matchesSearch;
    });
  }, [levelFilter, searchQuery]);

  if (activeLesson) {
    return (
      <LessonDetailReader
        lesson={activeLesson}
        isAlreadyCompleted={completedLessonIds.includes(activeLesson.id)}
        previousScore={quizScores[activeLesson.id]}
        onBack={() => onSelectLesson(null)}
        onComplete={(score) => onCompleteLesson(activeLesson.id, score)}
        onAskPenny={() =>
          onAskPennyTopic(
            `Can you explain "${activeLesson.title}" in simple terms with a real-life Indian example?`,
          )
        }
      />
    );
  }

  const completedCount = completedLessonIds.length;
  const pct = Math.round((completedCount / LESSONS.length) * 100);

  return (
    <div className="space-y-8">
      {/* Editorial Curriculum Header */}
      <section className="bg-white rounded-3xl border border-[#5E4585]/10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs font-medium text-[#5E4585]">
                Structured Curriculum · India Edition
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#241B35] mt-2 text-balance">
                Learn money in calm, 5-minute bites
              </h1>
              <p className="text-sm sm:text-base text-[#594D6D] mt-2.5 max-w-xl leading-relaxed">
                Progress from starter rupee budgeting and UPI safety to CIBIL
                scores, taxes, and beginner-friendly index investing.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#645878] tabular-nums">
                <span>
                  {completedCount} of {LESSONS.length} lessons completed
                </span>
                <span>{pct}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#F3ECFA] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[#5E4585] rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[190px] lg:min-h-full bg-[#F8F3EC]">
            <SafeImage
              src={LEARN_BANNER_URL}
              alt="Sprouting plant in a glass jar with brass coins"
              fallbackTitle="Financial Growth Track"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#F3ECFA] rounded-xl overflow-x-auto"
          role="tablist"
          aria-label="Filter lessons by difficulty"
        >
          {LEVEL_FILTERS.map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLevelFilter(lvl)}
                className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#241B35] shadow-xs'
                    : 'text-[#594D6D] hover:text-[#241B35]'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search lessons</span>
          <Search
            className="w-4 h-4 text-[#7C669E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search budgeting, UPI, SIP..."
            className="w-full pl-10 pr-4 py-2.5 min-h-[42px] bg-white border border-[#5E4585]/15 rounded-xl text-sm text-[#241B35] placeholder:text-[#8E7FA5] focus:outline-none focus:border-[#5E4585]"
          />
        </label>
      </div>

      {/* Lesson Cards Grid */}
      {filteredLessons.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[#5E4585]/10">
          <BookOpen
            className="w-8 h-8 text-[#7C669E] mx-auto mb-3"
            aria-hidden="true"
          />
          <h2 className="font-display text-lg font-semibold text-[#241B35]">
            No matching lessons found
          </h2>
          <p className="text-sm text-[#645878] mt-1">
            Try clearing your search or switching back to All levels.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredLessons.map((lesson) => {
            const isCompleted = completedLessonIds.includes(lesson.id);
            const score = quizScores[lesson.id];
            return (
              <article
                key={lesson.id}
                className="bg-white rounded-3xl p-6 border border-[#5E4585]/10 flex flex-col justify-between gap-5 hover:border-[#5E4585]/25 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#645878]">
                    <span>
                      0{lesson.order}. {lesson.topic} · {lesson.level} ·{' '}
                      {lesson.durationMinutes} min
                    </span>
                    <span className="font-mono font-medium text-[#5E4585] tabular-nums">
                      +{lesson.xpReward} XP
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#241B35] mt-2.5">
                    {lesson.title}
                  </h2>
                  <p className="text-sm text-[#594D6D] mt-2 leading-relaxed">
                    {lesson.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#5E4585]/10 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#645878]">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 text-[#246E53]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Completed
                        {typeof score === 'number' ? ` · ${score}% quiz` : ''}
                      </span>
                    ) : (
                      <span>3-question quiz included</span>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    className={`px-4 py-2 min-h-[40px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      isCompleted
                        ? 'bg-[#F3ECFA] text-[#442E66] hover:bg-[#EAE0F6]'
                        : 'bg-[#5E4585] text-white hover:bg-[#442E66]'
                    }`}
                  >
                    {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface LessonDetailReaderProps {
  lesson: Lesson;
  isAlreadyCompleted: boolean;
  previousScore?: number;
  onBack: () => void;
  onComplete: (scorePercent: number) => void;
  onAskPenny: () => void;
}

function LessonDetailReader({
  lesson,
  isAlreadyCompleted,
  previousScore,
  onBack,
  onComplete,
  onAskPenny,
}: LessonDetailReaderProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = lesson.quiz.every(
    (q) => typeof answers[q.id] === 'number',
  );

  const correctCount = lesson.quiz.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const scorePercent = Math.round((correctCount / lesson.quiz.length) * 100);

  const handleSubmitQuiz = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    onComplete(scorePercent);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl bg-white border border-[#5E4585]/15 text-sm font-medium text-[#4F4363] hover:text-[#241B35] hover:bg-[#F3ECFA] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Curriculum</span>
        </button>

        <button
          type="button"
          onClick={onAskPenny}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl bg-[#FCEBF3] text-sm font-semibold text-[#9B365E] hover:bg-[#F6D8E7] transition-colors"
        >
          <Cat className="w-4 h-4" aria-hidden="true" />
          <span>Ask Penny about this</span>
        </button>
      </div>

      {/* Lesson Body */}
      <article className="bg-white rounded-3xl p-6 sm:p-8 border border-[#5E4585]/10 space-y-7">
        <header className="pb-6 border-b border-[#5E4585]/10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#645878]">
            <span>
              0{lesson.order}. {lesson.topic}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lesson.level}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.durationMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#5E4585] font-medium">
              +{lesson.xpReward} XP
            </span>
            {isAlreadyCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#246E53] font-medium">
                  Completed
                  {typeof previousScore === 'number'
                    ? ` (Best: ${previousScore}%)`
                    : ''}
                </span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241B35] mt-3 text-balance">
            {lesson.title}
          </h1>
          <p className="text-base text-[#594D6D] mt-2 leading-relaxed">
            {lesson.subtitle}
          </p>
        </header>

        {lesson.sections.map((sec, idx) => (
          <section key={sec.heading} className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#241B35]">
              {idx + 1}. {sec.heading}
            </h2>
            <p className="text-[15px] text-[#3E3352] leading-relaxed">
              {sec.body}
            </p>
            <div className="bg-[#FAF6FE] rounded-2xl p-4 border border-[#5E4585]/10 space-y-2">
              <p className="text-xs font-semibold text-[#5E4585]">
                India Real-World Example
              </p>
              <p className="text-sm text-[#3E3352] leading-relaxed">
                {sec.indiaExample}
              </p>
            </div>
            <p className="text-sm text-[#645878]">
              <strong className="font-semibold text-[#9B365E]">
                Penny’s Tip:
              </strong>{' '}
              {sec.tip}
            </p>
          </section>
        ))}

        {/* Key Takeaways */}
        <section className="pt-6 border-t border-[#5E4585]/10">
          <h2 className="font-display text-base font-bold text-[#241B35] mb-3">
            Key Takeaways
          </h2>
          <ul className="space-y-2 text-sm text-[#3E3352]">
            {lesson.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-[#2D8A68] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>

      {/* Interactive End-of-Lesson Quiz */}
      <section className="bg-[#FAF6FE] rounded-3xl p-6 sm:p-8 border border-[#5E4585]/12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#241B35]">
              Quick Check Quiz
            </h2>
            <p className="text-sm text-[#645878] mt-1">
              Answer all {lesson.quiz.length} questions to lock in your lesson
              progress and XP.
            </p>
          </div>
          {submitted && (
            <span className="font-mono text-sm font-semibold text-[#5E4585] tabular-nums">
              Score: {scorePercent}% ({correctCount}/{lesson.quiz.length})
            </span>
          )}
        </div>

        <div className="space-y-6">
          {lesson.quiz.map((q, qIdx) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="space-y-3">
                <p className="text-sm font-semibold text-[#241B35]">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((option, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = q.correctIndex === optIdx;
                    let optionStyle =
                      'bg-white border-[#5E4585]/12 text-[#3E3352] hover:border-[#5E4585]/35';

                    if (!submitted && isSelected) {
                      optionStyle =
                        'bg-white border-[#5E4585] text-[#241B35] font-medium ring-1 ring-[#5E4585]';
                    } else if (submitted && isCorrect) {
                      optionStyle =
                        'bg-[#EAF6F1] border-[#2D8A68] text-[#1D5B45] font-medium';
                    } else if (submitted && isSelected && !isCorrect) {
                      optionStyle =
                        'bg-[#FDF0F3] border-[#C95B87] text-[#8E2B52]';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`w-full text-left px-4 py-3 min-h-[44px] rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${optionStyle}`}
                      >
                        <span>{option}</span>
                        {submitted && isCorrect && (
                          <CheckCircle2
                            className="w-4 h-4 text-[#2D8A68] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {submitted && isSelected && !isCorrect && (
                          <XCircle
                            className="w-4 h-4 text-[#C95B87] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-[#4F4363] bg-white/80 rounded-xl px-3.5 py-2.5 border border-[#5E4585]/10">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          {!submitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmitQuiz}
              className="px-5 py-3 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              Submit Quiz & Claim +{lesson.xpReward} XP
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#5E4585]/20 text-sm font-semibold text-[#442E66] hover:bg-[#F3ECFA] transition-colors"
              >
                Retake Quiz
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#5E4585] text-white text-sm font-semibold hover:bg-[#442E66] transition-colors"
              >
                Back to All Lessons
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
