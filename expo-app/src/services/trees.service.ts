import type { Tree } from "@core/types";
import { hasSupabaseEnv } from "@core/config/env";
import { supabase } from "./supabase";

export async function fetchTrees(userId: string): Promise<Tree[]> {
  if (!hasSupabaseEnv || !supabase) return [];
  const { data, error } = await supabase.from("trees").select("*").eq("user_id", userId).order("planted_at", { ascending: false });
  if (error || !data || data.length === 0) return [];

  return data.map((tree: any, index: number) => ({
    id: String(tree.id),
    species: `Restoration Tree ${index + 1}`,
    location: {
      lat: 27.1767,
      lng: 78.0081,
      name: String(tree.location ?? "Agra Reforest Zone"),
    },
    plantedDate: String(tree.planted_at ?? new Date().toISOString()),
    status: tree.status === "grown" ? "mature" : tree.status === "sapling" ? "growing" : "seedling",
    photoUrl: [
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1425913397330-cf8af2ff40a1?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80",
    ][index % 3],
    story: "Linked to your shared EkoKintsugi account and synced from the same Supabase tree ledger used by the website.",
  }));
}
