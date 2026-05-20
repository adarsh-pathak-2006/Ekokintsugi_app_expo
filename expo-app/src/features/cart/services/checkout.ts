import type { Session } from "@supabase/supabase-js";
import type { CartLine } from "@features/cart/context/CartContext";
import { submitNativeCheckout } from "@services/checkout.service";

export type CheckoutPayload = {
  fullName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  notes: string;
};

type CheckoutResponse = {
  success: boolean;
  checkoutReference: string;
  orderIds: string[];
  summary?: {
    totalAmount: number;
    totalCo2Saved: number;
    totalWasteDiverted: number;
    totalCreditsEarned: number;
  };
};

export async function submitCheckout(session: Session | null, items: CartLine[], customer: CheckoutPayload) {
  if (!session?.user?.id) {
    throw new Error("Please sign in before checking out.");
  }

  const payload = await submitNativeCheckout(
    session.user.id,
    items.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
    })),
    customer
  );

  if (!payload || typeof payload !== "object" || typeof payload.checkoutReference !== "string" || !Array.isArray(payload.orderIds)) {
    throw new Error("Checkout completed with an invalid response. Please refresh the app and verify the order in your Orders screen.");
  }

  return payload as CheckoutResponse;
}

