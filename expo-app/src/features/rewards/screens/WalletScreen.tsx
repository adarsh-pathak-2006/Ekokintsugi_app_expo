import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ArrowUpRight, Gift, QrCode, Sparkles, Wallet as WalletIcon } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { REWARD_OPTIONS } from "@core/constants/content";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { fetchImpactStats } from "@services/impact.service";
import { fetchOrders } from "@services/orders.service";
import type { ImpactStats, OrderSummary } from "@core/types";
import { BodyText, DarkCard, GlassCard, Heading, MonoText, PageHeader, Screen, SectionTitle } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function WalletScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { isCompact } = useResponsiveLayout();
  const refreshSignal = useRefreshSignal();
  const [impact, setImpact] = useState<ImpactStats | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setLoadError("");

    async function loadWallet() {
      if (!user) {
        setImpact(null);
        setOrders([]);
        setIsLoading(false);
        return;
      }

      try {
        const [impactStats, orderList] = await Promise.all([fetchImpactStats(user.id), fetchOrders(user.id)]);
        if (!mounted) return;
        setImpact(impactStats);
        setOrders(orderList);
        setIsLoading(false);
      } catch {
        if (!mounted) return;
        setImpact(null);
        setOrders([]);
        setLoadError("We couldn't load your wallet right now. Please try again shortly.");
        setIsLoading(false);
      }
    }

    void loadWallet();
    return () => {
      mounted = false;
    };
  }, [refreshSignal, user]);

  const points = Math.round((impact?.credits ?? 0) * 1000);

  return (
    <Screen>
      <PageHeader
        subtitle="Circular Wallet"
        title="Rewards, credits, and returns in one place."
        detail="The wallet is now easier to read, easier to act on, and more stable across smaller screens."
      />

      <DarkCard>
        <View style={styles.walletHeroContent}>
          <View style={[styles.walletHeroTopRow, isCompact && styles.stack]}>
            <View style={styles.walletBalanceCopy}>
              <BodyText style={{ color: "rgba(244,239,228,0.55)" }}>Available balance</BodyText>
              <Heading numberOfLines={1} adjustsFontSizeToFit style={styles.walletBalanceValue}>{points.toLocaleString()}</Heading>
              <BodyText style={{ color: "rgba(244,239,228,0.7)", marginTop: 8 }}>Eco points ready to redeem or reinvest.</BodyText>
            </View>
            <View style={styles.walletIconWrap}>
              <WalletIcon size={32} color={colors.gold} />
            </View>
          </View>

          <View style={[styles.walletActionRow, isCompact && styles.stack]}>
            <Pressable style={[styles.primaryButton, styles.walletActionButton]} onPress={() => router.push("/redeem")}>
              <Gift size={16} color={colors.cream} />
              <MonoText numberOfLines={1} style={{ color: colors.cream, fontSize: 10 }}>Redeem</MonoText>
            </Pressable>
            <Pressable style={[styles.secondaryButton, styles.walletActionButton]} onPress={() => router.push("/return")}>
              <QrCode size={16} color={colors.gold} />
              <MonoText numberOfLines={1} style={{ color: colors.gold, fontSize: 10 }}>Return item</MonoText>
            </Pressable>
          </View>
        </View>
      </DarkCard>

      <SectionTitle title="Reward lanes" description="Expanded redemption storytelling with clearer value on each option." />
      <View style={{ gap: 16 }}>
        {REWARD_OPTIONS.map((reward) => (
          <GlassCard key={reward.id}>
            <View style={[styles.rewardStripe, reward.accent === "amber" ? { backgroundColor: "#e4a649" } : reward.accent === "emerald" ? { backgroundColor: "#4ab97b" } : { backgroundColor: "#45b9ca" }]} />
            <View style={[styles.rowBetween, isCompact && styles.wrapStart]}>
              <View style={styles.rewardCopy}>
                <Heading style={{ fontSize: 24, lineHeight: 24 }} numberOfLines={2}>{reward.title}</Heading>
                <BodyText style={{ marginTop: 8 }}>{reward.description}</BodyText>
              </View>
              <View style={styles.pointsBadge}>
                <MonoText numberOfLines={1} style={{ color: colors.cream, fontSize: 9 }}>{reward.points} pts</MonoText>
              </View>
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard>
        <SectionTitle title="Recent wallet activity" description="A cleaner transaction list with stable spacing and better wrapping." />
        <View style={{ marginTop: 16, gap: 12 }}>
          {isLoading ? (
            <View style={styles.emptyCard}>
              <BodyText>Loading wallet activity...</BodyText>
            </View>
          ) : null}
          {!isLoading && loadError ? (
            <View style={styles.emptyCard}>
              <BodyText>{loadError}</BodyText>
            </View>
          ) : null}

          {!isLoading && !loadError
            ? orders.map((order) => (
                <View key={order.id} style={styles.walletRow}>
                  <View style={styles.walletActivityMain}>
                    <View style={styles.activityIcon}>
                      <ArrowUpRight size={16} color={colors.gold} />
                    </View>
                    <View style={styles.walletActivityCopy}>
                      <BodyText numberOfLines={1} style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>{order.id}</BodyText>
                      <MonoText numberOfLines={2} style={{ color: "rgba(31,71,56,0.45)", fontSize: 9, marginTop: 4 }}>
                        {order.status} | {new Date(order.placedOn).toLocaleDateString()}
                      </MonoText>
                    </View>
                  </View>
                  <View style={[styles.walletActivityMeta, { alignItems: isCompact ? "flex-start" : "flex-end" }]}>
                    <BodyText numberOfLines={1} style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>+{Math.round(order.carbonSavedKg * 120)} pts</BodyText>
                    <MonoText numberOfLines={1} style={{ color: "rgba(31,71,56,0.45)", fontSize: 9, marginTop: 4 }}>Auto minted</MonoText>
                  </View>
                </View>
              ))
            : null}

          {!isLoading && !loadError && orders.length === 0 ? (
            <View style={styles.emptyCard}>
              <BodyText>Wallet activity will appear here after shared orders and impact credits are created.</BodyText>
            </View>
          ) : null}
        </View>
      </GlassCard>

      <GlassCard>
        <View style={[styles.row, isCompact && styles.stack]}>
          <View style={styles.activityIcon}>
            <Sparkles size={18} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Heading style={{ fontSize: 24, lineHeight: 24 }}>New premium behavior</Heading>
            <BodyText style={{ marginTop: 8 }}>
              The wallet now reads like a premium member card instead of a generic utility page, while preserving redemption and returns flows.
            </BodyText>
          </View>
        </View>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  wrapStart: {
    alignItems: "flex-start",
  },
  stack: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  walletHeroContent: {
    gap: 18,
  },
  walletHeroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  walletBalanceCopy: {
    flex: 1,
    minWidth: 0,
  },
  walletBalanceValue: {
    color: colors.gold,
    fontSize: 42,
    lineHeight: 50,
    marginTop: 12,
    maxWidth: "100%",
    includeFontPadding: false,
  },
  walletIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  walletActionRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "stretch",
  },
  walletActionButton: {
    minWidth: 0,
    paddingHorizontal: 14,
  },
  primaryButton: {
    flex: 1,
    minHeight: 52,
    minWidth: 160,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    minWidth: 160,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  rewardStripe: {
    height: 8,
    borderRadius: 999,
    marginBottom: 14,
  },
  rewardCopy: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  pointsBadge: {
    borderRadius: 999,
    backgroundColor: colors.olive,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexShrink: 0,
    maxWidth: "100%",
  },
  walletRow: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },
  walletActivityMain: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  walletActivityCopy: {
    flex: 1,
    minWidth: 0,
  },
  walletActivityMeta: {
    minWidth: 92,
    maxWidth: "100%",
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 18,
    backgroundColor: "rgba(31,71,56,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(217,165,58,0.3)",
    padding: 16,
  },
});
