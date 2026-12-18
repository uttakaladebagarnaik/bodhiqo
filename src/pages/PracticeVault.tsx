import React, { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  CheckCircle2,
  Clock3,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/mockData';
import { addMistakeToVault, saveQuizAttempt } from '../lib/db';
import type { MistakeItem, PreferredLanguage, QuizQuestion } from '../types';

interface PracticeVaultProps {
  mistakes: MistakeItem[];
  language: PreferredLanguage;
  onRecordMistake: (question: QuizQuestion, chosenOption: string) => void;
  onToggleMistakeResolved: (id: string) => void;
}

export const PracticeVault: React.FC<PracticeVaultProps> = ({
  mistakes,
  language,
  onRecordMistake,
  onToggleMistakeResolved,
}) => {
  const [subTab, setSubTab] = useState<'quiz' | 'vault'>('quiz');
  const [subjectFilter, setSubjectFilter] = useState<'All' | 'Science' | 'Mathematics'>('All');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, attempted: 0 });
  const [intervalFilter, setIntervalFilter] = useState<'All' | '3 days' | '7 days'>('All');

  const filteredQuestions = QUIZ_QUESTIONS.filter(
    (q) => subjectFilter === 'All' || q.subject === subjectFilter
  );
  const activeQuestion = filteredQuestions[currentIdx % Math.max(filteredQuestions.length, 1)];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && activeQuestion && selectedOption === activeQuestion.correctIndex;

  const activeMistakes = mistakes.filter((m) => !m.resolved);
  const filteredMistakes = mistakes.filter((m) =>
    intervalFilter === 'All' ? true : m.reviewInterval === intervalFilter
  );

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

    // Persist attempt cleanly to Supabase when signed in (no-op in Demo Mode)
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

  const handleNext = () => {
    setSelectedOption(null);
    setCurrentIdx((prev) => (prev + 1) % filteredQuestions.length);
  };

  const handleResetQuiz = () => {
    setSelectedOption(null);
    setCurrentIdx(0);
    setScore({ correct: 0, attempted: 0 });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header + Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Practice & Mistake Vault
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Topic-wise MCQs with automatic spaced-repetition review tags.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/[0.08] bg-obsidian-900 p-1 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
              subTab === 'quiz'
                ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Topic Quiz
          </button>
          <button
            type="button"
            onClick={() => setSubTab('vault')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
              subTab === 'vault'
                ? 'bg-amber-500/15 text-amber-200 border border-amber-400/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Archive className="h-3.5 w-3.5" />
            Mistake Vault
            <span className="ml-0.5 rounded-md bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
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
                      ? 'border-cyan-400/40 bg-cyan-500/12 text-cyan-200'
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
                <strong className="text-cyan-300">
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
                <span className="rounded-md border border-cyan-400/25 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-300">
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
                  'border-white/[0.09] bg-obsidian-950/75 text-slate-200 hover:border-cyan-400/40 hover:bg-obsidian-850';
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
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all ${stateClass}`}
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
                    : 'border-amber-400/30 bg-amber-500/[0.07]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      isCorrect ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {isCorrect
                      ? 'Correct — solid recall!'
                      : 'Saved to Mistake Vault · Review in 3 days'}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {language === 'hinglish'
                    ? activeQuestion.explanationHinglish
                    : activeQuestion.explanation}
                </p>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-semibold text-obsidian-950 hover:brightness-110 transition-all"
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
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(['All', '3 days', '7 days'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setIntervalFilter(tag)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    intervalFilter === tag
                      ? 'border-amber-400/40 bg-amber-500/12 text-amber-200'
                      : 'border-white/[0.08] bg-obsidian-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tag === 'All' ? 'All Tags' : `Review in ${tag}`}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-400">
              Spaced repetition locks weak concepts before boards.
            </span>
          </div>

          <div className="space-y-3">
            {filteredMistakes.map((item) => (
              <article
                key={item.id}
                className={`obsidian-card rounded-2xl p-5 space-y-4 transition-opacity ${
                  item.resolved ? 'opacity-65' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        item.subject === 'Science'
                          ? 'bg-cyan-500/12 text-cyan-300 border border-cyan-400/20'
                          : 'bg-blue-500/12 text-blue-300 border border-blue-400/20'
                      }`}
                    >
                      {item.subject}
                    </span>
                    <span className="text-xs text-slate-400">{item.chapterTitle}</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-slate-300">
                      <AlertTriangle className="h-3 w-3 text-amber-400" />
                      {item.reasonTag}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.resolved
                        ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-300'
                        : item.reviewInterval === '3 days'
                        ? 'border-amber-400/35 bg-amber-500/12 text-amber-200'
                        : 'border-cyan-400/30 bg-cyan-500/12 text-cyan-200'
                    }`}
                  >
                    <Clock3 className="h-3 w-3" />
                    {item.resolved ? 'Mastered' : item.nextReviewLabel}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] font-medium text-white leading-relaxed">
                  {item.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.06] p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-300 mb-1">
                      Your Answer
                    </div>
                    <div className="font-mono text-slate-200">{item.yourAnswer}</div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
                      Correct Answer
                    </div>
                    <div className="font-mono text-slate-200">{item.correctAnswer}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500">
                    Attempted {item.attempts}× · Interval: {item.reviewInterval}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleMistakeResolved(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      item.resolved
                        ? 'border-white/[0.1] bg-obsidian-800 text-slate-300 hover:text-white'
                        : 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {item.resolved ? 'Move back to Review' : 'Mark Reviewed'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
