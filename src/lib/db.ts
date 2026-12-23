import { INITIAL_SUBJECTS } from '../data/mockData';
import type {
  Chapter,
  FormulaItem,
  MistakeItem,
  StudentProgressRow,
  Subject,
  UserProfile,
} from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

export interface DbResult<T> {
  data: T;
  fromLive: boolean;
  error?: string;
}

interface SyllabusChapterRow {
  id: string;
  subject: string;
  chapter_number: number;
  title: string;
  summary_en: string;
  summary_hinglish: string;
  key_formulas: Array<{ label?: string; expression?: string; note?: string }> | null;
  pyq_weightage: 'high' | 'medium' | 'low';
  source_reference: string;
}

interface StudentNoteRow {
  chapter_id: string;
  content: string;
}

interface MistakeVaultRow {
  id: string;
  chapter_id: string;
  question_text: string;
  user_answer: string;
  correct_answer: string;
  explanation: string;
  review_stage: '3d' | '7d' | '15d' | 'mastered';
  next_review_at: string;
}

interface TeacherProgressRpcRow {
  student_id: string;
  student_name: string;
  completed_chapters: number;
  total_attempts: number;
  avg_accuracy_pct: number;
  last_quiz_at: string | null;
}

interface ProfileRow {
  full_name: string;
  role: 'student' | 'teacher' | 'admin';
  course: string;
  preferred_language: 'en' | 'hinglish';
  daily_study_hours: number;
  target_exam_date: string | null;
  is_under_18: boolean;
  guardian_email: string | null;
  guardian_consent_verified: boolean;
}

async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Loads the signed-in user's profile row from `profiles`.
 */
export async function fetchUserProfile(): Promise<DbResult<Partial<UserProfile> | null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: null, fromLive: false };

    const { data, error } = await supabase
      .from('profiles')
      .select(
        'full_name, role, course, preferred_language, daily_study_hours, target_exam_date, is_under_18, guardian_email, guardian_consent_verified'
      )
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      return { data: null, fromLive: false, error: error?.message };
    }

    const row = data as ProfileRow;
    return {
      fromLive: true,
      data: {
        name: row.full_name || undefined,
        role: row.role === 'teacher' ? 'teacher' : 'student',
        course: row.course,
        language: row.preferred_language === 'hinglish' ? 'hinglish' : 'english',
        dailyStudyHours: Number(row.daily_study_hours) || 3,
        targetExamDate: row.target_exam_date ?? undefined,
        isUnder18: Boolean(row.is_under_18),
        guardianEmail: row.guardian_email ?? undefined,
        guardianConsentVerified: Boolean(row.guardian_consent_verified),
      },
    };
  } catch (err) {
    return {
      data: null,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to load profile.',
    };
  }
}

/**
 * Updates editable (non-privileged) fields in `profiles`.
 * Never mutates `role`, `teacher_approved`, or `guardian_consent_verified`.
 */
export async function saveUserProfile(
  profile: UserProfile
): Promise<DbResult<boolean>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: false, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: false, fromLive: false };

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.name,
        course: profile.course,
        preferred_language: profile.language.toLowerCase() === 'hinglish' ? 'hinglish' : 'en',
        daily_study_hours: profile.dailyStudyHours,
        target_exam_date: profile.targetExamDate || null,
        is_under_18: Boolean(profile.isUnder18),
        guardian_email:
          profile.isUnder18 && profile.guardianEmail?.trim()
            ? profile.guardianEmail.trim()
            : null,
      })
      .eq('id', userId);

    if (error) {
      return { data: false, fromLive: false, error: error.message };
    }
    return { data: true, fromLive: true };
  } catch (err) {
    return {
      data: false,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to save profile.',
    };
  }
}

/**
 * Fetches syllabus chapters from Supabase `syllabus_chapters`.
 * Gracefully falls back to `INITIAL_SUBJECTS` mock data if offline, unconfigured, or empty.
 */
