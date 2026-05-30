import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { CategoryCatalogCard } from "@features/catalog/components/catalog-cards";
import { BodyText, GlassCard, Heading, MonoText, Screen, SectionTitle } from "@shared/ui/primitives";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { fetchCatalog } from "@services/catalog.service";
import { getCataloguableProductTypes, getProductsForType } from "@features/catalog/catalog";
import type { Product } from "@core/types";
import { colors } from "@core/theme/theme";

type Filter = "All" | string;

export function CataloguesScreen() {
  const refreshSignal = useRefreshSignal();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const filterOpacity = useRef(new Animated.Value(0)).current;
  const filterTranslate = useRef(new Animated.Value(-8)).current;
  const pageOpacity = useRef(new Animated.Value(0)).current;
  const pageTranslate = useRef(new Animated.Value(18)).current;
  const filters: Filter[] = ["All", ...Array.from(new Set(products.map((product) => product.category).filter(Boolean))) as string[]];
  const catalogues = useMemo(() => getCataloguableProductTypes(products), [products]);

  useEffect(() => {
    let mounted = true;

    async function loadCatalog() {
      try {
        const catalog = await fetchCatalog();
        if (mounted) {
          setProducts(catalog);
          setLoadError("");
        }
      } catch {
        if (mounted) {
          setProducts([]);
          setLoadError("We couldn't load the live catalog right now. Please try again shortly.");
        }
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
    Animated.parallel([
      Animated.timing(filterOpacity, {
        toValue: showFilters ? 1 : 0,
        duration: showFilters ? 220 : 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(filterTranslate, {
        toValue: showFilters ? 0 : -8,
        duration: showFilters ? 220 : 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [filterOpacity, filterTranslate, showFilters]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(pageOpacity, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(pageTranslate, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [pageOpacity, pageTranslate]);

  const filteredCatalogues = useMemo(() => {
    return catalogues.filter((catalogue) => {
      const productsInCatalogue = getProductsForType(products, catalogue.label);
      if (productsInCatalogue.length === 0) return false;

      const categoryMatch = activeFilter === "All" || productsInCatalogue.some((product) => product.category === activeFilter);
      const queryMatch =
        query.trim().length === 0 ||
        catalogue.label.toLowerCase().includes(query.toLowerCase()) ||
        catalogue.title.toLowerCase().includes(query.toLowerCase()) ||
        catalogue.description.toLowerCase().includes(query.toLowerCase()) ||
        productsInCatalogue.some((product) => [product.name, product.description, product.category].join(" ").toLowerCase().includes(query.toLowerCase()));

      return categoryMatch && queryMatch;
    });
  }, [activeFilter, catalogues, products, query]);

  return (
    <Screen>
      <Animated.View style={{ opacity: pageOpacity, transform: [{ translateY: pageTranslate }] }}>
        <View style={styles.headerBlock}>
          <MonoText style={styles.headerEyebrow}>Catalogue Index</MonoText>
          <Heading style={styles.headerTitle}>Browse by catalogue.</Heading>
          <BodyText style={styles.headerDetail}>
            Explore the collection by product family first, then step into each catalogue for a cleaner discovery flow.
          </BodyText>
        </View>

        <GlassCard>
          <View style={styles.searchRow}>
            <Search size={15} color={colors.gold} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search wallets, bags, shoes..."
              placeholderTextColor="rgba(31,71,56,0.35)"
              style={styles.searchInput}
            />
            <Pressable onPress={() => setShowFilters((current) => !current)} style={[styles.filterToggleButton, showFilters && styles.filterToggleButtonActive]}>
              <SlidersHorizontal size={15} color={showFilters ? colors.cream : "rgba(31,71,56,0.45)"} />
            </Pressable>
          </View>

          <Animated.View
            style={[
            styles.filterAnimatedWrap,
              {
                opacity: filterOpacity,
                maxHeight: showFilters ? 200 : 0,
                transform: [{ translateY: filterTranslate }],
              },
            ]}
          >
            <View style={styles.filterWrap}>
              {filters.map((filter) => (
                <Pressable key={filter} onPress={() => setActiveFilter(filter)} style={[styles.filterPill, activeFilter === filter && styles.filterPillActive]}>
                  <BodyText style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>{filter}</BodyText>
                </Pressable>
              ))}
            </View>
          </Animated.View>
        </GlassCard>

        <SectionTitle title="All catalogues" description="Each card opens a dedicated catalogue page for that product family." />
        <View style={{ gap: 16 }}>
          {isLoading ? (
            <GlassCard>
              <ActivityIndicator color={colors.gold} />
              <BodyText style={{ marginTop: 8 }}>Preparing category catalogues...</BodyText>
            </GlassCard>
          ) : loadError ? (
            <GlassCard>
              <BodyText>{loadError}</BodyText>
            </GlassCard>
          ) : filteredCatalogues.length === 0 ? (
            <GlassCard>
              <BodyText>No catalogues matched your search right now.</BodyText>
            </GlassCard>
          ) : (
            filteredCatalogues.map((catalogue) => (
              <CategoryCatalogCard key={catalogue.slug} meta={catalogue} productCount={getProductsForType(products, catalogue.label).length} />
            ))
          )}
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginBottom: 20,
  },
  headerEyebrow: {
    color: colors.gold,
    fontSize: 10,
  },
  headerTitle: {
    fontSize: 40,
    lineHeight: 48,
    marginTop: 10,
    includeFontPadding: false,
  },
  headerDetail: {
    marginTop: 10,
    maxWidth: "100%",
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
  filterAnimatedWrap: {
    overflow: "hidden",
  },
  filterWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
    paddingBottom: 2,
  },
  filterToggleButton: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  filterToggleButtonActive: {
    backgroundColor: colors.olive,
  },
  filterPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.6)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
  },
  filterPillActive: {
    backgroundColor: colors.olive,
  },
  filterText: {
    color: colors.olive,
    fontSize: 10,
  },
  filterTextActive: {
    color: colors.cream,
  },
});
