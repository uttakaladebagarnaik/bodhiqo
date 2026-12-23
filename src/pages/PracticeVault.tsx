import React, { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { isHinglishMode } from '../data/languages';
import { QUIZ_QUESTIONS } from '../data/mockData';
import { addMistakeToVault, saveQuizAttempt, updateMistakeVaultStage } from '../lib/db';
import type { MistakeItem, PreferredLanguage, QuizQuestion, ReviewStage } from '../types';

interface PracticeVaultProps {
  mistakes: MistakeItem[];
  language: PreferredLanguage;
  onRecordMistake: (question: QuizQuestion, chosenOption: string) => void;
  onUpdateMistakeStage: (id: string, nextStage: ReviewStage) => void;
}

type QueueFilter = 'all' | 'due' | '3d' | '7d' | '15d' | 'mastered';

function getMistakeStage(item: MistakeItem): ReviewStage {
  if (item.resolved || item.reviewStage === 'mastered' || item.reviewInterval === 'Mastered') {
    return 'mastered';
  }
  if (item.reviewStage) return item.reviewStage;
  if (item.reviewInterval === '15 days') return '15d';
  if (item.reviewInterval === '7 days') return '7d';
  return '3d';
}

function getNextStage(current: ReviewStage): ReviewStage {
  if (current === '3d') return '7d';
  if (current === '7d') return '15d';
  return 'mastered';
}

function getStageButtonLabel(current: ReviewStage): string {
  const next = getNextStage(current);
  if (next === '7d') return 'Mark Understood → 7-Day';
  if (next === '15d') return 'Mark Understood → 15-Day';
  return 'Mark Understood → Mastered';
}

function isDueToday(item: MistakeItem): boolean {
  const stage = getMistakeStage(item);
  if (stage === 'mastered') return false;
  if (item.dueToday) return true;
  if (item.nextReviewAt) {
    return new Date(item.nextReviewAt).getTime() <= Date.now();
  }
  return item.nextReviewLabel.toLowerCase().includes('due');
}

export const PracticeVault: React.FC<PracticeVaultProps> = ({
  mistakes,
  language,
  onRecordMistake,
  onUpdateMistakeStage,
}) => {
  const [subTab, setSubTab] = useState<'quiz' | 'vault'>('quiz');
  const [subjectFilter, setSubjectFilter] = useState<'All' | 'Science' | 'Mathematics'>('All');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, attempted: 0 });
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [revealedId, setRevealedId] = useState<string | null>(null);

  const filteredQuestions = QUIZ_QUESTIONS.filter(
    (q) => subjectFilter === 'All' || q.subject === subjectFilter
  );
  const activeQuestion = filteredQuestions[currentIdx % Math.max(filteredQuestions.length, 1)];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && activeQuestion && selectedOption === activeQuestion.correctIndex;

  // Spaced-repetition queue counts
  const counts = {
    due: mistakes.filter(isDueToday).length,
    '3d': mistakes.filter((m) => getMistakeStage(m) === '3d').length,
    '7d': mistakes.filter((m) => getMistakeStage(m) === '7d').length,
    '15d': mistakes.filter((m) => getMistakeStage(m) === '15d').length,
    mastered: mistakes.filter((m) => getMistakeStage(m) === 'mastered').length,
  };

  const activeMistakes = mistakes.filter((m) => getMistakeStage(m) !== 'mastered');

  const filteredMistakes = mistakes.filter((m) => {
    const stage = getMistakeStage(m);
    if (queueFilter === 'all') return true;
    if (queueFilter === 'due') return isDueToday(m);
    return stage === queueFilter;
  });

  const handleChooseOption = (optionIdx: number) => {
    if (isAnswered || !activeQuestion) return;
    setSelectedOption(optionIdx);
    const correct = optionIdx === activeQuestion.correctIndex;
    const chosenLabel = activeQuestion.options[optionIdx] ?? '';
    const correctLabel = activeQuestion.options[activeQuestion.correctIndex] ?? '';

    setScore((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      attempted: prev.attempted + 1,
    }));

    void saveQuizAttempt({
      chapterId: activeQuestion.chapterId,
      score: correct ? 1 : 0,
      totalQuestions: 1,
      wrongQuestionIds: correct ? [] : [activeQuestion.id],
    });

    if (!correct) {
      onRecordMistake(activeQuestion, chosenLabel);
      void addMistakeToVault({
        chapterId: activeQuestion.chapterId,
        questionText: activeQuestion.question,
        userAnswer: chosenLabel,
        correctAnswer: correctLabel,
        explanation: activeQuestion.explanation,
        reviewStage: '3d',
      });
    }
  };

  const handleAdvanceStage = (item: MistakeItem) => {
    const nextStage = getNextStage(getMistakeStage(item));
    onUpdateMistakeStage(item.id, nextStage);
    void updateMistakeVaultStage(item.id, nextStage);
    setReviewingId(null);
    setRevealedId(null);
  };

  const handleResetToThreeDay = (item: MistakeItem) => {
    onUpdateMistakeStage(item.id, '3d');
    void updateMistakeVaultStage(item.id, '3d');
    setReviewingId(null);
    setRevealedId(null);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setCurrentIdx((prev) => (prev + 1) % filteredQuestions.length);
  };

  const handleResetQuiz = () => {
    setSelectedOption(null);
    setCurrentIdx(0);
    setScore({ correct: 0, attempted: 0 });
  };

  const summaryCards: Array<{ id: QueueFilter; label: string; count: number; tone: string }> = [
    { id: 'due', label: 'Due Today', count: counts.due, tone: 'text-rose-300 border-rose-400/25' },
    { id: '3d', label: '3-Day Review', count: counts['3d'], tone: 'text-goldx-300 border-goldx-400/25' },
    { id: '7d', label: '7-Day Review', count: counts['7d'], tone: 'text-cyanx-300 border-cyanx-500/25' },
    { id: '15d', label: '15-Day Review', count: counts['15d'], tone: 'text-blue-300 border-blue-400/25' },
    { id: 'mastered', label: 'Mastered', count: counts.mastered, tone: 'text-emerald-300 border-emerald-400/25' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header + Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Practice & Mistake Vault
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Wrong answers go straight to your vault and come back at 3d → 7d → 15d → Mastered.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/[0.08] bg-obsidian-900 p-1 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === 'quiz'
                ? 'bg-cyanx-500/15 text-cyanx-200 border border-cyanx-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Topic Quiz
          </button>
          <button
            type="button"
            onClick={() => setSubTab('vault')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === 'vault'
                ? 'bg-goldx-400/15 text-goldx-300 border border-goldx-400/35'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Archive className="h-3.5 w-3.5" />
            Mistake Vault
            <span className="ml-0.5 rounded-md bg-goldx-400/20 px-1.5 py-0.5 font-mono text-[10px] text-goldx-300">
              {activeMistakes.length}
            </span>
          </button>
        </div>
      </div>

      {/* Topic-Wise Quiz UI */}
      {subTab === 'quiz' && activeQuestion && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(['All', 'Science', 'Mathematics'] as const).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    setSubjectFilter(subj);
                    setCurrentIdx(0);
                    setSelectedOption(null);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    subjectFilter === subj
                      ? 'border-cyanx-500/40 bg-cyanx-500/12 text-cyanx-200'
                      : 'border-white/[0.08] bg-obsidian-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-mono text-slate-400">
                Score:{' '}
                <strong className="text-cyanx-300">
                  {score.correct}/{score.attempted}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>

          <section className="obsidian-card rounded-2xl p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-cyanx-500/25 bg-cyanx-500/10 px-2 py-0.5 text-[11px] font-semibold text-cyanx-300">
                  {activeQuestion.subject}
                </span>
                <span className="text-xs text-slate-400">{activeQuestion.chapterTitle}</span>
              </div>
              <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {activeQuestion.difficulty} · Q{(currentIdx % filteredQuestions.length) + 1}/
                {filteredQuestions.length}
              </span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-white">
              {activeQuestion.question}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQuestion.options.map((opt, idx) => {
                const isPicked = selectedOption === idx;
                const isRightOption = idx === activeQuestion.correctIndex;

                let stateClass =
                  'border-white/[0.09] bg-obsidian-950/75 text-slate-200 hover:border-cyanx-500/40 hover:bg-obsidian-850';
                if (isAnswered) {
                  if (isRightOption) {
                    stateClass = 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100';
                  } else if (isPicked) {
                    stateClass = 'border-rose-400/50 bg-rose-500/15 text-rose-100';
                  } else {
                    stateClass = 'border-white/[0.05] bg-obsidian-950/40 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChooseOption(idx)}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors ${stateClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/25 font-mono text-xs">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {isAnswered && isRightOption && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {isAnswered && isPicked && !isRightOption && (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                className={`rounded-xl border p-4 space-y-2 ${
                  isCorrect
                    ? 'border-emerald-400/30 bg-emerald-500/[0.07]'
                    : 'border-goldx-400/30 bg-goldx-400/[0.07]'
                }`}
              >
                <span
                  className={`text-xs font-semibold ${
                    isCorrect ? 'text-emerald-300' : 'text-goldx-300'
                  }`}
                >
                  {isCorrect ? 'Nice — got it right.' : 'Saved to Mistake Vault · 3-Day Review'}
                </span>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {isHinglishMode(language)
                    ? activeQuestion.explanationHinglish
                    : activeQuestion.explanation}
                </p>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyanx-500 px-4 py-2 text-xs font-semibold text-obsidian-950 hover:bg-cyanx-400 transition-colors"
                  >
                    Next Question
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Mistake Vault Tab */}
      {subTab === 'vault' && (
        <div className="space-y-5">
          {/* Review Queue Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {summaryCards.map((card) => {
              const active = queueFilter === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setQueueFilter(active ? 'all' : card.id)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? `${card.tone} bg-obsidian-800`
                      : 'border-white/[0.07] bg-obsidian-900/90 hover:border-white/20'
                  }`}
                >
                  <div className={`font-mono text-2xl font-bold ${active ? '' : 'text-white'}`}>
                    {card.count}
                  </div>
                  <div className="text-[11px] font-medium text-slate-400 mt-0.5 leading-tight">
                    {card.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {queueFilter === 'all'
                ? `Showing all ${filteredMistakes.length} saved cards`
                : `Filtered: ${summaryCards.find((c) => c.id === queueFilter)?.label ?? ''} (${filteredMistakes.length})`}
            </span>
            {queueFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setQueueFilter('all')}
                className="text-cyanx-300 hover:underline"
              >
                Show all
              </button>
            )}
          </div>

          {filteredMistakes.length === 0 ? (
            <div className="obsidian-card rounded-2xl p-8 text-center space-y-1.5">
              <p className="text-sm font-medium text-white">Nothing in this queue right now.</p>
              <p className="text-xs text-slate-400">
                Try another filter or attempt a few quiz questions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMistakes.map((item) => {
                const stage = getMistakeStage(item);
                const isReviewing = reviewingId === item.id;
                const isRevealed = revealedId === item.id;
                const due = isDueToday(item);

                return (
                  <article
                    key={item.id}
                    className={`obsidian-card rounded-2xl p-5 space-y-4 ${
                      stage === 'mastered' ? 'opacity-70' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            item.subject === 'Science'
                              ? 'bg-cyanx-500/12 text-cyanx-300 border border-cyanx-500/20'
                              : 'bg-blue-500/12 text-blue-300 border border-blue-400/20'
                          }`}
                        >
                          {item.subject}
                        </span>
                        <span className="text-xs text-slate-400">{item.chapterTitle}</span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-slate-300">
                          <AlertTriangle className="h-3 w-3 text-goldx-400" />
                          {item.reasonTag}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          stage === 'mastered'
                            ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-300'
                            : due
                            ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                            : stage === '15d'
                            ? 'border-blue-400/30 bg-blue-500/12 text-blue-200'
                            : stage === '7d'
                            ? 'border-cyanx-500/30 bg-cyanx-500/12 text-cyanx-200'
                            : 'border-goldx-400/35 bg-goldx-400/12 text-goldx-300'
                        }`}
                      >
                        <Clock3 className="h-3 w-3" />
                        {stage === 'mastered'
                          ? 'Mastered'
                          : due
                          ? 'Due Today'
                          : stage === '15d'
                          ? '15-Day Review'
                          : stage === '7d'
                          ? '7-Day Review'
                          : '3-Day Review'}
                      </span>
                    </div>

                    <p className="text-sm sm:text-[15px] font-medium text-white leading-relaxed">
                      {item.question}
                    </p>

                    {/* Active Review Now Mode */}
                    {isReviewing ? (
                      <div className="rounded-xl border border-cyanx-500/25 bg-obsidian-950/90 p-4 space-y-3">
                        <p className="text-xs text-slate-300">
                          Try recalling the answer in your head first, then reveal and check.
                        </p>

                        {!isRevealed ? (
                          <button
                            type="button"
                            onClick={() => setRevealedId(item.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyanx-500/35 bg-cyanx-500/10 px-3 py-1.5 text-xs font-semibold text-cyanx-200 hover:bg-cyanx-500/20 transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Show Answer
                          </button>
                        ) : (
                          <div className="space-y-3">
                            <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/[0.06] p-3 space-y-1">
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                                Correct Answer
                              </div>
                              <div className="font-mono text-xs text-slate-100">
                                {item.correctAnswer}
                              </div>
                              {item.explanation && (
                                <p className="text-xs text-slate-300 pt-1 leading-relaxed">
                                  {item.explanation}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAdvanceStage(item)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-obsidian-950 hover:bg-emerald-400 transition-colors"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {getStageButtonLabel(stage)}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResetToThreeDay(item)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-obsidian-850 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                              >
                                Need Another Pass (3d)
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.05] p-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-300 mb-1">
                            Your Earlier Answer
                          </div>
                          <div className="font-mono text-slate-200">{item.yourAnswer}</div>
                        </div>
                        <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
                            Correct Answer
                          </div>
                          <div className="font-mono text-slate-200">{item.correctAnswer}</div>
                        </div>
                      </div>
                    )}

                    {/* Card Footer Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-500">
                        Stage: <strong className="text-slate-300">{stage}</strong> · Attempted{' '}
                        {item.attempts}×
                      </span>

                      <div className="flex items-center gap-2">
                        {stage === 'mastered' ? (
                          <button
                            type="button"
                            onClick={() => handleResetToThreeDay(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-obsidian-850 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset to 3-Day
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (isReviewing) {
                                  setReviewingId(null);
                                  setRevealedId(null);
                                } else {
                                  setReviewingId(item.id);
                                  setRevealedId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-cyanx-500/35 bg-cyanx-500/10 px-3 py-1.5 text-xs font-semibold text-cyanx-200 hover:bg-cyanx-500/18 transition-colors"
                            >
                              {isReviewing ? 'Cancel' : 'Review Now'}
                            </button>
                            {!isReviewing && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceStage(item)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/18 transition-colors"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark Understood
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
