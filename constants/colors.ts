const ACCENT = "#F59E0B";
const ACCENT_DIM = "#D97706";
const ACCENT_GLOW = "rgba(245, 158, 11, 0.15)";

const COLORS = {
  bg: "#0A0A0F",
  bgCard: "#12121A",
  bgElevated: "#1A1A26",
  bgHighlight: "#22223A",
  border: "#1E1E2E",
  borderLight: "#2A2A3E",

  accent: ACCENT,
  accentDim: ACCENT_DIM,
  accentGlow: ACCENT_GLOW,
  accentSoft: "rgba(245, 158, 11, 0.1)",

  green: "#10B981",
  greenSoft: "rgba(16, 185, 129, 0.15)",
  red: "#EF4444",
  redSoft: "rgba(239, 68, 68, 0.15)",
  blue: "#3B82F6",
  blueSoft: "rgba(59, 130, 246, 0.15)",
  purple: "#8B5CF6",
  purpleSoft: "rgba(139, 92, 246, 0.15)",

  textPrimary: "#F1F1F5",
  textSecondary: "#8888AA",
  textMuted: "#55556A",
  textInverse: "#0A0A0F",

  white: "#FFFFFF",
  black: "#000000",

  tint: ACCENT,
  tabIconDefault: "#55556A",
  tabIconSelected: ACCENT,
};

export default {
  dark: COLORS,
  light: COLORS,
  ...COLORS,
};
