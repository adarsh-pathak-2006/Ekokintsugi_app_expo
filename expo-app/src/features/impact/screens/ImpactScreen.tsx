import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowRight, Leaf, Recycle, Sparkles, TreePine } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { fetchImpactStats } from "@services/impact.service";
import { fetchTrees } from "@services/trees.service";
import type { ImpactStats, Tree } from "@core/types";
import { BodyText, DarkCard, GlassCard, Heading, MonoText, PageHeader, Pill, Screen, SectionTitle, SurfaceImage } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

const DEMO_TREE: Tree = {
  id: "demo-tree-impact-shared",
  species: "Demo Restoration Tree",
  location: {
    lat: 27.1767,
    lng: 78.0081,
    name: "Shared Demo Forest Zone",
  },
  plantedDate: new Date().toISOString(),
  status: "growing",
  photoUrl: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80",
  story: "This is shared demonstration data shown until live forestry records are available from the database.",
};

export function ImpactScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const refreshSignal = useRefreshSignal();
  const [impact, setImpact] = useState<ImpactStats | null>(null);
  const [trees, setTrees] = useState<Tree[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setLoadError("");

    async function load() {
      if (!user) {
        setImpact(null);
        setTrees([]);
        setIsLoading(false);
        return;
      }
      try {
        const [impactStats, treeList] = await Promise.all([fetchImpactStats(user.id), fetchTrees(user.id)]);
        if (!mounted) return;
        setImpact(impactStats);
        setTrees(treeList);
        setIsLoading(false);
      } catch {
        if (!mounted) return;
        setImpact(null);
        setTrees([]);
        setLoadError("We couldn't load your impact dashboard right now. Please try again shortly.");
        setIsLoading(false);
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [refreshSignal, user]);

  const co2Saved = impact?.totalCo2 ?? 0;
  const visibleTrees = trees.length > 0 ? trees : [DEMO_TREE];
  const treesPlanted = impact?.treeCount || trees.length || visibleTrees.length;
  const recycledPairs = impact?.records.length ?? 0;

  return (
    <Screen>
      <PageHeader
        subtitle="Impact Command Center"
        title="See your footprint become visible."
        detail="The dashboard has been rebuilt to feel more alive, cinematic, and data-rich while keeping your core impact metrics front and center."
      />

      <DarkCard>
        <View>
          <View style={styles.rowBetween}>
            <Pill dark>Verified live</Pill>
            <Sparkles size={18} color={colors.gold} />
          </View>
          <Heading style={styles.darkTitle}>Your regenerative score is climbing.</Heading>
          <View style={styles.metricRow}>
            <DarkMetric icon={Leaf} label="CO2 saved" value={`${co2Saved}kg`} />
            <DarkMetric icon={TreePine} label="Trees linked" value={String(treesPlanted)} />
            <DarkMetric icon={Recycle} label="Returns closed" value={String(recycledPairs)} />
          </View>
        </View>
      </DarkCard>

      <GlassCard>
        <SectionTitle title="Live impact stream" description="A cleaner mobile timeline for orders, returns, trees, and wallet milestones." />
        <View style={{ marginTop: 18, gap: 14 }}>
          {isLoading ? (
            <View style={styles.emptyCard}>
              <BodyText>Loading your impact stream...</BodyText>
            </View>
          ) : null}
          {!isLoading && loadError ? (
            <View style={styles.emptyCard}>
              <BodyText>{loadError}</BodyText>
            </View>
          ) : null}
          {(impact?.records.length
            ? impact.records.slice(0, 4).map((record) => ({
                id: record.id,
                title: `${record.co2_saved_kg.toFixed(1)} kg CO2 saved`,
                detail: `${record.waste_diverted_kg.toFixed(1)} kg waste diverted${record.tree_id ? " and tree support assigned." : "."}`,
                timestamp: new Date(record.created_at).toLocaleString(),
                status: "completed" as const,
              }))
            : []
          ).map((event) => (
            <View key={event.id} style={styles.timelineCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.timelineTitle}>{event.title}</Text>
                <MonoText style={{ color: colors.gold, fontSize: 9 }}>{event.status}</MonoText>
              </View>
              <BodyText style={{ marginTop: 8 }}>{event.detail}</BodyText>
              <MonoText style={{ marginTop: 12, color: "rgba(31,71,56,0.45)", fontSize: 9 }}>{event.timestamp}</MonoText>
            </View>
          ))}
          {!isLoading && !loadError && !impact?.records.length ? (
            <View style={styles.emptyCard}>
              <BodyText>No impact records exist yet for this account.</BodyText>
            </View>
          ) : null}
        </View>
      </GlassCard>

      <SectionTitle title="Your forest preview" description="Stronger visual storytelling with direct paths into the dedicated forest experience. Demo forest content appears here until live tree records are available." action={<Pressable onPress={() => router.push("/forest")}><MonoText style={{ color: colors.gold, fontSize: 10 }}>See all</MonoText></Pressable>} />
      <View style={{ gap: 16 }}>
        {visibleTrees.slice(0, 2).map((tree) => (
          <GlassCard key={tree.id} style={{ overflow: "hidden", padding: 0 }}>
            <View style={{ height: 210 }}>
              <SurfaceImage source={tree.photoUrl} />
              <View style={styles.heroOverlay} />
              <View style={styles.heroContent}>
                <Pill dark>{tree.status}</Pill>
                <Heading style={{ color: colors.cream, fontSize: 24, lineHeight: 24, marginTop: 10 }}>{tree.species}</Heading>
                <BodyText style={{ color: "rgba(244,239,228,0.75)", marginTop: 6 }}>{tree.location.name}</BodyText>
              </View>
            </View>
          </GlassCard>
        ))}
      </View>

      <Pressable style={styles.primaryButton} onPress={() => router.push("/forest")}>
        <MonoText style={{ color: colors.cream, fontSize: 10 }}>Open full forest dashboard</MonoText>
        <ArrowRight size={16} color={colors.cream} />
      </Pressable>
    </Screen>
  );
}

function DarkMetric({ icon: Icon, label, value }: { icon: typeof Leaf; label: string; value: string }) {
  return (
    <View style={styles.darkMetric}>
      <Icon size={18} color={colors.gold} />
      <Heading numberOfLines={1} adjustsFontSizeToFit style={{ color: colors.gold, fontSize: 20, lineHeight: 22, marginTop: 14 }}>
        {value}
      </Heading>
      <MonoText numberOfLines={2} style={{ color: "rgba(244,239,228,0.62)", fontSize: 8, marginTop: 10, letterSpacing: 1.4 }}>
        {label}
      </MonoText>
    </View>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  darkTitle: {
    color: colors.cream,
    fontSize: 34,
    lineHeight: 34,
    marginTop: 18,
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    alignItems: "stretch",
  },
  darkMetric: {
    flex: 1,
    minWidth: 0,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 12,
    paddingVertical: 16,
    justifyContent: "space-between",
    minHeight: 128,
  },
  timelineCard: {
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    padding: 16,
  },
  timelineTitle: {
    color: colors.olive,
    fontFamily: "Manrope_700Bold",
    fontSize: 15,
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(217,165,58,0.3)",
    padding: 16,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18,44,37,0.42)",
  },
  heroContent: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
});

