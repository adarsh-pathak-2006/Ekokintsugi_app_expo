import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { ProductCatalogCard } from "@features/catalog/components/catalog-cards";
import { BodyText, GlassCard, PageHeader, Screen, SectionTitle } from "@shared/ui/primitives";
import { useRefreshSignal } from "@shared/hooks/useRefreshSignal";
import { fetchCatalog } from "@services/catalog.service";
import type { Product } from "@core/types";
import { colors } from "@core/theme/theme";

type Filter = "All" | string;

export function ShopScreen() {
  const refreshSignal = useRefreshSignal();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const filterOpacity = useRef(new Animated.Value(0)).current;
  const filterTranslate = useRef(new Animated.Value(-8)).current;
  const filters: Filter[] = ["All", ...Array.from(new Set(products.map((product) => product.category).filter(Boolean))) as string[]];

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

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch = activeFilter === "All" || product.category === activeFilter;
      const queryMatch = product.name.toLowerCase().includes(query.toLowerCase()) || product.description.toLowerCase().includes(query.toLowerCase());
      return categoryMatch && queryMatch;
    });
  }, [activeFilter, products, query]);

  return (
    <Screen>
      <PageHeader
        subtitle="Collection Studio"
        title="Shop the circular collection."
        detail="The catalog now feels more like the website: richer imagery, clearer product storytelling, and faster browsing."
      />

      <GlassCard>
        <View style={styles.searchRow}>
          <Search size={15} color={colors.gold} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search footwear, bags, wallets..."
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
              <PillButton key={filter} active={activeFilter === filter} label={filter} onPress={() => setActiveFilter(filter)} />
            ))}
          </View>
        </Animated.View>
      </GlassCard>

      <SectionTitle title="Current collection pulse" description="A more editorial storefront inspired by the website collection language." />
      <View style={{ gap: 12 }}>
        {isLoading ? (
          <GlassCard>
            <ActivityIndicator color={colors.gold} />
            <BodyText style={{ marginTop: 8 }}>Loading live catalog from Supabase...</BodyText>
          </GlassCard>
        ) : loadError ? (
          <GlassCard>
            <BodyText>{loadError}</BodyText>
          </GlassCard>
        ) : filteredProducts.length === 0 ? (
          <GlassCard>
            <BodyText>No products are available in the shared catalog yet.</BodyText>
          </GlassCard>
        ) : (
          filteredProducts.map((product, index) => <ProductCatalogCard key={product.id} product={product} index={index} dense />)
        )}
      </View>
    </Screen>
  );
}

function PillButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.filterPill, active && styles.filterPillActive]}>
      <BodyText style={[styles.filterText, active && styles.filterTextActive]}>{label}</BodyText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
