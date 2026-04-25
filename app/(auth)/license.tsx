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
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function LicenseScreen() {
  const { colors } = useTheme();
  const { activeCompany } = useStore();
  const router = useRouter();
  const styles = createStyles(colors);

  const [licenseKey, setLicenseKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleActivate = async () => {
    if (licenseKey.replace(/-/g, "").length < 16) {
      setError("Please enter a valid 16-character license key");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    setError("");
    
    // Simulate activation delay
    setTimeout(() => {
        setLoading(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // In a real app, this would update the company record in DB
        router.replace("/");
    }, 2000);
  };

  const formatLicense = (text: string) => {
    const cleaned = text.replace(/[^A-Z0-9]/g, "");
    const parts = cleaned.match(/.{1,4}/g) || [];
    setLicenseKey(parts.join("-").slice(0, 19));
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient
        colors={[colors.accent + "15", "transparent"]}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInUp} style={styles.header}>
            <View style={styles.iconCircle}>
                <Ionicons name="key" size={40} color={colors.accent} />
            </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>License Activation</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Enter your license key to activate PantherPOS for {activeCompany?.name || "your store"}.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)} style={styles.form}>
           <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>License Key</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Ionicons name="barcode-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                value={licenseKey}
                onChangeText={formatLicense}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                placeholderTextColor={colors.textMuted + "80"}
                style={[styles.input, { color: colors.textPrimary }]}
                autoCapitalize="characters"
              />
            </View>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable 
            onPress={handleActivate}
            disabled={loading}
            style={({ pressed }) => [
              styles.activateBtn,
              { 
                backgroundColor: colors.accent,
                opacity: (pressed || loading) ? 0.8 : 1
              }
            ]}
          >
            <Text style={[styles.activateBtnText, { color: colors.white }]}>
              {loading ? "Activating..." : "Activate License"}
            </Text>
          </Pressable>

          <View style={styles.helpBox}>
            <Ionicons name="help-circle-outline" size={18} color={colors.textMuted} />
            <Text style={[styles.helpText, { color: colors.textMuted }]}>
                Don't have a key? Contact your distributor or visit pantherpos.com
            </Text>
          </View>
        </Animated.View>

        <View style={styles.footer}>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Hardware ID: {Platform.OS === 'web' ? 'BROWSER-W72X' : 'UDID-A18B92'}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 80 },
  header: { alignItems: "center", marginBottom: 50 },
  iconCircle: {
      width: 100,
      height: 100,
      borderRadius: 40,
      backgroundColor: colors.bgCard,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 24,
  },
  title: { 
    fontFamily: "DMSans_700Bold", 
    fontSize: 28, 
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: { 
    fontFamily: "DMSans_400Regular", 
    fontSize: 16, 
    textAlign: "center",
    lineHeight: 24,
  },
  form: { gap: 24 },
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
    height: 60,
  },
  inputIcon: { marginRight: 12 },
  input: {
    flex: 1,
    fontFamily: "DMSans_600SemiBold",
    fontSize: 20,
    letterSpacing: 2,
  },
  errorText: {
    color: colors.red,
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    textAlign: "center",
  },
  activateBtn: {
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  activateBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
  },
  helpBox: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingHorizontal: 20,
  },
  helpText: {
      fontFamily: "DMSans_400Regular",
      fontSize: 13,
      textAlign: "center",
      lineHeight: 18,
  },
  footer: { marginTop: "auto", paddingTop: 60, alignItems: "center" },
});
