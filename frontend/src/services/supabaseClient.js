import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://tppchkokrxwydxgpsxqd.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcGNoa29rcnh3eWR4Z3BzeHFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NzIzODAsImV4cCI6MjExMTU0ODM4MH0.j-ZWWBrV-9aueLx9TyEQuSGF0aii9lMb0TJXj_xannk';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.trim() !== '' && 
  supabaseAnonKey.trim() !== ''
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
