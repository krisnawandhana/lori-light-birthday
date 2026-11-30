/*
  Supabase connection, from .env (see README). Both values are public by
  design: the publishable key only grants what Row Level Security allows,
  which for anonymous visitors is reading the schedule, the featured videos,
  and published merch (supabase/migrations).
*/
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);
