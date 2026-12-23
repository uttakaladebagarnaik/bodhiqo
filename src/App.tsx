import type { Session } from '@supabase/supabase-js';
import { useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotesSplitPanel } from './components/NotesSplitPanel';
import { OnboardingModal } from './components/OnboardingModal';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import {
  inferCourseLevel,
  loadCustomCourses,
  saveCustomCourses,
} from './data/courses';
import { getHtmlLangCode, isRtlLanguage } from './data/languages';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_CHAT_MESSAGES,
  INITIAL_MISTAKES,
  INITIAL_SUBJECTS,
  INITIAL_TODAY_TASKS,
} from './data/mockData';
import {
  fetchMistakeVault,
  fetchStudentNotes,
  fetchSyllabusChapters,
  fetchUserProfile,
  saveStudentNote,
  saveUserProfile,
} from './lib/db';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { BodhiqoAI } from './pages/BodhiqoAI';
import { ExamPlanner } from './pages/ExamPlanner';
import { PracticeVault } from './pages/PracticeVault';
import { StudentDashboard } from './pages/StudentDashboard';
import { SummaryBooks } from './pages/SummaryBooks';
import { TeacherWorkspace } from './pages/TeacherWorkspace';
import type {
  AppTab,
  ChatMessage,
  CourseLevel,
  CustomCourse,
  MistakeItem,
  PreferredLanguage,
  QuizQuestion,
  ReviewStage,
  StudyTask,
  Subject,
  UserProfile,
  UserRole,
} from './types';

const STORAGE_KEY_PROFILE = 'bodhiqo_profile_v1';
const STORAGE_KEY_NOTES = 'bodhiqo_notes_v1';
const STORAGE_KEY_LANGUAGE = 'bodhiqo_language_v1';
const STORAGE_KEY_KEEP_EN_KW = 'bodhiqo_keep_english_keywords_v1';
const STORAGE_KEY_MISTAKES = 'bodhiqo_mistakes_v1';

