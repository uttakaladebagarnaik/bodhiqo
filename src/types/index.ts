export type UserRole = 'student' | 'teacher';

export type PreferredLanguage = string;

export type CourseCategory =
  | 'School Foundation'
  | 'School Boards'
  | 'Competitive Exams'
  | 'Tech & Skills'
  | 'Custom';

export type CourseLevel =
  | 'foundation'
  | 'boards'
  | 'competitive'
  | 'tech'
  | 'custom';

export interface CourseOption {
  id: string;
  name: string;
  shortLabel: string;
  category: CourseCategory;
  level: CourseLevel;
  description: string;
  syllabusTopics: string[];
  isCustom?: boolean;
}

export interface CustomCourse extends CourseOption {
  isCustom: true;
  createdAt: string;
}

export type AppTab = 'home' | 'books' | 'ai' | 'practice' | 'planner' | 'teacher';

export interface UserProfile {
  name: string;
  role: UserRole;
  course: string;
  courseLevel?: CourseLevel;
  language: PreferredLanguage;
  keepEnglishKeywords?: boolean;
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

export type ReviewStage = '3d' | '7d' | '15d' | 'mastered';

export type ReviewInterval = '3 days' | '7 days' | '15 days' | 'Mastered';

export interface MistakeItem {
  id: string;
  questionId: string;
  subject: 'Science' | 'Mathematics';
  chapterTitle: string;
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  explanation?: string;
  reasonTag: 'Formula Error' | 'Concept Gap' | 'Sign / Calculation';
  reviewStage?: ReviewStage;
  reviewInterval: ReviewInterval;
  nextReviewLabel: string;
  nextReviewAt?: string;
  dueToday?: boolean;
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
