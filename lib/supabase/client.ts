import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

// Custom browser client that sets headers dynamically using session token
export const createBrowserClient = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("session_token") : null;
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: token ? { "X-Session-Token": token } : {},
    },
  });
};

export const supabase = createBrowserClient();
