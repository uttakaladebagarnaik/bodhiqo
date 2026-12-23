import type {
  AssignmentItem,
  ChatMessage,
  MistakeItem,
  QuizQuestion,
  StudentProgressRow,
  StudyTask,
  Subject,
  TeacherClass,
  UserProfile,
} from '../types';

export const COURSE_OPTIONS = [
  'Class 10 CBSE — Science & Maths',
  'Class 9 CBSE — Science & Maths',
  'Class 10 ICSE — Physics, Chem, Bio & Maths',
  'Class 12 CBSE — PCM Foundation',
];

export function getDefaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 58);
  return d.toISOString().split('T')[0];
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Aarav Sharma',
  role: 'student',
  course: 'Class 10 CBSE — Science & Maths',
  courseLevel: 'boards',
  language: 'english',
  keepEnglishKeywords: true,
  dailyStudyHours: 3,
  targetExamDate: getDefaultExamDate(),
  onboardingComplete: false,
};

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'science',
    name: 'Science',
    shortName: 'Science',
    description: 'Physics, Chemistry & Biology concise NCERT-aligned chapter summaries with formula cards.',
    accent: 'cyan',
    totalChapters: 13,
    completedChapters: 8,
    weightageLabel: '80 Marks Theory',
    chapters: [
      {
        id: 'sci-10',
        number: 10,
        title: 'Light — Reflection and Refraction',
        readTimeMin: 14,
        completed: false,
        progress: 65,
        difficulty: 'High Weightage',
        summaryIntro:
          'Light travels in straight lines in a homogeneous medium. This chapter covers spherical mirrors, lenses, image formation rules, sign conventions, and numericals using the mirror and lens formulas.',
        summaryIntroHinglish:
          'Light ek uniform medium mein seedhi line mein travel karti hai. Is chapter mein spherical mirrors, lenses, image formation rules, New Cartesian sign convention, aur mirror/lens formula ke numericals cover hote hain.',
        sections: [
          {
            heading: 'Spherical Mirrors & Sign Convention',
            body: 'Concave mirrors converge parallel rays to a real focus (f < 0), while convex mirrors diverge rays appearing to come from a virtual focus (f > 0). Distances measured against the direction of incident light are negative; heights above the principal axis are positive.',
            bodyHinglish:
              'Concave mirror parallel rays ko real focus par milata hai (f < 0), jabki convex mirror rays ko diverge karta hai aur focus virtual hota hai (f > 0). Incident light ke opposite direction mein distance negative aur principal axis ke upar height positive lete hain.',
            keyPoint: 'Always set object distance u < 0 for standard single-mirror or single-lens numericals.',
          },
          {
            heading: 'Refraction & Snell’s Law',
            body: 'When light passes obliquely from one transparent medium to another, its speed changes and it bends. Moving from rarer to denser medium bends light towards the normal. The refractive index n21 is the ratio of speed of light in medium 1 to medium 2.',
            bodyHinglish:
              'Jab light ek transparent medium se doosre mein tirchhi jaati hai, uski speed badalti hai aur woh bend hoti hai. Rarer se denser mein jaane par ray normal ki taraf mudti hai. Refractive index speed of light ka ratio hota hai.',
            keyPoint: 'For a prism or glass slab, the incident ray and emergent ray remain parallel in a rectangular slab.',
          },
          {
            heading: 'Power of a Lens',
            body: 'Power measures the degree of convergence or divergence of light rays achieved by a lens. It is the reciprocal of focal length in metres. Convex lenses have positive power; concave lenses have negative power.',
            bodyHinglish:
              'Lens ki power batati hai ki woh rays ko kitna converge ya diverge karta hai. Formula hai P = 1 / f (metres mein). Convex lens ki power positive aur concave lens ki negative hoti hai.',
          },
        ],
        formulas: [
          { id: 'f-m1', label: 'Mirror Formula', expression: '1/f = 1/v + 1/u', note: 'u < 0 always; f < 0 concave, f > 0 convex' },
          { id: 'f-m2', label: 'Mirror Magnification', expression: 'm = h\'/h = -v/u', note: 'Negative m = real & inverted image' },
          { id: 'f-m3', label: 'Lens Formula', expression: '1/f = 1/v - 1/u', note: 'Note the minus sign compared to mirrors' },
          { id: 'f-m4', label: 'Lens Power', expression: 'P = 1/f (m)  [Unit: D]', note: '1 Dioptre = 1 m⁻¹' },
          { id: 'f-m5', label: 'Snell’s Law', expression: 'n = sin(i) / sin(r) = c / v', note: 'Constant for a given pair of media' },
        ],
        examTips: [
          'Draw ray diagrams with arrows on every ray and label F, C, and P clearly.',
          'Convert focal length from cm to m before computing lens power P.',
        ],
      },
      {
        id: 'sci-11',
        number: 11,
        title: 'Electricity',
        readTimeMin: 12,
        completed: true,
        progress: 100,
        difficulty: 'High Weightage',
        summaryIntro:
          'Electric current measures rate of charge flow through a conductor. Master Ohm’s law, series vs. parallel resistor networks, and Joule’s heating effect to score full marks in circuit numericals.',
        summaryIntroHinglish:
          'Electric current charge flow ki rate hoti hai. Circuit numericals mein full marks ke liye Ohm’s law, series/parallel resistors, aur Joule’s heating formula solid hona chahiye.',
        sections: [
          {
            heading: 'Ohm’s Law & Resistivity',
            body: 'At constant temperature, potential difference V across a metallic conductor is directly proportional to current I. Resistance depends on length (directly), cross-sectional area (inversely), and material resistivity ρ.',
            bodyHinglish:
              'Constant temperature par voltage V, current I ke directly proportional hota hai. Resistance length ke proportional aur area ke inversely proportional hota hai.',
            keyPoint: 'Resistivity ρ depends only on the material and temperature, not on wire dimensions.',
          },
          {
            heading: 'Series & Parallel Combinations',
            body: 'In series, current stays identical through every resistor while voltage divides. In parallel, voltage remains equal across branches while current divides — reducing effective resistance below the smallest branch.',
            bodyHinglish:
              'Series mein current same rehta hai aur voltage divide hota hai. Parallel mein voltage same rehta hai aur total resistance sabse chhote resistor se bhi kam hota hai.',
          },
        ],
        formulas: [
          { id: 'f-e1', label: 'Ohm’s Law', expression: 'V = I · R', note: 'Unit of R: Ohm (Ω)' },
          { id: 'f-e2', label: 'Resistance & Resistivity', expression: 'R = ρ · (L / A)', note: 'ρ unit: Ω·m' },
          { id: 'f-e3', label: 'Series Equivalent', expression: 'Rₛ = R₁ + R₂ + R₃', note: 'Current I is constant' },
          { id: 'f-e4', label: 'Parallel Equivalent', expression: '1/Rₚ = 1/R₁ + 1/R₂', note: 'Voltage V is constant' },
          { id: 'f-e5', label: 'Electric Power & Heat', expression: 'P = V·I = I²R = V²/R  |  H = I²Rt', note: '1 kWh = 3.6 × 10⁶ J' },
        ],
        examTips: [
          'Double-check whether the circuit asks for total current or branch current.',
          'Remember domestic circuits connect appliances in parallel.',
        ],
      },
      {
        id: 'sci-1',
        number: 1,
        title: 'Chemical Reactions and Equations',
        readTimeMin: 10,
        completed: true,
        progress: 100,
        difficulty: 'Scoring',
        summaryIntro:
          'Learn how to balance chemical equations using mass conservation and quickly classify combination, decomposition, displacement, double displacement, and redox reactions.',
        summaryIntroHinglish:
          'Mass conservation ke rule se equations balance karna seekho aur combination, decomposition, displacement, aur redox reactions ko easily identify karo.',
        sections: [
          {
            heading: 'Types of Chemical Reactions',
            body: 'Combination forms a single product from two or more reactants. Decomposition breaks one compound down using heat, light, or electricity. Redox reactions involve simultaneous oxidation (gain of O / loss of H) and reduction.',
            bodyHinglish:
              'Combination mein do reactants milkar ek product banate hain. Decomposition mein ek compound toot ta hai. Redox mein oxidation aur reduction ek saath hote hain.',
          },
        ],
        formulas: [
          { id: 'f-c1', label: 'Thermal Decomposition', expression: 'CaCO₃(s) → CaO(s) + CO₂(g)', note: 'Quicklime formation (endothermic)' },
          { id: 'f-c2', label: 'Slaking of Lime', expression: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat', note: 'Combination & exothermic' },
          { id: 'f-c3', label: 'Redox Example', expression: 'CuO + H₂ → Cu + H₂O', note: 'CuO reduced, H₂ oxidised' },
        ],
        examTips: [
          'Always mention state symbols (s), (l), (g), (aq) when asked for a balanced equation.',
        ],
      },
    ],
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    description: 'High-clarity concept sheets, theorem summaries, and formula decks for CBSE Class 10 board exams.',
    accent: 'blue',
    totalChapters: 14,
    completedChapters: 9,
    weightageLabel: '80 Marks Theory',
    chapters: [
      {
        id: 'math-4',
        number: 4,
        title: 'Quadratic Equations',
        readTimeMin: 11,
        completed: false,
        progress: 50,
        difficulty: 'High Weightage',
        summaryIntro:
          'A quadratic equation has the standard form ax² + bx + c = 0 (a ≠ 0). Solve efficiently by factorisation or the quadratic formula, and classify root nature instantly using the discriminant.',
        summaryIntroHinglish:
          'Quadratic equation ki standard form hoti hai ax² + bx + c = 0 (a ≠ 0). Factorisation ya quadratic formula se roots nikaalo, aur discriminant D se roots ka nature instant check karo.',
        sections: [
          {
            heading: 'Discriminant & Nature of Roots',
            body: 'Evaluate D = b² − 4ac before computing roots. If D > 0, you get two distinct real roots; if D = 0, two equal real roots (−b / 2a); if D < 0, no real roots exist.',
            bodyHinglish:
              'Roots nikaalne se pehle D = b² − 4ac check karo. D > 0 par do alag real roots, D = 0 par do equal real roots (−b / 2a), aur D < 0 par koi real root nahi hota.',
            keyPoint: 'Word problems on speed/time and area almost always drop one negative or extraneous root.',
          },
          {
            heading: 'Factorisation Strategy',
            body: 'Split the middle term b into two numbers whose sum is b and product is a·c. Always verify the product of signs carefully when c is negative.',
            bodyHinglish:
              'Middle term b ko aise do numbers mein split karo jinka sum b aur product a·c ho. Agar c negative hai to sign dhyan se check karna.',
          },
        ],
        formulas: [
          { id: 'f-q1', label: 'Standard Form', expression: 'ax² + bx + c = 0   (a ≠ 0)', note: 'Degree is strictly 2' },
          { id: 'f-q2', label: 'Quadratic Formula', expression: 'x = (-b ± √(b² - 4ac)) / (2a)', note: 'Works for every real-root quadratic' },
          { id: 'f-q3', label: 'Discriminant', expression: 'D = b² - 4ac', note: 'D > 0 distinct | D = 0 equal | D < 0 none' },
        ],
        examTips: [
          'Always state the domain reason when rejecting a negative value for speed, length, or age.',
        ],
      },
      {
        id: 'math-8',
        number: 8,
        title: 'Introduction to Trigonometry',
        readTimeMin: 13,
        completed: true,
        progress: 100,
        difficulty: 'Core',
        summaryIntro:
          'Connect acute angles in right triangles with side ratios. Memorise the three Pythagorean identities and standard angles (0°, 30°, 45°, 60°, 90°) for rapid identity proofs.',
        summaryIntroHinglish:
          'Right triangle ke acute angles ko sides ke ratio se connect karta hai. Teeno identities aur standard angles table pakka yaad rakho — proof questions easy ho jaate hain.',
        sections: [
          {
            heading: 'Identity Proof Playbook',
            body: 'When stuck in an LHS = RHS proof, rewrite everything in terms of sin θ and cos θ, take a common denominator, and watch for (1 − sin²θ) or (a² − b²) patterns.',
            bodyHinglish:
              'Jab proof mein atak jao, sab kuch sin θ aur cos θ mein convert karo, LCM lo, aur (1 − sin²θ) ya (a² − b²) pattern dhoondho.',
          },
        ],
        formulas: [
          { id: 'f-t1', label: 'Identity 1', expression: 'sin²θ + cos²θ = 1', note: 'Core identity for all θ' },
          { id: 'f-t2', label: 'Identity 2', expression: '1 + tan²θ = sec²θ', note: 'sec²θ − tan²θ = 1' },
          { id: 'f-t3', label: 'Identity 3', expression: '1 + cot²θ = cosec²θ', note: 'cosec²θ − cot²θ = 1' },
          { id: 'f-t4', label: 'Tangent Ratio', expression: 'tan θ = sin θ / cos θ', note: 'cot θ = cos θ / sin θ' },
        ],
        examTips: [
          'Never divide by zero or cross-multiply blindly in identity proofs; simplify one side cleanly.',
        ],
      },
      {
        id: 'math-5',
        number: 5,
        title: 'Arithmetic Progressions',
        readTimeMin: 9,
        completed: true,
        progress: 100,
        difficulty: 'Scoring',
        summaryIntro:
          'Identify sequences with a constant common difference d and quickly compute any nth term or sum of the first n terms.',
        summaryIntroHinglish:
          'Constant common difference d wali sequences ke liye koi bhi nth term ya pehle n terms ka sum nikaalna seekho.',
        sections: [
          {
            heading: 'Choosing the Right Sum Formula',
            body: 'Use Sₙ = (n/2)(a + l) whenever the last term l is already known — it saves steps and cuts sign mistakes.',
            bodyHinglish:
              'Jab last term l pata ho to direct Sₙ = (n/2)(a + l) use karo — calculation fast aur error-free hogi.',
          },
        ],
        formulas: [
          { id: 'f-a1', label: 'nth Term', expression: 'aₙ = a + (n - 1)d', note: 'd = a₂ − a₁' },
          { id: 'f-a2', label: 'Sum (General)', expression: 'Sₙ = (n/2) [2a + (n - 1)d]', note: 'When last term is unknown' },
          { id: 'f-a3', label: 'Sum (Last Term Known)', expression: 'Sₙ = (n/2) (a + l)', note: 'Fastest for word problems' },
        ],
        examTips: [
          'Verify n is a positive integer; fractional or negative n means the term is not in the AP.',
        ],
      },
    ],
  },
];

