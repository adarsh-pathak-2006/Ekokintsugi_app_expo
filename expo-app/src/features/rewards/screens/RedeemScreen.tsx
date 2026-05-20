import { Gift, Sparkles, Ticket } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { REWARD_OPTIONS } from "@core/constants/content";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { BodyText, GlassCard, Heading, MonoText, PageHeader, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function RedeemScreen() {
  const { isCompact } = useResponsiveLayout();

  function handleRedeem(title: string, points: number) {
    Alert.alert("Redemption Preview", `${title} redemption will be connected to the live rewards flow next. Required balance: ${points} pts.`);
  }

  return (
    <Screen>
      <PageHeader
        subtitle="Redeem Rewards"
        title="Spend points on things that feel worth it."
        detail="This screen now prioritizes clarity, spacing, and easier decision-making on smaller devices."
      />

      <View style={{ gap: 16 }}>
        {REWARD_OPTIONS.map((reward) => (
          <GlassCard key={reward.id}>
            <View style={[styles.row, isCompact && styles.stack]}>
              <View style={[styles.rewardIcon, reward.accent === "amber" ? { backgroundColor: "#e4a649" } : reward.accent === "emerald" ? { backgroundColor: "#4ab97b" } : { backgroundColor: "#45b9ca" }]}>
                <Gift size={18} color={colors.cloud} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={[styles.rowBetween, isCompact && styles.stackHeader]}>
                  <Heading style={{ fontSize: 24, lineHeight: 24 }}>{reward.title}</Heading>
                  <MonoText style={{ color: colors.gold, fontSize: 10 }}>{reward.points} pts</MonoText>
                </View>
                <BodyText style={{ marginTop: 8 }}>{reward.description}</BodyText>
                <Pressable style={styles.primaryButton} onPress={() => handleRedeem(reward.title, reward.points)}>
                  <Ticket size={16} color={colors.cream} />
                  <MonoText style={{ color: colors.cream, fontSize: 10 }}>Redeem now</MonoText>
                </Pressable>
              </View>
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard>
        <View style={[styles.row, isCompact && styles.stack]}>
          <View style={styles.sparkIcon}>
            <Sparkles size={18} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Heading style={{ fontSize: 24, lineHeight: 24 }}>Redemption can get richer later</Heading>
            <BodyText style={{ marginTop: 8 }}>
              The layout leaves room for payment, eligibility, stock, and member-tier logic when you wire the backend flow in next.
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
    gap: 14,
    alignItems: "flex-start",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
  },
  stack: {
    flexDirection: "column",
  },
  stackHeader: {
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  rewardIcon: {
    width: 52,
    height: 52,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  sparkIcon: {
    width: 52,
    height: 52,
    borderRadius: 22,
    backgroundColor: "rgba(31,71,56,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    marginTop: 14,
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
});
