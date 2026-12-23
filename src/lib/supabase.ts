import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

/**
 * True when both Supabase public env vars are configured.
 * When false, Bodhiqo cleanly falls back to local mock data without crashing.
 */
export const isSupabaseConfigured: boolean = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface BodhiqoAIRequest {
  message: string;
  chapterId?: string | null;
  language: string;
  courseLevel?: 'foundation' | 'boards' | 'competitive' | 'tech' | 'custom';
  keepEnglishKeywords?: boolean;
  studentWeakTopics?: string[];
}

export interface BodhiqoAIResponse {
  reply: string;
  sourceReference: string;
}

/**
 * Invokes the server-side `bodhiqo-ai` Supabase Edge Function.
 * Throws if Supabase is not configured or the Edge Function returns an error,
 * allowing callers to fall back gracefully to local preview responses.
 */
export async function invokeBodhiqoAI(
  payload: BodhiqoAIRequest
): Promise<BodhiqoAIResponse> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.functions.invoke<BodhiqoAIResponse>('bodhiqo-ai', {
    body: payload,
  });

  if (error || !data?.reply) {
    throw new Error(error?.message ?? 'Bodhiqo AI Edge Function returned an empty response.');
  }

  return data;
}
