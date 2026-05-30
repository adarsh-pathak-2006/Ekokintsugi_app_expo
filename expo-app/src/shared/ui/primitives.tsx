import { ComponentProps, ReactNode, useEffect, useRef } from "react";
import { useState } from "react";
import {
  Animated,
  Image,
  ImageStyle,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, gradients, radii, shadows, spacing } from "@core/theme/theme";
import type { AppImageSource } from "@core/types";
import { useOptionalRefreshContext } from "@shared/context/RefreshContext";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";

type PageProps = {
  children: ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => void | Promise<void>;
};

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <View style={styles.shellRoot}>
      <LinearGradient colors={gradients.shellBackground} style={StyleSheet.absoluteFill} />
      <View style={styles.shellOverlay} />
      <View style={styles.shellContent}>{children}</View>
    </View>
  );
}

export function Screen({ children, scroll = true, contentContainerStyle, onRefresh }: PageProps) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useLocalSearchParams() as Record<string, string | string[] | undefined>;
  const refreshContext = useOptionalRefreshContext();
  const refreshSignal = useRefreshSignal();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);

    try {
      if (onRefresh) {
        await onRefresh();
      }

      if (refreshContext) {
        await refreshContext.triggerRefresh();
        router.replace({
          pathname,
          params: {
            ...params,
            _refresh: `${Date.now()}`,
          },
        });
      }
    } finally {
      setTimeout(() => setRefreshing(false), 650);
    }
  }

  const content = (
    <FadeInView key={`${pathname}:${refreshSignal}`} style={[styles.page, contentContainerStyle]}>
      {children}
    </FadeInView>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right", "bottom"]}>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void handleRefresh()}
              tintColor={colors.olive}
              colors={[colors.olive, colors.gold]}
              progressBackgroundColor="rgba(255,255,255,0.84)"
            />
          }
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

export function PageHeader({ subtitle, title, detail }: { subtitle: string; title: string; detail?: string }) {
  return (
    <View>
      <Eyebrow>{subtitle}</Eyebrow>
      <Heading style={styles.pageTitle}>{title}</Heading>
      {detail ? <BodyText style={styles.headerDetail}>{detail}</BodyText> : null}
    </View>
  );
}

export function GlassCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <FadeInView>
      <View style={[styles.glassCard, style]}>
        <LinearGradient colors={gradients.glassCard} style={StyleSheet.absoluteFillObject} />
        <View style={styles.glassGlow} />
        {children}
      </View>
    </FadeInView>
  );
}

function FadeInView({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export function DarkCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View>
      <LinearGradient colors={gradients.darkCard} style={[styles.darkCard, style]}>
        {children}
      </LinearGradient>
    </View>
  );
}

export function SectionTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionCopy}>
        <Heading style={styles.sectionTitle}>{title}</Heading>
        {description ? <BodyText style={styles.sectionDescription}>{description}</BodyText> : null}
      </View>
      {action ? <View style={styles.sectionAction}>{action}</View> : null}
    </View>
  );
}

export function Pill({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <View style={[styles.pill, dark && styles.pillDark]}>
      <MonoText style={[styles.pillText, dark && styles.pillTextDark]}>{children}</MonoText>
    </View>
  );
}

export function MetricTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <GlassCard style={styles.metricTile}>
      <MonoText style={styles.metricLabel}>{label}</MonoText>
      <Heading style={styles.metricValue}>{value}</Heading>
      {detail ? <BodyText>{detail}</BodyText> : null}
    </GlassCard>
  );
}

export function PrimaryButton({
  children,
  onPress,
  disabled,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [style, pressed && !disabled ? styles.pressed : null]}>
      <View style={[styles.primaryButton, disabled && styles.buttonDisabled]}>
        <MonoText style={styles.primaryButtonText}>{children}</MonoText>
      </View>
    </Pressable>
  );
}

export function SecondaryButton({
  children,
  onPress,
  disabled,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [style, pressed && !disabled ? styles.pressed : null]}>
      <View style={[styles.secondaryButton, disabled && styles.buttonDisabled]}>
        <MonoText style={styles.secondaryButtonText}>{children}</MonoText>
      </View>
    </Pressable>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <MonoText style={styles.eyebrow}>{children}</MonoText>;
}

