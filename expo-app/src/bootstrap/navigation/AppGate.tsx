import { Redirect, Slot, usePathname } from "expo-router";
import { useAuth } from "@features/auth/context/AuthContext";
import { BootLoader } from "@bootstrap/components/AppBootScreens";

export function AppGate() {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) return <BootLoader />;

  const onLoginRoute = pathname === "/login";

  if (!user && !onLoginRoute) {
    return <Redirect href="/login" />;
  }

  if (user && onLoginRoute) {
    return <Redirect href="/" />;
  }

  return <Slot />;
}
