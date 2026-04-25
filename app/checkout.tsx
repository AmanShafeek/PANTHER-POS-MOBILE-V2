import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  ActivityIndicator,
  Alert,
  TextInput,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withDelay } from "react-native-reanimated";
import { useCart } from "@/context/CartContext";
import { SupabaseService } from "@/services/SupabaseService";
import { PrintService } from "@/services/PrintService";
import { useQueryClient } from "@tanstack/react-query";

type PaymentMethod = "cash" | "upi" | "card" | "credit";

interface MethodConfig {
  id: PaymentMethod;
  icon: string;
  label: string;
  sub: string;
  color: string;
}

interface PaymentEntry {
  method: PaymentMethod;
  amount: number;
}

export default function CheckoutScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const queryClient = useQueryClient();
  const { cart, discount, note, customerName, customerPhone, clearCart } = useCart();
  
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("cash");
  const [cashTendered, setCashTendered] = useState("");
  const [paid, setPaid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedBillId, setSavedBillId] = useState("");

  const subtotal = cart.reduce((acc: number, i) => {
    const itemDiscount = i.itemDiscount || 0;
    const lineTotal = (i.price * i.qty) - (i.itemDiscountType === "percent" ? (i.price * i.qty * itemDiscount / 100) : itemDiscount);
    return acc + Math.max(0, lineTotal);
  }, 0);
  const discountAmount = parseFloat(discount) || 0;
  const gstAmount = cart.reduce((acc: number, i) => {
    const itemDiscount = i.itemDiscount || 0;
    const lineTotal = (i.price * i.qty) - (i.itemDiscountType === "percent" ? (i.price * i.qty * itemDiscount / 100) : itemDiscount);
    return acc + (Math.max(0, lineTotal) * i.gst / 100);
  }, 0);
  const total = Math.max(0, subtotal + gstAmount - discountAmount);

  const totalPaid = payments.reduce((acc, p) => acc + p.amount, 0);
  const remaining = Math.max(0, total - totalPaid);
  const changeAmount = selectedMethod === "cash" && parseFloat(cashTendered) > remaining 
    ? parseFloat(cashTendered) - remaining 
    : 0;

  const PAYMENT_METHODS: MethodConfig[] = [
    { id: "cash", icon: "cash", label: "Cash", sub: "Collect at counter", color: Colors.green },
    { id: "upi", icon: "phone-portrait", label: "UPI / QR", sub: "Scan & pay", color: Colors.blue },
    { id: "card", icon: "card", label: "Card", sub: "Debit / Credit", color: Colors.purple },
    { id: "credit", icon: "time", label: "Credit", sub: "Add to account", color: Colors.accent },
  ];

  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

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

    const handlePrint = async () => {
      try {
        const bill = {
          id: savedBillId,
          billNo: `B-${savedBillId.substring(0, 8)}`,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0].substring(0, 5),
          customerName: customerName || "Walk-In",
          customerPhone: customerPhone || "",
          items: cart.map(i => ({ 
            name: i.name, 
            qty: i.qty, 
            price: i.price, 
            total: (i.price * i.qty) - (i.itemDiscountType === "percent" ? (i.price * i.qty * (i.itemDiscount || 0) / 100) : (i.itemDiscount || 0))
          })),
          subtotal,
          gst: gstAmount,
          discount: discountAmount,
          total,
          paymentMode: payments.length > 1 ? 'Split' : (payments[0]?.method.toUpperCase() as any || 'CASH'),
          status: 'Paid' as const,
        };
        await PrintService.printBill(bill);
      } catch (err) {
        Alert.alert("Print Error", "Failed to start print job.");
      }
    };

    const shareReceipt = async (type: 'whatsapp' | 'sms') => {
      const message = `*Receipt from PantherPOS*\n\nBill No: B-${savedBillId.substring(0, 8)}\nCustomer: ${customerName || 'Walk-in'}\nTotal: ₹${total.toFixed(2)}\n\nItems:\n${cart.map(i => `- ${i.name} x ${i.qty}`).join('\n')}\n\nThank you for shopping!`;
      const url = type === 'whatsapp' 
        ? `whatsapp://send?text=${encodeURIComponent(message)}`
        : `sms:${customerPhone}?body=${encodeURIComponent(message)}`;
      
      try {
        const canOpen = await Linking.canOpenURL(url);
        if (canOpen) {
          Linking.openURL(url);
        } else {
          Alert.alert("Error", `Cannot open ${type.toUpperCase()}.`);
        }
      } catch (err) {
        console.error(err);
      }
    };

    return (
      <View style={styles.successContainer}>
        <Animated.View style={[styles.successIcon, iconStyle]}>
          <Ionicons name="checkmark" size={52} color={Colors.textInverse} />
        </Animated.View>
        <Animated.View style={[{ alignItems: "center", gap: 8 }, textStyle]}>
          <Text style={styles.successTitle}>Payment Successful</Text>
          <Text style={styles.successSub}>Bill recorded successfully</Text>
          <Text style={styles.successAmount}>₹{total.toFixed(2)}</Text>
        </Animated.View>

        <View style={styles.shareRow}>
          <Pressable style={styles.shareBtn} onPress={() => shareReceipt('whatsapp')}>
            <Ionicons name="logo-whatsapp" size={20} color={Colors.green} />
            <Text style={styles.shareText}>WhatsApp</Text>
          </Pressable>
          <Pressable style={styles.shareBtn} onPress={() => shareReceipt('sms')}>
            <Ionicons name="chatbubble-ellipses" size={20} color={Colors.blue} />
            <Text style={styles.shareText}>SMS</Text>
          </Pressable>
          <Pressable style={[styles.shareBtn, { backgroundColor: Colors.accentSoft, borderColor: Colors.accent }]} onPress={handlePrint}>
            <Ionicons name="print" size={20} color={Colors.accent} />
            <Text style={[styles.shareText, { color: Colors.accent }]}>Print</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.replace("/(tabs)/billing"); }}
          style={({ pressed }) => [styles.newBillBtn, { opacity: pressed ? 0.85 : 1 }]}
        >
          <Ionicons name="add-circle" size={18} color={Colors.textInverse} />
          <Text style={styles.newBillText}>New Bill</Text>
        </Pressable>
        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.replace("/"); }}
          style={styles.homeLink}
        >
          <Text style={styles.homeLinkText}>Go to Dashboard</Text>
        </Pressable>
      </View>
    );
  }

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
        <MenuButton />
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Items ({cart.reduce((a, i) => a + i.qty, 0)})</Text>
              <Text style={styles.sumValue}>₹{subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.sumDivider} />
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>GST (CGST 50% + SGST 50%)</Text>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.sumValue}>₹{gstAmount.toFixed(2)}</Text>
                <Text style={{ fontSize: 10, color: Colors.textMuted }}>₹{(gstAmount/2).toFixed(2)} + ₹{(gstAmount/2).toFixed(2)}</Text>
              </View>
            </View>
            {discountAmount > 0 && (
              <>
                <View style={styles.sumDivider} />
                <View style={styles.sumRow}>
                  <Text style={styles.sumLabel}>Discount</Text>
                  <Text style={[styles.sumValue, { color: Colors.green }]}>-₹{discountAmount.toFixed(2)}</Text>
                </View>
              </>
            )}
            <View style={[styles.sumDivider, { backgroundColor: Colors.borderLight }]} />
            <View style={styles.sumRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Payments Breakdown */}
        {payments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payments Recorded</Text>
            <View style={styles.paymentSummary}>
              {payments.map((p, idx) => (
                <View key={idx} style={styles.paymentLine}>
                  <Text style={styles.paymentMethodLabel}>{p.method.toUpperCase()}</Text>
                  <Text style={styles.paymentAmount}>₹{p.amount.toFixed(2)}</Text>
                  <Pressable onPress={() => setPayments(prev => prev.filter((_, i) => i !== idx))}>
                    <Ionicons name="close-circle" size={16} color={Colors.red} />
                  </Pressable>
                </View>
              ))}
              <View style={styles.sumDivider} />
              <View style={styles.paymentLine}>
                <Text style={styles.totalLabel}>Paid</Text>
                <Text style={styles.totalValue}>₹{totalPaid.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Customer */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer</Text>
          <Pressable style={styles.customerRow} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <View style={styles.customerAvatar}>
              <Ionicons name="person" size={20} color={Colors.textMuted} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{customerName || "Walk-in Customer"}</Text>
              {customerPhone ? <Text style={styles.customerSub}>{customerPhone}</Text> : <Text style={styles.customerSub}>Tap to link a customer</Text>}
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </Pressable>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Payment</Text>
          <View style={styles.methodGrid}>
            {PAYMENT_METHODS.map(m => (
              <Pressable
                key={m.id}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedMethod(m.id); }}
                style={[styles.methodCard, selectedMethod === m.id && { borderColor: m.color, backgroundColor: m.color + "15" }]}
              >
                <View style={[styles.methodIcon, { backgroundColor: m.color + "25" }]}>
                  <Ionicons name={m.icon as any} size={22} color={m.color} />
                </View>
                <Text style={[styles.methodLabel, selectedMethod === m.id && { color: m.color }]}>{m.label}</Text>
                <Text style={styles.methodSub}>{m.sub}</Text>
                {selectedMethod === m.id && (
                  <View style={[styles.selectedCheck, { backgroundColor: m.color }]}>
                    <Ionicons name="checkmark" size={10} color={Colors.textInverse} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>

          {selectedMethod === "cash" && (
            <View style={styles.cashEntry}>
              <Text style={styles.entryLabel}>Cash Tendered</Text>
              <TextInput
                value={cashTendered}
                onChangeText={setCashTendered}
                keyboardType="numeric"
                placeholder="₹0.00"
                style={styles.modalInput}
              />
              {changeAmount > 0 && (
                <View style={styles.changeRow}>
                  <Text style={styles.changeLabel}>Change to Return:</Text>
                  <Text style={styles.changeValue}>₹{changeAmount.toFixed(2)}</Text>
                </View>
              )}
            </View>
          )}

          <Pressable 
            style={[styles.collectBtn, { marginTop: 16, backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border }]}
            onPress={() => {
              const amt = remaining;
              if (amt <= 0) return;
              setPayments(prev => [...prev, { method: selectedMethod, amount: amt }]);
              setCashTendered("");
            }}
          >
            <Text style={[styles.collectBtnText, { color: Colors.textPrimary }]}>
              Add ₹{remaining.toFixed(2)} {selectedMethod.toUpperCase()}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Collect Button */}
      <View style={[styles.footer, { bottom: bottomPad + (Platform.OS === "web" ? 0 : insets.bottom) }]}>
        <Pressable
          onPress={async () => {
            if (saving || remaining > 0) return;
            setSaving(true);

            try {
              const billNo = `B-${Date.now().toString().substring(8)}`;
              const now = new Date();
              const dateStr = now.toISOString().split('T')[0];
              const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);

              // Use primary payment mode or "Split"
              const primaryMode = payments.length > 1 ? 'Split' : payments[0]?.method.toUpperCase();

              const billId = await SupabaseService.upsertBill({
                billNo,
                date: dateStr,
                time: timeStr,
                customerName: customerName || "Walk-In",
                customerPhone: customerPhone || "",
                items: cart.map(i => ({ 
                  name: i.name, 
                  qty: i.qty, 
                  price: i.price, 
                  total: (i.price * i.qty) - (i.itemDiscountType === "percent" ? (i.price * i.qty * (i.itemDiscount || 0) / 100) : (i.itemDiscount || 0))
                })),
                subtotal,
                gst: gstAmount,
                discount: discountAmount,
                total,
                paymentMode: (primaryMode === 'Mixed' ? 'Split' : primaryMode) as any,
                status: 'Paid',
              });

              setSavedBillId(billId);

              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              clearCart();
              queryClient.invalidateQueries({ queryKey: ["recent_bills"] });
              setPaid(true);
            } catch (err: any) {
              Alert.alert("Save Error", err.message || "Failed to save bill.");
            } finally {
              setSaving(false);
            }
          }}
          disabled={saving || remaining > 0}
          style={({ pressed }) => [styles.collectBtn, { opacity: (pressed || saving || remaining > 0) ? 0.9 : 1, backgroundColor: remaining > 0 ? Colors.bgCard : Colors.accent }]}
        >
          {saving ? (
            <ActivityIndicator size="small" color={Colors.textInverse} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color={remaining > 0 ? Colors.textMuted : Colors.textInverse} />
              <Text style={[styles.collectBtnText, { color: remaining > 0 ? Colors.textMuted : Colors.textInverse }]}>
                {remaining > 0 ? `Pay Remaining ₹${remaining.toFixed(2)}` : `Complete Transaction · ₹${total.toFixed(2)}`}
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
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
  shareRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.bgCard,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  shareText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  paymentSummary: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  paymentLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentMethodLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  paymentAmount: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  cashEntry: {
    marginTop: 20,
    gap: 8,
  },
  entryLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  modalInput: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    fontFamily: "DMSans_700Bold",
    color: Colors.textPrimary,
  },
  changeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.greenSoft,
    padding: 12,
    borderRadius: 10,
    marginTop: 4,
  },
  changeLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.green,
  },
  changeValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.green,
  },
});
