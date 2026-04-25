import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  FlatList,
  Dimensions,
} from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { 
  FadeIn, 
  FadeInUp, 
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("screen");
const PIN_LENGTH = 4;

const MOCK_STAFF = [
  { id: "s1", name: "Ramesh Kumar", role: "ADMIN", color: "#FF5252" },
  { id: "s2", name: "Suresh Das", role: "MANAGER", color: "#7C4DFF" },
  { id: "s3", name: "Priya Singh", role: "CASHIER", color: "#448AFF" },
  { id: "s4", name: "Amit Shah", role: "CASHIER", color: "#448AFF" },
];

export default function LoginScreen() {
  const { colors } = useTheme();
  const { loginWithPin, authenticateBiometric, isBiometricAvailable } = useAuth();
  const router = useRouter();
  const styles = createStyles(colors);

  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const shakeTranslate = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeTranslate.value }],
  }));

  const handlePressNumber = (num: string) => {
    if (pin.length < PIN_LENGTH) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newPin = pin + num;
      setPin(newPin);
      
      if (newPin.length === PIN_LENGTH) {
        handlePINComplete(newPin);
      }
    }
  };

  const handleBackspace = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPin(pin.slice(0, -1));
  };

  const handlePINComplete = async (finalPin: string) => {
    setError(false);
    const success = await loginWithPin(selectedStaff.id, finalPin);
    
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(true);
      setPin("");
      shakeTranslate.value = withSequence(
        withSpring(10, { stiffness: 1000 }),
        withSpring(-10, { stiffness: 1000 }),
        withSpring(5, { stiffness: 1000 }),
        withSpring(0, { stiffness: 1000 })
      );
    }
  };

  const KeypadButton = ({ value, label }: { value: string; label?: string }) => (
    <Pressable
      onPress={() => handlePressNumber(value)}
      style={({ pressed }) => [
        styles.keypadBtn,
        { 
          backgroundColor: pressed ? colors.bgHighlight : colors.bgElevated,
          borderColor: colors.borderLight 
        },
      ]}
    >
      <Text style={[styles.keypadText, { color: colors.textPrimary }]}>{value}</Text>
    </Pressable>
  );

  if (selectedStaff) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[selectedStaff.color + "15", "transparent"]}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.content}>
          <Pressable 
            onPress={() => { setSelectedStaff(null); setPin(""); setError(false); }}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={24} color={colors.textSecondary} />
          </Pressable>

          <Animated.View entering={FadeInUp} style={styles.profileHeader}>
            <View style={[styles.largeAvatar, { backgroundColor: selectedStaff.color }]}>
              <Text style={styles.avatarText}>{selectedStaff.name.charAt(0)}</Text>
            </View>
            <Text style={[styles.profileName, { color: colors.textPrimary }]}>{selectedStaff.name}</Text>
            <Text style={[styles.profileRole, { color: colors.textMuted }]}>{selectedStaff.role}</Text>
          </Animated.View>

          <Animated.View style={[styles.pinDots, shakeStyle]}>
            {[...Array(PIN_LENGTH)].map((_, i) => (
              <View 
                key={i} 
                style={[
                  styles.dot, 
                  { 
                    backgroundColor: i < pin.length ? (error ? colors.red : colors.accent) : colors.border,
                    borderColor: i < pin.length ? (error ? colors.red : colors.accent) : colors.border
                  }
                ]} 
              />
            ))}
          </Animated.View>

          {error && (
            <Animated.Text entering={FadeIn} style={styles.errorText}>
              Invalid PIN. Try again.
            </Animated.Text>
          )}

          <View style={styles.keypad}>
            <View style={styles.keyRow}>
              <KeypadButton value="1" />
              <KeypadButton value="2" />
              <KeypadButton value="3" />
            </View>
            <View style={styles.keyRow}>
              <KeypadButton value="4" />
              <KeypadButton value="5" />
              <KeypadButton value="6" />
            </View>
            <View style={styles.keyRow}>
              <KeypadButton value="7" />
              <KeypadButton value="8" />
              <KeypadButton value="9" />
            </View>
            <View style={styles.keyRow}>
              <View style={[styles.keypadBtn, { opacity: 0 }]} />
              <KeypadButton value="0" />
              <Pressable
                onPress={handleBackspace}
                style={({ pressed }) => [
                  styles.keypadBtn,
                  { backgroundColor: pressed ? colors.bgHighlight : colors.bgElevated, borderColor: colors.borderLight },
                ]}
              >
                <Ionicons name="backspace-outline" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>
          
          <Pressable 
            onPress={() => router.push("/(auth)/admin-login")}
            style={styles.adminLink}
          >
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>Switch to Admin Password Login</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.accent + "08", "transparent"]}
        style={StyleSheet.absoluteFill}
      />
      
      <View style={styles.content}>
        <Animated.View entering={FadeInUp} style={styles.header}>
            <View style={styles.logoWrap}>
                <Ionicons name="flash" size={28} color={colors.accent} />
            </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Choose Profile</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Select your profile to sign in with your PIN</Text>
        </Animated.View>

        <FlatList
          data={MOCK_STAFF}
          numColumns={2}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInUp.delay(index * 100)}>
                <Pressable
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setSelectedStaff(item);
                }}
                style={({ pressed }) => [
                    styles.profileCard,
                    { 
                        backgroundColor: colors.bgCard,
                        borderColor: colors.border,
                        transform: [{ scale: pressed ? 0.98 : 1 }]
                    },
                ]}
                >
                    <View style={[styles.avatar, { backgroundColor: item.color + "20" }]}>
                        <Text style={[styles.avatarShort, { color: item.color }]}>{item.name.charAt(0)}</Text>
                    </View>
                    <Text style={[styles.staffName, { color: colors.textPrimary }]}>{item.name}</Text>
                    <Text style={[styles.staffRole, { color: colors.textMuted }]}>{item.role}</Text>
                </Pressable>
            </Animated.View>
          )}
          keyExtractor={(item) => item.id}
        />

        <View style={styles.footer}>
            <Pressable 
                onPress={() => router.push("/(auth)/admin-login")}
                style={({ pressed }) => [
                    styles.ownerBtn,
                    { 
                        backgroundColor: colors.bgElevated,
                        borderColor: colors.borderLight,
                        opacity: pressed ? 0.8 : 1
                    }
                ]}
            >
                <Ionicons name="lock-closed-outline" size={18} color={colors.textPrimary} />
                <Text style={[styles.ownerBtnText, { color: colors.textPrimary }]}>Owner Login</Text>
            </Pressable>
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: Platform.OS === "ios" ? 80 : 60 },
  header: { alignItems: "center", marginBottom: 40 },
  logoWrap: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: { 
    fontFamily: "DMSans_700Bold", 
    fontSize: 24, 
    marginBottom: 8 
  },
  subtitle: { 
    fontFamily: "DMSans_400Regular", 
    fontSize: 14, 
    textAlign: "center" 
  },
  list: { gap: 12, paddingBottom: 40 },
  profileCard: {
    flex: 1,
    width: (width - 48 - 12) / 2,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    margin: 6,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarShort: {
    fontFamily: "DMSans_700Bold",
    fontSize: 24,
  },
  staffName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    marginBottom: 4,
    textAlign: "center",
  },
  staffRole: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  footer: { paddingBottom: 40, alignItems: "center" },
  ownerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 1,
  },
  ownerBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
  },
  
  // PIN Entry Styles
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    left: 20,
    top: Platform.OS === "ios" ? 60 : 40,
  },
  profileHeader: { alignItems: "center", marginBottom: 30 },
  largeAvatar: {
    width: 80,
    height: 80,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatarText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 32,
    color: colors.white,
  },
  profileName: { 
    fontFamily: "DMSans_700Bold", 
    fontSize: 22, 
    marginBottom: 4 
  },
  profileRole: { 
    fontFamily: "DMSans_500Medium", 
    fontSize: 14, 
    textTransform: "uppercase" 
  },
  pinDots: {
    flexDirection: "row",
    gap: 20,
    justifyContent: "center",
    marginBottom: 20,
    paddingVertical: 10,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
  },
  errorText: {
    color: colors.red,
    textAlign: "center",
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    marginBottom: 20,
  },
  keypad: {
    gap: 12,
    alignItems: "center",
  },
  keyRow: {
    flexDirection: "row",
    gap: 12,
  },
  keypadBtn: {
    width: 75,
    height: 75,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  keypadText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 28,
  },
  adminLink: { marginTop: 30, padding: 10 },
});