function loadMistakes(): MistakeItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MISTAKES);
    if (!raw) return INITIAL_MISTAKES;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as MistakeItem[]) : INITIAL_MISTAKES;
  } catch {
    return INITIAL_MISTAKES;
  }
}

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    const savedLang = localStorage.getItem(STORAGE_KEY_LANGUAGE);
    const savedKeepKw = localStorage.getItem(STORAGE_KEY_KEEP_EN_KW);
    const base = raw
      ? { ...DEFAULT_USER_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) }
      : { ...DEFAULT_USER_PROFILE };

    return {
      ...base,
      language: savedLang || base.language || 'english',
      keepEnglishKeywords:
        savedKeepKw !== null ? savedKeepKw === 'true' : (base.keepEnglishKeywords ?? true),
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

function loadNotes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NOTES);
    if (!raw) {
      return {
        'sci-10': 'Key reminder: u is always negative.\nMirror: 1/f = 1/v + 1/u\nLens:   1/f = 1/v - 1/u',
      };
    }
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [customCourses, setCustomCourses] = useState<CustomCourse[]>(loadCustomCourses);
  const [session, setSession] = useState<Session | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(!loadProfile().onboardingComplete);
  const [previewRole, setPreviewRole] = useState<UserRole>(profile.role);
  const [activeTab, setActiveTab] = useState<AppTab>(
    profile.role === 'teacher' ? 'teacher' : 'home'
  );

  // Tablet-first collapsible sidebar: collapsed between 768px and 1024px for split-panel study room
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth < 1024 : false
  );

  // Split-panel study notes drawer (auto-available on tablet & desktop)
  const [showNotesPanel, setShowNotesPanel] = useState<boolean>(false);
  const [notesByChapter, setNotesByChapter] = useState<Record<string, string>>(loadNotes);
  const [noteSyncStatus, setNoteSyncStatus] = useState<'local' | 'saving' | 'synced'>('local');
  const noteSaveTimerRef = useRef<number | null>(null);

  // Core workspace state
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [selectedSubjectId, setSelectedSubjectId] = useState<Subject['id'] | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<StudyTask[]>(INITIAL_TODAY_TASKS);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [aiContextChapter, setAiContextChapter] = useState<string | null>(null);
  const [aiPrefillPrompt, setAiPrefillPrompt] = useState<{ text: string; nonce: number } | null>(
    null
  );
  const [mistakes, setMistakes] = useState<MistakeItem[]>(loadMistakes);

  // Apply RTL/LTR and lang attribute automatically for Arabic / Urdu / global languages
  useEffect(() => {
    document.documentElement.dir = isRtlLanguage(profile.language) ? 'rtl' : 'ltr';
    document.documentElement.lang = getHtmlLangCode(profile.language);
    try {
      localStorage.setItem(STORAGE_KEY_LANGUAGE, profile.language);
      localStorage.setItem(
        STORAGE_KEY_KEEP_EN_KW,
        String(profile.keepEnglishKeywords ?? true)
      );
    } catch {
      // Ignore storage errors
    }
  }, [profile.language, profile.keepEnglishKeywords]);

  // Persist custom courses locally
  useEffect(() => {
    saveCustomCourses(customCourses);
  }, [customCourses]);

  // Persist Mistake Vault spaced-repetition stages locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MISTAKES, JSON.stringify(mistakes));
    } catch {
      // Ignore storage errors
    }
  }, [mistakes]);

  // Sync Supabase auth session across app
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) setSession(data.session ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Hydrate live data from Supabase when signed in (graceful mock fallback)
  useEffect(() => {
    if (!isSupabaseConfigured || !session) return;

    let active = true;

    void fetchSyllabusChapters().then((res) => {
      if (active && res.fromLive && res.data.length > 0) {
        setSubjects(res.data);
      }
    });

    void fetchUserProfile().then((res) => {
      if (active && res.fromLive && res.data) {
        setProfile((prev) => ({
          ...prev,
          ...res.data,
          name: res.data?.name || prev.name,
          // Preserve global non-EN/Hinglish language selection stored locally
          language: prev.language,
          keepEnglishKeywords: prev.keepEnglishKeywords ?? true,
          onboardingComplete: true,
        }));
      }
    });

    void fetchStudentNotes().then((res) => {
      if (active && res.fromLive && Object.keys(res.data).length > 0) {
        setNotesByChapter((prev) => ({ ...prev, ...res.data }));
        setNoteSyncStatus('synced');
      }
    });

    void fetchMistakeVault().then((res) => {
      if (active && res.fromLive && res.data.length > 0) {
        setMistakes(res.data);
      }
    });

    return () => {
      active = false;
    };
  }, [session]);

  // Keep sidebar ergonomic across viewport transitions
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setSidebarCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(notesByChapter));
    } catch {
      // Ignore storage quota errors
    }
  }, [notesByChapter]);

  useEffect(() => {
    return () => {
      if (noteSaveTimerRef.current !== null) {
        window.clearTimeout(noteSaveTimerRef.current);
      }
    };
  }, []);

  const activeMistakeCount = mistakes.filter((m) => !m.resolved).length;
  const isAuthenticated = Boolean(session?.user);
  const userEmail = session?.user?.email ?? null;
  const activeCourseLevel: CourseLevel =
    profile.courseLevel ?? inferCourseLevel(profile.course, customCourses);
  const activeCustomCourse =
    customCourses.find((c) => c.name.toLowerCase() === profile.course.trim().toLowerCase()) ??
    null;

  const activeChapterMeta = (() => {
    if (selectedSubjectId && selectedChapterId) {
      const subj = subjects.find((s) => s.id === selectedSubjectId);
      const ch = subj?.chapters.find((c) => c.id === selectedChapterId);
      if (ch) return { id: ch.id, title: ch.title };
    }
    return { id: 'sci-10', title: 'Light — Reflection & Refraction' };
  })();

  const handleSaveOnboarding = (updated: UserProfile) => {
    setProfile(updated);
    setPreviewRole(updated.role);
    setActiveTab(updated.role === 'teacher' ? 'teacher' : 'home');
    setShowOnboarding(false);
    if (isAuthenticated) {
      void saveUserProfile(updated);
    }
  };

  const handleSelectCourse = (courseName: string, level: CourseLevel) => {
    setProfile((prev) => {
      const next = { ...prev, course: courseName, courseLevel: level };
      if (isAuthenticated) {
        void saveUserProfile(next);
      }
      return next;
    });
  };

  const handleAddCustomCourse = (course: CustomCourse) => {
    setCustomCourses((prev) => [course, ...prev]);
  };

  const handleDeleteCustomCourse = (id: string) => {
    setCustomCourses((prev) => {
      const target = prev.find((c) => c.id === id);
      const next = prev.filter((c) => c.id !== id);
      if (target && profile.course === target.name) {
        setProfile((p) => ({
          ...p,
          course: DEFAULT_USER_PROFILE.course,
          courseLevel: 'boards',
        }));
      }
      return next;
    });
  };

  const handleConsentCaptured = (consent: { isUnder18: boolean; guardianEmail: string }) => {
    setProfile((prev) => {
      const next = {
        ...prev,
        isUnder18: consent.isUnder18,
        guardianEmail: consent.guardianEmail,
      };
      if (isAuthenticated) {
        void saveUserProfile(next);
      }
      return next;
    });
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {
        // Ignore network errors during local sign-out
      });
    }
    setSession(null);
    setNoteSyncStatus('local');
  };

  const handleCloseOnboarding = () => {
    if (!profile.onboardingComplete) {
      setProfile((prev) => ({ ...prev, onboardingComplete: true }));
    }
    setShowOnboarding(false);
  };

  const handleTogglePreviewRole = () => {
    const nextRole: UserRole = previewRole === 'student' ? 'teacher' : 'student';
    setPreviewRole(nextRole);
    setActiveTab(nextRole === 'teacher' ? 'teacher' : 'home');
  };

  const handleChangeLanguage = (lang: PreferredLanguage) => {
    setProfile((prev) => {
      const next = { ...prev, language: lang };
      if (isAuthenticated) {
        void saveUserProfile(next);
      }
      return next;
    });
  };

  const handleChangeKeepEnglishKeywords = (keep: boolean) => {
    setProfile((prev) => ({ ...prev, keepEnglishKeywords: keep }));
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab === 'teacher') {
      setPreviewRole('teacher');
    } else if (previewRole === 'teacher' && (tab === 'home' || tab === 'ai' || tab === 'practice')) {
      setPreviewRole('student');
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task))
    );
  };

  const handleContinueChapter = (subjectId: Subject['id'], chapterId: string) => {
    setSelectedSubjectId(subjectId);
    setSelectedChapterId(chapterId);
    setActiveTab('books');
    if (typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth <= 1024) {
      setShowNotesPanel(true);
    }
  };

  const handleToggleChapterComplete = (subjectId: Subject['id'], chapterId: string) => {
    setSubjects((prev) =>
      prev.map((subject) => {
        if (subject.id !== subjectId) return subject;
        let delta = 0;
        const updatedChapters = subject.chapters.map((chapter) => {
          if (chapter.id !== chapterId) return chapter;
          const nextDone = !chapter.completed;
          delta = nextDone ? 1 : -1;
          return { ...chapter, completed: nextDone, progress: nextDone ? 100 : 65 };
        });
        return {
          ...subject,
          completedChapters: Math.max(
            0,
            Math.min(subject.totalChapters, subject.completedChapters + delta)
          ),
          chapters: updatedChapters,
        };
      })
    );
  };

  const handleNoteChange = (chapterId: string, value: string) => {
    setNotesByChapter((prev) => ({ ...prev, [chapterId]: value }));

    if (!isAuthenticated || !isSupabaseConfigured) {
      setNoteSyncStatus('local');
      return;
    }

    setNoteSyncStatus('saving');
    if (noteSaveTimerRef.current !== null) {
      window.clearTimeout(noteSaveTimerRef.current);
    }
    noteSaveTimerRef.current = window.setTimeout(() => {
      void saveStudentNote(chapterId, value).then((res) => {
        setNoteSyncStatus(res.fromLive && res.data ? 'synced' : 'local');
      });
    }, 650);
  };

  const handleAskAIAboutChapter = (chapterTitle: string, prefillPrompt?: string) => {
    setAiContextChapter(chapterTitle);
    if (prefillPrompt) {
      setAiPrefillPrompt({ text: prefillPrompt, nonce: Date.now() });
    }
    setActiveTab('ai');
  };

  const handleAppendChat = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
  };

  const activeWeakTopics = Array.from(
    new Set(mistakes.filter((m) => !m.resolved).map((m) => m.chapterTitle))
  );

  const handleRecordMistake = (question: QuizQuestion, chosenOption: string) => {
    setMistakes((prev) => {
      const existing = prev.find((m) => m.questionId === question.id);
      if (existing) {
        return prev.map((m) =>
          m.id === existing.id
            ? {
                ...m,
                yourAnswer: chosenOption,
                attempts: m.attempts + 1,
                resolved: false,
                reviewStage: '3d',
                reviewInterval: '3 days',
                nextReviewLabel: 'Due Today',
                dueToday: true,
              }
            : m
        );
      }
      const next: MistakeItem = {
        id: `m-${Date.now()}`,
        questionId: question.id,
        subject: question.subject,
        chapterTitle: question.chapterTitle,
        question: question.question,
        yourAnswer: chosenOption,
        correctAnswer: question.options[question.correctIndex] ?? '',
        explanation: question.explanation,
        reasonTag: 'Concept Gap',
        reviewStage: '3d',
        reviewInterval: '3 days',
        nextReviewLabel: 'Due Today',
        dueToday: true,
        attempts: 1,
        resolved: false,
      };
      return [next, ...prev];
    });
  };

  const handleUpdateMistakeStage = (id: string, nextStage: ReviewStage) => {
    const daysAhead = nextStage === 'mastered' ? 90 : nextStage === '15d' ? 15 : nextStage === '7d' ? 7 : 3;
    const nextReviewAt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

    setMistakes((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        return {
          ...m,
          reviewStage: nextStage,
          reviewInterval:
            nextStage === 'mastered'
              ? 'Mastered'
              : nextStage === '15d'
              ? '15 days'
              : nextStage === '7d'
              ? '7 days'
              : '3 days',
          nextReviewLabel:
            nextStage === 'mastered'
              ? 'Mastered'
              : nextStage === '15d'
              ? '15-Day Review'
              : nextStage === '7d'
              ? '7-Day Review'
              : 'Due Today',
          nextReviewAt,
          dueToday: nextStage === '3d',
          resolved: nextStage === 'mastered',
          attempts: nextStage === '3d' ? m.attempts + 1 : m.attempts,
        };
      })
    );
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-slate-100 cyan-grid-bg">
      {/* Desktop fixed left sidebar + Tablet collapsible sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        previewRole={previewRole}
        onOpenOnboarding={() => setShowOnboarding(true)}
        mistakeCount={activeMistakeCount}
        isAuthenticated={isAuthenticated}
        userEmail={userEmail}
        onOpenAuth={() => setShowAuthModal(true)}
        onSignOut={() => void handleSignOut()}
        selectedCourse={profile.course}
        customCourses={customCourses}
        onSelectCourse={handleSelectCourse}
        onAddCustomCourse={handleAddCustomCourse}
        onDeleteCustomCourse={handleDeleteCustomCourse}
      />

      {/* Main Content Shell */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ease-out ${
          sidebarCollapsed ? 'md:pl-[76px]' : 'md:pl-[248px]'
        }`}
      >
        <TopHeader
          profile={profile}
          activeTab={activeTab}
          previewRole={previewRole}
          onTogglePreviewRole={handleTogglePreviewRole}
          onChangeLanguage={handleChangeLanguage}
          onChangeKeepEnglishKeywords={handleChangeKeepEnglishKeywords}
          onOpenOnboarding={() => setShowOnboarding(true)}
          showNotesPanel={showNotesPanel}
          onToggleNotesPanel={() => setShowNotesPanel((v) => !v)}
          onToggleTabletSidebar={() => setSidebarCollapsed((c) => !c)}
          isAuthenticated={isAuthenticated}
          userEmail={userEmail}
          onOpenAuth={() => setShowAuthModal(true)}
          onSignOut={() => void handleSignOut()}
          customCourses={customCourses}
          onSelectCourse={handleSelectCourse}
          onAddCustomCourse={handleAddCustomCourse}
          onDeleteCustomCourse={handleDeleteCustomCourse}
        />

        {/* Workspace + Optional Tablet/Desktop Split-Panel Study Notes */}
        <div className="flex flex-1 min-w-0">
          <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 sm:py-6 pb-24 md:pb-8">
            {activeTab === 'home' && (
              <StudentDashboard
                profile={profile}
                subjects={subjects}
                tasks={tasks}
                onToggleTask={handleToggleTask}
                onNavigate={handleSelectTab}
                onContinueChapter={handleContinueChapter}
                mistakeCount={activeMistakeCount}
                activeCustomCourse={activeCustomCourse}
              />
            )}

            {activeTab === 'books' && (
              <SummaryBooks
                subjects={subjects}
                selectedSubjectId={selectedSubjectId}
                selectedChapterId={selectedChapterId}
                onSelectSubject={setSelectedSubjectId}
                onSelectChapter={setSelectedChapterId}
                onToggleChapterComplete={handleToggleChapterComplete}
                language={profile.language}
                courseName={profile.course}
                onToggleLanguage={handleChangeLanguage}
                onAskAIAboutChapter={handleAskAIAboutChapter}
                onOpenNotesPanel={() => setShowNotesPanel(true)}
                activeCustomCourse={activeCustomCourse}
              />
            )}

            {activeTab === 'ai' && (
              <BodhiqoAI
                messages={messages}
                onAppendMessage={handleAppendChat}
                language={profile.language}
                keepEnglishKeywords={profile.keepEnglishKeywords ?? true}
                courseName={profile.course}
                courseLevel={activeCourseLevel}
                contextChapterId={selectedChapterId ?? activeChapterMeta.id}
                contextChapterTitle={aiContextChapter}
                studentWeakTopics={activeWeakTopics}
                prefilledPrompt={aiPrefillPrompt}
              />
            )}

            {activeTab === 'practice' && (
              <PracticeVault
                mistakes={mistakes}
                language={profile.language}
                onRecordMistake={handleRecordMistake}
                onUpdateMistakeStage={handleUpdateMistakeStage}
              />
            )}

            {activeTab === 'planner' && (
              <ExamPlanner
                profile={profile}
                onOpenOnboarding={() => setShowOnboarding(true)}
              />
            )}

            {activeTab === 'teacher' && <TeacherWorkspace />}
          </main>

          {/* Split-Panel Study Notes for Tablet (768px–1024px) & Desktop */}
          {showNotesPanel && (
            <div className="no-print hidden md:block w-[290px] lg:w-[330px] shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
              <NotesSplitPanel
                chapterTitle={activeChapterMeta.title}
                noteContent={notesByChapter[activeChapterMeta.id] ?? ''}
                onChangeNote={(value) => handleNoteChange(activeChapterMeta.id, value)}
                onClose={() => setShowNotesPanel(false)}
                syncStatus={noteSyncStatus}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (<768px) */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        mistakeCount={activeMistakeCount}
      />

      {/* Onboarding / Profile Setup Modal */}
      {showOnboarding && (
        <OnboardingModal
          initialProfile={profile}
          customCourses={customCourses}
          isFirstTime={!profile.onboardingComplete}
          onAddCustomCourse={handleAddCustomCourse}
          onSave={handleSaveOnboarding}
          onClose={handleCloseOnboarding}
        />
      )}

      {/* Email OTP / Magic Link Auth Modal */}
      {showAuthModal && (
        <AuthModal
          initialIsUnder18={profile.isUnder18}
          initialGuardianEmail={profile.guardianEmail}
          onConsentCaptured={handleConsentCaptured}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}
