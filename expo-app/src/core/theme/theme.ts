export const colors = {
  cream: "#f4efe4",
  foam: "#f7f3eb",
  olive: "#1f4738",
  pine: "#122c25",
  lime: "#dce9d4",
  gold: "#d9a53a",
  copper: "#b96d37",
  moss: "#587564",
  ink: "#15221d",
  cloud: "#ffffff",
  danger: "#b63a3a",
  success: "#21794d",
};

export const gradients = {
  appBackground: ["#eef4ec", "#dde7dd", "#d5ded1"] as const,
  shellBackground: ["#eef4ec", "#dce7d9"] as const,
  darkCard: ["#0f241d", "#173228"] as const,
  glassCard: ["rgba(252,250,244,0.96)", "rgba(242,236,224,0.9)"] as const,
  activeTab: ["rgba(31,71,56,0.18)", "rgba(217,165,58,0.14)"] as const,
  heroOverlay: ["rgba(18,44,37,0.05)", "rgba(18,44,37,0.55)", "rgba(18,44,37,0.9)"] as const,
};

export const spacing = {
  screen: 16,
  section: 20,
  card: 20,
};

export const radii = {
  xl: 20,
  xxl: 28,
  pill: 999,
};

export const shadows = {
  soft: {
    shadowColor: "#15221d",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  strong: {
    shadowColor: "#09120f",
    shadowOpacity: 0.22,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
};
