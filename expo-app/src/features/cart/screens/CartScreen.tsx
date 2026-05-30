import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { useCart } from "@features/cart/context/CartContext";
import { submitCheckout } from "@features/cart/services/checkout";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { BodyText, FormInput, FormTextArea, GlassCard, Heading, MonoText, PageHeader, Screen, SurfaceImage } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function CartScreen() {
  const router = useRouter();
  const { isCompact } = useResponsiveLayout();
  const { items, subtotal, updateQuantity, removeItem, clearCart, isReady, refreshCart } = useCart();
  const { profile, session, user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    fullName: profile?.name || user?.user_metadata?.name || "",
    email: user?.email || profile?.email || "",
    phone: "",
    shippingAddress: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    notes: "",
  });

  useEffect(() => {
    setForm((current) => ({
      ...current,
      fullName: current.fullName || profile?.name || user?.user_metadata?.name || "",
      email: current.email || user?.email || profile?.email || "",
    }));
  }, [profile?.email, profile?.name, user?.email, user?.user_metadata?.name]);

  const totals = useMemo(() => {
    const co2 = items.reduce((sum, item) => sum + item.product.co2Saved * item.quantity, 0);
    const waste = items.reduce((sum, item) => sum + item.product.wasteSavedKg * item.quantity, 0);
    return { co2, waste };
  }, [items]);

  async function handleSubmit() {
    if (items.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }
    if (!isReady) {
      setMessage("Cart sync is still in progress. Please wait a moment and try again.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await submitCheckout(session, items, form);
      clearCart();
      const checkoutReference = typeof result.checkoutReference === "string" ? result.checkoutReference : "created";
      router.push({ pathname: "/orders", params: { checkout: checkoutReference } });
    } catch (error: any) {
      setMessage(error?.message || "Unable to complete checkout.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen>
      <PageHeader
        subtitle="Cart & Checkout"
        title="Review your order before it is dispatched."
        detail="This flow now creates your order directly in Supabase, including impact, tree, and wallet updates."
      />

      <View style={{ gap: 16 }}>
        {!isReady ? (
          <GlassCard>
            <BodyText>Syncing your cart with the live catalog...</BodyText>
          </GlassCard>
        ) : items.length === 0 ? (
          <GlassCard>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <ShoppingBag size={18} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Heading style={{ fontSize: 26, lineHeight: 26 }}>Your cart is empty</Heading>
                <BodyText style={{ marginTop: 8 }}>Add products from the shared catalog to start a checkout.</BodyText>
              </View>
            </View>
          </GlassCard>
        ) : (
          items.map((item) => (
            <GlassCard key={item.product.id}>
              <View style={[styles.row, isCompact && styles.stack]}>
                <View style={styles.imageWrap}>
                  <SurfaceImage source={item.product.image} />
                </View>
                <View style={styles.productCopy}>
                  <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 10 }}>{item.product.category}</MonoText>
                  <Heading style={{ fontSize: 24, lineHeight: 24, marginTop: 8 }}>{item.product.name}</Heading>
                  <View style={[styles.quantityRow, isCompact && styles.quantityRowCompact]}>
                    <MiniButton onPress={() => updateQuantity(item.product.id, item.quantity - 1)} icon={<Minus size={16} color={colors.olive} />} />
                    <BodyText style={{ color: colors.olive }}>{item.quantity}</BodyText>
                    <MiniButton onPress={() => updateQuantity(item.product.id, item.quantity + 1)} icon={<Plus size={16} color={colors.olive} />} />
                    <View style={{ flex: 1 }} />
                    <MiniButton onPress={() => removeItem(item.product.id)} icon={<Trash2 size={16} color={colors.olive} />} />
                  </View>
                </View>
              </View>
            </GlassCard>
          ))
        )}
      </View>

      <GlassCard>
        <View style={[styles.metricRow, isCompact && styles.stack]}>
          <SmallMetric label="CO2 Saved" value={`${totals.co2.toFixed(2)} kg`} />
          <SmallMetric label="Waste Diverted" value={`${totals.waste.toFixed(2)} kg`} />
        </View>
      </GlassCard>

      <GlassCard>
        <View style={{ gap: 14 }}>
          <TwoFormRow compact={isCompact}
            left={<LabeledField label="Full name"><FormInput value={form.fullName} onChangeText={(value) => setForm((current) => ({ ...current, fullName: value }))} /></LabeledField>}
            right={<LabeledField label="Email"><FormInput value={form.email} onChangeText={(value) => setForm((current) => ({ ...current, email: value }))} keyboardType="email-address" autoCapitalize="none" /></LabeledField>}
          />
          <TwoFormRow compact={isCompact}
            left={<LabeledField label="Phone"><FormInput value={form.phone} onChangeText={(value) => setForm((current) => ({ ...current, phone: value }))} /></LabeledField>}
            right={<LabeledField label="Postal code"><FormInput value={form.postalCode} onChangeText={(value) => setForm((current) => ({ ...current, postalCode: value }))} /></LabeledField>}
          />
          <LabeledField label="Shipping address">
            <FormTextArea value={form.shippingAddress} onChangeText={(value) => setForm((current) => ({ ...current, shippingAddress: value }))} />
          </LabeledField>
          <View style={[styles.metricRow, isCompact && styles.stack]}>
            <LabeledField label="City" style={[{ flex: 1 }, isCompact && { width: "100%", flex: 0 }]}><FormInput value={form.city} onChangeText={(value) => setForm((current) => ({ ...current, city: value }))} /></LabeledField>
            <LabeledField label="State" style={[{ flex: 1 }, isCompact && { width: "100%", flex: 0 }]}><FormInput value={form.state} onChangeText={(value) => setForm((current) => ({ ...current, state: value }))} /></LabeledField>
            <LabeledField label="Country" style={[{ flex: 1 }, isCompact && { width: "100%", flex: 0 }]}><FormInput value={form.country} onChangeText={(value) => setForm((current) => ({ ...current, country: value }))} /></LabeledField>
          </View>
          <LabeledField label="Order notes">
            <FormTextArea value={form.notes} onChangeText={(value) => setForm((current) => ({ ...current, notes: value }))} />
          </LabeledField>

          {message ? (
            <View style={styles.messageBox}>
              <BodyText>{message}</BodyText>
            </View>
          ) : null}

          <Pressable style={styles.secondaryButton} onPress={() => void refreshCart()}>
            <MonoText style={{ color: colors.olive, fontSize: 10 }}>Refresh cart from database</MonoText>
          </Pressable>

          <Pressable style={[styles.primaryButton, (isSubmitting || items.length === 0 || !isReady) && { opacity: 0.6 }]} disabled={isSubmitting || items.length === 0 || !isReady} onPress={handleSubmit}>
            <MonoText style={{ color: colors.cream, fontSize: 10 }}>{isSubmitting ? "Processing order..." : "Place order in Supabase"}</MonoText>
          </Pressable>
        </View>
      </GlassCard>
    </Screen>
  );
}

