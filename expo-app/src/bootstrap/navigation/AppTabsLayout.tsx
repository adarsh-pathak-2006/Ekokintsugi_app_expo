import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Bell, Menu, ShoppingCart } from "lucide-react-native";
import { Tabs, usePathname, useRouter } from "expo-router";
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { QUICK_ACTION_ROUTES, APP_TAB_ROUTES } from "./route-config";
import { useAndroidBackNavigation } from "./useAndroidBackNavigation";
import { useCart } from "@features/cart/context/CartContext";
import { colors, gradients, shadows } from "@core/theme/theme";

const APP_LOGO = require("../../../assets/brand/logo_eko.png");

function AppHeader() {
  const { itemCount } = useCart();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslate = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(headerTranslate, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [headerOpacity, headerTranslate]);

  return (
    <Animated.View style={[styles.headerWrap, { paddingTop: Math.max(insets.top, Platform.OS === "android" ? 12 : 6), opacity: headerOpacity, transform: [{ translateY: headerTranslate }] }]}>
      <LinearGradient colors={gradients.darkCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
        <View style={[styles.headerSlot, styles.headerSlotStart]}>
          <Pressable onPress={() => router.push(QUICK_ACTION_ROUTES.settings)} style={styles.iconButton}>
            <Menu color={colors.cream} size={20} />
          </Pressable>
        </View>

        <Pressable onPress={() => router.push("/")} style={[styles.headerSlot, styles.logoWrap]}>
          <Image source={APP_LOGO} style={styles.logoImage} resizeMode="contain" />
        </Pressable>

        <View style={[styles.headerSlot, styles.headerSlotEnd, styles.headerActions]}>
          <Pressable onPress={() => router.push(QUICK_ACTION_ROUTES.cart)} style={styles.iconButton}>
            <ShoppingCart color={colors.cream} size={20} />
            {itemCount > 0 ? (
              <View style={styles.cartBadge}>
                <Animated.Text style={styles.cartBadgeText}>{itemCount}</Animated.Text>
              </View>
            ) : null}
          </Pressable>
          <Pressable onPress={() => router.push(QUICK_ACTION_ROUTES.notifications)} style={styles.iconButton}>
            <Bell color={colors.cream} size={20} />
            <View style={styles.dot} />
          </Pressable>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

export function AppTabsLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabBarOpacity = useRef(new Animated.Value(0)).current;
  const tabBarTranslate = useRef(new Animated.Value(18)).current;
  const transitionOpacity = useRef(new Animated.Value(0)).current;
  const transitionScale = useRef(new Animated.Value(0.94)).current;
  const logoPulse = useRef(new Animated.Value(0)).current;
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionStartRef = useRef(0);
  const lastPathnameRef = useRef(pathname);
  const [transitionVisible, setTransitionVisible] = useState(false);

  useAndroidBackNavigation();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(tabBarOpacity, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(tabBarTranslate, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [tabBarOpacity, tabBarTranslate]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(logoPulse, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoPulse, {
          toValue: 0,
          duration: 520,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );

    pulseLoop.start();

    return () => {
      pulseLoop.stop();
    };
  }, [logoPulse]);

  useEffect(() => {
    if (lastPathnameRef.current === pathname) {
      return;
    }

    lastPathnameRef.current = pathname;
    hideRouteTransition();
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  function showRouteTransition() {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    transitionStartRef.current = Date.now();
    setTransitionVisible(true);
    transitionOpacity.stopAnimation();
    transitionScale.stopAnimation();

    transitionOpacity.setValue(0);
    transitionScale.setValue(0.94);

    Animated.parallel([
      Animated.timing(transitionOpacity, {
        toValue: 1,
        duration: 140,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(transitionScale, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    transitionTimerRef.current = setTimeout(() => {
      hideRouteTransition();
    }, 240);
  }

  function hideRouteTransition() {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    const elapsed = Date.now() - transitionStartRef.current;
    const remaining = Math.max(0, 340 - elapsed);

    transitionTimerRef.current = setTimeout(() => {
      Animated.timing(transitionOpacity, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setTransitionVisible(false);
        }
      });
    }, remaining);
  }

  return (
    <View style={styles.layoutRoot}>
      <Tabs
        screenOptions={{
          header: () => <AppHeader />,
          headerStyle: {
            height: Platform.OS === "android" ? 132 : 112,
          },
          tabBarStyle: { display: "none" },
          lazy: true,
          freezeOnBlur: true,
          sceneStyle: { backgroundColor: "transparent" },
        }}
        tabBar={() => (
          <Animated.View style={[styles.tabBarWrap, { bottom: Math.max(insets.bottom, 12), opacity: tabBarOpacity, transform: [{ translateY: tabBarTranslate }] }]}>
            <BlurView intensity={28} tint="light" style={styles.tabBar}>
              {APP_TAB_ROUTES.map((item, index) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

                return (
                  <TabBarButton
                    key={item.href}
                    index={index}
                    active={active}
                    onPress={() => {
                      if (active) return;
                      showRouteTransition();
                      router.push(item.href);
                    }}
                  >
                    <Icon color={active ? colors.gold : "rgba(31,71,56,0.45)"} size={20} />
                  </TabBarButton>
                );
              })}
            </BlurView>
          </Animated.View>
        )}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="shop/index" options={{ title: "Shop" }} />
        <Tabs.Screen name="shop/[id]" options={{ href: null, title: "Product" }} />
        <Tabs.Screen name="catalogues/index" options={{ title: "Catalogues" }} />
        <Tabs.Screen name="catalogues/[catalogueSlug]" options={{ href: null, title: "Catalogue" }} />
        <Tabs.Screen name="impact" options={{ title: "Impact" }} />
        <Tabs.Screen name="forest" options={{ href: null, title: "Forest" }} />
        <Tabs.Screen name="wallet" options={{ title: "Wallet" }} />
        <Tabs.Screen name="redeem" options={{ href: null, title: "Redeem" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
        <Tabs.Screen name="orders" options={{ href: null, title: "Orders" }} />
        <Tabs.Screen name="cart" options={{ href: null, title: "Cart" }} />
        <Tabs.Screen name="settings" options={{ href: null, title: "Settings" }} />
        <Tabs.Screen name="notifications" options={{ href: null, title: "Notifications" }} />
        <Tabs.Screen name="return" options={{ href: null, title: "Return" }} />
        <Tabs.Screen name="tree-video" options={{ href: null, title: "Tree Video" }} />
        <Tabs.Screen name="portal/index" options={{ href: null, title: "Portal" }} />
      </Tabs>

      {transitionVisible ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.transitionOverlay,
            {
              opacity: transitionOpacity,
            },
          ]}
        >
          <BlurView intensity={24} tint="light" style={styles.transitionBackdrop}>
            <Animated.View
              style={[
                styles.transitionCard,
                {
                  transform: [
                    { scale: transitionScale },
                    {
                      scale: logoPulse.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.06],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image source={APP_LOGO} style={styles.transitionLogo} resizeMode="contain" />
            </Animated.View>
          </BlurView>
        </Animated.View>
      ) : null}
    </View>
  );
}

function TabBarButton({
  active,
  children,
  index,
  onPress,
}: {
  active: boolean;
  children: ReactNode;
  index: number;
  onPress: () => void;
}) {
  const progress = useRef(new Animated.Value(active ? 1 : 0)).current;
  const mountOpacity = useRef(new Animated.Value(0)).current;
  const mountTranslate = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(progress, {
        toValue: active ? 1 : 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(mountOpacity, {
        toValue: 1,
        duration: 240,
        delay: index * 35,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(mountTranslate, {
        toValue: 0,
        duration: 240,
        delay: index * 35,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [active, index, mountOpacity, mountTranslate, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.02],
  });
  const glowOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Pressable onPress={onPress} style={styles.tabItem}>
      <Animated.View
        style={[
          styles.tabPill,
          active && styles.tabPillActive,
          {
            opacity: mountOpacity,
            transform: [{ translateY: Animated.add(translateY, mountTranslate) }, { scale }],
            borderColor: active ? "rgba(217,165,58,0.26)" : "rgba(255,255,255,0)",
          },
        ]}
        >
        {active ? <LinearGradient colors={gradients.activeTab} style={styles.activeTabFill} /> : null}
        <Animated.View style={[styles.activeTabGlow, { opacity: glowOpacity }]} />
        <View style={styles.tabIconWrap}>{children}</View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  layoutRoot: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  header: {
    borderRadius: 28,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
    ...shadows.soft,
  },
  headerSlot: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 0,
  },
  headerSlotStart: {
    justifyContent: "flex-start",
  },
  headerSlotEnd: {
    justifyContent: "flex-end",
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  logoWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 118,
    height: 40,
  },
  headerActions: {
    gap: 8,
  },
  cartBadge: {
    position: "absolute",
    right: -3,
    top: -3,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: colors.ink,
    fontSize: 8,
    fontFamily: "SpaceGrotesk_700Bold",
  },
  dot: {
    position: "absolute",
    right: 11,
    top: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  tabBarWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 12,
  },
  tabBar: {
    borderRadius: 34,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(226,216,197,0.92)",
    paddingHorizontal: 8,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    ...shadows.strong,
  },
  tabItem: {
    flex: 1,
  },
  tabPill: {
    minHeight: 56,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0)",
    position: "relative",
  },
  tabPillActive: {
    backgroundColor: "rgba(31,71,56,0.08)",
  },
  activeTabFill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 22,
  },
  activeTabGlow: {
    position: "absolute",
    top: 6,
    width: 26,
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(217,165,58,0.85)",
  },
  tabIconWrap: {
    minHeight: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  transitionOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  transitionBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(244,239,228,0.38)",
  },
  transitionCard: {
    width: 108,
    height: 108,
    borderRadius: 34,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(226,216,197,0.9)",
    alignItems: "center",
    justifyContent: "center",
    ...shadows.strong,
  },
  transitionLogo: {
    width: 68,
    height: 68,
  },
});
