import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { queryClient } from "@/lib/query-client";
import { useFonts, DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import Colors from "@/constants/colors";
import { StatusBar } from "expo-status-bar";
import { SidebarProvider } from "@/context/SidebarContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { Sidebar } from "@/components/Sidebar";
import { CartProvider } from "@/context/CartContext";
import { startPeriodicSync, syncNow } from "@/services/SyncService";
import { AppState } from "react-native";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { StoreProvider, useStore } from "@/context/StoreContext";
import { ShiftProvider } from "@/context/ShiftContext";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { isDark, colors } = useTheme();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { onboardingCompleted, isLoading: storeLoading } = useStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (authLoading || storeLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!onboardingCompleted && !inAuthGroup) {
      // @ts-ignore - Route will exist soon
      router.replace("/(auth)/onboarding");
    } else if (!user && !inAuthGroup && onboardingCompleted) {
      // @ts-ignore - Route will exist soon
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, onboardingCompleted, authLoading, storeLoading, segments]);

  useEffect(() => {
    // Start periodic sync (5 mins)
    const cleanupSync = startPeriodicSync(queryClient);

    // Sync on app foreground
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        syncNow(queryClient);
      }
    });

    return () => {
      cleanupSync();
      subscription.remove();
    };
  }, [queryClient]);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bg },
          animation: "none",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="accounting" options={{ headerShown: false }} />
        <Stack.Screen name="cash" options={{ headerShown: false }} />
        <Stack.Screen name="reports" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="checkout" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="shift-start" options={{ headerShown: false }} />
      </Stack>
      <Sidebar />
      <StatusBar style={isDark ? "light" : "dark"} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <ThemeProvider>
              <AuthProvider>
                <StoreProvider>
                  <ShiftProvider>
                    <SidebarProvider>
                      <CartProvider>
                        <RootLayoutNav />
                      </CartProvider>
                    </SidebarProvider>
                  </ShiftProvider>
                </StoreProvider>
              </AuthProvider>
            </ThemeProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