function LabeledField({ label, children, style }: { label: string; children: ReactNode; style?: any }) {
  return (
    <View style={style}>
      <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 10, marginBottom: 8 }}>{label}</MonoText>
      {children}
    </View>
  );
}

function TwoFormRow({ left, right, compact = false }: { left: ReactNode; right: ReactNode; compact?: boolean }) {
  return (
    <View style={[styles.metricRow, compact && styles.stack]}>
      <View style={[{ flex: 1 }, compact && { width: "100%", flex: 0 }]}>{left}</View>
      <View style={[{ flex: 1 }, compact && { width: "100%", flex: 0 }]}>{right}</View>
    </View>
  );
}

function SmallMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.smallMetric}>
      <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 9 }}>{label}</MonoText>
      <Heading style={{ fontSize: 20, lineHeight: 22, marginTop: 8 }}>{value}</Heading>
    </View>
  );
}

function MiniButton({ onPress, icon }: { onPress: () => void; icon: ReactNode }) {
  return (
    <Pressable style={styles.miniButton} onPress={onPress}>
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  stack: {
    flexDirection: "column",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 20,
    backgroundColor: "rgba(31,71,56,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  imageWrap: {
    width: 96,
    height: 96,
    borderRadius: 22,
    overflow: "hidden",
  },
  productCopy: {
    flex: 1,
    minWidth: 0,
  },
  miniButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  quantityRow: {
    flexDirection: "row",
    gap: 14,
    marginTop: 14,
    alignItems: "center",
  },
  quantityRowCompact: {
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  smallMetric: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.75)",
    backgroundColor: "rgba(255,255,255,0.82)",
    padding: 14,
  },
  messageBox: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
  },
  secondaryButton: {
    minHeight: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
  },
});

