import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { Platform, Text, TextInput } from "react-native";
import { AppGate } from "@bootstrap/navigation/AppGate";
import { SetupScreen, BootLoader } from "@bootstrap/components/AppBootScreens";
import { AppProviders } from "@bootstrap/providers/AppProviders";
import { appEnv, hasSupabaseEnv } from "@core/config/env";
import { useFontsReady } from "@shared/hooks/useFontsReady";
import { AppShell } from "@shared/ui/primitives";

// Globally prevent text/font clipping on Android
if (Platform.OS === "android") {
  // @ts-ignore
  if (Text.defaultProps == null) {
    // @ts-ignore
    Text.defaultProps = {};
  }
  // @ts-ignore
  Text.defaultProps.includeFontPadding = false;

  // @ts-ignore
  if (TextInput.defaultProps == null) {
    // @ts-ignore
    TextInput.defaultProps = {};
  }
  // @ts-ignore
  TextInput.defaultProps.includeFontPadding = false;
}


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

