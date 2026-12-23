import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type CourseLevel = 'foundation' | 'boards' | 'competitive' | 'tech' | 'custom';

interface BodhiqoRequestBody {
  message?: unknown;
  chapterId?: unknown;
  language?: unknown;
  courseLevel?: unknown;
  keepEnglishKeywords?: unknown;
  studentWeakTopics?: unknown;
}

interface FormulaEntry {
  label?: string;
  expression?: string;
}

interface SyllabusChapterRow {
  id: string;
  subject: string;
  chapter_number: number;
  title: string;
  summary_en: string;
  summary_hinglish: string;
  key_formulas: FormulaEntry[] | null;
  pyq_weightage: 'high' | 'medium' | 'low';
  source_reference: string;
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  english: 'English',
  hinglish: 'Hinglish (Roman Hindi + English mix)',
  hi: 'Hindi (हिन्दी)',
  or: 'Odia (ଓଡ଼ିଆ)',
  bn: 'Bengali (বাংলা)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
  mr: 'Marathi (मराठी)',
  gu: 'Gujarati (ગુજરાતી)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  ur: 'Urdu (اردو)',
  es: 'Spanish (Español)',
  fr: 'French (Français)',
  de: 'German (Deutsch)',
  ar: 'Arabic (العربية)',
  pt: 'Portuguese (Português)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  'zh-CN': 'Chinese Simplified (简体中文)',
  ru: 'Russian (Русский)',
  id: 'Indonesian (Bahasa Indonesia)',
};

function normalizeCourseLevel(raw: unknown): CourseLevel {
  if (raw === 'foundation' || raw === 'boards' || raw === 'competitive' || raw === 'tech') {
    return raw;
  }
  return 'custom';
}

function getLevelDepthInstruction(level: CourseLevel): string {
  switch (level) {
    case 'foundation':
      return 'Class 6–8 depth: use simple storytelling, warm everyday analogies, short sentences, and gentle encouragement before introducing formal definitions.';
    case 'boards':
      return 'Class 9–12 board depth: give clear step-by-step explanations aligned to board exam marking schemes, sign conventions, units, and concise derivations.';
    case 'competitive':
      return 'Competitive exam depth (JEE/NEET/UPSC/SSC): provide deep analytical reasoning, exam-rubric structure, edge cases, common traps, and time-saving insights.';
    case 'tech':
      return 'Tech & Skills depth (Coding/B.Tech/BCA): include a dry-run code trace (variable values step by step), explain common bugs, and mention time/space complexity when relevant.';
    default:
      return 'Adaptive depth: start with core intuition, build into a clear worked example, and keep explanations structured and focused.';
  }
}

