import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { AppGate } from "@bootstrap/navigation/AppGate";
import { SetupScreen, BootLoader } from "@bootstrap/components/AppBootScreens";
import { AppProviders } from "@bootstrap/providers/AppProviders";
import { appEnv, hasSupabaseEnv } from "@core/config/env";
import { useFontsReady } from "@shared/hooks/useFontsReady";
import { AppShell } from "@shared/ui/primitives";

export default function RootLayout() {
  const [fontsLoaded] = useFontsReady();

  if (!fontsLoaded) {
    return <BootLoader />;
  }

  if (!hasSupabaseEnv) {
    return <SetupScreen />;
  }

  return (
    <AppProviders>
      <AppShell key={`${appEnv.supabaseUrl}:${appEnv.supabaseAnonKey}`}>
        <StatusBar style="dark" />
        <AppGate />
      </AppShell>
    </AppProviders>
  );
}

