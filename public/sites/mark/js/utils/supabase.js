// Static showcase build: supabase-js is loaded from ./js/vendor/supabase-js.umd.js
const createClient = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient
  : () => ({ auth: {}, from: () => ({ select: async () => ({ data: [], error: null }) }) });

const supabaseUrl = typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL 
  ? process.env.VITE_SUPABASE_URL 
  : (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL || '');

const supabaseAnonKey = typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY 
  ? process.env.VITE_SUPABASE_ANON_KEY 
  : (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY || '');

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL and Anon Key are missing.');
}

export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder');
