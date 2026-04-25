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
  Dimensions,
} from "react-native";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { 
  FadeIn, 
  FadeInRight, 
  FadeOutLeft,
  SlideInRight,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("screen");

const VERTICALS = [
  { id: "retail", label: "Retail", icon: "cart-outline", color: "#448AFF" },
  { id: "restaurant", label: "Restaurant", icon: "restaurant-outline", color: "#FF5252" },
  { id: "pharmacy", label: "Pharmacy", icon: "medkit-outline", color: "#00C853" },
  { id: "wholesale", label: "Wholesale", icon: "business-outline", color: "#7C4DFF" },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const { completeOnboarding } = useStore();
  const router = useRouter();
  const styles = createStyles(colors);

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    storeName: "",
    vertical: "",
    address: "",
    gstNumber: "",
    ownerName: "",
    ownerPassword: "",
  });

  const nextStep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(step + 1);
  };

  const prevStep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(step - 1);
  };

  const handleFinish = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await completeOnboarding(
        { name: formData.storeName, vertical: formData.vertical },
        { name: formData.storeName, address: formData.address, gstNumber: formData.gstNumber }
    );
    router.replace("/(auth)/license");
  };

  const StepIndicator = () => (
    <View style={styles.indicatorContainer}>
      {[0, 1, 2, 3].map((i) => (
        <View 
          key={i} 
          style={[
            styles.indicator, 
            { backgroundColor: i <= step ? colors.accent : colors.border }
          ]} 
        />
      ))}
    </View>
  );

  const WelcomeStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <View style={styles.welcomeIcon}>
        <Ionicons name="sparkles" size={48} color={colors.accent} />
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Welcome to PantherPOS</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Let's get your store set up in just a few minutes.
      </Text>
      
      <Pressable onPress={nextStep} style={[styles.mainBtn, { backgroundColor: colors.accent }]}>
        <Text style={[styles.mainBtnText, { color: colors.white }]}>Get Started</Text>
        <Ionicons name="arrow-forward" size={20} color={colors.white} />
      </Pressable>
    </Animated.View>
  );

  const BusinessInfoStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Business Details</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Store Name</Text>
        <TextInput
          value={formData.storeName}
          onChangeText={(v) => setFormData({ ...formData, storeName: v })}
          placeholder="e.g. Panther Electronics"
          placeholderTextColor={colors.textMuted + "80"}
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.bgCard }]}
        />
      </View>

      <Text style={[styles.label, { color: colors.textMuted, marginTop: 10 }]}>Business Vertical</Text>
      <View style={styles.verticalGrid}>
        {VERTICALS.map((v) => (
          <Pressable
            key={v.id}
            onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setFormData({ ...formData, vertical: v.id });
            }}
            style={[
              styles.verticalCard,
              { 
                borderColor: formData.vertical === v.id ? colors.accent : colors.border,
                backgroundColor: formData.vertical === v.id ? colors.accent + "10" : colors.bgCard
              }
            ]}
          >
            <Ionicons name={v.icon as any} size={24} color={formData.vertical === v.id ? colors.accent : colors.textMuted} />
            <Text style={[styles.verticalLabel, { color: formData.vertical === v.id ? colors.accent : colors.textPrimary }]}>
                {v.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.btnRow}>
        <Pressable onPress={prevStep} style={[styles.secondaryBtn, { borderColor: colors.border }]}>
          <Text style={{ color: colors.textSecondary }}>Back</Text>
        </Pressable>
        <Pressable 
          onPress={nextStep} 
          disabled={!formData.storeName || !formData.vertical}
          style={[styles.primaryBtn, { backgroundColor: colors.accent, opacity: (!formData.storeName || !formData.vertical) ? 0.6 : 1 }]}
        >
          <Text style={{ color: colors.white }}>Continue</Text>
        </Pressable>
      </View>
    </Animated.View>
  );

  const TaxSetupStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>GST & Tax Setup</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted, textAlign: "left", marginBottom: 24 }]}>
        Enter your GST details to enable automatic tax calculation.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.textMuted }]}>GSTIN (Optional)</Text>
        <TextInput
          value={formData.gstNumber}
          onChangeText={(v) => setFormData({ ...formData, gstNumber: v.toUpperCase() })}
          placeholder="e.g. 29ABCDE1234F1Z5"
          placeholderTextColor={colors.textMuted + "80"}
          maxLength={15}
          autoCapitalize="characters"
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.bgCard }]}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Store Address</Text>
        <TextInput
          value={formData.address}
          onChangeText={(v) => setFormData({ ...formData, address: v })}
          placeholder="Enter full address"
          placeholderTextColor={colors.textMuted + "80"}
          multiline
          numberOfLines={3}
          style={[styles.input, styles.textArea, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.bgCard }]}
        />
      </View>

      <View style={styles.btnRow}>
        <Pressable onPress={prevStep} style={[styles.secondaryBtn, { borderColor: colors.border }]}>
          <Text style={{ color: colors.textSecondary }}>Back</Text>
        </Pressable>
        <Pressable 
          onPress={nextStep} 
          style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
        >
          <Text style={{ color: colors.white }}>Continue</Text>
        </Pressable>
      </View>
    </Animated.View>
  );

  const AdminSetupStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Owner Account</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted, textAlign: "left", marginBottom: 24 }]}>
        Create the primary administrator account for your store.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Owner Name</Text>
        <TextInput
          value={formData.ownerName}
          onChangeText={(v) => setFormData({ ...formData, ownerName: v })}
          placeholder="e.g. John Doe"
          placeholderTextColor={colors.textMuted + "80"}
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.bgCard }]}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Password</Text>
        <TextInput
          value={formData.ownerPassword}
          onChangeText={(v) => setFormData({ ...formData, ownerPassword: v })}
          placeholder="Create a strong password"
          placeholderTextColor={colors.textMuted + "80"}
          secureTextEntry
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.bgCard }]}
        />
      </View>

      <View style={styles.btnRow}>
        <Pressable onPress={prevStep} style={[styles.secondaryBtn, { borderColor: colors.border }]}>
          <Text style={{ color: colors.textSecondary }}>Back</Text>
        </Pressable>
        <Pressable 
          onPress={handleFinish} 
          disabled={!formData.ownerName || !formData.ownerPassword}
          style={[styles.primaryBtn, { backgroundColor: colors.accent, opacity: (!formData.ownerName || !formData.ownerPassword) ? 0.6 : 1 }]}
        >
          <Text style={{ color: colors.white }}>Finish Setup</Text>
        </Pressable>
      </View>
    </Animated.View>
  );

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient
        colors={[colors.accent + "10", "transparent"]}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <StepIndicator />
        
        <View style={styles.card}>
          {step === 0 && <WelcomeStep />}
          {step === 1 && <BusinessInfoStep />}
          {step === 2 && <TaxSetupStep />}
          {step === 3 && <AdminSetupStep />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  indicatorContainer: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginBottom: 40,
  },
  indicator: {
    height: 4,
    width: 40,
    borderRadius: 2,
  },
  card: {
    flex: 1,
    minHeight: 450,
  },
  stepContent: { flex: 1 },
  welcomeIcon: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
    alignSelf: "center",
  },
  title: {
    fontFamily: "DMSans_700Bold",
    fontSize: 28,
    textAlign: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 40,
  },
  stepTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 24,
    marginBottom: 24,
  },
  mainBtn: {
    flexDirection: "row",
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 20,
  },
  mainBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
  },
  inputGroup: { marginBottom: 20 },
  label: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
  },
  textArea: {
      height: 100,
      paddingTop: 14,
      verticalAlign: "top",
  },
  verticalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  verticalCard: {
    width: (width - 48 - 10) / 2,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 8,
  },
  verticalLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
  },
  btnRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: "auto",
    paddingTop: 20,
  },
  primaryBtn: {
    flex: 2,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtn: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
