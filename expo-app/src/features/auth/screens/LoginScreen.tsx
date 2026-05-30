import { ComponentProps, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, TextInput, View } from "react-native";
import { ArrowRight, Leaf, Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react-native";
import { useAuth } from "@features/auth/context/AuthContext";
import { BodyText, DarkCard, Heading, MonoText, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

const APP_LOGO = require("../../../../assets/brand/logo_eko.png");

export function LoginScreen() {
  const { signInEmail, signUpEmail } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleEmailAction() {
    setError("");
    setStatus("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signInEmail(email, password);
      } else {
        await signUpEmail(email, password, name);
        setStatus("Account created. If email confirmation is enabled in Supabase, confirm your email and then sign in.");
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen contentContainerStyle={{ minHeight: "100%" as any, justifyContent: "center" }}>
      <DarkCard>
        <View style={styles.hero}>
          <View style={styles.logoWrap}>
            <Image source={APP_LOGO} style={styles.logoImage} resizeMode="contain" />
          </View>
          <MonoText style={styles.goldLabel}>Luxury Circular App</MonoText>
          <Heading style={styles.title}>EkoKintsugi</Heading>
          <BodyText style={styles.centerText}>
            Reimagined from the website into a more cinematic mobile experience with impact, rewards, catalog, and return flows.
          </BodyText>
        </View>

        <View style={styles.badgeRow}>
          {[
            { icon: ShieldCheck, label: "Shared DB" },
            { icon: Sparkles, label: "Robust UX" },
            { icon: Leaf, label: "Impact Sync" },
          ].map((item) => (
            <View key={item.label} style={styles.badgeCard}>
              <item.icon size={18} color={colors.gold} />
              <MonoText style={styles.badgeLabel}>{item.label}</MonoText>
            </View>
          ))}
        </View>

        <View style={{ gap: 18 }}>
          <View>
            <MonoText style={styles.goldLabel}>{mode === "login" ? "Welcome back" : "Create your profile"}</MonoText>
            <Heading style={styles.formTitle}>{mode === "login" ? "Enter your member circle" : "Join the circular loop"}</Heading>
            <BodyText style={{ color: "rgba(244,239,228,0.78)", marginTop: 10 }}>
              {mode === "login"
                ? "Sign in with the same Supabase account used by the website so your profile, orders, impact, trees, and wallet stay consistent."
                : "Create an account in the same shared Supabase project powering the website and app."}
            </BodyText>
          </View>

          {mode === "signup" ? (
            <Field icon={User} value={name} onChangeText={setName} placeholder="Your full name" />
          ) : null}
          <Field icon={Mail} value={email} onChangeText={setEmail} placeholder="example@email.com" keyboardType="email-address" autoCapitalize="none" />
          <Field icon={Lock} value={password} onChangeText={setPassword} placeholder="Minimum 6 characters" secureTextEntry />

          {error ? <BodyText style={styles.error}>{error}</BodyText> : null}
          {status ? <BodyText style={styles.status}>{status}</BodyText> : null}

          <Pressable onPress={handleEmailAction} disabled={loading} style={styles.primaryButton}>
            <MonoText style={styles.primaryButtonText}>{loading ? "Processing" : mode === "login" ? "Sign in" : "Create account"}</MonoText>
            <ArrowRight color={colors.cream} size={16} />
          </Pressable>

          <Pressable
            onPress={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
              setStatus("");
            }}
          >
            <MonoText style={styles.switchText}>
              {mode === "login" ? "Need an account? Sign up" : "Already registered? Sign in"}
            </MonoText>
          </Pressable>
        </View>
      </DarkCard>
    </Screen>
  );
}

function Field({ icon: Icon, ...props }: ComponentProps<typeof TextInput> & { icon: typeof Mail }) {
  return (
    <View style={styles.field}>
      <Icon size={16} color={colors.gold} />
      <TextInput placeholderTextColor="rgba(244,239,228,0.3)" style={styles.fieldInput} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginBottom: 28,
  },
  logoWrap: {
    width: 140,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  goldLabel: {
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 3,
  },
  title: {
    color: colors.cream,
    fontSize: 42,
    lineHeight: 44,
    marginTop: 10,
  },
  centerText: {
    color: "rgba(244,239,228,0.75)",
    textAlign: "center",
    marginTop: 16,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },
  badgeCard: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 14,
    alignItems: "center",
    gap: 10,
  },
  badgeLabel: {
    color: "rgba(244,239,228,0.7)",
    fontSize: 9,
    textAlign: "center",
  },
  formTitle: {
    color: colors.cream,
    fontSize: 34,
    lineHeight: 34,
    marginTop: 12,
  },
  field: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fieldInput: {
    flex: 1,
    color: colors.cream,
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
  },
  error: {
    color: "#ffb7b7",
  },
  status: {
    color: "#b7f5c9",
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: colors.olive,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryButtonText: {
    color: colors.cream,
    fontSize: 10,
  },
  switchText: {
    color: "rgba(244,239,228,0.7)",
    textAlign: "center",
    fontSize: 10,
  },
});

