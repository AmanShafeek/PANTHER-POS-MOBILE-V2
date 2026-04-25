const ACCENT = "#F59E0B";
const ACCENT_DIM = "#D97706";
const ACCENT_GLOW = "rgba(245, 158, 11, 0.15)";

const DARK = {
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

const LIGHT = {
  bg: "#F4F4F8",
  bgCard: "#FFFFFF",
  bgElevated: "#EAEAF0",
  bgHighlight: "#E0E0EC",
  border: "#DCDCE8",
  borderLight: "#E8E8F4",

  accent: ACCENT,
  accentDim: ACCENT_DIM,
  accentGlow: ACCENT_GLOW,
  accentSoft: "rgba(245, 158, 11, 0.12)",

  green: "#059669",
  greenSoft: "rgba(5, 150, 105, 0.12)",
  red: "#DC2626",
  redSoft: "rgba(220, 38, 38, 0.12)",
  blue: "#2563EB",
  blueSoft: "rgba(37, 99, 235, 0.12)",
  purple: "#7C3AED",
  purpleSoft: "rgba(124, 58, 237, 0.12)",

  textPrimary: "#0F0F1A",
  textSecondary: "#5A5A7A",
  textMuted: "#9090A8",
  textInverse: "#FFFFFF",

  white: "#FFFFFF",
  black: "#000000",

  tint: ACCENT,
  tabIconDefault: "#9090A8",
  tabIconSelected: ACCENT,
};

export { DARK, LIGHT };

export default {
  dark: DARK,
  light: LIGHT,
  ...DARK, // default export still spreads dark for backward compat
};

