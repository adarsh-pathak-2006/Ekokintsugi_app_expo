import { ArrowRight, PackageCheck, Recycle, Truck } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { BodyText, DarkCard, GlassCard, Heading, MonoText, PageHeader, Screen, SectionTitle } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

const steps = [
  {
    title: "Schedule pickup",
    description: "Choose your pickup window and packaging instructions directly inside the app.",
    icon: Truck,
  },
  {
    title: "Quality assessment",
    description: "We route your item to repair, resale, or material recovery based on condition.",
    icon: PackageCheck,
  },
  {
    title: "Instant rewards",
    description: "Eco points and credits flow back into your wallet once the loop closes.",
    icon: Recycle,
  },
];

export function ReturnScreen() {
  const { isCompact } = useResponsiveLayout();

  function handleStartReturn() {
    Alert.alert("Return Flow Preview", "Return request submission is still being connected. This screen now stays useful and visible in Expo Go while that final step is wired up.");
  }

  return (
    <Screen>
      <PageHeader
        subtitle="Reverse Logistics"
        title="Close the loop beautifully."
        detail="The return journey now feels like a premium service flow, with safer layout behavior across smaller screens."
      />

      <DarkCard>
        <Heading style={{ color: colors.cream, fontSize: 34, lineHeight: 34 }}>Return old pieces, reclaim new value.</Heading>
        <BodyText style={{ color: "rgba(244,239,228,0.75)", marginTop: 10 }}>
          Get pickup, inspection, circular routing, and wallet rewards in one polished path.
        </BodyText>
        <Pressable style={styles.primaryButton} onPress={handleStartReturn}>
          <MonoText style={{ color: colors.cream, fontSize: 10 }}>Start return request</MonoText>
          <ArrowRight size={16} color={colors.cream} />
        </Pressable>
      </DarkCard>

      <SectionTitle title="How the flow works" description="Designed for clarity, confidence, and better perceived quality." />
      <View style={{ gap: 16 }}>
        {steps.map((step) => (
          <GlassCard key={step.title}>
            <View style={[styles.row, isCompact && styles.stack]}>
              <View style={styles.iconWrap}>
                <step.icon size={18} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Heading style={{ fontSize: 24, lineHeight: 24 }}>{step.title}</Heading>
                <BodyText style={{ marginTop: 8 }}>{step.description}</BodyText>
              </View>
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard>
        <View style={styles.estimateCard}>
          <MonoText style={{ color: colors.gold, fontSize: 10 }}>Estimated reward</MonoText>
          <Heading style={{ fontSize: 28, lineHeight: 30, marginTop: 10 }}>Rs. 500 credit or 320 eco points</Heading>
          <BodyText style={{ marginTop: 8 }}>
            Final value depends on product type, condition, and whether the item is repaired, resold, or disassembled.
          </BodyText>
        </View>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    marginTop: 18,
    minHeight: 52,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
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
  estimateCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(217,165,58,0.4)",
    backgroundColor: "rgba(217,165,58,0.08)",
    padding: 18,
  },
});
