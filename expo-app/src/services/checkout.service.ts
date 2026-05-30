import type { NativeCheckoutCustomer, NativeCheckoutItem } from "@core/types";
import { hasSupabaseEnv, appEnv } from "@core/config/env";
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

const RESEND_API_KEY = appEnv.resendApiKey || "re_Wg6zzvrS_4YD8oKpwEe3cHEqymAF5usCY";
const SELLER_EMAIL = appEnv.sellerEmail || "adarshpathak2006@gmail.com";

async function sendResendNotification(
  checkoutReference: string,
  orderIds: string[],
  summary: {
    totalAmount: number;
    totalCo2Saved: number;
    totalWasteDiverted: number;
    totalCreditsEarned: number;
  },
  customer: NativeCheckoutCustomer,
  items: Array<{ product: { id: string; name: string; category: string }; quantity: number; totalPrice: number; impact: { co2Saved: number; wasteDiverted: number } }>
) {
  try {
    const timestamp = new Date().toLocaleString();
    const itemsSummaryList = items
      .map(item => `• ${item.product.name} (Qty: ${item.quantity}) - Category: ${item.product.category || "General"}`)
      .join("\n");

    const itemsHtmlList = items
      .map(item => `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;font-family:monospace">${item.product.name}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;text-align:center">${item.quantity}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e5e5">${item.product.category || "General"}</td></tr>`)
      .join("");

    const plainTextBody = `
======================================================================
NEW CIRCULAR ORDER DISPATCH REQUEST (MOBILE APP)
======================================================================
DATE/TIME: ${timestamp}
ORDER REF : ${orderIds.join(", ")}
TRACKING  : ${checkoutReference}

CLIENT INFORMATION:
-------------------
Name   : ${customer.fullName}
Email  : ${customer.email}
Address: ${customer.shippingAddress}, ${customer.city}, ${customer.state}, ${customer.postalCode}, ${customer.country}
Phone  : ${customer.phone || "None"}
Notes  : ${customer.notes || "None"}

ORDER SELECTION:
----------------
${itemsSummaryList}

ENVIRONMENTAL DIVIDEND:
-----------------------
• CO2 Diverted  : ${summary.totalCo2Saved.toFixed(1)} kg
• Waste Reclaimed: ${summary.totalWasteDiverted.toFixed(1)} kg
• Saplings Allocated in Agra: ${Math.ceil(summary.totalCo2Saved / 2)} sapling(s)
• Applied Carbon Discount: 0.000 CC

----------------------------------------------------------------------
This order request has been generated dynamically by the EkoKintsugi Mobile app.
======================================================================
`;

    const htmlBody = `
<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;background:#faf9f7;border:2px solid #1B4332;border-radius:16px;overflow:hidden">
  <div style="background:#1B4332;padding:24px 32px;text-align:center">
    <h1 style="color:#C5A880;font-size:14px;letter-spacing:4px;text-transform:uppercase;margin:0">New Circular Order (Mobile App)</h1>
    <p style="color:#fff;font-size:22px;font-family:Georgia,serif;margin:8px 0 0">${checkoutReference}</p>
  </div>

  <div style="padding:28px 32px">
    <h2 style="font-size:13px;color:#C5A880;letter-spacing:3px;text-transform:uppercase;border-bottom:1px solid #e5e5e5;padding-bottom:8px">Client Details</h2>
    <table style="width:100%;font-size:14px;color:#333;margin-bottom:24px">
      <tr><td style="padding:6px 0;color:#888;width:80px">Name</td><td style="padding:6px 0;font-weight:600">${customer.fullName}</td></tr>
      <tr><td style="padding:6px 0;color:#888">Email</td><td style="padding:6px 0">${customer.email}</td></tr>
      <tr><td style="padding:6px 0;color:#888">Address</td><td style="padding:6px 0">${customer.shippingAddress}, ${customer.city}, ${customer.state}, ${customer.postalCode}, ${customer.country}</td></tr>
      ${customer.phone ? `<tr><td style="padding:6px 0;color:#888">Phone</td><td style="padding:6px 0">${customer.phone}</td></tr>` : ""}
      ${customer.notes ? `<tr><td style="padding:6px 0;color:#888">Notes</td><td style="padding:6px 0;font-style:italic">${customer.notes}</td></tr>` : ""}
    </table>

    <h2 style="font-size:13px;color:#C5A880;letter-spacing:3px;text-transform:uppercase;border-bottom:1px solid #e5e5e5;padding-bottom:8px">Order Items</h2>
    <table style="width:100%;font-size:14px;color:#333;margin-bottom:24px;border-collapse:collapse">
      <thead><tr style="background:#f0efe9"><th style="padding:8px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#888">Product</th><th style="padding:8px 12px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#888">Qty</th><th style="padding:8px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#888">Category</th></tr></thead>
      <tbody>${itemsHtmlList}</tbody>
    </table>

    <h2 style="font-size:13px;color:#C5A880;letter-spacing:3px;text-transform:uppercase;border-bottom:1px solid #e5e5e5;padding-bottom:8px">Environmental Impact</h2>
    <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:24px">
      <div style="flex:1;min-width:120px;background:#1B4332;color:#fff;padding:16px;border-radius:12px;text-align:center">
        <div style="font-size:24px;font-weight:800;font-family:Georgia,serif">${summary.totalCo2Saved.toFixed(1)}</div>
        <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#C5A880;margin-top:4px">KG CO2 SAVED</div>
      </div>
      <div style="flex:1;min-width:120px;background:#1B4332;color:#fff;padding:16px;border-radius:12px;text-align:center">
        <div style="font-size:24px;font-weight:800;font-family:Georgia,serif">${summary.totalWasteDiverted.toFixed(1)}</div>
        <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#C5A880;margin-top:4px">KG WASTE DIVERTED</div>
      </div>
      <div style="flex:1;min-width:120px;background:#C5A880;color:#1B4332;padding:16px;border-radius:12px;text-align:center">
        <div style="font-size:24px;font-weight:800;font-family:Georgia,serif">${Math.ceil(summary.totalCo2Saved / 2)}</div>
        <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-top:4px">TREES PLANTED</div>
      </div>
    </div>
  </div>

  <div style="background:#1B4332;padding:16px 32px;text-align:center">
    <p style="color:#C5A880;font-size:10px;letter-spacing:2px;text-transform:uppercase;margin:0">EkoKintsugi Circular Economy Platform</p>
  </div>
</div>
`;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "EkoKintsugi <onboarding@resend.dev>",
        to: SELLER_EMAIL,
        replyTo: customer.email,
        subject: `🌿 New Circular Order [${checkoutReference}] — ${customer.fullName}`,
        text: plainTextBody,
        html: htmlBody,
      }),
    });

    if (resendResponse.ok) {
      console.log(`✅ Order notification successfully sent via Resend API to ${SELLER_EMAIL}`);
    } else {
      const errText = await resendResponse.text();
      console.warn(`⚠️ Resend dispatch failed: ${errText}`);
    }
  } catch (err: any) {
    console.warn(`⚠️ Error attempting Resend dispatch: ${err.message}`);
  }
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

  const summary = {
    totalAmount: createdItems.reduce((sum, item) => sum + item.totalPrice, 0),
    totalCo2Saved: createdItems.reduce((sum, item) => sum + item.impact.co2Saved, 0),
    totalWasteDiverted: createdItems.reduce((sum, item) => sum + item.impact.wasteDiverted, 0),
    totalCreditsEarned: createdItems.reduce((sum, item) => sum + item.impact.creditsEarned, 0),
  };

  // Dispatch Resend notification asynchronously
  void sendResendNotification(checkoutReference, createdItems.map((item) => item.orderId), summary, normalizedCustomer, createdItems);

  return {
    success: true,
    checkoutReference,
    orderIds: createdItems.map((item) => item.orderId),
    summary,
    customer: normalizedCustomer,
  };
}
