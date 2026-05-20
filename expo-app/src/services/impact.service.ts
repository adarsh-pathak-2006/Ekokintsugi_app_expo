import type { ImpactRecord, ImpactStats } from "@core/types";
import { hasSupabaseEnv } from "@core/config/env";
import { supabase } from "./supabase";

export async function fetchImpactStats(userId: string): Promise<ImpactStats> {
  if (!hasSupabaseEnv || !supabase) {
    return { totalCo2: 0, totalWaste: 0, treeCount: 0, credits: 0, records: [] };
  }

  const [{ data: records, error: recordsError }, { data: ledger, error: ledgerError }] = await Promise.all([
    supabase.from("esg_records").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("carbon_ledger").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);

  if (recordsError || ledgerError) {
    return { totalCo2: 0, totalWaste: 0, treeCount: 0, credits: 0, records: [] };
  }

  const safeRecords: ImpactRecord[] = (records || []).map((record: any) => ({
    id: String(record.id),
    created_at: String(record.created_at),
    co2_saved_kg: Number(record.co2_saved_kg ?? 0),
    waste_diverted_kg: Number(record.waste_diverted_kg ?? 0),
    tree_id: record.tree_id ? String(record.tree_id) : null,
  }));

  const credits = (ledger || []).reduce(
    (sum: number, entry: any) => sum + Number(entry.credits_earned || 0) - Number(entry.credits_used || 0),
    0
  );

  return {
    totalCo2: safeRecords.reduce((sum, record) => sum + record.co2_saved_kg, 0),
    totalWaste: safeRecords.reduce((sum, record) => sum + record.waste_diverted_kg, 0),
    treeCount: safeRecords.filter((record) => Boolean(record.tree_id)).length,
    credits,
    records: safeRecords,
  };
}
