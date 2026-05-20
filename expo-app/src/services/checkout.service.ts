import type { NativeCheckoutCustomer, NativeCheckoutItem } from "@core/types";
import { hasSupabaseEnv } from "@core/config/env";
import { normalizeRetailPrice } from "@shared/utils/format";
import { supabase } from "./supabase";

const POINTS_PER_CO2_KG = 120;

function buildCheckoutReference() {
  return `EKOAPP-${Date.now().toString(36).toUpperCase()}`;
}

function normalizeCheckoutItems(items: NativeCheckoutItem[]): NativeCheckoutItem[] {
  const mergedItems = new Map<string, number>();

  for (const item of items) {
    const productId = String(item?.productId || "").trim();
    const quantity = Number(item?.quantity || 0);

    if (!productId || !Number.isInteger(quantity) || quantity <= 0) continue;
    mergedItems.set(productId, (mergedItems.get(productId) || 0) + quantity);
  }

  return Array.from(mergedItems.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

async function createOrderBundle(userId: string, item: NativeCheckoutItem) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const normalizedQuantity = Number(item.quantity);

  if (!item.productId || !Number.isInteger(normalizedQuantity) || normalizedQuantity <= 0) {
    throw new Error("A valid product and quantity are required.");
  }

  const { data: product, error: productError } = await supabase.from("products").select("*").eq("id", item.productId).single();

  if (productError || !product) {
    throw new Error("Product not found.");
  }

  const totalPrice = normalizeRetailPrice(product.base_price) * normalizedQuantity;
  const co2Saved = Number(product.co2_factor) * normalizedQuantity;
  const wasteDiverted = Number(product.waste_factor) * normalizedQuantity;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      product_id: item.productId,
      quantity: normalizedQuantity,
      total_price: totalPrice,
    })
    .select()
    .single();

  if (orderError || !order) throw orderError || new Error("Unable to create order.");

  const { data: tree, error: treeError } = await supabase
    .from("trees")
    .insert({
      user_id: userId,
      location: "Agra Reforest Zone B-12",
      status: "seed",
    })
    .select()
    .single();

  if (treeError) throw treeError;

  const { error: impactError } = await supabase.from("esg_records").insert({
    order_id: order.id,
    user_id: userId,
    co2_saved_kg: co2Saved,
    waste_diverted_kg: wasteDiverted,
    tree_id: tree?.id ?? null,
  });

  if (impactError) throw impactError;

  const creditsEarned = (co2Saved * POINTS_PER_CO2_KG) / 1000;
  const { error: ledgerError } = await supabase.from("carbon_ledger").insert({
    user_id: userId,
    credits_earned: creditsEarned,
    source_order_id: order.id,
  });

  if (ledgerError) throw ledgerError;

  return {
    orderId: String(order.id),
    product: {
      id: String(product.id),
      name: String(product.name),
      category: String(product.category ?? "Collection"),
    },
    quantity: normalizedQuantity,
    totalPrice,
    impact: {
      co2Saved,
      wasteDiverted,
      creditsEarned,
    },
  };
}

export async function submitNativeCheckout(userId: string, items: NativeCheckoutItem[], customer: NativeCheckoutCustomer) {
  if (!hasSupabaseEnv || !supabase) {
    throw new Error("Supabase is not configured. Add the Expo Supabase credentials before checking out.");
  }

  const normalizedItems = normalizeCheckoutItems(items);

  if (normalizedItems.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const normalizedCustomer: NativeCheckoutCustomer = {
    fullName: String(customer.fullName || "Member").trim(),
    email: String(customer.email || "").trim().toLowerCase(),
    phone: customer.phone ? String(customer.phone).trim() : "",
    shippingAddress: String(customer.shippingAddress || "").trim(),
    city: customer.city ? String(customer.city).trim() : "",
    state: customer.state ? String(customer.state).trim() : "",
    postalCode: customer.postalCode ? String(customer.postalCode).trim() : "",
    country: customer.country ? String(customer.country).trim() : "",
    notes: customer.notes ? String(customer.notes).trim() : "",
  };

  if (!normalizedCustomer.email || !normalizedCustomer.shippingAddress) {
    throw new Error("Customer email and shipping address are required.");
  }

  const checkoutReference = buildCheckoutReference();
  const createdItems = [];

  for (const item of normalizedItems) {
    createdItems.push(await createOrderBundle(userId, item));
  }

  return {
    success: true,
    checkoutReference,
    orderIds: createdItems.map((item) => item.orderId),
    summary: {
      totalAmount: createdItems.reduce((sum, item) => sum + item.totalPrice, 0),
      totalCo2Saved: createdItems.reduce((sum, item) => sum + item.impact.co2Saved, 0),
      totalWasteDiverted: createdItems.reduce((sum, item) => sum + item.impact.wasteDiverted, 0),
      totalCreditsEarned: createdItems.reduce((sum, item) => sum + item.impact.creditsEarned, 0),
    },
    customer: normalizedCustomer,
  };
}
