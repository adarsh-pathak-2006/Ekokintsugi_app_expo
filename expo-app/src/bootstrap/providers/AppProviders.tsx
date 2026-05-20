import type { ReactNode } from "react";
import { AuthProvider } from "@features/auth/context/AuthContext";
import { CartProvider } from "@features/cart/context/CartContext";
import { AppErrorBoundary } from "@shared/ui/ErrorBoundary";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <AppErrorBoundary>{children}</AppErrorBoundary>
      </CartProvider>
    </AuthProvider>
  );
}
