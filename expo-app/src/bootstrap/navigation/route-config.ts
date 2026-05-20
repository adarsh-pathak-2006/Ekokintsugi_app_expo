import type { ComponentType } from "react";
import { BookImage, CircleUserRound, House, Sprout, Store, WalletCards } from "lucide-react-native";

export type AppRouteHref =
  | "/"
  | "/shop"
  | "/catalogues"
  | "/impact"
  | "/wallet"
  | "/profile"
  | "/cart"
  | "/settings"
  | "/notifications";

export type NavRoute = {
  name: string;
  label: string;
  href: AppRouteHref;
  icon: ComponentType<{ color?: string; size?: number }>;
};

export const APP_TAB_ROUTES: NavRoute[] = [
  { name: "index", label: "Home", icon: House, href: "/" },
  { name: "shop/index", label: "Shop", icon: Store, href: "/shop" },
  { name: "catalogues/index", label: "Catalogues", icon: BookImage, href: "/catalogues" },
  { name: "impact", label: "Impact", icon: Sprout, href: "/impact" },
  { name: "wallet", label: "Wallet", icon: WalletCards, href: "/wallet" },
  { name: "profile", label: "Profile", icon: CircleUserRound, href: "/profile" },
];

export const APP_ROOT_PATHS = new Set(APP_TAB_ROUTES.map((route) => route.href));

export function isRootPathname(pathname: string) {
  return APP_ROOT_PATHS.has(pathname as AppRouteHref);
}

export const QUICK_ACTION_ROUTES = {
  cart: "/cart" as const,
  notifications: "/notifications" as const,
  settings: "/settings" as const,
};
