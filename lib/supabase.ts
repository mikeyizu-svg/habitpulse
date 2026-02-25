import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if credentials are real (not placeholders)
const isConfigured =
  supabaseUrl.startsWith('https://') &&
  supabaseAnonKey.length > 20;

let supabase: SupabaseClient;

if (isConfigured) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
  console.warn(
    '⚠️ Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local'
  );
  // Create a dummy client with a valid-looking URL to prevent crashes
  supabase = createClient('https://placeholder.supabase.co', 'placeholder-key');
}

export { supabase, isConfigured };
