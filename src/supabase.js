import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const hasPlaceholderValues =
  (typeof supabaseUrl === 'string' && supabaseUrl.toLowerCase().includes('your_')) ||
  (typeof supabaseAnonKey === 'string' && supabaseAnonKey.toLowerCase().includes('your_'));

const canInitializeSupabase = Boolean(supabaseUrl && supabaseAnonKey) && !hasPlaceholderValues;

export const supabaseConfigError = canInitializeSupabase
  ? null
  : 'Supabase is not configured. Add valid VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY values in your .env file.';

export const supabase = canInitializeSupabase
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
