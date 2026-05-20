import { StyleSheet, View } from "react-native";
import { BellRing, Leaf, Sparkles, Trophy, Truck } from "lucide-react-native";
import { NOTIFICATIONS } from "@core/constants/content";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { BodyText, GlassCard, Heading, PageHeader, Pill, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function NotificationsScreen() {
  const { isCompact } = useResponsiveLayout();

  return (
    <Screen>
      <PageHeader
        subtitle="Notification Feed"
        title="A cleaner, more premium activity stream."
        detail="The feed now matches the new design language and gives each alert a stronger visual role."
      />

      <View style={{ gap: 16 }}>
        {NOTIFICATIONS.map((item) => {
          const iconMap = {
            impact: Leaf,
            order: Truck,
            reward: Trophy,
            community: Sparkles,
          };
          const Icon = iconMap[item.type];

          return (
            <GlassCard key={item.id}>
              <View style={[styles.row, isCompact && styles.stack]}>
                <View style={styles.iconWrap}>
                  <Icon size={18} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={[styles.rowBetween, isCompact && styles.stackHeader]}>
                    <Heading style={{ fontSize: 18, lineHeight: 20 }}>{item.title}</Heading>
                    <Pill>{item.type}</Pill>
                  </View>
                  <BodyText style={{ marginTop: 8 }}>{item.description}</BodyText>
                  <BodyText style={{ color: "rgba(31,71,56,0.45)", marginTop: 10 }}>{item.time}</BodyText>
                </View>
              </View>
            </GlassCard>
          );
        })}
      </View>

      <GlassCard>
        <View style={[styles.row, isCompact && styles.stack]}>
          <View style={styles.iconWrap}>
            <BellRing size={18} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Heading style={{ fontSize: 24, lineHeight: 24 }}>Priority filters can come next</Heading>
            <BodyText style={{ marginTop: 8 }}>
              The new feed is structured so you can later add unread state, push preferences, and action buttons without redesigning again.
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
    alignItems: "center",
    gap: 12,
  },
  stack: {
    flexDirection: "column",
  },
  stackHeader: {
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 20,
    backgroundColor: "rgba(31,71,56,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
});
