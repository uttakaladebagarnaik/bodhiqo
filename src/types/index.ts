export type UserRole = 'student' | 'teacher';

export type PreferredLanguage = 'english' | 'hinglish';

export type AppTab = 'home' | 'books' | 'ai' | 'practice' | 'planner' | 'teacher';

export interface UserProfile {
  name: string;
  role: UserRole;
  course: string;
  language: PreferredLanguage;
  dailyStudyHours: number;
  targetExamDate: string; // YYYY-MM-DD
  onboardingComplete: boolean;
  isUnder18?: boolean;
  guardianEmail?: string;
  guardianConsentVerified?: boolean;
}

export interface FormulaItem {
  id: string;
  label: string;
  expression: string;
  note: string;
}

export interface ChapterSection {
  heading: string;
  body: string;
  bodyHinglish: string;
  keyPoint?: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  readTimeMin: number;
  completed: boolean;
  progress: number;
  difficulty: 'Core' | 'High Weightage' | 'Scoring';
  summaryIntro: string;
  summaryIntroHinglish: string;
  sections: ChapterSection[];
  formulas: FormulaItem[];
  examTips: string[];
}

export interface Subject {
  id: 'science' | 'mathematics';
  name: string;
  shortName: string;
  description: string;
  accent: 'cyan' | 'blue';
  totalChapters: number;
  completedChapters: number;
  weightageLabel: string;
  chapters: Chapter[];
}

export interface StudyTask {
  id: string;
  title: string;
  subject: 'Science' | 'Mathematics' | 'Revision';
  durationMin: number;
  completed: boolean;
  type: 'Reading' | 'Practice' | 'Revision';
  targetTab: AppTab;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  chapterTag?: string;
  languageTag?: PreferredLanguage;
}

export interface QuizQuestion {
  id: string;
  subject: 'Science' | 'Mathematics';
  chapterId: string;
  chapterTitle: string;
  difficulty: 'Easy' | 'Medium' | 'Exam Level';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationHinglish: string;
}

export type ReviewInterval = '3 days' | '7 days';

export interface MistakeItem {
  id: string;
  questionId: string;
  subject: 'Science' | 'Mathematics';
  chapterTitle: string;
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  reasonTag: 'Formula Error' | 'Concept Gap' | 'Sign / Calculation';
  reviewInterval: ReviewInterval;
  nextReviewLabel: string;
  attempts: number;
  resolved: boolean;
}

export interface StudyBlock {
  id: string;
  timeSlot: string;
  subject: 'Science' | 'Mathematics' | 'Mistake Vault' | 'Mock Test';
  topic: string;
  mode: 'Read' | 'Solve' | 'Review';
  durationHours: number;
  done: boolean;
}

export interface WeeklyPlanDay {
  dayIndex: number;
  dayShort: string;
  dateLabel: string;
  focusTheme: string;
  blocks: StudyBlock[];
}

export interface TeacherClass {
  id: string;
  name: string;
  section: string;
  subject: string;
  studentCount: number;
  avgAccuracy: number;
  syllabusProgress: number;
  activeAssignments: number;
}

export interface AssignmentItem {
  id: string;
  classId: string;
  className: string;
  title: string;
  subject: 'Science' | 'Mathematics';
  chapterTitle: string;
  dueDate: string;
  submittedCount: number;
  totalStudents: number;
  status: 'Active' | 'Scheduled' | 'Closed';
}

export interface StudentProgressRow {
  id: string;
  studentName: string;
  classId: string;
  completedTopics: number;
  totalTopics: number;
  testAccuracy: number;
  streakDays: number;
  mistakeVaultOpen: number;
  lastActive: string;
}

export interface StudyNote {
  chapterId: string;
  content: string;
  updatedAt: string;
}