function resolveLanguageName(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return 'English';
  const trimmed = raw.trim();
  return LANGUAGE_LABELS[trimmed] ?? LANGUAGE_LABELS[trimmed.toLowerCase()] ?? trimmed;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function buildSystemPrompt(params: {
  languageName: string;
  keepEnglishKeywords: boolean;
  courseLevel: CourseLevel;
  chapter: SyllabusChapterRow | null;
  weakTopics: string[];
}): string {
  const { languageName, keepEnglishKeywords, courseLevel, chapter, weakTopics } = params;

  const isEnglish = languageName.toLowerCase() === 'english';
  const languageDirective = isEnglish
    ? 'Respond strictly in clear, concise, textbook-accurate English.'
    : keepEnglishKeywords
    ? `Respond strictly in ${languageName}. IMPORTANT: Keep all core exam, scientific, mathematical, and technical keywords, formulas, and code identifiers in English so the student scores accurately in exams.`
    : `Respond strictly in ${languageName}, translating explanations naturally while keeping mathematical/code notation accurate.`;

  const weakTopicsBlock =
    weakTopics.length > 0
      ? `Student Weak Topics (from Mistake Vault — reinforce gently if relevant): ${weakTopics.join(', ')}.`
      : 'No specific weak topics provided.';

  const syllabusContext = chapter
    ? [
        `Subject: ${chapter.subject}`,
        `Chapter ${chapter.chapter_number}: ${chapter.title}`,
        `PYQ Weightage: ${chapter.pyq_weightage}`,
        `Source Reference: ${chapter.source_reference}`,
        `Summary (EN): ${chapter.summary_en}`,
        `Summary (Hinglish): ${chapter.summary_hinglish}`,
        `Key Formulas: ${JSON.stringify(chapter.key_formulas ?? [])}`,
      ].join('\n')
    : 'No specific syllabus chapter row was matched. Ground your response strictly in accurate syllabus fundamentals for the learner’s question, and clearly state if a detail is uncertain or outside context.';

  return [
    'You are **Bodhiqo AI**, a patient, syllabus-grounded AI teaching assistant.',
    'STRICT IDENTITY RULE: Identify strictly as "Bodhiqo AI". Never claim to be a human teacher, tutor, or mentor.',
    `LEVEL-ADAPTIVE DEPTH RULE: ${getLevelDepthInstruction(courseLevel)}`,
    `LANGUAGE RULE: ${languageDirective}`,
    'GROUNDING RULE: Answer honestly using the syllabus context below. If the student asks something outside the provided context or ambiguous, explicitly state your uncertainty instead of guessing.',
    'SOCRATIC RESPONSE FORMAT (concise, readable, always ending with 1 check question):',
    '1. Direct Concept Explanation (clean bullets, highlight key terms).',
    '2. **1 Worked Example** (or dry-run trace for Coding/Tech) showing each step clearly.',
    '3. **Quick Check Question**: End EVERY explanation with exactly 1 short question for the student to try next.',
    weakTopicsBlock,
    '',
    '--- SYLLABUS CHAPTER CONTEXT (RAG SOURCE) ---',
    syllabusContext,
    '--- END CONTEXT ---',
  ].join('\n');
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405);
  }

  let rawBody: BodhiqoRequestBody;
  try {
    rawBody = (await req.json()) as BodhiqoRequestBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const message = typeof rawBody.message === 'string' ? rawBody.message.trim() : '';
  if (!message) {
    return jsonResponse({ error: 'Field "message" is required.' }, 400);
  }
  if (message.length > 2000) {
    return jsonResponse({ error: 'Message exceeds maximum length of 2000 characters.' }, 400);
  }

  const chapterId =
    typeof rawBody.chapterId === 'string' && rawBody.chapterId.trim().length > 0
      ? rawBody.chapterId.trim()
      : null;

  const languageName = resolveLanguageName(rawBody.language);
  const courseLevel = normalizeCourseLevel(rawBody.courseLevel);
  const keepEnglishKeywords =
    typeof rawBody.keepEnglishKeywords === 'boolean' ? rawBody.keepEnglishKeywords : true;

  const studentWeakTopics = Array.isArray(rawBody.studentWeakTopics)
    ? rawBody.studentWeakTopics
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .slice(0, 8)
    : [];

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
  const geminiModel = Deno.env.get('GEMINI_MODEL') || 'gemini-2.0-flash';

  if (!geminiApiKey) {
    return jsonResponse(
      { error: 'Server configuration error: GEMINI_API_KEY is not set in Supabase secrets.' },
      500
    );
  }

  // Fetch syllabus chapter from Supabase (server-side RAG grounding)
  let chapter: SyllabusChapterRow | null = null;
  if (chapterId && supabaseUrl && serviceRoleKey) {
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabaseAdmin
      .from('syllabus_chapters')
      .select(
        'id, subject, chapter_number, title, summary_en, summary_hinglish, key_formulas, pyq_weightage, source_reference'
      )
      .eq('id', chapterId)
      .maybeSingle();

    if (!error && data) {
      chapter = data as SyllabusChapterRow;
    }
  }

  const systemPrompt = buildSystemPrompt({
    languageName,
    keepEnglishKeywords,
    courseLevel,
    chapter,
    weakTopics: studentWeakTopics,
  });
  const sourceReference =
    chapter?.source_reference || `Bodhiqo Adaptive (${courseLevel})`;

  // Optional: Resolve caller identity & persist user turn when authenticated
  const authHeader = req.headers.get('Authorization');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  let authenticatedUserId: string | null = null;
  let userClient: ReturnType<typeof createClient> | null = null;

  if (authHeader && supabaseUrl && anonKey) {
    try {
      userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: userData } = await userClient.auth.getUser();
      authenticatedUserId = userData?.user?.id ?? null;

      if (authenticatedUserId && chapter) {
        await userClient.from('ai_conversations').insert({
          user_id: authenticatedUserId,
          chapter_id: chapter.id,
          role: 'user',
          content: message,
        });
      }
    } catch {
      // Non-fatal: do not block AI response if auth persistence fails
    }
  }

  // Call Gemini API server-side (key NEVER exposed to client)
  const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    geminiModel
  )}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

  try {
    const geminiRes = await fetch(geminiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: message }],
          },
        ],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 800,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errText);
      return jsonResponse({ error: 'Upstream AI provider error.' }, 502);
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const reply =
      geminiJson.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    if (!reply) {
      return jsonResponse({ error: 'Bodhiqo AI returned an empty answer.' }, 502);
    }

    if (userClient && authenticatedUserId && chapter) {
      try {
        await userClient.from('ai_conversations').insert({
          user_id: authenticatedUserId,
          chapter_id: chapter.id,
          role: 'assistant',
          content: reply,
        });
      } catch {
        // Non-fatal
      }
    }

    return jsonResponse({ reply, sourceReference }, 200);
  } catch (err) {
    console.error('Bodhiqo AI Edge Function exception:', err);
    return jsonResponse({ error: 'Failed to generate response.' }, 500);
  }
});
