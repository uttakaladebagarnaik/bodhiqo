import type { Session } from '@supabase/supabase-js';
import { useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotesSplitPanel } from './components/NotesSplitPanel';
import { OnboardingModal } from './components/OnboardingModal';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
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
  MistakeItem,
  PreferredLanguage,
  QuizQuestion,
  StudyTask,
  Subject,
  UserProfile,
  UserRole,
} from './types';

const STORAGE_KEY_PROFILE = 'bodhiqo_profile_v1';
const STORAGE_KEY_NOTES = 'bodhiqo_notes_v1';

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (!raw) return DEFAULT_USER_PROFILE;
    return { ...DEFAULT_USER_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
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
  const [mistakes, setMistakes] = useState<MistakeItem[]>(INITIAL_MISTAKES);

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

  const handleToggleLanguage = (lang: PreferredLanguage) => {
    setProfile((prev) => {
      const next = { ...prev, language: lang };
      if (isAuthenticated) {
        void saveUserProfile(next);
      }
      return next;
    });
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
    // On tablet (768px–1024px), open the split-panel notes alongside the lesson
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

  const handleAskAIAboutChapter = (chapterTitle: string) => {
    setAiContextChapter(chapterTitle);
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
                reviewInterval: '3 days',
                nextReviewLabel: 'Review in 3 days',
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
        reasonTag: 'Concept Gap',
        reviewInterval: '3 days',
        nextReviewLabel: 'Review in 3 days',
        attempts: 1,
        resolved: false,
      };
      return [next, ...prev];
    });
  };

  const handleToggleMistakeResolved = (id: string) => {
    setMistakes((prev) =>
      prev.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m))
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
          onToggleLanguage={handleToggleLanguage}
          onOpenOnboarding={() => setShowOnboarding(true)}
          showNotesPanel={showNotesPanel}
          onToggleNotesPanel={() => setShowNotesPanel((v) => !v)}
          onToggleTabletSidebar={() => setSidebarCollapsed((c) => !c)}
          isAuthenticated={isAuthenticated}
          userEmail={userEmail}
          onOpenAuth={() => setShowAuthModal(true)}
          onSignOut={() => void handleSignOut()}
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
                onToggleLanguage={handleToggleLanguage}
                onAskAIAboutChapter={handleAskAIAboutChapter}
                onOpenNotesPanel={() => setShowNotesPanel(true)}
              />
            )}

            {activeTab === 'ai' && (
              <BodhiqoAI
                messages={messages}
                onAppendMessage={handleAppendChat}
                language={profile.language}
                contextChapterId={selectedChapterId ?? activeChapterMeta.id}
                contextChapterTitle={aiContextChapter}
                studentWeakTopics={activeWeakTopics}
              />
            )}

            {activeTab === 'practice' && (
              <PracticeVault
                mistakes={mistakes}
                language={profile.language}
                onRecordMistake={handleRecordMistake}
                onToggleMistakeResolved={handleToggleMistakeResolved}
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
            <div className="hidden md:block w-[290px] lg:w-[330px] shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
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
          isFirstTime={!profile.onboardingComplete}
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
