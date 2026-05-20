import type { User } from "@supabase/supabase-js";
import { USER_DATA } from "@core/constants/content";
import type { ProfileData } from "@core/types";
import { hasSupabaseEnv } from "@core/config/env";
import { supabase } from "./supabase";

export async function syncProfileForUser(user: User, overrides?: { name?: string; email?: string }): Promise<ProfileData> {
  const fallbackName = overrides?.name || user.user_metadata?.name || user.email?.split("@")[0] || USER_DATA.fullName;
  const fallbackEmail = overrides?.email || user.email || USER_DATA.email;

  if (!hasSupabaseEnv || !supabase) {
    return {
      id: user.id,
      name: fallbackName,
      email: fallbackEmail,
      createdAt: new Date().toISOString(),
    };
  }

  const { data: existingProfile, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  if (error) {
    return {
      id: user.id,
      name: fallbackName,
      email: fallbackEmail,
      createdAt: new Date().toISOString(),
    };
  }

  if (!existingProfile) {
    await supabase.from("profiles").insert({
      id: user.id,
      name: fallbackName,
      email: fallbackEmail,
    });

    return {
      id: user.id,
      name: fallbackName,
      email: fallbackEmail,
      createdAt: new Date().toISOString(),
    };
  }

  return {
    id: existingProfile.id,
    name: existingProfile.name || fallbackName,
    email: existingProfile.email || fallbackEmail,
    createdAt: existingProfile.created_at || new Date().toISOString(),
  };
}
