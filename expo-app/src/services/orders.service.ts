import type { OrderSummary, Product } from "@core/types";
import { normalizeRetailPrice } from "@shared/utils/format";
import { hasSupabaseEnv } from "@core/config/env";
import { supabase } from "./supabase";
import { normalizeProduct, PRODUCT_IMAGE_ASSETS } from "./catalog.service";

function deriveOrderStatus(createdAt: string): OrderSummary["status"] {
  const age = Date.now() - new Date(createdAt).getTime();
  const day = 1000 * 60 * 60 * 24;
  if (age < day * 2) return "Crafting";
  if (age < day * 7) return "In Transit";
  return "Delivered";
}

export async function fetchOrders(userId: string): Promise<OrderSummary[]> {
  if (!hasSupabaseEnv || !supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("id, quantity, total_price, created_at, product_id, products(id, name, image_url, category, description, co2_factor, waste_factor, base_price)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row: any) => {
    const product: Product = row.products
      ? normalizeProduct(row.products)
      : {
          id: String(row.product_id),
          name: "EkoKintsugi Product",
          price: normalizeRetailPrice(row.total_price ?? 0),
          currency: "INR",
          description: "Shared order linked from the EkoKintsugi catalog.",
          co2Saved: 0,
          wasteSavedKg: 0,
          image: PRODUCT_IMAGE_ASSETS["signature-sneaker.jpg"],
          category: "Collection",
          productType: "Other",
          materials: ["Circular construction"],
          highlights: ["Shared with website"],
        };
    const createdAt = String(row.created_at);
    const eta = new Date(new Date(createdAt).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString();

    return {
      id: String(row.id),
      productId: String(row.product_id),
      status: deriveOrderStatus(createdAt),
      placedOn: createdAt,
      eta,
      carbonSavedKg: Number(product.co2Saved) * Number(row.quantity ?? 1),
      quantity: Number(row.quantity ?? 1),
      totalPrice: normalizeRetailPrice(row.total_price ?? 0),
      product,
    };
  });
}
