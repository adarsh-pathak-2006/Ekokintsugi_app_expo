import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, TextInput, View } from "react-native";
import { ArrowLeft, Search } from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CategoryCatalogCard, ProductCatalogCard } from "@features/catalog/components/catalog-cards";
import { BodyText, GlassCard, Heading, MonoText, Pill, Screen, SectionTitle, SecondaryButton, SurfaceImage } from "@shared/ui/primitives";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { PRODUCT_TYPE_META, getCataloguableProductTypes, getProductTypeFromSlug, getProductTypeMeta, getProductsForType } from "@features/catalog/catalog";
import { fetchCatalog } from "@services/catalog.service";
import type { Product } from "@core/types";
import { colors } from "@core/theme/theme";

export function CategoryCatalogScreen() {
  const { catalogueSlug } = useLocalSearchParams<{ catalogueSlug: string }>();
  const router = useRouter();
  const refreshSignal = useRefreshSignal();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroScale = useRef(new Animated.Value(0.97)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslate = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    let mounted = true;
    async function loadCatalog() {
      try {
        const catalog = await fetchCatalog();
        if (!mounted) return;
        setProducts(catalog);
        setLoadError("");
      } catch {
        if (!mounted) return;
        setProducts([]);
        setLoadError("We couldn't load this catalogue right now. Please try again in a moment.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    void loadCatalog();
    return () => {
      mounted = false;
    };
  }, [refreshSignal]);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(heroScale, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(contentTranslate, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]).start();
  }, [contentOpacity, contentTranslate, heroOpacity, heroScale]);

  const productType = getProductTypeFromSlug(catalogueSlug);
  const meta = productType ? getProductTypeMeta(productType) : null;
  const categoryProducts = productType ? getProductsForType(products, productType) : [];
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return categoryProducts;

    return categoryProducts.filter((product) => {
      const haystack = [product.name, product.description, product.category, product.productType].join(" ").toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [categoryProducts, query]);

  const relatedCatalogues = getCataloguableProductTypes(products).filter((entry) => entry.label !== productType);
  const totalCo2 = filteredProducts.reduce((sum, product) => sum + product.co2Saved, 0);

  if (!meta || !productType) {
    return (
      <Screen>
        <SecondaryButton onPress={() => router.push("/catalogues")} style={{ alignSelf: "flex-start" }}>
          <ArrowLeft color={colors.olive} size={16} />
        </SecondaryButton>
        <GlassCard>
          <BodyText>This catalogue does not exist. Choose one of the live catalogues from the collection page.</BodyText>
        </GlassCard>
        <View style={{ gap: 16 }}>
          {PRODUCT_TYPE_META.map((entry) => (
            <CategoryCatalogCard key={entry.slug} meta={entry} productCount={getProductsForType(products, entry.label).length} />
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <SecondaryButton onPress={() => router.push("/catalogues")} style={{ alignSelf: "flex-start" }}>
        <ArrowLeft color={colors.olive} size={16} />
      </SecondaryButton>

      <Animated.View
        style={{
          opacity: heroOpacity,
          transform: [{ scale: heroScale }],
        }}
      >
        <View style={styles.headerBlock}>
          <MonoText style={styles.headerEyebrow}>Category Catalogue</MonoText>
          <Heading style={styles.headerTitle}>{meta.title}</Heading>
          <BodyText style={styles.headerDetail}>
            A focused catalogue view for one product family, built with the same premium motion, spacing, and responsive behavior as the main storefront.
          </BodyText>
        </View>

        <GlassCard style={{ overflow: "hidden", padding: 0 }}>
          <View style={{ height: 240 }}>
            <SurfaceImage source={meta.heroImage} />
            <View style={styles.heroOverlay} />
            <View style={styles.heroContent}>
              <View style={styles.heroTop}>
                <Pill dark>{meta.label}</Pill>
                <MonoText style={styles.heroMeta}>
                  {categoryProducts.length} piece{categoryProducts.length === 1 ? "" : "s"}
                </MonoText>
              </View>
              <Heading style={styles.heroTitle}>{meta.description}</Heading>
            </View>
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View
        style={{
          opacity: contentOpacity,
          transform: [{ translateY: contentTranslate }],
        }}
      >
        <GlassCard>
          <View style={styles.searchRow}>
            <Search size={15} color={colors.gold} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={`Search inside ${meta.label.toLowerCase()}...`}
              placeholderTextColor="rgba(31,71,56,0.35)"
              style={styles.searchInput}
            />
          </View>
          <View style={styles.metricRow}>
            <MetricCard label="Items" value={String(filteredProducts.length)} />
            <MetricCard label="CO2 Profile" value={`${totalCo2.toFixed(1)} kg`} />
            <MetricCard label="Collection Tags" value={String(new Set(categoryProducts.map((product) => product.category)).size)} />
          </View>
        </GlassCard>

        <SectionTitle title={`${meta.label} products`} description="Every product stays clickable, responsive, and visually aligned with the existing shop experience." />
        <View style={{ gap: 16 }}>
          {isLoading ? (
            <GlassCard>
              <ActivityIndicator color={colors.gold} />
              <BodyText style={{ marginTop: 8 }}>Loading live catalogue from Supabase...</BodyText>
            </GlassCard>
          ) : loadError ? (
            <GlassCard>
              <BodyText>{loadError}</BodyText>
            </GlassCard>
          ) : filteredProducts.length === 0 ? (
            <GlassCard>
              <BodyText>No products match this catalogue right now. Try another category or clear your search.</BodyText>
            </GlassCard>
          ) : (
            filteredProducts.map((product, index) => <ProductCatalogCard key={product.id} product={product} index={index} imageOnly />)
          )}
        </View>

        {relatedCatalogues.length > 0 ? (
          <>
            <SectionTitle title="Explore other catalogues" description="Quick jumps into adjacent product families without losing the current collection language." />
            <View style={{ gap: 16 }}>
              {relatedCatalogues.map((entry) => (
                <CategoryCatalogCard key={entry.slug} meta={entry} productCount={getProductsForType(products, entry.label).length} />
              ))}
            </View>
          </>
        ) : null}
      </Animated.View>
    </Screen>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <MonoText style={styles.metricLabel}>{label}</MonoText>
      <Heading style={styles.metricValue}>{value}</Heading>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginBottom: 18,
  },
  headerEyebrow: {
    color: colors.gold,
    fontSize: 10,
  },
  headerTitle: {
    fontSize: 38,
    lineHeight: 46,
    marginTop: 10,
    includeFontPadding: false,
  },
  headerDetail: {
    marginTop: 10,
    maxWidth: "100%",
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
    padding: 20,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
  },
  heroMeta: {
    color: "rgba(244,239,228,0.75)",
    fontSize: 10,
  },
  heroTitle: {
    color: colors.cream,
    fontSize: 30,
    lineHeight: 38,
    marginTop: 14,
    includeFontPadding: false,
  },
  searchRow: {
    minHeight: 38,
    maxWidth: 420,
    alignSelf: "flex-start",
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.48)",
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  searchInput: {
    flex: 1,
    color: colors.ink,
    fontFamily: "Manrope_500Medium",
    fontSize: 12,
    paddingVertical: 0,
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  metricCard: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.75)",
    padding: 14,
  },
  metricLabel: {
    color: "rgba(31,71,56,0.45)",
    fontSize: 9,
  },
  metricValue: {
    fontSize: 22,
    lineHeight: 24,
    marginTop: 8,
  },
});
