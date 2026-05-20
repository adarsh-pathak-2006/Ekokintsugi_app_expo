import { ActivityIndicator, View } from "react-native";
import { Sparkles } from "lucide-react-native";
import { appEnv } from "@core/config/env";
import { colors } from "@core/theme/theme";
import { AppShell, BodyText, DarkCard, Heading, Screen } from "@shared/ui/primitives";

export function SetupScreen() {
  return (
    <AppShell>
      <Screen scroll={false} contentContainerStyle={{ flex: 1, justifyContent: "center" }}>
        <DarkCard>
          <View style={{ alignItems: "center", gap: 18 }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 28,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255,255,255,0.08)",
              }}
            >
              <Sparkles size={30} color={colors.gold} />
            </View>
            <View style={{ alignItems: "center" }}>
              <Heading style={{ fontSize: 32, lineHeight: 34, color: colors.cream }}>Supabase is not configured.</Heading>
              <BodyText style={{ marginTop: 10, color: "rgba(244,239,228,0.76)", textAlign: "center" }}>
                Create an Expo env file with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
              </BodyText>
              {!!appEnv.geminiApiKey && (
                <BodyText style={{ marginTop: 8, color: "rgba(244,239,228,0.62)", textAlign: "center" }}>
                  Gemini is configured and ready once Supabase credentials are present.
                </BodyText>
              )}
            </View>
          </View>
        </DarkCard>
      </Screen>
    </AppShell>
  );
}

export function BootLoader() {
  return (
    <AppShell>
      <Screen scroll={false} contentContainerStyle={{ flex: 1, justifyContent: "center" }}>
        <DarkCard>
          <View style={{ alignItems: "center", gap: 18 }}>
            <ActivityIndicator color={colors.gold} size="large" />
            <View style={{ alignItems: "center" }}>
              <Heading style={{ fontSize: 32, lineHeight: 34, color: colors.cream }}>Preparing Your App</Heading>
              <BodyText style={{ marginTop: 10, color: "rgba(244,239,228,0.76)", textAlign: "center" }}>
                Loading account, live impact, and rewards intelligence.
              </BodyText>
            </View>
          </View>
        </DarkCard>
      </Screen>
    </AppShell>
  );
}
