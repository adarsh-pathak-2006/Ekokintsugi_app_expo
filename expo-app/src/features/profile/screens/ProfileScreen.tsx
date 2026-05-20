import { LogOut, Mail, ShieldCheck, UserCircle2 } from "lucide-react-native";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useAuth } from "@features/auth/context/AuthContext";
import { USER_DATA } from "@core/constants/content";
import { useResponsiveLayout } from "@shared/hooks/useResponsiveLayout";
import { BodyText, DarkCard, GlassCard, Heading, PageHeader, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function ProfileScreen() {
  const { profile, user, logout } = useAuth();
  const { isCompact } = useResponsiveLayout();
  const name = profile?.name || user?.user_metadata?.name || USER_DATA.fullName;
  const email = user?.email || profile?.email || USER_DATA.email;

  return (
    <Screen>
      <PageHeader
        subtitle="Member Profile"
        title="Your identity feels more premium now too."
        detail="The profile has been simplified into a cleaner member card with room for future membership and personalization features."
      />

      <DarkCard>
        <View style={[styles.profileRow, isCompact && styles.stack]}>
          <Image
            source={{ uri: `https://picsum.photos/seed/${user?.id || "ekokintsugi"}/300/300` }}
            style={styles.avatar}
          />
          <View style={{ flex: 1 }}>
            <BodyText style={{ color: "rgba(244,239,228,0.55)" }}>Member identity</BodyText>
            <Heading style={{ color: colors.cream, fontSize: 30, lineHeight: 30, marginTop: 8 }}>{name}</Heading>
            <BodyText style={{ color: "rgba(244,239,228,0.7)", marginTop: 8 }}>{email}</BodyText>
          </View>
        </View>
      </DarkCard>

      <View style={{ gap: 16 }}>
        <Info icon={UserCircle2} title="Member tier" body="Atelier Circle: priority drops, repair access, and member-only storytelling surfaces." />
        <Info icon={Mail} title="Communication" body="Order updates, impact summaries, and community invites all route to your primary email." />
        <Info icon={ShieldCheck} title="Account security" body="Your authentication is powered by Supabase, while the presentation has been upgraded around it." />
      </View>

      <Pressable style={styles.signOutButton} onPress={logout}>
        <LogOut size={16} color={colors.olive} />
        <BodyText style={{ color: colors.olive, fontFamily: "SpaceGrotesk_700Bold", fontSize: 10 }}>Sign out</BodyText>
      </Pressable>
    </Screen>
  );
}

function Info({ icon: Icon, title, body }: { icon: typeof UserCircle2; title: string; body: string }) {
  const { isCompact } = useResponsiveLayout();

  return (
    <GlassCard>
      <View style={[styles.infoRow, isCompact && styles.stack]}>
        <View style={styles.infoIcon}>
          <Icon size={18} color={colors.gold} />
        </View>
        <View style={{ flex: 1 }}>
          <Heading style={{ fontSize: 24, lineHeight: 24 }}>{title}</Heading>
          <BodyText style={{ marginTop: 8 }}>{body}</BodyText>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 28,
  },
  infoRow: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 22,
    backgroundColor: "rgba(31,71,56,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  signOutButton: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  stack: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
});