export const INITIAL_TODAY_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Finish Light — Lens Formula & Power section',
    subject: 'Science',
    durationMin: 25,
    completed: false,
    type: 'Reading',
    targetTab: 'books',
  },
  {
    id: 'task-2',
    title: 'Solve 5 Quadratic Equations MCQs',
    subject: 'Mathematics',
    durationMin: 20,
    completed: true,
    type: 'Practice',
    targetTab: 'practice',
  },
  {
    id: 'task-3',
    title: 'Review 2 overdue cards in Mistake Vault',
    subject: 'Revision',
    durationMin: 15,
    completed: false,
    type: 'Revision',
    targetTab: 'practice',
  },
  {
    id: 'task-4',
    title: 'Ask Bodhiqo AI to quiz mirror sign conventions',
    subject: 'Science',
    durationMin: 15,
    completed: false,
    type: 'Revision',
    targetTab: 'ai',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    role: 'assistant',
    content:
      'Welcome to Bodhiqo AI. I am grounded strictly in your Class 10 CBSE Science & Mathematics syllabus.\n\nAsk about any concept, formula, sign convention, or paste a problem step — or tap a quick chip below to switch to Hinglish, see one worked example, or start a rapid quiz.',
    timestamp: 'Just now',
    chapterTag: 'Syllabus-Grounded',
  },
];

