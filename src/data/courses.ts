import type { CourseCategory, CourseLevel, CourseOption, CustomCourse } from '../types';

export const COURSE_CATEGORY_ORDER: CourseCategory[] = [
  'School Foundation',
  'School Boards',
  'Competitive Exams',
  'Tech & Skills',
  'Custom',
];

export const BUILT_IN_COURSES: CourseOption[] = [
  // School Foundation
  {
    id: 'foundation-6-8',
    name: 'Class 6–8 (NCERT/State Boards)',
    shortLabel: 'Class 6–8',
    category: 'School Foundation',
    level: 'foundation',
    description: 'Concept-building Science, Maths, and core fundamentals with everyday examples.',
    syllabusTopics: ['Motion & Light Basics', 'Fractions & Algebra Intro', 'Cells & Ecosystems', 'Atoms & Mixtures'],
  },

  // School Boards
  {
    id: 'boards-10-cbse',
    name: 'Class 10 CBSE — Science & Maths',
    shortLabel: 'Class 9–10',
    category: 'School Boards',
    level: 'boards',
    description: 'Board-focused NCERT summaries, sign conventions, proofs, and PYQ numericals.',
    syllabusTopics: [
      'Light — Reflection and Refraction',
      'Electricity',
      'Chemical Reactions and Equations',
      'Quadratic Equations',
      'Introduction to Trigonometry',
      'Arithmetic Progressions',
    ],
  },
  {
    id: 'boards-9-10',
    name: 'Class 9–10 (NCERT/State Boards)',
    shortLabel: 'Class 9–10',
    category: 'School Boards',
    level: 'boards',
    description: 'Structured step-by-step board prep across Science and Mathematics.',
    syllabusTopics: ['Force & Laws of Motion', 'Linear Equations', 'Polynomials', 'Work & Energy'],
  },
  {
    id: 'boards-11-12',
    name: 'Class 11–12 (PCM / PCB Boards)',
    shortLabel: 'Class 11–12',
    category: 'School Boards',
    level: 'boards',
    description: 'Derivations, structured board marking schemes, and problem-solving drills.',
    syllabusTopics: ['Electrostatics', 'Calculus Fundamentals', 'Organic Mechanisms', 'Thermodynamics'],
  },

  // Competitive Exams
  {
    id: 'comp-jee',
    name: 'JEE (Main & Advanced)',
    shortLabel: 'JEE',
    category: 'Competitive Exams',
    level: 'competitive',
    description: 'Analytical derivations, multi-concept numericals, and timed accuracy practice.',
    syllabusTopics: ['Rotational Mechanics', 'Electrochemistry', 'Matrices & Determinants', 'Optics & Waves'],
  },
  {
    id: 'comp-neet',
    name: 'NEET UG',
    shortLabel: 'NEET',
    category: 'Competitive Exams',
    level: 'competitive',
    description: 'High-yield NCERT line-by-line mastery, assertion-reason, and Physics speed sets.',
    syllabusTopics: ['Human Physiology', 'Genetics & Evolution', 'Chemical Bonding', 'Current Electricity'],
  },
  {
    id: 'comp-upsc',
    name: 'UPSC CSE (Prelims & Mains)',
    shortLabel: 'UPSC',
    category: 'Competitive Exams',
    level: 'competitive',
    description: 'Structured answer frameworks, rubric-aligned analysis, and static-to-current links.',
    syllabusTopics: ['Indian Polity', 'Modern History', 'Macroeconomics', 'Environment & Ecology'],
  },
  {
    id: 'comp-ssc-banking',
    name: 'SSC / Banking Exams',
    shortLabel: 'SSC/Banking',
    category: 'Competitive Exams',
    level: 'competitive',
    description: 'Quantitative shortcuts, logical reasoning patterns, and exam-tempo practice.',
    syllabusTopics: ['Quantitative Aptitude', 'Data Interpretation', 'Reasoning Puzzles', 'Static GK'],
  },

  // Tech & Skills
  {
    id: 'tech-coding',
    name: 'Coding (Python, C, SQL, Web Dev)',
    shortLabel: 'Coding',
    category: 'Tech & Skills',
    level: 'tech',
    description: 'Dry-run code traces, complexity analysis, debugging habits, and query practice.',
    syllabusTopics: ['Python Basics & OOP', 'C Pointers & Memory', 'SQL Joins & Indexing', 'HTML/CSS/JS Foundations'],
  },
  {
    id: 'tech-btech-bca',
    name: 'B.Tech / BCA Core CS',
    shortLabel: 'B.Tech/BCA',
    category: 'Tech & Skills',
    level: 'tech',
    description: 'Semester exam prep with algorithms, DBMS, OS, and dry-run walkthroughs.',
    syllabusTopics: ['Data Structures & Algorithms', 'Operating Systems', 'DBMS & Normalization', 'Computer Networks'],
  },
];

export const CUSTOM_COURSES_STORAGE_KEY = 'bodhiqo_custom_courses_v1';

export function loadCustomCourses(): CustomCourse[] {
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CustomCourse[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomCourses(courses: CustomCourse[]): void {
  try {
    localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify(courses));
  } catch {
    // Ignore storage quota errors
  }
}

export function parseSyllabusTopics(rawText: string): string[] {
  return rawText
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 30);
}

export function inferCourseLevel(
  courseName: string,
  customCourses: CustomCourse[] = []
): CourseLevel {
  const customMatch = customCourses.find(
    (c) => c.name.toLowerCase() === courseName.trim().toLowerCase()
  );
  if (customMatch) return customMatch.level;

  const builtIn = BUILT_IN_COURSES.find(
    (c) => c.name.toLowerCase() === courseName.trim().toLowerCase()
  );
  if (builtIn) return builtIn.level;

  const lower = courseName.toLowerCase();
  if (/class\s*[678]\b|foundation/.test(lower)) return 'foundation';
  if (/class\s*(9|10|11|12)\b|cbse|icse|board/.test(lower)) return 'boards';
  if (/jee|neet|upsc|ssc|bank|cat|gate|clat/.test(lower)) return 'competitive';
  if (/python|sql|web|coding|b\.?tech|bca|mca|java|c\+\+|dsa|programming/.test(lower)) return 'tech';
  return 'custom';
}

export function getCourseLevelLabel(level: CourseLevel): string {
  switch (level) {
    case 'foundation':
      return 'Class 6–8 · Everyday Examples';
    case 'boards':
      return 'Class 9–12 · Board Focus';
    case 'competitive':
      return 'Competitive · Analytical Depth';
    case 'tech':
      return 'Tech & Skills · Dry-Run Code';
    default:
      return 'Custom · Adaptive Depth';
  }
}

export function getAllCourses(customCourses: CustomCourse[]): CourseOption[] {
  return [...BUILT_IN_COURSES, ...customCourses];
}
