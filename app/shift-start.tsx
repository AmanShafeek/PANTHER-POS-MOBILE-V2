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
import { useShift } from "@/context/ShiftContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function ShiftStartScreen() {
  const { colors } = useTheme();
  const { startShift } = useShift();
  const router = useRouter();
  const styles = createStyles(colors);

  const [openingBalance, setOpeningBalance] = useState("");
  const [loading, setLoading] = useState(false);

  const handleStartShift = async () => {
    const balance = parseFloat(openingBalance);
    if (isNaN(balance) || balance < 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    await startShift(balance);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)/billing");
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient
        colors={[colors.purple + "15", "transparent"]}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInUp} style={styles.header}>
            <View style={styles.iconCircle}>
                <Ionicons name="wallet-outline" size={40} color={colors.purple} />
            </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Start Your Shift</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Please enter the opening cash balance in your drawer to begin billing.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)} style={styles.form}>
           <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Opening Balance (₹)</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Text style={[styles.currency, { color: colors.textMuted }]}>₹</Text>
              <TextInput
                value={openingBalance}
                onChangeText={setOpeningBalance}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted + "80"}
                style={[styles.input, { color: colors.textPrimary }]}
                keyboardType="decimal-pad"
                autoFocus
              />
            </View>
          </View>

          <Pressable 
            onPress={handleStartShift}
            disabled={loading || !openingBalance}
            style={({ pressed }) => [
              styles.startBtn,
              { 
                backgroundColor: colors.purple,
                opacity: (pressed || loading || !openingBalance) ? 0.8 : 1
              }
            ]}
          >
            <Text style={[styles.startBtnText, { color: colors.white }]}>
              {loading ? "Starting..." : "Open Register & Start Shift"}
            </Text>
          </Pressable>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
            <Text style={[styles.infoText, { color: colors.textMuted }]}>
                This balance is required for end-of-day (EOD) reconciliation.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 100 },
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
    height: 70,
  },
  currency: {
      fontSize: 24,
      fontFamily: "DMSans_700Bold",
      marginRight: 12,
  },
  input: {
    flex: 1,
    fontFamily: "DMSans_700Bold",
    fontSize: 32,
  },
  startBtn: {
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  startBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
  },
  infoBox: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 20,
      marginTop: 10,
  },
  infoText: {
      fontFamily: "DMSans_400Regular",
      fontSize: 13,
      textAlign: "center",
      lineHeight: 18,
  },
});