export async function fetchSyllabusChapters(): Promise<DbResult<Subject[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: INITIAL_SUBJECTS, fromLive: false };
  }

  try {
    const { data, error } = await supabase
      .from('syllabus_chapters')
      .select(
        'id, subject, chapter_number, title, summary_en, summary_hinglish, key_formulas, pyq_weightage, source_reference'
      )
      .order('chapter_number', { ascending: true });

    if (error || !data || data.length === 0) {
      return {
        data: INITIAL_SUBJECTS,
        fromLive: false,
        error: error?.message,
      };
    }

    const rows = data as SyllabusChapterRow[];

    // Hydrate our Subject shells with live chapter content while preserving rich section layouts
    const mergedSubjects: Subject[] = INITIAL_SUBJECTS.map((baseSubject) => {
      const subjectRows = rows.filter(
        (r) => r.subject.toLowerCase() === baseSubject.name.toLowerCase()
      );
      if (subjectRows.length === 0) return baseSubject;

      const mergedChapters: Chapter[] = subjectRows.map((row) => {
        const existing = baseSubject.chapters.find((c) => c.id === row.id);
        const liveFormulas: FormulaItem[] = Array.isArray(row.key_formulas)
          ? row.key_formulas.map((f, idx) => ({
              id: `${row.id}-lf-${idx}`,
              label: f.label ?? `Formula ${idx + 1}`,
              expression: f.expression ?? '',
              note: f.note ?? row.source_reference,
            }))
          : [];

        const difficulty: Chapter['difficulty'] =
          row.pyq_weightage === 'high'
            ? 'High Weightage'
            : row.pyq_weightage === 'low'
            ? 'Scoring'
            : 'Core';

        if (existing) {
          return {
            ...existing,
            title: row.title,
            number: row.chapter_number,
            difficulty,
            summaryIntro: row.summary_en || existing.summaryIntro,
            summaryIntroHinglish: row.summary_hinglish || existing.summaryIntroHinglish,
            formulas: liveFormulas.length > 0 ? liveFormulas : existing.formulas,
          };
        }

        return {
          id: row.id,
          number: row.chapter_number,
          title: row.title,
          readTimeMin: 10,
          completed: false,
          progress: 0,
          difficulty,
          summaryIntro: row.summary_en,
          summaryIntroHinglish: row.summary_hinglish,
          sections: [
            {
              heading: 'Syllabus Overview',
              body: row.summary_en,
              bodyHinglish: row.summary_hinglish,
              keyPoint: row.source_reference || undefined,
            },
          ],
          formulas: liveFormulas,
          examTips: row.source_reference ? [`Source: ${row.source_reference}`] : [],
        };
      });

      return {
        ...baseSubject,
        chapters: mergedChapters,
      };
    });

    return { data: mergedSubjects, fromLive: true };
  } catch (err) {
    return {
      data: INITIAL_SUBJECTS,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to fetch syllabus chapters.',
    };
  }
}

/**
 * Fetches all saved chapter notes for the authenticated student from `student_notes`.
 */
export async function fetchStudentNotes(): Promise<DbResult<Record<string, string>>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: {}, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: {}, fromLive: false };

    const { data, error } = await supabase
      .from('student_notes')
      .select('chapter_id, content')
      .eq('user_id', userId);

    if (error || !data) {
      return { data: {}, fromLive: false, error: error?.message };
    }

    const map: Record<string, string> = {};
    for (const row of data as StudentNoteRow[]) {
      map[row.chapter_id] = row.content;
    }
    return { data: map, fromLive: true };
  } catch (err) {
    return {
      data: {},
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to fetch notes.',
    };
  }
}

/**
 * Upserts a single chapter note in `student_notes` for the authenticated user.
 */
export async function saveStudentNote(
  chapterId: string,
  content: string
): Promise<DbResult<boolean>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: false, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: false, fromLive: false };

    const { error } = await supabase.from('student_notes').upsert(
      {
        user_id: userId,
        chapter_id: chapterId,
        content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,chapter_id' }
    );

    if (error) {
      return { data: false, fromLive: false, error: error.message };
    }
    return { data: true, fromLive: true };
  } catch (err) {
    return {
      data: false,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to save note.',
    };
  }
}

/**
 * Persists a quiz attempt to `quiz_attempts`.
 */
export async function saveQuizAttempt(params: {
  chapterId: string;
  score: number;
  totalQuestions: number;
  wrongQuestionIds: string[];
}): Promise<DbResult<boolean>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: false, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: false, fromLive: false };

    const { error } = await supabase.from('quiz_attempts').insert({
      user_id: userId,
      chapter_id: params.chapterId,
      score: params.score,
      total_questions: params.totalQuestions,
      wrong_question_ids: params.wrongQuestionIds,
    });

    if (error) {
      return { data: false, fromLive: false, error: error.message };
    }
    return { data: true, fromLive: true };
  } catch (err) {
    return {
      data: false,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to save quiz attempt.',
    };
  }
}

/**
 * Adds a wrong answer into the authenticated user's `mistake_vault`.
 */
export async function addMistakeToVault(params: {
  chapterId: string;
  questionText: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  reviewStage?: '3d' | '7d' | '15d' | 'mastered';
}): Promise<DbResult<string | null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: null, fromLive: false };

    const stage = params.reviewStage ?? '3d';
    const daysAhead = stage === '7d' ? 7 : stage === '15d' ? 15 : 3;
    const nextReviewAt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('mistake_vault')
      .insert({
        user_id: userId,
        chapter_id: params.chapterId,
        question_text: params.questionText,
        user_answer: params.userAnswer,
        correct_answer: params.correctAnswer,
        explanation: params.explanation,
        review_stage: stage,
        next_review_at: nextReviewAt,
      })
      .select('id')
      .single();

    if (error) {
      return { data: null, fromLive: false, error: error.message };
    }
    return { data: (data as { id: string }).id, fromLive: true };
  } catch (err) {
    return {
      data: null,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to save mistake to vault.',
    };
  }
}

