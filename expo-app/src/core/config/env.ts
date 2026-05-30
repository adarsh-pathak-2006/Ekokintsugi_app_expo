const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() || "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() || "",
  geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim() || "",
  resendApiKey: process.env.EXPO_PUBLIC_RESEND_API_KEY?.trim() || "",
  sellerEmail: process.env.EXPO_PUBLIC_SELLER_EMAIL?.trim() || "",
} as const;

export const appEnv = env;
export const hasSupabaseEnv = Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const hasGeminiEnv = Boolean(env.geminiApiKey);
export const hasResendEnv = Boolean(env.resendApiKey);
