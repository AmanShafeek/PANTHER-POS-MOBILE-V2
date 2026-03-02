import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withDelay } from "react-native-reanimated";

type PaymentMethod = "cash" | "upi" | "card" | "credit";

interface MethodConfig {
  id: PaymentMethod;
  icon: string;
  label: string;
  sub: string;
  color: string;
}

const PAYMENT_METHODS: MethodConfig[] = [
  { id: "cash", icon: "cash", label: "Cash", sub: "Collect at counter", color: Colors.green },
  { id: "upi", icon: "phone-portrait", label: "UPI / QR", sub: "Scan & pay", color: Colors.blue },
  { id: "card", icon: "card", label: "Card", sub: "Debit / Credit", color: Colors.purple },
  { id: "credit", icon: "time", label: "Credit", sub: "Add to account", color: Colors.accent },
];

function SuccessView() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withSpring(1, { damping: 12 });
    opacity.value = withDelay(200, withSpring(1));
  }, []);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.successContainer}>
      <Animated.View style={[styles.successIcon, iconStyle]}>
        <Ionicons name="checkmark" size={52} color={Colors.textInverse} />
      </Animated.View>
      <Animated.View style={[{ alignItems: "center", gap: 8 }, textStyle]}>
        <Text style={styles.successTitle}>Payment Successful</Text>
        <Text style={styles.successSub}>Bill #1043 has been recorded</Text>
        <Text style={styles.successAmount}>₹2,847.50</Text>
      </Animated.View>
      <Pressable
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.replace("/(tabs)/billing"); }}
        style={({ pressed }) => [styles.newBillBtn, { opacity: pressed ? 0.85 : 1 }]}
      >
        <Ionicons name="add-circle" size={18} color={Colors.textInverse} />
        <Text style={styles.newBillText}>New Bill</Text>
      </Pressable>
      <Pressable
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.replace("/(tabs)/index"); }}
        style={styles.homeLink}
      >
        <Text style={styles.homeLinkText}>Go to Dashboard</Text>
      </Pressable>
    </View>
  );
}

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [paid, setPaid] = useState(false);

  if (paid) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <SuccessView />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Items (5)</Text>
              <Text style={styles.sumValue}>₹2,700.00</Text>
            </View>
            <View style={styles.sumDivider} />
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>GST</Text>
              <Text style={styles.sumValue}>₹197.50</Text>
            </View>
            <View style={styles.sumDivider} />
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Discount</Text>
              <Text style={[styles.sumValue, { color: Colors.green }]}>-₹50.00</Text>
            </View>
            <View style={[styles.sumDivider, { backgroundColor: Colors.borderLight }]} />
            <View style={styles.sumRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹2,847.50</Text>
            </View>
          </View>
        </View>

        {/* Customer */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer</Text>
          <Pressable style={styles.customerRow} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <View style={styles.customerAvatar}>
              <Ionicons name="person" size={20} color={Colors.textMuted} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>Walk-in Customer</Text>
              <Text style={styles.customerSub}>Tap to link a customer</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </Pressable>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.methodGrid}>
            {PAYMENT_METHODS.map(m => (
              <Pressable
                key={m.id}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMethod(m.id); }}
                style={[styles.methodCard, method === m.id && { borderColor: m.color, backgroundColor: m.color + "15" }]}
              >
                <View style={[styles.methodIcon, { backgroundColor: m.color + "25" }]}>
                  <Ionicons name={m.icon as any} size={22} color={m.color} />
                </View>
                <Text style={[styles.methodLabel, method === m.id && { color: m.color }]}>{m.label}</Text>
                <Text style={styles.methodSub}>{m.sub}</Text>
                {method === m.id && (
                  <View style={[styles.selectedCheck, { backgroundColor: m.color }]}>
                    <Ionicons name="checkmark" size={10} color={Colors.textInverse} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Collect Button */}
      <View style={[styles.footer, { bottom: bottomPad + (Platform.OS === "web" ? 0 : insets.bottom) }]}>
        <Pressable
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setPaid(true);
          }}
          style={({ pressed }) => [styles.collectBtn, { opacity: pressed ? 0.9 : 1 }]}
        >
          <Ionicons name="checkmark-circle" size={22} color={Colors.textInverse} />
          <Text style={styles.collectBtnText}>
            Collect {method === "cash" ? "Cash" : method === "upi" ? "via UPI" : method === "card" ? "via Card" : "on Credit"} · ₹2,847.50
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: Colors.textPrimary,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  sumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
  },
  sumLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sumValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  sumDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 14,
  },
  totalLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 17,
    color: Colors.textPrimary,
  },
  totalValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 22,
    color: Colors.accent,
  },
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  customerName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  customerSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  methodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  methodCard: {
    width: "47%",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: 8,
    position: "relative",
  },
  methodIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  methodLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  methodSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  selectedCheck: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    position: "absolute",
    left: 20,
    right: 20,
    paddingTop: 8,
  },
  collectBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.accent,
    borderRadius: 16,
    paddingVertical: 20,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  collectBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textInverse,
  },
  successContainer: {
    alignItems: "center",
    gap: 24,
    paddingHorizontal: 40,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.green,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.green,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  successTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 28,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  successSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  successAmount: {
    fontFamily: "DMSans_700Bold",
    fontSize: 36,
    color: Colors.accent,
    letterSpacing: -1,
  },
  newBillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 8,
  },
  newBillText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textInverse,
  },
  homeLink: {
    paddingVertical: 8,
  },
  homeLinkText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.textMuted,
  },
});
