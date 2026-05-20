import { Bell, Palette, Shield, Smartphone } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { GlassCard, Heading, MonoText, PageHeader, Screen, BodyText } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

const settings = [
  {
    title: "Interface polish",
    description: "Motion density, transitions, and presentation settings for the rebuilt app.",
    icon: Palette,
  },
  {
    title: "Notifications",
    description: "Control order, impact, and community updates without losing the cleaner feed.",
    icon: Bell,
  },
  {
    title: "Device sync",
    description: "Prepare native enhancements, wallet QR actions, and hardware integrations.",
    icon: Smartphone,
  },
  {
    title: "Privacy controls",
    description: "Keep account, auth, and profile handling aligned with Supabase-powered access.",
    icon: Shield,
  },
];

export function SettingsScreen() {
  const router = useRouter();
  const { isCompact } = useResponsiveLayout();

  return (
    <Screen>
      <PageHeader
        subtitle="Settings"
        title="The control layer is cleaner now."
        detail="Utility screens now follow the same visual language, with safer mobile spacing and more consistent card behavior."
      />

      <View style={{ gap: 16 }}>
        {settings.map((item) => (
          <GlassCard key={item.title}>
            <View style={[styles.row, isCompact && styles.stack]}>
              <View style={styles.iconWrap}>
                <item.icon size={18} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Heading style={{ fontSize: 24, lineHeight: 24 }}>{item.title}</Heading>
                <BodyText style={{ marginTop: 8 }}>{item.description}</BodyText>
              </View>
            </View>
          </GlassCard>
        ))}

        <Pressable onPress={() => router.push("/portal")} style={styles.portalButton}>
          <MonoText style={{ color: colors.cream, fontSize: 10 }}>Open operations portal preview</MonoText>
        </Pressable>
      </View>
    </Screen>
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
  portalButton: {
    minHeight: 52,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
  },
});
