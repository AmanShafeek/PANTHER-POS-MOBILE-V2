import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  RefreshControl,
  Modal,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";

const DENOMINATIONS = [
  { value: 500, label: "₹500" },
  { value: 200, label: "₹200" },
  { value: 100, label: "₹100" },
  { value: 50, label: "₹50" },
  { value: 20, label: "₹20" },
  { value: 10, label: "₹10" },
  { value: 5, label: "₹5" },
  { value: 2, label: "₹2" },
  { value: 1, label: "₹1" },
];

interface ClosedSession {
  id: string;
  date: string;
  open: number;
  close: number;
  sales: number;
  variance: number;
}
export default function CashScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const SESSIONS: ClosedSession[] = [
    { id: "S001", date: "01 Mar 2026", open: 2000, close: 8500, sales: 6800, variance: -300 },
    { id: "S002", date: "28 Feb 2026", open: 1500, close: 9200, sales: 8000, variance: -300 },
    { id: "S003", date: "27 Feb 2026", open: 2000, close: 11400, sales: 9600, variance: -200 },
    { id: "S004", date: "26 Feb 2026", open: 2500, close: 7800, sales: 5700, variance: 600 },
  ];

  function DenomRow({ denom, count, onChange }: {
    denom: typeof DENOMINATIONS[0];
    count: string;
    onChange: (v: string) => void;
  }) {
    const total = (parseInt(count) || 0) * denom.value;
    return (
      <View style={styles.denomRow}>
        <Text style={styles.denomLabel}>{denom.label}</Text>
        <View style={styles.denomCenter}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onChange(String(Math.max(0, (parseInt(count) || 0) - 1))); }}
            style={styles.denomBtn}
          >
            <Ionicons name="remove" size={14} color={Colors.textPrimary} />
          </Pressable>
          <TextInput
            value={count}
            onChangeText={onChange}
            keyboardType="numeric"
            style={styles.denomInput}
            selectTextOnFocus
          />
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onChange(String((parseInt(count) || 0) + 1)); }}
            style={[styles.denomBtn, { backgroundColor: Colors.accentSoft }]}
          >
            <Ionicons name="add" size={14} color={Colors.accent} />
          </Pressable>
        </View>
        <Text style={styles.denomTotal}>{total > 0 ? `₹${total}` : "—"}</Text>
      </View>
    );
  }


  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [counts, setCounts] = useState<Record<number, string>>(
    Object.fromEntries(DENOMINATIONS.map(d => [d.value, ""]))
  );
  const [activeTab, setActiveTab] = useState<"session" | "calculator" | "history">("session");
  const [refreshing, setRefreshing] = useState(false);
  const [cashModalType, setCashModalType] = useState<"drop" | "payout" | null>(null);
  const [cashAmount, setCashAmount] = useState("");
  const [cashNote, setCashNote] = useState("");
  const [cashEntries, setCashEntries] = useState<{ type: string; amount: number; note: string; time: string }[]>([]);

  const totalDrops = cashEntries.filter(e => e.type === "drop").reduce((a, e) => a + e.amount, 0);
  const totalPayouts = cashEntries.filter(e => e.type === "payout").reduce((a, e) => a + e.amount, 0);

  function handleCashEntry() {
    const amount = parseFloat(cashAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Invalid", "Enter a valid amount greater than 0.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCashEntries(prev => [
      ...prev,
      {
        type: cashModalType || "drop",
        amount,
        note: cashNote.trim() || (cashModalType === "drop" ? "Cash Drop" : "Cash Payout"),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setCashAmount("");
    setCashNote("");
    setCashModalType(null);
  }

  const cashTotal = DENOMINATIONS.reduce((acc, d) => acc + (parseInt(counts[d.value]) || 0) * d.value, 0);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); }} tintColor={Colors.accent} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <MenuButton />
          <Text style={styles.headerTitle}>Cash Management</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* KPI Bar */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { borderLeftColor: Colors.green }]}>
            <Text style={styles.kpiValue}>₹8,500</Text>
            <Text style={styles.kpiLabel}>In Hand</Text>
          </View>
          <View style={[styles.kpiCard, { borderLeftColor: Colors.red }]}>
            <Text style={[styles.kpiValue, { color: Colors.red }]}>-₹620</Text>
            <Text style={styles.kpiLabel}>Variance</Text>
          </View>
          <View style={[styles.kpiCard, { borderLeftColor: Colors.blue }]}>
            <Text style={styles.kpiValue}>3</Text>
            <Text style={styles.kpiLabel}>Sessions</Text>
          </View>
        </View>

        {/* Tab Row */}
        <View style={styles.tabRow}>
          {([
            { id: "session", label: "Session" },
            { id: "calculator", label: "Counter" },
            { id: "history", label: "History" },
          ] as const).map(t => (
            <Pressable
              key={t.id}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveTab(t.id); }}
              style={[styles.tabPill, activeTab === t.id && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, activeTab === t.id && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        {activeTab === "session" && (
          <View style={styles.section}>
            {/* Session Card */}
            <View style={styles.sessionCard}>
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Opening Balance</Text>
                <Text style={styles.sessionValue}>₹2,000</Text>
              </View>
              <View style={styles.sessionDivider} />
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Cash Sales</Text>
                <Text style={[styles.sessionValue, { color: Colors.green }]}>+₹6,800</Text>
              </View>
              <View style={styles.sessionDivider} />
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Drops</Text>
                <Text style={[styles.sessionValue, { color: Colors.red }]}>-₹300</Text>
              </View>
              <View style={styles.sessionDivider} />
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Expected</Text>
                <Text style={styles.sessionValue}>₹8,500</Text>
              </View>
              <View style={styles.sessionDivider} />
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Actual Cash</Text>
                <Text style={styles.sessionValue}>₹8,500</Text>
              </View>
              <View style={styles.sessionDivider} />
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Variance</Text>
                <View style={[styles.varianceBadge, { backgroundColor: Colors.redSoft }]}>
                  <Text style={[styles.varianceText, { color: Colors.red }]}>-₹620</Text>
                </View>
              </View>
            </View>

            {/* Operations */}
            <View style={styles.opsRow}>
              <Pressable
                style={styles.opBtn}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCashModalType("drop"); }}
              >
                <Ionicons name="arrow-down" size={18} color={Colors.blue} />
                <Text style={styles.opLabel}>Record Drop</Text>
                {totalDrops > 0 && <Text style={[styles.opBadge, { color: Colors.blue }]}>₹{totalDrops}</Text>}
              </Pressable>
              <Pressable
                style={styles.opBtn}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCashModalType("payout"); }}
              >
                <Ionicons name="arrow-up" size={18} color={Colors.accent} />
                <Text style={styles.opLabel}>Record Payout</Text>
                {totalPayouts > 0 && <Text style={[styles.opBadge, { color: Colors.accent }]}>₹{totalPayouts}</Text>}
              </Pressable>
            </View>

            {/* Cash Entries Log */}
            {cashEntries.length > 0 && (
              <View style={[styles.sessionCard, { marginBottom: 16 }]}>
                <View style={[styles.sessionRow, { paddingBottom: 6 }]}>
                  <Text style={[styles.sessionLabel, { fontFamily: "DMSans_600SemiBold" }]}>Recent Cash Entries</Text>
                </View>
                {cashEntries.map((entry, i) => (
                  <View key={i}>
                    <View style={styles.sessionDivider} />
                    <View style={styles.sessionRow}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Ionicons
                          name={entry.type === "drop" ? "arrow-down" : "arrow-up"}
                          size={14}
                          color={entry.type === "drop" ? Colors.blue : Colors.accent}
                        />
                        <View>
                          <Text style={styles.sessionLabel}>{entry.note}</Text>
                          <Text style={[styles.sessionLabel, { fontSize: 11, color: Colors.textMuted }]}>{entry.time}</Text>
                        </View>
                      </View>
                      <Text style={[styles.sessionValue, {
                        color: entry.type === "drop" ? Colors.red : Colors.green
                      }]}>
                        {entry.type === "drop" ? "-" : "+"}₹{entry.amount}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <Pressable
              style={({ pressed }) => [styles.closeSessionBtn, { opacity: pressed ? 0.85 : 1 }]}
              onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)}
            >
              <Ionicons name="lock-closed" size={18} color={Colors.textInverse} />
              <Text style={styles.closeSessionText}>Finalize & Close Session</Text>
            </Pressable>
          </View>
        )}

        {activeTab === "calculator" && (
          <View style={styles.section}>
            <View style={styles.calcHeader}>
              <Text style={styles.calcTitle}>Cash Counting</Text>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCounts(Object.fromEntries(DENOMINATIONS.map(d => [d.value, ""]))); }}>
                <Ionicons name="refresh" size={18} color={Colors.textMuted} />
              </Pressable>
            </View>

            <View style={styles.calcCard}>
              {DENOMINATIONS.map((d, i) => (
                <View key={d.value}>
                  <DenomRow
                    denom={d}
                    count={counts[d.value]}
                    onChange={(v) => setCounts(prev => ({ ...prev, [d.value]: v }))}
                  />
                  {i < DENOMINATIONS.length - 1 && <View style={styles.denomDivider} />}
                </View>
              ))}
            </View>

            <View style={styles.totalCard}>
              <View>
                <Text style={styles.totalLabel}>Total Cash Counted</Text>
                <Text style={styles.totalValue}>₹{cashTotal.toLocaleString()}</Text>
              </View>
              <Pressable
                style={({ pressed }) => [styles.applyBtn, { opacity: pressed ? 0.8 : 1 }]}
                onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
              >
                <Text style={styles.applyText}>Apply</Text>
              </Pressable>
            </View>
          </View>
        )}

        {activeTab === "history" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Closed Sessions</Text>
            {SESSIONS.map(s => (
              <Pressable
                key={s.id}
                style={({ pressed }) => [styles.sessionHistCard, { opacity: pressed ? 0.8 : 1 }]}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              >
                <View style={styles.histTop}>
                  <Text style={styles.histDate}>{s.date}</Text>
                  <View style={[styles.varianceBadge, { backgroundColor: s.variance >= 0 ? Colors.greenSoft : Colors.redSoft }]}>
                    <Text style={[styles.varianceText, { color: s.variance >= 0 ? Colors.green : Colors.red }]}>
                      {s.variance >= 0 ? "+" : ""}₹{Math.abs(s.variance)}
                    </Text>
                  </View>
                </View>
                <View style={styles.histRow}>
                  <Text style={styles.histLabel}>Opening: <Text style={styles.histVal}>₹{s.open.toLocaleString()}</Text></Text>
                  <Text style={styles.histLabel}>Sales: <Text style={[styles.histVal, { color: Colors.green }]}>₹{s.sales.toLocaleString()}</Text></Text>
                  <Text style={styles.histLabel}>Closing: <Text style={styles.histVal}>₹{s.close.toLocaleString()}</Text></Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Cash Drop/Payout Modal */}
      <Modal
        visible={!!cashModalType}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCashModalType(null)}
      >
        <View style={[styles.modalContainer, { backgroundColor: Colors.bg }]}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {cashModalType === "drop" ? "Record Cash Drop" : "Record Cash Payout"}
            </Text>
            <Pressable onPress={() => setCashModalType(null)}>
              <Ionicons name="close-circle" size={28} color={Colors.textMuted} />
            </Pressable>
          </View>

          <Text style={styles.modalSubtitle}>
            {cashModalType === "drop"
              ? "Remove cash from the drawer (e.g., safe deposit)"
              : "Record a cash payout (e.g., vendor payment, refund)"}
          </Text>

          <View style={styles.modalField}>
            <Text style={styles.modalFieldLabel}>Amount (₹)</Text>
            <TextInput
              value={cashAmount}
              onChangeText={setCashAmount}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={Colors.textMuted}
              style={styles.modalInput}
              autoFocus
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalFieldLabel}>Note / Reason</Text>
            <TextInput
              value={cashNote}
              onChangeText={setCashNote}
              placeholder={cashModalType === "drop" ? "e.g., Safe deposit" : "e.g., Milk vendor payment"}
              placeholderTextColor={Colors.textMuted}
              style={styles.modalInput}
            />
          </View>

          {/* Quick amount buttons */}
          <View style={styles.quickAmountRow}>
            {[100, 500, 1000, 2000, 5000].map(amt => (
              <Pressable
                key={amt}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCashAmount(String(amt)); }}
                style={[styles.quickAmountBtn, Number(cashAmount) === amt && { borderColor: Colors.accent, backgroundColor: Colors.accentSoft }]}
              >
                <Text style={[styles.quickAmountText, Number(cashAmount) === amt && { color: Colors.accent }]}>₹{amt}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={handleCashEntry}
            style={({ pressed }) => [styles.closeSessionBtn, { opacity: pressed ? 0.85 : 1, backgroundColor: cashModalType === "drop" ? Colors.blue : Colors.accent }]}
          >
            <Ionicons name="checkmark-circle" size={20} color={Colors.textInverse} />
            <Text style={styles.closeSessionText}>
              {cashModalType === "drop" ? "Record Drop" : "Record Payout"}
            </Text>
          </Pressable>
        </View>
      </Modal>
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
  kpiRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    gap: 4,
  },
  kpiValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  kpiLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  tabPillActive: { backgroundColor: Colors.accent },
  tabText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: Colors.textMuted,
  },
  tabTextActive: { color: Colors.textInverse },
  section: { paddingHorizontal: 20 },
  sessionCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  sessionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  sessionLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sessionValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  sessionDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 14,
  },
  varianceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  varianceText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 13,
  },
  opsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  opBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  opLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  closeSessionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.red,
    borderRadius: 14,
    paddingVertical: 16,
    marginBottom: 20,
  },
  closeSessionText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textInverse,
  },
  calcHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  calcTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  calcCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 14,
  },
  denomRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  denomLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 14,
    color: Colors.textPrimary,
    width: 48,
  },
  denomCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  denomBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  denomInput: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
    width: 48,
    textAlign: "center",
    backgroundColor: Colors.bgHighlight,
    borderRadius: 8,
    paddingVertical: 4,
  },
  denomTotal: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
    width: 60,
    textAlign: "right",
  },
  denomDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 14,
  },
  totalCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.accent + "40",
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  totalLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  totalValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 24,
    color: Colors.accent,
    marginTop: 4,
  },
  applyBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  applyText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textInverse,
  },
  sectionTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  sessionHistCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 10,
  },
  histTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  histDate: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  histRow: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  histLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginRight: 10,
  },
  histVal: {
    fontFamily: "DMSans_600SemiBold",
    color: Colors.textPrimary,
  },
  opBadge: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    padding: 20,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
    alignSelf: "center",
    marginBottom: 20,
    marginTop: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: Colors.textPrimary,
  },
  modalSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  modalField: {
    marginBottom: 16,
  },
  modalFieldLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "DMSans_600SemiBold",
    fontSize: 18,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickAmountRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
    flexWrap: "wrap",
  },
  quickAmountBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickAmountText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
