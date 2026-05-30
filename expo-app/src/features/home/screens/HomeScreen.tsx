import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowRight, Leaf, ShoppingBag, Sparkles, Trees, Wallet } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { FEATURE_CARDS, USER_DATA } from "@core/constants/content";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { fetchCatalog } from "@services/catalog.service";
import { fetchImpactStats } from "@services/impact.service";
import { fetchOrders } from "@services/orders.service";
import type { ImpactStats, OrderSummary, Product } from "@core/types";
import { BodyText, DarkCard, GlassCard, Heading, MetricTile, MonoText, PageHeader, Pill, Screen, SectionTitle, SurfaceImage } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

const FEATURE_CARD_IMAGES = [
  "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
  "https://unsplash.com/photos/irtw-3-hh6Y/download?force=true&w=1200",
  "https://unsplash.com/photos/0yRcGGxTeTk/download?force=true&w=1200",
];

export function HomeScreen() {
  const router = useRouter();
  const { profile, user } = useAuth();
  const { isCompact } = useResponsiveLayout();
  const refreshSignal = useRefreshSignal();
  const firstName = (profile?.name || user?.user_metadata?.name || USER_DATA.name).split(" ")[0];
  const [products, setProducts] = useState<Product[]>([]);
  const [impact, setImpact] = useState<ImpactStats | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);

  const heroMetricOpacity = useRef(new Animated.Value(0)).current;
  const heroMetricTranslate = useRef(new Animated.Value(18)).current;
  const heroGalleryOpacity = useRef(new Animated.Value(0)).current;
  const heroGalleryTranslate = useRef(new Animated.Value(20)).current;
  const featureOpacity = useRef(new Animated.Value(0)).current;
  const featureTranslate = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    let mounted = true;

    async function load() {
      const [catalog, orderList, impactStats] = await Promise.all([
        fetchCatalog(),
        user ? fetchOrders(user.id) : Promise.resolve([]),
        user ? fetchImpactStats(user.id) : Promise.resolve(null),
      ]);

      if (!mounted) return;
      setProducts(catalog);
      setOrders(orderList);
      setImpact(impactStats);
      setIsLoadingCatalog(false);
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [refreshSignal, user]);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(heroMetricOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(heroMetricTranslate, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(heroGalleryOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(heroGalleryTranslate, {
          toValue: 0,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(featureOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(featureTranslate, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]).start();
  }, [featureOpacity, featureTranslate, heroGalleryOpacity, heroGalleryTranslate, heroMetricOpacity, heroMetricTranslate]);

  const nextOrder = orders[0] ?? null;
  const treesValue = impact?.treeCount ?? 0;
  const co2Value = impact?.totalCo2 ?? 0;
  const creditsValue = Math.round((impact?.credits ?? 0) * 1000);
  const heroProducts = products.slice(0, 4);
  const liveTimeline =
    impact?.records?.slice(0, 3).map((record) => ({
      id: record.id,
      title: `${record.co2_saved_kg.toFixed(1)} kg CO2 saved`,
      detail: `${record.waste_diverted_kg.toFixed(1)} kg waste diverted${record.tree_id ? " with tree assignment." : "."}`,
      timestamp: new Date(record.created_at).toLocaleString(),
      status: "completed",
    })) ?? [];

  return (
    <Screen>
      <PageHeader
        subtitle="Member Landing"
        title={`Welcome back, ${firstName}.`}
        detail="Your circular wardrobe, impact ledger, rewards wallet, and forest footprint now live together in one premium mobile experience."
      />

      <DarkCard>
        <View style={{ gap: 20 }}>
          <View style={styles.rowBetween}>
            <Pill dark>Live craft intelligence</Pill>
            <Sparkles size={18} color={colors.gold} />
          </View>
          <View>
            <Heading style={{ color: colors.cream, fontSize: 34, lineHeight: 42 }}>
              Website-grade storytelling,
              {"\n"}
              <Text style={{ color: colors.gold }}>rebuilt for the app.</Text>
            </Heading>
            <BodyText style={{ color: "rgba(244,239,228,0.72)", marginTop: 12 }}>
              Discover new drops, inspect your reforestation portfolio, return old pieces, and unlock luxury rewards through one cinematic member flow.
            </BodyText>
          </View>

          <Animated.View
            style={[
              styles.metricRow,
              {
                opacity: heroMetricOpacity,
                transform: [{ translateY: heroMetricTranslate }],
              },
            ]}
          >
            <MetricBox label="CO2 saved" value={`${co2Value.toFixed(1)}kg`} />
            <MetricBox label="Trees" value={String(treesValue)} />
            <MetricBox label="Points" value={creditsValue.toLocaleString()} />
          </Animated.View>

          <View style={[styles.row, isCompact && styles.stack]}>
            <ActionCard title="Shop Now" icon={ShoppingBag} onPress={() => router.push("/shop")} primary />
            <ActionCard title="View Impact" icon={Leaf} onPress={() => router.push("/impact")} />
          </View>

          <Animated.View
            style={[
              styles.heroGalleryGrid,
              {
                opacity: heroGalleryOpacity,
                transform: [{ translateY: heroGalleryTranslate }],
              },
            ]}
          >
            {heroProducts.map((product, index) => (
              <HeroProductCard
                key={product.id}
                product={product}
                index={index}
                onPress={() => router.push(`/shop/${product.id}`)}
              />
            ))}
          </Animated.View>
        </View>
      </DarkCard>

      <View style={[styles.row, isCompact && styles.stack]}>
        <MetricTile label="Material Rescue" value={`${(impact?.totalWaste ?? 0).toFixed(1)} kg`} detail="Recovered through circular returns and design reuse." />
        <MetricTile label="Reward Wallet" value={`${creditsValue.toLocaleString()} pts`} detail="Ready for rewards, repairs, or forest expansion." />
      </View>

      <SectionTitle
        title="What the app now does"
        description="A tighter, richer member journey with more premium motion and better wayfinding."
      />
      <Animated.View
        style={{
          gap: 16,
          opacity: featureOpacity,
          transform: [{ translateY: featureTranslate }],
        }}
      >
        {FEATURE_CARDS.map((card, index) => (
          <FeatureShowcaseCard key={card.title} card={card} image={FEATURE_CARD_IMAGES[index % FEATURE_CARD_IMAGES.length]} compact={isCompact} />
        ))}
      </Animated.View>

      <GlassCard>
        <SectionTitle
          title="Today on your ledger"
          description="A live-look at craft, impact, and loyalty events tied to your profile."
          action={
            <Pressable onPress={() => router.push("/notifications")}>
              <MonoText style={{ color: colors.gold, fontSize: 10 }}>Open feed</MonoText>
            </Pressable>
          }
        />
        <View style={{ marginTop: 18, gap: 14 }}>
          {liveTimeline.map((event, index) => (
            <Animated.View
              key={event.id}
              style={{
                opacity: featureOpacity,
                transform: [
                  {
                    translateY: featureTranslate.interpolate({
                      inputRange: [0, 24],
                      outputRange: [0, 24 + index * 4],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.timelineCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.timelineTitle}>{event.title}</Text>
                  <MonoText style={{ color: colors.gold, fontSize: 9 }}>{event.status}</MonoText>
                </View>
                <BodyText style={{ marginTop: 8 }}>{event.detail}</BodyText>
                <MonoText style={{ marginTop: 10, color: "rgba(31,71,56,0.45)", fontSize: 9 }}>{event.timestamp}</MonoText>
              </View>
            </Animated.View>
          ))}
          {liveTimeline.length === 0 ? (
            <View style={styles.emptyCard}>
              <BodyText>No live impact activity yet. Once orders are created in the shared system, your timeline will populate here.</BodyText>
            </View>
          ) : null}
        </View>
      </GlassCard>

      <View style={[styles.row, isCompact && styles.stack]}>
        <Pressable style={[{ flex: 1 }, isCompact && { width: "100%", flex: 0 }]} onPress={() => router.push("/orders")}>
          <GlassCard>
            <Wallet size={18} color={colors.gold} />
            <Heading style={{ fontSize: 24, lineHeight: 24, marginTop: 14 }}>Order radar</Heading>
            <BodyText style={{ marginTop: 8 }}>
              {nextOrder
                ? `${nextOrder.id} reaches you by ${new Date(nextOrder.eta).toLocaleDateString()}.`
                : "Your shared order history will appear here once you place orders from the website or app."}
            </BodyText>
            <View style={[styles.inlineRow, { marginTop: 14 }]}>
              <MonoText style={{ color: colors.olive, fontSize: 10 }}>View orders</MonoText>
              <ArrowRight size={14} color={colors.olive} />
            </View>
          </GlassCard>
        </Pressable>
        <Pressable style={[{ flex: 1 }, isCompact && { width: "100%", flex: 0 }]} onPress={() => router.push("/forest")}>
          <GlassCard>
            <Trees size={18} color={colors.gold} />
            <Heading style={{ fontSize: 24, lineHeight: 24, marginTop: 14 }}>Forest mode</Heading>
            <BodyText style={{ marginTop: 8 }}>Walk through your planted zones, health status, and seasonal stories.</BodyText>
            <View style={[styles.inlineRow, { marginTop: 14 }]}>
              <MonoText style={{ color: colors.olive, fontSize: 10 }}>Open forest</MonoText>
              <ArrowRight size={14} color={colors.olive} />
            </View>
          </GlassCard>
        </Pressable>
      </View>

      <SectionTitle title="Current collection pulse" description="A more editorial storefront inspired by the website collection language." />
      <View style={{ gap: 16 }}>
        {products.slice(0, 3).map((product) => (
          <Pressable key={product.id} onPress={() => router.push(`/shop/${product.id}`)}>
            <GlassCard>
              <View style={styles.productRow}>
                <View style={styles.productThumb}>
                  <SurfaceImage source={product.image} />
                </View>
                <View style={styles.flexCopy}>
                  <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 10 }}>{product.category}</MonoText>
                  <Heading style={{ fontSize: 22, lineHeight: 24, marginTop: 8 }}>{product.name}</Heading>
                  <BodyText style={{ marginTop: 8 }} numberOfLines={2}>
                    {product.description}
                  </BodyText>
                </View>
                <ArrowRight size={18} color={colors.gold} />
              </View>
            </GlassCard>
          </Pressable>
        ))}
        {!isLoadingCatalog && products.length === 0 ? (
          <GlassCard>
            <BodyText>No products were found in the shared catalog yet.</BodyText>
          </GlassCard>
        ) : null}
      </View>
    </Screen>
  );
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricBox}>
      <MonoText style={styles.metricLabel}>{label}</MonoText>
      <Heading style={styles.metricValue}>{value}</Heading>
    </View>
  );
}

function HeroProductCard({
  product,
  index,
  onPress,
}: {
  product: Product;
  index: number;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.heroProductCard, pressed && styles.cardPressed]}>
      <SurfaceImage source={product.image} />
      <View style={styles.heroProductOverlay} />
      <View style={styles.heroProductContent}>
        <MonoText style={styles.heroProductIndex}>{String(index + 1).padStart(2, "0")}</MonoText>
        <Heading style={styles.heroProductTitle} numberOfLines={2}>
          {product.name}
        </Heading>
      </View>
    </Pressable>
  );
}

function FeatureShowcaseCard({
  card,
  image,
  compact,
}: {
  card: (typeof FEATURE_CARDS)[number];
  image: string;
  compact: boolean;
}) {
  return (
    <GlassCard>
      <View style={[styles.featureCardRow, compact && styles.featureCardStack]}>
        <View style={[styles.featureImageWrap, compact && { width: "100%", height: 160 }]}>
          <SurfaceImage source={image} />
          <View style={styles.featureImageOverlay} />
          <View style={styles.featureImageBadge}>
            <MonoText style={{ color: colors.cream, fontSize: 9 }}>{card.eyebrow}</MonoText>
          </View>
        </View>
        <View style={styles.featureCopy}>
          <View style={styles.featureTopRow}>
            <MonoText style={{ color: colors.gold, fontSize: 10 }}>{card.eyebrow}</MonoText>
            <Pill>{card.metric}</Pill>
          </View>
          <Heading style={styles.featureTitle}>{card.title}</Heading>
          <BodyText style={styles.featureDescription}>{card.description}</BodyText>
        </View>
      </View>
    </GlassCard>
  );
}

function ActionCard({
  title,
  icon: Icon,
  onPress,
  primary = false,
}: {
  title: string;
  icon: typeof ShoppingBag;
  onPress: () => void;
  primary?: boolean;
}) {
  const { isCompact } = useResponsiveLayout();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ flex: 1 }, isCompact && { flex: 0, width: "100%" }, pressed && styles.cardPressed]}>
      <View style={[styles.actionButton, !primary && styles.secondaryActionButton]}>
        <Icon size={16} color={primary ? colors.cream : colors.gold} />
        <MonoText style={[styles.actionButtonText, !primary && { color: colors.cream }]}>{title}</MonoText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  inlineRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  flexCopy: {
    flex: 1,
    minWidth: 0,
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "stretch",
  },
  metricBox: {
    flex: 1,
    minWidth: 0,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 14,
    justifyContent: "space-between",
  },
  metricLabel: {
    color: "rgba(244,239,228,0.5)",
    fontSize: 8,
  },
  metricValue: {
    color: colors.gold,
    fontSize: 21,
    lineHeight: 24,
    marginTop: 10,
  },
  actionButton: {
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: colors.olive,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  secondaryActionButton: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  actionButtonText: {
    color: colors.cream,
    fontSize: 10,
  },
  heroGalleryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  heroProductCard: {
    width: "48%",
    height: 118,
    borderRadius: 22,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  heroProductOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(12,26,21,0.22)",
  },
  heroProductContent: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    gap: 6,
  },
  heroProductIndex: {
    color: "rgba(244,239,228,0.8)",
    fontSize: 8,
  },
  heroProductTitle: {
    color: colors.cream,
    fontSize: 16,
    lineHeight: 18,
  },
  featureCardRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  featureCardStack: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  featureImageWrap: {
    width: 132,
    height: 148,
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "rgba(31,71,56,0.08)",
    flexShrink: 0,
  },
  featureImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18,44,37,0.16)",
  },
  featureImageBadge: {
    position: "absolute",
    left: 12,
    top: 12,
    borderRadius: 999,
    backgroundColor: "rgba(18,44,37,0.72)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "center",
    alignSelf: "flex-start",
  },
  featureCopy: {
    flex: 1,
    minWidth: 0,
    justifyContent: "space-between",
    gap: 10,
  },
  featureTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  featureTitle: {
    fontSize: 24,
    lineHeight: 28,
    marginTop: 2,
  },
  featureDescription: {
    marginTop: 2,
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
    marginRight: 8,
    includeFontPadding: false,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(217,165,58,0.3)",
    padding: 16,
  },
  productRow: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    minWidth: 0,
  },
  productThumb: {
    width: 88,
    height: 88,
    borderRadius: 22,
    overflow: "hidden",
  },
  stack: {
    flexDirection: "column",
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
});
