import { ArrowRight, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { GlassCard, MonoText, Pill, SurfaceImage, BodyText, Heading } from "@shared/ui/primitives";
import type { Product } from "@core/types";
import type { ProductTypeMeta } from "@features/catalog/catalog";
import { colors } from "@core/theme/theme";

export function CategoryCatalogCard({ meta, productCount }: { meta: ProductTypeMeta; productCount: number }) {
  const router = useRouter();
  const { isCompact } = useResponsiveLayout();

  return (
    <Pressable onPress={() => router.push(`/catalogues/${meta.slug}`)}>
      <GlassCard style={{ overflow: "hidden", padding: 0 }}>
        <View style={{ height: 220 }}>
          <SurfaceImage source={meta.heroImage} />
          <View style={styles.overlay} />
          <View style={styles.overlayContent}>
            <View style={[styles.catalogueTopRow, isCompact && styles.catalogueTopRowCompact]}>
              <Pill dark>{meta.label}</Pill>
              <Text style={styles.catalogueCount}>
                {productCount} item{productCount === 1 ? "" : "s"}
              </Text>
            </View>
            <Heading style={styles.catalogueTitle}>{meta.title}</Heading>
            <BodyText style={styles.catalogueDescription}>{meta.description}</BodyText>
            <View style={styles.inlineRow}>
              <MonoText style={styles.inlineAction}>Open catalogue</MonoText>
              <ArrowRight color={colors.gold} size={14} />
            </View>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

export function ProductCatalogCard({
  product,
  index,
  imageOnly = false,
  dense = false,
}: {
  product: Product;
  index: number;
  imageOnly?: boolean;
  dense?: boolean;
}) {
  const router = useRouter();
  const { isCompact } = useResponsiveLayout();

  if (imageOnly) {
    return (
      <Pressable onPress={() => router.push(`/shop/${product.id}`)}>
        <GlassCard style={{ overflow: "hidden", padding: 0 }}>
          <View style={{ height: 280 }}>
            <SurfaceImage source={product.image} />
            <View style={styles.imageBadge}>
              <Text style={styles.imageBadgeText}>{String(index + 1).padStart(2, "0")}</Text>
            </View>
            <View style={styles.imageArrow}>
              <ArrowRight color={colors.gold} size={18} />
            </View>
          </View>
        </GlassCard>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={() => router.push(`/shop/${product.id}`)}>
      <GlassCard style={dense && styles.denseCard}>
        <View style={[styles.productRow, isCompact && styles.productRowCompact]}>
          <View style={[styles.productImageWrap, dense && styles.productImageWrapDense]}>
            <SurfaceImage source={product.image} />
            <View style={styles.imageBadge}>
              <Text style={styles.imageBadgeText}>{String(index + 1).padStart(2, "0")}</Text>
            </View>
          </View>
          <View style={styles.productCopy}>
            <View style={[styles.productTopRow, isCompact && styles.productTopRowCompact]}>
              <Pill>{product.category}</Pill>
              <View style={styles.inlineRow}>
                <Sparkles color={colors.gold} size={14} />
                <MonoText style={styles.ecoLuxe}>eco luxe</MonoText>
              </View>
            </View>
            <Heading style={[styles.productTitle, dense && styles.productTitleDense]}>{product.name}</Heading>
            <BodyText style={{ marginTop: dense ? 6 : 8 }} numberOfLines={dense ? 2 : isCompact ? 3 : 2}>
              {product.description}
            </BodyText>
            <View style={[styles.productTopRow, { marginTop: dense ? 10 : 14, alignItems: isCompact ? "flex-start" : "flex-end" }, isCompact && styles.productTopRowCompact]}>
              <MonoText style={styles.productMeta}>{product.co2Saved} kg CO2 saved</MonoText>
              <View style={styles.inlineRow}>
                <MonoText style={styles.inlineAction}>Open item</MonoText>
                <ArrowRight color={colors.gold} size={14} />
              </View>
            </View>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18,44,37,0.35)",
  },
  overlayContent: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
  },
  catalogueTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  catalogueTopRowCompact: {
    alignItems: "flex-start",
    flexWrap: "wrap",
  },
  catalogueCount: {
    color: "rgba(244,239,228,0.75)",
    fontSize: 10,
    fontFamily: "SpaceGrotesk_700Bold",
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  catalogueTitle: {
    color: colors.cream,
    fontSize: 28,
    lineHeight: 34,
    marginTop: 14,
    includeFontPadding: false,
  },
  catalogueDescription: {
    color: "rgba(244,239,228,0.75)",
    marginTop: 10,
    maxWidth: 260,
  },
  inlineRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  inlineAction: {
    color: colors.gold,
    fontSize: 10,
  },
  productRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
  },
  productRowCompact: {
    flexDirection: "column",
  },
  denseCard: {
    padding: 14,
  },
  productImageWrap: {
    width: 112,
    height: 112,
    borderRadius: 24,
    overflow: "hidden",
  },
  productImageWrapDense: {
    width: 88,
    height: 88,
    borderRadius: 20,
  },
  productTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    alignItems: "center",
  },
  productTopRowCompact: {
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  productCopy: {
    flex: 1,
    minWidth: 0,
  },
  ecoLuxe: {
    color: colors.gold,
    fontSize: 10,
  },
  productTitle: {
    fontSize: 24,
    lineHeight: 30,
    marginTop: 12,
    flexShrink: 1,
    includeFontPadding: false,
  },
  productTitleDense: {
    fontSize: 20,
    lineHeight: 26,
    marginTop: 10,
    includeFontPadding: false,
  },
  productMeta: {
    color: "rgba(31,71,56,0.45)",
    fontSize: 10,
  },
  imageBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  imageBadgeText: {
    color: colors.cloud,
    fontSize: 8,
    fontFamily: "SpaceGrotesk_700Bold",
    letterSpacing: 1.2,
  },
  imageArrow: {
    position: "absolute",
    right: 16,
    bottom: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.82)",
    alignItems: "center",
    justifyContent: "center",
  },
});