export function Heading({ children, style, ...props }: { children: ReactNode; style?: StyleProp<TextStyle> } & TextProps) {
  return <Text {...props} style={[styles.heading, style]}>{children}</Text>;
}

export function BodyText({ children, style, ...props }: { children: ReactNode; style?: StyleProp<TextStyle> } & TextProps) {
  return <Text {...props} style={[styles.body, style]}>{children}</Text>;
}

export function MonoText({ children, style, ...props }: { children: ReactNode; style?: StyleProp<TextStyle> } & TextProps) {
  return <Text {...props} style={[styles.mono, style]}>{children}</Text>;
}

export function SurfaceImage({
  source,
  style,
  resizeMode = "cover",
}: {
  source: AppImageSource;
  style?: StyleProp<ImageStyle>;
  resizeMode?: "cover" | "contain" | "stretch" | "repeat" | "center";
}) {
  const normalizedSource = typeof source === "string" ? { uri: source } : source;
  return <Image source={normalizedSource} resizeMode={resizeMode} style={[styles.image, style]} />;
}

export function FormInput(props: ComponentProps<typeof TextInput>) {
  return <TextInput placeholderTextColor="rgba(31,71,56,0.35)" {...props} style={[styles.input, props.style]} />;
}

export function FormTextArea(props: ComponentProps<typeof TextInput>) {
  return <TextInput multiline textAlignVertical="top" placeholderTextColor="rgba(31,71,56,0.35)" {...props} style={[styles.textArea, props.style]} />;
}

export function TwoColumn({ left, right }: { left: ReactNode; right: ReactNode }) {
  return <View style={styles.row}>{left}{right}</View>;
}

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  shellRoot: {
    flex: 1,
  },
  shellOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  shellContent: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 160,
  },
  page: {
    width: "100%",
    maxWidth: 1080,
    alignSelf: "center",
    paddingHorizontal: spacing.screen,
    paddingTop: 92,
    paddingBottom: 8,
    gap: spacing.section,
  },
  pageTitle: {
    fontSize: 40,
    lineHeight: 48,
    marginTop: 10,
  },
  headerDetail: {
    maxWidth: 340,
    marginTop: 10,
  },
  glassCard: {
    overflow: "hidden",
    borderRadius: radii.xxl,
    backgroundColor: "#f6f1e8",
    borderWidth: 1,
    borderColor: "rgba(226,216,197,0.92)",
    padding: spacing.card,
    ...shadows.soft,
  },
  glassGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radii.xxl,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  darkCard: {
    overflow: "hidden",
    borderRadius: radii.xxl,
    padding: spacing.card,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    ...shadows.strong,
  },
  sectionHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  sectionCopy: {
    flex: 1,
    minWidth: 220,
  },
  sectionAction: {
    alignSelf: "flex-start",
  },
  sectionTitle: {
    fontSize: 28,
    lineHeight: 36,
  },
  sectionDescription: {
    marginTop: 8,
    maxWidth: 520,
  },
  pill: {
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.72)",
  },
  pillDark: {
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  pillText: {
    color: colors.olive,
    fontSize: 10,
  },
  pillTextDark: {
    color: colors.cream,
  },
  metricTile: {
    flex: 1,
  },
  metricLabel: {
    color: "rgba(31,71,56,0.45)",
    marginBottom: 10,
    fontSize: 10,
  },
  metricValue: {
    fontSize: 30,
    lineHeight: 36,
    marginBottom: 6,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 18,
    backgroundColor: colors.olive,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    color: colors.cream,
    fontSize: 10,
  },
  secondaryButton: {
    minHeight: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.7)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    color: colors.olive,
    fontSize: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  heading: {
    fontFamily: "Fraunces_600SemiBold",
    color: colors.olive,
    includeFontPadding: false,
  },
  body: {
    fontFamily: "Manrope_500Medium",
    color: "rgba(31,71,56,0.7)",
    fontSize: 14,
    lineHeight: 22,
    includeFontPadding: false,
  },
  mono: {
    fontFamily: "SpaceGrotesk_700Bold",
    letterSpacing: 2,
    textTransform: "uppercase",
    includeFontPadding: false,
  },
  image: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(31,71,56,0.05)",
  },
  input: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#dfe6df",
    backgroundColor: colors.cloud,
    color: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
  },
  textArea: {
    minHeight: 110,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#dfe6df",
    backgroundColor: colors.cloud,
    color: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
});

