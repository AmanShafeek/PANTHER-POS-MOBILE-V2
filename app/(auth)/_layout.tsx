import { Stack } from "expo-router";
import { useTheme } from "@/context/ThemeContext";

export default function AuthLayout() {
  const { colors } = useTheme();
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="admin-login" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="license" />
    </Stack>
  );
}
