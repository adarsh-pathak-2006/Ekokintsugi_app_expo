import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { ArrowUpRight, Camera, Play, Trees } from "lucide-react-native";
import { BodyText, DarkCard, GlassCard, Heading, MonoText, PageHeader, Pill, Screen, SectionTitle, SurfaceImage } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";

const DEMO_TREE_GIF = "https://media.giphy.com/media/3oGRFkoGqqLVycWg9y/giphy.gif";
const SUSTAINABILITY_QUOTES = [
  "Restoration begins with what we choose to keep alive.",
  "The most sustainable object is the one that earns a second life.",
  "Small circular choices can grow into living ecosystems.",
];

export function TreeVideoDemoScreen() {
  const refreshSignal = useRefreshSignal();
  const { isCompact } = useResponsiveLayout();
  const [isPreparingVideo, setIsPreparingVideo] = useState(true);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const introOpacity = useRef(new Animated.Value(0)).current;
  const introTranslate = useRef(new Animated.Value(18)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const quoteOpacity = useRef(new Animated.Value(0)).current;
  const quoteTranslate = useRef(new Animated.Value(10)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setIsPreparingVideo(true);
    setQuoteIndex(0);

    const prepTimer = setTimeout(() => {
      setIsPreparingVideo(false);
    }, 5000);

    const quoteTimer = setInterval(() => {
      setQuoteIndex((current) => (current + 1) % SUSTAINABILITY_QUOTES.length);
    }, 950);

    return () => {
      clearTimeout(prepTimer);
      clearInterval(quoteTimer);
    };
  }, [refreshSignal]);

  useEffect(() => {
    quoteOpacity.setValue(0);
    quoteTranslate.setValue(10);

    Animated.parallel([
      Animated.timing(quoteOpacity, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(quoteTranslate, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [quoteIndex, quoteOpacity, quoteTranslate]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(introOpacity, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(introTranslate, {
        toValue: 0,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [introOpacity, introTranslate]);

  useEffect(() => {
    Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ).start();
  }, [progress]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );

    pulseLoop.start();

    return () => {
      pulseLoop.stop();
    };
  }, [pulse]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["8%", "100%"],
  });

  if (isPreparingVideo) {
    const outerScale = pulse.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.14],
    });
    const outerOpacity = pulse.interpolate({
      inputRange: [0, 1],
      outputRange: [0.32, 0.08],
    });
    const innerScale = pulse.interpolate({
      inputRange: [0, 1],
      outputRange: [0.96, 1.04],
    });

    return (
      <Screen scroll={false} contentContainerStyle={styles.loadingScreen}>
        <View style={styles.loadingStage}>
          <View style={styles.loadingGlowTop} />
          <View style={styles.loadingGlowBottom} />
          <View style={styles.loadingBadge}>
            <Camera size={18} color={colors.gold} />
            <MonoText style={styles.loadingBadgeText}>Preparing forest media</MonoText>
          </View>
          <View style={styles.loadingCenter}>
            <View style={styles.loadingOrbWrap}>
              <Animated.View style={[styles.loadingOrbOuter, { opacity: outerOpacity, transform: [{ scale: outerScale }] }]} />
              <Animated.View style={[styles.loadingOrbInner, { transform: [{ scale: innerScale }] }]}>
                <Play size={20} color={colors.cream} fill={colors.cream} />
              </Animated.View>
            </View>
            <Animated.View style={[styles.loadingCopy, { opacity: quoteOpacity, transform: [{ translateY: quoteTranslate }] }]}>
              <Heading style={styles.loadingTitle}>Getting the demo recording ready.</Heading>
              <BodyText style={styles.loadingQuote}>{SUSTAINABILITY_QUOTES[quoteIndex]}</BodyText>
            </Animated.View>
          </View>
          <View style={styles.loadingFooter}>
            <View style={styles.loadingDots}>
              {SUSTAINABILITY_QUOTES.map((quote, index) => (
                <View key={quote} style={[styles.loadingDot, quoteIndex === index && styles.loadingDotActive]} />
              ))}
            </View>
            <MonoText style={styles.loadingFooterText}>Restoration stories are loading into view</MonoText>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader
        subtitle="Tree Media Demo"
        title="Future tree verification can feel tangible."
        detail="This page is intentionally demonstrative. Today it shows a shared dummy recording preview, and later it can become the destination for authenticated scan-based forestry evidence."
      />

      <Animated.View style={{ opacity: introOpacity, transform: [{ translateY: introTranslate }] }}>
        <DarkCard>
          <View style={styles.heroRow}>
            <View style={styles.heroCopy}>
              <Pill dark>Demonstration only</Pill>
              <Heading style={styles.heroTitle}>Scan a QR, open the footage, review the ecosystem story.</Heading>
              <BodyText style={styles.heroBody}>
                The current experience simulates how an assigned tree could expose recorded evidence from the field team, with future hooks for date stamps, coordinator identity, and geo-validation.
              </BodyText>
            </View>
            <View style={styles.heroBadge}>
              <Camera size={20} color={colors.gold} />
              <MonoText style={styles.heroBadgeText}>Field capture</MonoText>
            </View>
          </View>
        </DarkCard>
      </Animated.View>

      <GlassCard style={{ padding: 0, overflow: "hidden" }}>
        <View style={styles.playerShell}>
          <View style={styles.playerMedia}>
            <SurfaceImage source={DEMO_TREE_GIF} />
            <View style={styles.playerOverlay} />
            <View style={styles.playBadge}>
              <Play size={18} color={colors.cream} fill={colors.cream} />
            </View>
          </View>
          <View style={styles.playerControls}>
            <View style={styles.playerInfoRow}>
              <View style={{ flex: 1 }}>
                <Pill dark>Shared demo recording</Pill>
                <Heading style={styles.playerTitle}>Forest camera preview</Heading>
                <BodyText style={styles.playerBody}>
                  Dummy media shown across all accounts while the live QR verification workflow is still under development.
                </BodyText>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
            </View>
            <View style={styles.controlMetaRow}>
              <MonoText style={styles.controlMetaText}>00:19 demo loop</MonoText>
              <MonoText style={styles.controlMetaText}>No live source</MonoText>
            </View>
          </View>
        </View>
      </GlassCard>

      <SectionTitle
        title="Why this exists"
        description="A staged bridge between today's visual demo and tomorrow's real verification workflow."
      />
      <View style={[styles.metricRow, isCompact && styles.stack]}>
        <InfoCard
          icon={<Trees size={18} color={colors.gold} />}
          label="Future use"
          value="Tree-specific footage"
          detail="Each QR can later resolve to the assigned tree, not a generic media page."
        />
        <InfoCard
          icon={<Camera size={18} color={colors.gold} />}
          label="Capture layer"
          value="Ground video record"
          detail="A field team or partner camera upload can become the evidence trail behind each planting."
        />
        <InfoCard
          icon={<ArrowUpRight size={18} color={colors.gold} />}
          label="Current state"
          value="Demo playback only"
          detail="This screen is intentionally non-production and designed to preview the interaction model."
        />
      </View>
    </Screen>
  );
}

function InfoCard({
  detail,
  icon,
  label,
  value,
}: {
  detail: string;
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <GlassCard style={{ flex: 1 }}>
      {icon}
      <MonoText style={styles.infoLabel}>{label}</MonoText>
      <Heading style={styles.infoValue}>{value}</Heading>
      <BodyText style={{ marginTop: 8 }}>{detail}</BodyText>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 92,
  },
  loadingStage: {
    flex: 1,
    maxHeight: 500,
    borderRadius: 34,
    overflow: "hidden",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    backgroundColor: "rgba(18,44,37,0.94)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  loadingGlowTop: {
    position: "absolute",
    top: -80,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(217,165,58,0.16)",
  },
  loadingGlowBottom: {
    position: "absolute",
    left: -70,
    bottom: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  loadingBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  loadingCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  loadingBadgeText: {
    color: colors.cream,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  loadingCopy: {
    marginTop: 22,
    alignItems: "center",
  },
  loadingTitle: {
    color: colors.cream,
    fontSize: 30,
    lineHeight: 34,
    maxWidth: 520,
    textAlign: "center",
  },
  loadingOrbWrap: {
    width: 104,
    height: 104,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 2,
  },
  loadingOrbOuter: {
    position: "absolute",
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: "rgba(217,165,58,0.18)",
    borderWidth: 1,
    borderColor: "rgba(217,165,58,0.3)",
  },
  loadingOrbInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingQuote: {
    color: "rgba(244,239,228,0.78)",
    marginTop: 12,
    maxWidth: 500,
    textAlign: "center",
    fontSize: 15,
    lineHeight: 24,
  },
  loadingFooter: {
    alignItems: "center",
    gap: 10,
  },
  loadingDots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginTop: 4,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  loadingDotActive: {
    backgroundColor: colors.gold,
    transform: [{ scale: 1.18 }],
  },
  loadingFooterText: {
    color: "rgba(244,239,228,0.56)",
    fontSize: 8,
    letterSpacing: 1.5,
    textAlign: "center",
  },
  heroRow: {
    gap: 16,
  },
  heroCopy: {
    gap: 0,
  },
  heroTitle: {
    color: colors.cream,
    fontSize: 32,
    lineHeight: 34,
    marginTop: 14,
    maxWidth: 520,
  },
  heroBody: {
    color: "rgba(244,239,228,0.74)",
    marginTop: 12,
    maxWidth: 560,
  },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heroBadgeText: {
    color: colors.cream,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  playerShell: {
    backgroundColor: colors.pine,
  },
  playerMedia: {
    height: 320,
    position: "relative",
    overflow: "hidden",
  },
  playerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(11,27,22,0.18)",
  },
  playBadge: {
    position: "absolute",
    top: 18,
    right: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(18,44,37,0.78)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  playerInfoRow: {
    marginBottom: 14,
  },
  playerTitle: {
    color: colors.cream,
    fontSize: 24,
    lineHeight: 26,
    marginTop: 12,
  },
  playerBody: {
    color: "rgba(244,239,228,0.76)",
    marginTop: 8,
    maxWidth: 560,
  },
  playerControls: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    backgroundColor: "rgba(11,27,22,0.94)",
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: colors.gold,
  },
  controlMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  controlMetaText: {
    color: "rgba(244,239,228,0.68)",
    fontSize: 8,
    letterSpacing: 1.4,
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "stretch",
  },
  stack: {
    flexDirection: "column",
    gap: 14,
  },
  infoLabel: {
    color: "rgba(31,71,56,0.45)",
    fontSize: 8,
    marginTop: 12,
    letterSpacing: 1.4,
  },
  infoValue: {
    fontSize: 22,
    lineHeight: 24,
    marginTop: 8,
  },
});