/**
 * Optional helper to hydrate Mistake Vault rows from Supabase when signed in.
 */
export async function fetchMistakeVault(): Promise<DbResult<MistakeItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: [], fromLive: false };

    const { data, error } = await supabase
      .from('mistake_vault')
      .select(
        'id, chapter_id, question_text, user_answer, correct_answer, explanation, review_stage, next_review_at'
      )
      .eq('user_id', userId)
      .order('next_review_at', { ascending: true });

    if (error || !data) {
      return { data: [], fromLive: false, error: error?.message };
    }

    const mapped: MistakeItem[] = (data as MistakeVaultRow[]).map((row) => {
      const stage = row.review_stage;
      const isDue =
        stage !== 'mastered' && new Date(row.next_review_at).getTime() <= Date.now();
      return {
        id: row.id,
        questionId: row.id,
        subject: row.chapter_id.startsWith('math') ? 'Mathematics' : 'Science',
        chapterTitle: row.chapter_id,
        question: row.question_text,
        yourAnswer: row.user_answer,
        correctAnswer: row.correct_answer,
        explanation: row.explanation,
        reasonTag: 'Concept Gap',
        reviewStage: stage,
        reviewInterval:
          stage === 'mastered'
            ? 'Mastered'
            : stage === '15d'
            ? '15 days'
            : stage === '7d'
            ? '7 days'
            : '3 days',
        nextReviewLabel:
          stage === 'mastered'
            ? 'Mastered'
            : isDue
            ? 'Due Today'
            : stage === '15d'
            ? '15-Day Review'
            : stage === '7d'
            ? '7-Day Review'
            : '3-Day Review',
        nextReviewAt: row.next_review_at,
        dueToday: isDue,
        attempts: 1,
        resolved: stage === 'mastered',
      };
    });

    return { data: mapped, fromLive: true };
  } catch (err) {
    return {
      data: [],
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to fetch mistake vault.',
    };
  }
}

/**
 * Updates a mistake card's spaced-repetition stage (`3d` -> `7d` -> `15d` -> `mastered`).
 */
export async function updateMistakeVaultStage(
  id: string,
  stage: '3d' | '7d' | '15d' | 'mastered'
): Promise<DbResult<boolean>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: false, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: false, fromLive: false };

    const daysAhead = stage === 'mastered' ? 90 : stage === '15d' ? 15 : stage === '7d' ? 7 : 3;
    const nextReviewAt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

    const { error } = await supabase
      .from('mistake_vault')
      .update({
        review_stage: stage,
        next_review_at: nextReviewAt,
      })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      return { data: false, fromLive: false, error: error.message };
    }
    return { data: true, fromLive: true };
  } catch (err) {
    return {
      data: false,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to update review stage.',
    };
  }
}

/**
 * Submits a static chapter mistake report into `mistake_reports`.
 */
export async function submitMistakeReport(
  chapterId: string,
  message: string
): Promise<DbResult<boolean>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: false, fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: false, fromLive: false, error: 'Sign in required to submit live reports.' };

    const { error } = await supabase.from('mistake_reports').insert({
      user_id: userId,
      chapter_id: chapterId,
      message: message.trim(),
      status: 'open',
    });

    if (error) {
      return { data: false, fromLive: false, error: error.message };
    }
    return { data: true, fromLive: true };
  } catch (err) {
    return {
      data: false,
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to submit report.',
    };
  }
}

/**
 * Calls the SECURITY DEFINER `get_teacher_class_progress` RPC.
 * Returns strictly aggregated quiz metrics — NEVER private AI chats or notes.
 */
export async function fetchTeacherClassProgress(
  classId: string
): Promise<DbResult<StudentProgressRow[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], fromLive: false };
  }

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { data: [], fromLive: false };

    const { data, error } = await supabase.rpc('get_teacher_class_progress', {
      p_class_id: classId,
    });

    if (error || !Array.isArray(data)) {
      return { data: [], fromLive: false, error: error?.message };
    }

    const mapped: StudentProgressRow[] = (data as TeacherProgressRpcRow[]).map((row) => ({
      id: row.student_id,
      studentName: row.student_name || 'Student',
      classId,
      completedTopics: Number(row.completed_chapters) || 0,
      totalTopics: 27,
      testAccuracy: Math.round(Number(row.avg_accuracy_pct) || 0),
      streakDays: 0,
      mistakeVaultOpen: 0,
      lastActive: row.last_quiz_at
        ? new Date(row.last_quiz_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          })
        : 'No attempts yet',
    }));

    return { data: mapped, fromLive: true };
  } catch (err) {
    return {
      data: [],
      fromLive: false,
      error: err instanceof Error ? err.message : 'Failed to load class progress.',
    };
  }
}
