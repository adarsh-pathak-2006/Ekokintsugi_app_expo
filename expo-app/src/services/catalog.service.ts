import type { AppImageSource, Product } from "@core/types";
import { deriveProductType } from "@features/catalog/catalog";
import { normalizeRetailPrice } from "@shared/utils/format";
import { hasSupabaseEnv } from "@core/config/env";
import { supabase } from "./supabase";

export const PRODUCT_IMAGE_ASSETS: Record<string, any> = {
  "signature-sneaker.jpg": require("../../assets/products/signature-sneaker.jpg"),
  "urban-backpack.jpg": require("../../assets/products/urban-backpack.jpg"),
  "executive-tote.jpg": require("../../assets/products/executive-tote.jpg"),
  "wallet-classic.jpg": require("../../assets/products/wallet-classic.jpg"),
  "wallet-zip.jpg": require("../../assets/products/wallet-zip.jpg"),
  "cardholder.jpg": require("../../assets/products/cardholder.jpg"),
  "braided-keychain.jpg": require("../../assets/products/braided-keychain.jpg"),
  "ankle-boot.jpg": require("../../assets/products/ankle-boot.jpg"),
  "derby.jpg": require("../../assets/products/derby.jpg"),
  "loafer.jpg": require("../../assets/products/loafer.jpg"),
};

export function normalizeImageUrl(row: any): AppImageSource {
  const imageUrl = String(row?.image_url ?? "").trim();
  const fallbackAsset = PRODUCT_IMAGE_ASSETS["signature-sneaker.jpg"];

  if (!imageUrl) {
    return fallbackAsset;
  }

  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return { uri: imageUrl };
  }

  const normalizedPath = imageUrl.replace(/^\/+/, "");
  const filename = normalizedPath.split("/").pop() || "";
  return PRODUCT_IMAGE_ASSETS[filename] || fallbackAsset;
}

export function normalizeProduct(row: any): Product {
  const name = String(row?.name ?? "EkoKintsugi Product");
  const normalizedImage = normalizeImageUrl(row);

  return {
    id: String(row?.id ?? `${Date.now()}-${Math.random()}`),
    name,
    price: normalizeRetailPrice(row?.base_price),
    currency: "INR",
    description: String(row?.description ?? "Crafted from reclaimed materials for a lower-footprint luxury experience."),
    co2Saved: Number(row?.co2_factor ?? 0),
    wasteSavedKg: Number(row?.waste_factor ?? 0),
    image: normalizedImage,
    category: String(row?.category ?? "Collection"),
    productType: deriveProductType({
      id: String(row?.id ?? ""),
      name,
      category: String(row?.category ?? "Collection"),
      description: String(row?.description ?? ""),
      image: "",
    }),
    materials: ["Reclaimed leather", "Circular construction", "Low-impact finishing"],
    highlights: ["Synced with shared catalog", "Impact-aware purchase flow", "Ready for repairs and returns"],
  };
}

let cachedCatalog: Product[] | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 300000; // 5 minutes TTL in milliseconds

export async function fetchCatalog(forceRefresh = false): Promise<Product[]> {
  const now = Date.now();
  if (cachedCatalog && !forceRefresh && (now - lastFetchTime < CACHE_TTL)) {
    return cachedCatalog;
  }

  if (!hasSupabaseEnv || !supabase) return [];
  try {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error || !data || data.length === 0) {
      return cachedCatalog || [];
    }
    cachedCatalog = data.filter((row: any) => row?.id && row?.name).map(normalizeProduct);
    lastFetchTime = now;
    return cachedCatalog;
  } catch {
    return cachedCatalog || [];
  }
}
