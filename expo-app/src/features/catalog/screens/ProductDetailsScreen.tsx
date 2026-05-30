import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { ArrowLeft, BadgeCheck, Leaf, ShieldCheck, Sparkles } from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { useCart } from "@features/cart/context/CartContext";
import { fetchCatalog } from "@services/catalog.service";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import type { Product } from "@core/types";
import { BodyText, DarkCard, GlassCard, Heading, MonoText, Pill, Screen, SectionTitle, SecondaryButton, SurfaceImage } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const refreshSignal = useRefreshSignal();
  const { user } = useAuth();
  const { isCompact } = useResponsiveLayout();
  const { addItem, getQuantity, hasItem, isReady } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [purchaseMessage, setPurchaseMessage] = useState("");
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroScale = useRef(new Animated.Value(0.96)).current;
  const detailsOpacity = useRef(new Animated.Value(0)).current;
  const detailsTranslate = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    let mounted = true;
    async function loadProduct() {
      try {
        const catalog = await fetchCatalog();
        if (!mounted) return;
        setProducts(catalog);
        setLoadError("");
      } catch {
        if (!mounted) return;
        setProducts([]);
        setLoadError("We couldn't load this product right now. Please try again in a moment.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    void loadProduct();
    return () => {
      mounted = false;
    };
  }, [refreshSignal]);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(heroScale, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(detailsOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(detailsTranslate, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]).start();
  }, [detailsOpacity, detailsTranslate, heroOpacity, heroScale]);

  const product = products.find((entry) => entry.id === id) ?? null;
  const isInCart = product ? hasItem(product.id) : false;
  const cartQuantity = product ? getQuantity(product.id) : 0;

  if (isLoading) {
    return (
      <Screen>
        <GlassCard>
          <BodyText>Loading product from the shared catalog...</BodyText>
        </GlassCard>
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen>
        <SecondaryButton onPress={() => router.push("/shop")} style={{ alignSelf: "flex-start" }}>
          <ArrowLeft color={colors.olive} size={16} />
        </SecondaryButton>
        <GlassCard>
          <BodyText>{loadError}</BodyText>
        </GlassCard>
      </Screen>
    );
  }

  if (!product) {
    return (
      <Screen>
        <SecondaryButton onPress={() => router.push("/shop")} style={{ alignSelf: "flex-start" }}>
          <ArrowLeft color={colors.olive} size={16} />
        </SecondaryButton>
        <GlassCard>
          <BodyText>This product was not found in the shared website catalog.</BodyText>
        </GlassCard>
      </Screen>
    );
  }

  const resolvedProduct = product;

  function handleAddToCart() {
    if (!user) {
      setPurchaseMessage("Sign in first so your cart and checkout stay linked to the shared website account.");
      return;
    }
    addItem(resolvedProduct, 1);
    setPurchaseMessage(isInCart ? `${resolvedProduct.name} quantity updated in your cart.` : `${resolvedProduct.name} added to cart.`);
  }

  function handleCheckoutShortcut() {
    if (!user) {
      setPurchaseMessage("Sign in first so your cart and checkout stay linked to the same account.");
      return;
    }
    if (!isInCart) addItem(resolvedProduct, 1);
    router.push("/cart");
  }

  return (
    <Screen>
      <SecondaryButton onPress={() => router.push("/shop")} style={{ alignSelf: "flex-start" }}>
        <ArrowLeft color={colors.olive} size={16} />
      </SecondaryButton>

      <Animated.View
        style={{
          opacity: heroOpacity,
          transform: [{ scale: heroScale }],
        }}
      >
        <GlassCard style={{ overflow: "hidden", padding: 0 }}>
          <View style={styles.heroFrame}>
            <SurfaceImage source={resolvedProduct.image} />
            <View style={styles.heroOverlay} />
            <View style={styles.heroPillWrap}>
              <Pill dark>{resolvedProduct.category}</Pill>
            </View>
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View
        style={{
          opacity: detailsOpacity,
          transform: [{ translateY: detailsTranslate }],
        }}
      >
        <GlassCard>
          <View style={{ gap: 16 }}>
            <View style={styles.headerRow}>
              <View style={styles.headerCopy}>
                <Heading style={styles.productTitle}>{resolvedProduct.name}</Heading>
                <BodyText style={styles.productSubtitle}>{resolvedProduct.description}</BodyText>
              </View>
              <View style={styles.heroStatusPill}>
                <MonoText style={{ color: colors.olive, fontSize: 9 }}>Live item</MonoText>
              </View>
            </View>

            <DarkCard>
              <View style={styles.metricRow}>
                <DarkMetric label="CO2 saved" value={`${resolvedProduct.co2Saved}kg`} />
                <DarkMetric label="Waste saved" value={`${resolvedProduct.wasteSavedKg}kg`} />
              </View>
            </DarkCard>
          </View>
        </GlassCard>
      </Animated.View>

      <GlassCard>
        <View style={{ gap: 18 }}>
          <SectionTitle title="Craft story" description="A cleaner reading surface for the full product narrative, material intent, and impact context." />
          <BodyText style={styles.storyText}>{resolvedProduct.description}</BodyText>
          <View style={[styles.row, isCompact && styles.stack]}>
            <InfoCard label="Category" value={resolvedProduct.category} />
            <InfoCard label="Impact profile" value={`${resolvedProduct.co2Saved} kg CO2 and ${resolvedProduct.wasteSavedKg} kg waste saved`} />
          </View>
        </View>
      </GlassCard>

      <GlassCard>
        <SectionTitle title="Material composition" description="Premium tactility, reclaimed inputs, and lifecycle-ready construction." />
        <View style={{ gap: 12, marginTop: 16 }}>
          {resolvedProduct.materials.map((material) => (
            <View key={material} style={styles.listItem}>
              <Leaf size={16} color={colors.gold} />
              <BodyText style={{ flex: 1 }}>{material}</BodyText>
            </View>
          ))}
        </View>
      </GlassCard>

      <GlassCard>
        <SectionTitle title="Why it feels premium" description="Feature storytelling translated from the website into mobile-first cards." />
        <View style={{ gap: 12, marginTop: 16 }}>
          {resolvedProduct.highlights.map((highlight, index) => {
            const icons = [Sparkles, ShieldCheck, BadgeCheck];
            const Icon = icons[index % icons.length];
            return (
              <View key={highlight} style={styles.highlightCard}>
                <View style={styles.highlightIcon}>
                  <Icon size={16} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <BodyText style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>{highlight}</BodyText>
                  <BodyText style={{ marginTop: 4 }}>Designed to make the app feel more editorial and trustworthy, not template-driven.</BodyText>
                </View>
              </View>
            );
          })}
        </View>
      </GlassCard>

      <View style={[styles.row, isCompact && styles.stack]}>
        <Pressable disabled={!isReady} style={[styles.secondaryButton, !isReady && { opacity: 0.6 }, isCompact && { flex: 0, width: "100%" }]} onPress={handleAddToCart}>
          <MonoText style={{ color: colors.olive, fontSize: 10 }}>{!isReady ? "Preparing..." : isInCart ? `Add another (${cartQuantity})` : "Add to cart"}</MonoText>
        </Pressable>
        <Pressable disabled={!isReady} style={[styles.primaryButton, !isReady && { opacity: 0.6 }, isCompact && { flex: 0, width: "100%" }]} onPress={handleCheckoutShortcut}>
          <MonoText style={{ color: colors.cream, fontSize: 10 }}>{!isReady ? "Preparing..." : isInCart ? "View cart" : "Checkout"}</MonoText>
        </Pressable>
      </View>

      {purchaseMessage ? (
        <GlassCard>
          <BodyText>{purchaseMessage}</BodyText>
        </GlassCard>
      ) : null}
    </Screen>
  );
}

function DarkMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.darkMetric}>
      <MonoText style={styles.metricLabel}>{label}</MonoText>
      <Heading style={styles.metricValue}>{value}</Heading>
    </View>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoCard}>
      <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 9 }}>{label}</MonoText>
      <BodyText style={{ color: colors.olive, marginTop: 8 }}>{value}</BodyText>
    </View>
  );
}

const styles = StyleSheet.create({
  heroFrame: {
    height: 360,
    position: "relative",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18,44,37,0.16)",
  },
  heroPillWrap: {
    position: "absolute",
    left: 16,
    top: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
    flexWrap: "wrap",
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  heroStatusPill: {
    borderRadius: 999,
    backgroundColor: "rgba(31,71,56,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  productTitle: {
    fontSize: 30,
    lineHeight: 38,
    includeFontPadding: false,
  },
  productSubtitle: {
    marginTop: 10,
    color: "rgba(31,71,56,0.72)",
  },
  metricRow: {
    flexDirection: "row",
    gap: 8,
  },
  darkMetric: {
    flex: 1,
    minWidth: 0,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  metricLabel: {
    color: "rgba(244,239,228,0.55)",
    fontSize: 8,
  },
  metricValue: {
    color: colors.gold,
    fontSize: 16,
    lineHeight: 18,
    marginTop: 8,
  },
  storyText: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 16,
    color: "rgba(31,71,56,0.82)",
  },
  row: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  stack: {
    flexDirection: "column",
  },
  infoCard: {
    flex: 1,
    minWidth: 0,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
  },
  highlightCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.55)",
    padding: 14,
  },
  highlightIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(31,71,56,0.08)",
  },
  primaryButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.olive,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
});