export const AI_CANNED_REPLIES = {
  hinglish: `**Mirror vs. Lens Formula (Hinglish Quick Guide)**\n\n• **Mirror formula:** \`1/f = 1/v + 1/u\` (beech mein **plus**)\n• **Lens formula:** \`1/f = 1/v - 1/u\` (beech mein **minus**)\n\nYaad rakhne ka shortcut: *Mirror* mein light bounce hokar aati hai to \`+\`, aur *Lens* mein refraction hota hai to \`-\`.\n\nAur object distance \`u\` hamesha **negative** hota hai! Ek chhota numerical try karein?`,
  example: `**1 Worked Example — Power of a Lens**\n\n**Problem:** A concave lens has a focal length of 25 cm. Find its power.\n\n1. Apply sign convention: concave lens ⇒ \`f = -25 cm\`\n2. Convert to metres: \`f = -0.25 m\`\n3. Compute power: \`P = 1 / f = 1 / (-0.25) = -4.0 D\`\n\n**Final Answer:** **-4.0 Dioptre** (diverging lens).`,
  quiz: `**Quick Syllabus Check (1 Question)**\n\nIn a quadratic equation \`2x² - 4x + 2 = 0\`, what is the nature of the roots?\n\nA) Two distinct real roots\nB) Two equal real roots\nC) No real roots\n\nReply with **A, B, or C** and I will check your reasoning step by step.`,
  fallback: (prompt: string) =>
    `Here is a syllabus-grounded breakdown for **"${prompt.slice(0, 72)}${prompt.length > 72 ? '…' : ''}"**:\n\n1. **Identify the formula/rule:** Match the given values with the standard NCERT relation for this chapter.\n2. **Watch signs & units:** Convert cm → m, minutes → seconds, and apply New Cartesian signs before substituting.\n3. **Verify sanity:** Does the sign match real vs. virtual (optics) or positive domain (quadratics)?\n\n*Preview Mode:* In Step 2, Bodhiqo AI will connect directly to your syllabus retrieval backend with zero client-side keys.`,
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-1',
    subject: 'Science',
    chapterId: 'sci-10',
    chapterTitle: 'Light — Reflection & Refraction',
    difficulty: 'Easy',
    question: 'What is the power of a convex lens of focal length 50 cm?',
    options: ['+0.5 D', '+2.0 D', '-2.0 D', '+5.0 D'],
    correctIndex: 1,
    explanation: 'Convert f = 50 cm = 0.5 m. For a convex lens, f is positive, so P = 1 / 0.5 = +2.0 D.',
    explanationHinglish: 'f = 50 cm = 0.5 m. Convex lens mein f positive hota hai, isliye P = 1 / 0.5 = +2.0 D.',
  },
  {
    id: 'q-2',
    subject: 'Mathematics',
    chapterId: 'math-4',
    chapterTitle: 'Quadratic Equations',
    difficulty: 'Medium',
    question: 'For which value of k does the equation x² + 4x + k = 0 have two equal real roots?',
    options: ['k = 2', 'k = 4', 'k = 8', 'k = -4'],
    correctIndex: 1,
    explanation: 'Equal roots occur when discriminant D = b² − 4ac = 0. Here 4² − 4(1)(k) = 0 ⇒ 16 − 4k = 0 ⇒ k = 4.',
    explanationHinglish: 'Equal roots ke liye D = b² − 4ac = 0. So 16 − 4k = 0, yaani k = 4.',
  },
  {
    id: 'q-3',
    subject: 'Science',
    chapterId: 'sci-11',
    chapterTitle: 'Electricity',
    difficulty: 'Exam Level',
    question: 'Two resistors of 6 Ω each are connected in parallel. What is their equivalent resistance?',
    options: ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'],
    correctIndex: 2,
    explanation: '1/Rp = 1/6 + 1/6 = 2/6 = 1/3 ⇒ Rp = 3 Ω. Two identical resistors in parallel always halve the value.',
    explanationHinglish: '1/Rp = 1/6 + 1/6 = 1/3, isliye Rp = 3 Ω. Same value ke 2 parallel resistors half ho jaate hain.',
  },
  {
    id: 'q-4',
    subject: 'Mathematics',
    chapterId: 'math-8',
    chapterTitle: 'Introduction to Trigonometry',
    difficulty: 'Medium',
    question: 'What is the value of (1 − cos²θ) / sin θ for 0° < θ ≤ 90°?',
    options: ['cos θ', 'sin θ', 'tan θ', '1'],
    correctIndex: 1,
    explanation: 'Using sin²θ + cos²θ = 1, we replace 1 − cos²θ with sin²θ. Dividing sin²θ by sin θ gives sin θ.',
    explanationHinglish: 'Identity se 1 − cos²θ = sin²θ hota hai. sin²θ ko sin θ se divide karne par sin θ milega.',
  },
  {
    id: 'q-5',
    subject: 'Science',
    chapterId: 'sci-1',
    chapterTitle: 'Chemical Reactions & Equations',
    difficulty: 'Easy',
    question: 'In the reaction CuO + H₂ → Cu + H₂O, which substance is getting reduced?',
    options: ['H₂', 'CuO', 'H₂O', 'Both H₂ and CuO'],
    correctIndex: 1,
    explanation: 'CuO loses oxygen to form Cu, so CuO is reduced. H₂ gains oxygen to form H₂O, so H₂ is oxidised.',
    explanationHinglish: 'CuO apna oxygen lose karke Cu ban raha hai, isliye CuO reduce ho raha hai.',
  },
];

