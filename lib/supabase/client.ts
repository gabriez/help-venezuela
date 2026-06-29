import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.SUPABASE_HTTP_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    `Missing env: ${!supabaseUrl ? "SUPABASE_HTTP_URL or NEXT_PUBLIC_SUPABASE_URL " : ""}${!supabaseAnonKey ? "SUPABASE_ANON_KEY" : ""}`,
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
