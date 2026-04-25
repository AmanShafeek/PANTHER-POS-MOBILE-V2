import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function AdminLoginScreen() {
  const { colors } = useTheme();
  const { loginWithPassword, authenticateBiometric, isBiometricAvailable } = useAuth();
  const router = useRouter();
  const styles = createStyles(colors);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    setLoading(true);
    setError("");
    const success = await loginWithPassword(username, password);
    
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Invalid username or password");
    }
    setLoading(false);
  };

  const handleBiometric = async () => {
    const success = await authenticateBiometric();
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/");
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient
        colors={[colors.accent + "10", "transparent"]}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable 
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textSecondary} />
        </Pressable>

        <Animated.View entering={FadeInUp} style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed" size={32} color={colors.accent} />
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Owner Login</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Sign in to access administrative features</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)} style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Username</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Ionicons name="person-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                value={username}
                onChangeText={setUsername}
                placeholder="Enter username"
                placeholderTextColor={colors.textMuted + "80"}
                style={[styles.input, { color: colors.textPrimary }]}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Password</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Ionicons name="key-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor={colors.textMuted + "80"}
                secureTextEntry={!showPassword}
                style={[styles.input, { color: colors.textPrimary }]}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable 
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.loginBtn,
              { 
                backgroundColor: colors.accent,
                opacity: (pressed || loading) ? 0.8 : 1
              }
            ]}
          >
            <Text style={[styles.loginBtnText, { color: colors.white }]}>
              {loading ? "Signing in..." : "Sign In"}
            </Text>
          </Pressable>

          {isBiometricAvailable && (
            <Pressable 
              onPress={handleBiometric}
              style={styles.biometricBtn}
            >
              <Ionicons name="finger-print-outline" size={24} color={colors.accent} />
              <Text style={[styles.biometricText, { color: colors.accent }]}>Sign in with Biometrics</Text>
            </Pressable>
          )}
        </Animated.View>
        
        <View style={styles.footer}>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 60 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  header: { alignItems: "center", marginBottom: 40 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: { 
    fontFamily: "DMSans_700Bold", 
    fontSize: 28, 
    marginBottom: 10 
  },
  subtitle: { 
    fontFamily: "DMSans_400Regular", 
    fontSize: 15, 
    textAlign: "center",
    lineHeight: 22,
  },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { 
    fontFamily: "DMSans_600SemiBold", 
    fontSize: 13, 
    marginLeft: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: { marginRight: 12 },
  input: {
    flex: 1,
    fontFamily: "DMSans_500Medium",
    fontSize: 16,
  },
  eyeIcon: { padding: 8 },
  errorText: {
    color: colors.red,
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    textAlign: "center",
  },
  loginBtn: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
  },
  biometricBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 20,
    padding: 10,
  },
  biometricText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
  },
  footer: { marginTop: "auto", paddingTop: 40, alignItems: "center" },
});