export const INITIAL_MISTAKES: MistakeItem[] = [
  {
    id: 'm-1',
    questionId: 'hist-1',
    subject: 'Science',
    chapterTitle: 'Light — Reflection & Refraction',
    question: 'Find image distance for a concave mirror (f = −15 cm) when an object is placed at 30 cm.',
    yourAnswer: 'v = +30 cm (behind mirror)',
    correctAnswer: 'v = −30 cm (at C, real & inverted)',
    explanation: 'Object is at u = −30 cm = 2f (center of curvature C). Using 1/v = 1/f − 1/u gives v = −30 cm (real, inverted, same size).',
    reasonTag: 'Sign / Calculation',
    reviewStage: '3d',
    reviewInterval: '3 days',
    nextReviewLabel: 'Due Today',
    dueToday: true,
    attempts: 2,
    resolved: false,
  },
  {
    id: 'm-2',
    questionId: 'hist-2',
    subject: 'Mathematics',
    chapterTitle: 'Quadratic Equations',
    question: 'Solve 3x² − 6x + 3 = 0 and classify the roots.',
    yourAnswer: 'Two distinct real roots (D > 0)',
    correctAnswer: 'Two equal real roots x = 1, 1 (D = 0)',
    explanation: 'D = b² − 4ac = (−6)² − 4(3)(3) = 36 − 36 = 0, so both roots are equal: x = −b / 2a = 1.',
    reasonTag: 'Formula Error',
    reviewStage: '3d',
    reviewInterval: '3 days',
    nextReviewLabel: '3-Day Review',
    dueToday: true,
    attempts: 1,
    resolved: false,
  },
  {
    id: 'm-3',
    questionId: 'hist-3',
    subject: 'Science',
    chapterTitle: 'Electricity',
    question: 'How does resistance change if wire length is doubled keeping volume constant?',
    yourAnswer: 'Resistance becomes 2R',
    correctAnswer: 'Resistance becomes 4R (area halves)',
    explanation: 'Volume A·L stays constant. Doubling L halves A, so R\' = ρ(2L)/(A/2) = 4ρL/A = 4R.',
    reasonTag: 'Concept Gap',
    reviewStage: '7d',
    reviewInterval: '7 days',
    nextReviewLabel: '7-Day Review',
    dueToday: false,
    attempts: 2,
    resolved: false,
  },
  {
    id: 'm-4',
    questionId: 'hist-4',
    subject: 'Mathematics',
    chapterTitle: 'Arithmetic Progressions',
    question: 'Find the sum of the first 20 even natural numbers.',
    yourAnswer: 'S₂₀ = 210',
    correctAnswer: 'S₂₀ = 420 (2 + 4 + … + 40)',
    explanation: 'Use Sₙ = (n/2)(a + l) with n = 20, a = 2, l = 40 ⇒ S₂₀ = 10 × 42 = 420.',
    reasonTag: 'Sign / Calculation',
    reviewStage: '15d',
    reviewInterval: '15 days',
    nextReviewLabel: '15-Day Review',
    dueToday: false,
    attempts: 1,
    resolved: false,
  },
];

