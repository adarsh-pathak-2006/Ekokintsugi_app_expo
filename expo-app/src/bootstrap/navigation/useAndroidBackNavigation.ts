import { useEffect, useRef } from "react";
import { Alert, BackHandler, Platform } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { isRootPathname } from "./route-config";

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

      if (!isRootPathname(pathname)) {
        return false;
      }

      const now = Date.now();
      if (now - lastPromptedAtRef.current < EXIT_CONFIRMATION_WINDOW_MS) {
        BackHandler.exitApp();
        return true;
      }

      lastPromptedAtRef.current = now;

      Alert.alert("Exit EkoKintsugi?", "Press back again within 2 seconds to close the app.", [
        { text: "Stay", style: "cancel" },
        {
          text: "Exit",
          style: "destructive",
          onPress: () => {
            if (router.canGoBack()) {
              router.dismissAll();
            }
            BackHandler.exitApp();
          },
        },
      ]);

      return true;
    });

    return () => subscription.remove();
  }, [pathname, router]);
}
