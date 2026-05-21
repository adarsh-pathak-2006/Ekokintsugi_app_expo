import { useEffect, useRef } from "react";
import { BackHandler, Platform, ToastAndroid } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { getBackFallbackPathname, isRootPathname } from "./route-config";

const EXIT_CONFIRMATION_WINDOW_MS = 2000;

export function useAndroidBackNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const lastPromptedAtRef = useRef(0);

  useEffect(() => {
    if (Platform.OS !== "android") return;

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (router.canGoBack()) {
        router.back();
        return true;
      }

      const fallbackPathname = getBackFallbackPathname(pathname);
      if (fallbackPathname) {
        router.replace(fallbackPathname);
        return true;
      }

      if (!isRootPathname(pathname)) {
        return false;
      }

      const now = Date.now();
      if (now - lastPromptedAtRef.current < EXIT_CONFIRMATION_WINDOW_MS) {
        BackHandler.exitApp();
        return true;
      }

      lastPromptedAtRef.current = now;
      ToastAndroid.show("Press back again to exit the app.", ToastAndroid.SHORT);

      return true;
    });

    return () => subscription.remove();
  }, [pathname, router]);
}