export const TEACHER_CLASSES: TeacherClass[] = [
  {
    id: 'cls-10a',
    name: 'Class 10 — Section A',
    section: 'CBSE Boards 2027',
    subject: 'Science & Mathematics',
    studentCount: 38,
    avgAccuracy: 79,
    syllabusProgress: 68,
    activeAssignments: 3,
  },
  {
    id: 'cls-10b',
    name: 'Class 10 — Section B',
    section: 'CBSE Boards 2027',
    subject: 'Science & Mathematics',
    studentCount: 34,
    avgAccuracy: 73,
    syllabusProgress: 61,
    activeAssignments: 2,
  },
  {
    id: 'cls-9a',
    name: 'Class 9 — Foundation',
    section: 'CBSE Core Track',
    subject: 'Mathematics',
    studentCount: 31,
    avgAccuracy: 82,
    syllabusProgress: 74,
    activeAssignments: 1,
  },
];

export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'asg-1',
    classId: 'cls-10a',
    className: 'Class 10 — Section A',
    title: 'Lens Formula & Sign Convention Set',
    subject: 'Science',
    chapterTitle: 'Light — Reflection & Refraction',
    dueDate: '2026-12-23',
    submittedCount: 31,
    totalStudents: 38,
    status: 'Active',
  },
  {
    id: 'asg-2',
    classId: 'cls-10a',
    className: 'Class 10 — Section A',
    title: 'Discriminant & Word Problems Quiz',
    subject: 'Mathematics',
    chapterTitle: 'Quadratic Equations',
    dueDate: '2026-12-25',
    submittedCount: 24,
    totalStudents: 38,
    status: 'Active',
  },
  {
    id: 'asg-3',
    classId: 'cls-10b',
    className: 'Class 10 — Section B',
    title: 'Ohm’s Law Circuit Practice',
    subject: 'Science',
    chapterTitle: 'Electricity',
    dueDate: '2026-12-28',
    submittedCount: 12,
    totalStudents: 34,
    status: 'Scheduled',
  },
];

