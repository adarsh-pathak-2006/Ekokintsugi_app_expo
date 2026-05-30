import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { ArrowRight, MapPin, Sprout, Trees, Waves } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { fetchTrees } from "@services/trees.service";
import type { Tree } from "@core/types";
import { BodyText, DarkCard, GlassCard, Heading, MonoText, PageHeader, Pill, Screen, SectionTitle, SurfaceImage } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

const DEMO_TREE: Tree = {
  id: "demo-tree-shared",
  species: "Demo Restoration Tree",
  location: {
    lat: 27.1767,
    lng: 78.0081,
    name: "Shared Demo Forest Zone",
  },
  plantedDate: new Date().toISOString(),
  status: "growing",
  photoUrl: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80",
  story: "This is shared demonstration data shown for every account until the live QR-linked forestry workflow is connected.",
};

export function ForestScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const refreshSignal = useRefreshSignal();
  const { isCompact } = useResponsiveLayout();
  const [trees, setTrees] = useState<Tree[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const demoOpacity = useRef(new Animated.Value(0)).current;
  const demoTranslate = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setLoadError("");

    if (!user) {
      setTrees([]);
      setIsLoading(false);
      return;
    }
    fetchTrees(user.id)
      .then((treeList) => {
        if (!mounted) return;
        setTrees(treeList);
        setIsLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setTrees([]);
        setLoadError("We couldn't load your forest records right now. Please try again shortly.");
        setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshSignal, user]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(demoOpacity, {
        toValue: 1,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(demoTranslate, {
        toValue: 0,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [demoOpacity, demoTranslate]);

  const visibleTrees = trees.length > 0 ? trees : [DEMO_TREE];

  return (
    <Screen>
      <PageHeader
        subtitle="Forest Dashboard"
        title="Walk through your living footprint."
        detail="This area now behaves more like an immersive landscape view than a simple list, with stronger imagery and clearer ecological storytelling."
      />

      <DarkCard style={{ overflow: "hidden", padding: 0 }}>
        <View style={{ height: 260 }}>
          <SurfaceImage source="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80" />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <Pill dark>Monsoon readiness 86%</Pill>
            <Heading style={{ color: colors.cream, fontSize: 32, lineHeight: 32, marginTop: 14 }}>Three active zones, one member forest.</Heading>
            <BodyText style={{ color: "rgba(244,239,228,0.75)", marginTop: 10 }}>
              Geo-linked tree stories, restoration health, and long-term biodiversity progress stay visible inside the app.
            </BodyText>
          </View>
        </View>
      </DarkCard>

      <View style={styles.metricRow}>
        <Metric icon={Trees} label="Live saplings" value={String(visibleTrees.length)} />
        <Metric icon={Waves} label="Water zones" value={String(Math.min(3, Math.max(1, visibleTrees.length)))} />
        <Metric icon={Sprout} label="Health score" value="91%" />
      </View>

      <SectionTitle
        title="Assigned trees"
        description="Each tree card now carries more mood, location context, and lifecycle detail. Demo content is shown for all accounts until live scan data is connected."
      />
      <View style={{ gap: 16 }}>
        {isLoading ? (
          <GlassCard>
            <BodyText>Loading your forest records...</BodyText>
          </GlassCard>
        ) : null}
        {!isLoading && loadError ? (
          <GlassCard>
            <BodyText>{loadError}</BodyText>
          </GlassCard>
        ) : null}
        {!isLoading && !loadError ? visibleTrees.map((tree) => (
          <GlassCard key={tree.id}>
            <View style={[styles.treeRow, isCompact && styles.stack]}>
              <View style={[styles.treeImage, isCompact && { width: "100%", height: 160, borderRadius: 24 }]}>
                <SurfaceImage source={tree.photoUrl} />
              </View>
              <View style={styles.treeCopy}>
                <Pill>{tree.status}</Pill>
                <Heading style={{ fontSize: 24, lineHeight: 24, marginTop: 10 }}>{tree.species}</Heading>
                <View style={styles.locationRow}>
                  <MapPin size={16} color={colors.gold} />
                  <BodyText>{tree.location.name}</BodyText>
                </View>
                <BodyText style={{ marginTop: 8 }}>{tree.story}</BodyText>
              </View>
            </View>
          </GlassCard>
        )) : null}
        {!isLoading && !loadError ? (
          <Animated.View style={{ opacity: demoOpacity, transform: [{ translateY: demoTranslate }] }}>
            <GlassCard>
              <View style={[styles.demoCardRow, isCompact && styles.stack]}>
                <View style={styles.demoCopy}>
                  <Pill>Demo mode</Pill>
                  <Heading style={styles.demoTitle}>Sample verification QR for future field footage.</Heading>
                  <BodyText style={{ marginTop: 10 }}>
                    This is a demonstration-only scan flow. In the production version, every assigned tree can open authenticated media, GPS validation, and seasonal health logs.
                  </BodyText>
                  <Pressable style={styles.demoButton} onPress={() => router.push("/tree-video")}>
                    <MonoText style={styles.demoButtonText}>Open demo tree recording</MonoText>
                    <ArrowRight size={16} color={colors.cream} />
                  </Pressable>
                </View>
                <View style={[styles.qrPanel, isCompact && styles.qrPanelCentered]}>
                  <DemoQrCode />
                  <MonoText style={styles.qrCaption}>Scan preview</MonoText>
                </View>
              </View>
            </GlassCard>
          </Animated.View>
        ) : null}
      </View>
    </Screen>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Trees; label: string; value: string }) {
  return (
    <GlassCard style={{ flex: 1 }}>
      <Icon size={18} color={colors.gold} />
      <Heading numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 22, lineHeight: 24, marginTop: 14 }}>
        {value}
      </Heading>
      <MonoText numberOfLines={2} style={{ color: "rgba(31,71,56,0.45)", fontSize: 8, marginTop: 10, letterSpacing: 1.4 }}>
        {label}
      </MonoText>
    </GlassCard>
  );
}

const QR_GRID = [
  "11111110001",
  "10000010101",
  "10111010111",
  "10111010001",
  "10111011101",
  "10000010001",
  "11111110111",
  "00010000101",
  "11101110101",
  "10001000101",
  "11111110111",
];

function DemoQrCode() {
  return (
    <View style={styles.qrWrap}>
      {QR_GRID.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.qrRow}>
          {row.split("").map((cell, cellIndex) => (
            <View key={`cell-${rowIndex}-${cellIndex}`} style={[styles.qrCell, cell === "1" ? styles.qrCellFilled : styles.qrCellEmpty]} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18,44,37,0.42)",
  },
  heroContent: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "stretch",
  },
  treeRow: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  stack: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 16,
  },
  qrPanelCentered: {
    alignSelf: "center",
    marginTop: 12,
  },
  treeImage: {
    width: 112,
    height: 112,
    borderRadius: 24,
    overflow: "hidden",
  },
  treeCopy: {
    flex: 1,
    minWidth: 0,
  },
  locationRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginTop: 10,
  },
  demoCardRow: {
    flexDirection: "row",
    gap: 18,
    alignItems: "center",
  },
  demoCopy: {
    flex: 1,
    minWidth: 0,
  },
  demoTitle: {
    fontSize: 24,
    lineHeight: 26,
    marginTop: 12,
  },
  demoButton: {
    minHeight: 50,
    borderRadius: 18,
    backgroundColor: colors.olive,
    marginTop: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  demoButtonText: {
    color: colors.cream,
    fontSize: 10,
  },
  qrPanel: {
    width: 138,
    padding: 14,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.76)",
    borderWidth: 1,
    borderColor: "rgba(226,216,197,0.84)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  qrWrap: {
    padding: 8,
    borderRadius: 16,
    backgroundColor: colors.cloud,
  },
  qrRow: {
    flexDirection: "row",
  },
  qrCell: {
    width: 8,
    height: 8,
  },
  qrCellFilled: {
    backgroundColor: colors.ink,
  },
  qrCellEmpty: {
    backgroundColor: colors.cloud,
  },
  qrCaption: {
    color: colors.olive,
    fontSize: 8,
    marginTop: 12,
    letterSpacing: 1.4,
  },
});

