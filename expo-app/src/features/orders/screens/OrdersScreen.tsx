import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Package, Truck } from "lucide-react-native";
import { useLocalSearchParams } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { fetchOrders } from "@services/orders.service";
import type { OrderSummary } from "@core/types";
import { BodyText, GlassCard, Heading, MonoText, PageHeader, Pill, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function OrdersScreen() {
  const { checkout } = useLocalSearchParams<{ checkout?: string }>();
  const { user } = useAuth();
  const { isCompact } = useResponsiveLayout();
  const refreshSignal = useRefreshSignal();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setLoadError("");

    if (!user) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    fetchOrders(user.id)
      .then((orderList) => {
        if (!mounted) return;
        setOrders(orderList);
        setIsLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setOrders([]);
        setLoadError("We couldn't load your orders right now. Please try again shortly.");
        setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [refreshSignal, user]);

  return (
    <Screen>
      <PageHeader
        subtitle="Order Tracker"
        title="Your purchases now have a richer follow-through."
        detail="Orders now use clearer progress storytelling so the app feels polished and easy to scan."
      />

      <View style={{ gap: 16 }}>
        {checkout ? (
          <GlassCard>
            <BodyText>Your checkout {checkout} was created successfully and synced into your order history.</BodyText>
          </GlassCard>
        ) : null}

        {isLoading ? (
          <GlassCard>
            <BodyText>Loading your shared orders...</BodyText>
          </GlassCard>
        ) : null}

        {!isLoading && loadError ? (
          <GlassCard>
            <BodyText>{loadError}</BodyText>
          </GlassCard>
        ) : null}

        {!isLoading && !loadError ? orders.map((order) => (
          <GlassCard key={order.id}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Pill>{order.status}</Pill>
                <Heading style={{ fontSize: 26, lineHeight: 26, marginTop: 12 }}>{order.product?.name ?? order.productId}</Heading>
              </View>
              <Package size={18} color={colors.gold} />
            </View>

            <View style={[styles.row, isCompact && styles.stack]}>
              <StatCard label="Placed on" value={new Date(order.placedOn).toLocaleDateString()} />
              <StatCard label="Estimated arrival" value={new Date(order.eta).toLocaleDateString()} />
            </View>

            <View style={styles.impactCard}>
              <View style={styles.rowBetween}>
                <BodyText style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>Circular impact included</BodyText>
                <Truck size={16} color={colors.gold} />
              </View>
              <BodyText style={{ marginTop: 8 }}>{order.carbonSavedKg} kg of CO2 savings is attached to this order's ledger.</BodyText>
            </View>
          </GlassCard>
        )) : null}

        {!isLoading && !loadError && orders.length === 0 ? (
          <GlassCard>
            <BodyText>No orders have been created for this shared account yet.</BodyText>
          </GlassCard>
        ) : null}
      </View>
    </Screen>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <MonoText style={styles.statLabel}>{label}</MonoText>
      <BodyText style={{ color: colors.olive, marginTop: 8 }}>{value}</BodyText>
    </View>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  stack: {
    flexDirection: "column",
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
  },
  statLabel: {
    color: "rgba(31,71,56,0.45)",
    fontSize: 9,
  },
  impactCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
  },
});