export const STUDENT_PROGRESS_ROWS: StudentProgressRow[] = [
  { id: 'st-1', studentName: 'Aarav Sharma', classId: 'cls-10a', completedTopics: 17, totalTopics: 27, testAccuracy: 84, streakDays: 12, mistakeVaultOpen: 4, lastActive: '14 min ago' },
  { id: 'st-2', studentName: 'Ananya Verma', classId: 'cls-10a', completedTopics: 22, totalTopics: 27, testAccuracy: 91, streakDays: 19, mistakeVaultOpen: 2, lastActive: '28 min ago' },
  { id: 'st-3', studentName: 'Rohan Kulkarni', classId: 'cls-10a', completedTopics: 14, totalTopics: 27, testAccuracy: 68, streakDays: 5, mistakeVaultOpen: 7, lastActive: '2 hrs ago' },
  { id: 'st-4', studentName: 'Ishita Nair', classId: 'cls-10a', completedTopics: 19, totalTopics: 27, testAccuracy: 82, streakDays: 9, mistakeVaultOpen: 3, lastActive: 'Today' },
  { id: 'st-5', studentName: 'Kabir Mehta', classId: 'cls-10b', completedTopics: 13, totalTopics: 27, testAccuracy: 64, streakDays: 3, mistakeVaultOpen: 8, lastActive: 'Yesterday' },
  { id: 'st-6', studentName: 'Diya Patel', classId: 'cls-10b', completedTopics: 20, totalTopics: 27, testAccuracy: 88, streakDays: 15, mistakeVaultOpen: 2, lastActive: '1 hr ago' },
  { id: 'st-7', studentName: 'Vihaan Rao', classId: 'cls-9a', completedTopics: 18, totalTopics: 24, testAccuracy: 86, streakDays: 11, mistakeVaultOpen: 3, lastActive: 'Today' },
];
