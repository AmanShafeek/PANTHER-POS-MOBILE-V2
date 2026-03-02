import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

type Period = "MTD" | "QTD" | "YTD";

interface Voucher {
  id: string;
  type: string;
  date: string;
  party: string;
  amount: number;
  tag: "debit" | "credit";
}

const VOUCHERS: Voucher[] = [
  { id: "V001", type: "Sales", date: "01 Mar 2026", party: "Rajesh Kumar", amount: 1240, tag: "credit" },
  { id: "V002", type: "Purchase", date: "01 Mar 2026", party: "Supplier A", amount: 8500, tag: "debit" },
  { id: "V003", type: "Expense", date: "28 Feb 2026", party: "Electricity", amount: 4200, tag: "debit" },
  { id: "V004", type: "Payment", date: "27 Feb 2026", party: "Priya Sharma", amount: 500, tag: "credit" },
  { id: "V005", type: "Journal", date: "26 Feb 2026", party: "Adjustment", amount: 200, tag: "debit" },
];

const PERIOD_DATA: Record<Period, { sales: string; expenses: string; profit: string; receivable: string; payable: string }> = {
  MTD: { sales: "₹2,48,100", expenses: "₹1,82,400", profit: "₹65,700", receivable: "₹12,300", payable: "₹24,800" },
  QTD: { sales: "₹7,24,500", expenses: "₹5,46,200", profit: "₹1,78,300", receivable: "₹12,300", payable: "₹24,800" },
  YTD: { sales: "₹28,96,000", expenses: "₹21,84,000", profit: "₹7,12,000", receivable: "₹12,300", payable: "₹24,800" },
};

function VoucherRow({ v }: { v: Voucher }) {
  const isCredit = v.tag === "credit";
  return (
    <View style={styles.voucherRow}>
      <View style={[styles.voucherIcon, { backgroundColor: isCredit ? Colors.greenSoft : Colors.redSoft }]}>
        <Ionicons
          name={isCredit ? "arrow-down" : "arrow-up"}
          size={16}
          color={isCredit ? Colors.green : Colors.red}
        />
      </View>
      <View style={styles.voucherInfo}>
        <Text style={styles.voucherParty}>{v.party}</Text>
        <Text style={styles.voucherMeta}>{v.type} · {v.date}</Text>
      </View>
      <Text style={[styles.voucherAmount, { color: isCredit ? Colors.green : Colors.textPrimary }]}>
        {isCredit ? "+" : "-"}₹{v.amount.toLocaleString()}
      </Text>
    </View>
  );
}

export default function AccountingScreen() {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>("MTD");
  const [refreshing, setRefreshing] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const data = PERIOD_DATA[period];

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
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
            <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>Accounting</Text>
          <MenuButton />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          <Pressable style={styles.qAction} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <View style={[styles.qIcon, { backgroundColor: Colors.redSoft }]}>
              <Ionicons name="receipt-outline" size={20} color={Colors.red} />
            </View>
            <Text style={styles.qLabel}>Record Expense</Text>
          </Pressable>
          <Pressable style={styles.qAction} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <View style={[styles.qIcon, { backgroundColor: Colors.blueSoft }]}>
              <Ionicons name="documents-outline" size={20} color={Colors.blue} />
            </View>
            <Text style={styles.qLabel}>All Vouchers</Text>
          </Pressable>
          <Pressable style={styles.qAction} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <View style={[styles.qIcon, { backgroundColor: Colors.greenSoft }]}>
              <Ionicons name="git-branch-outline" size={20} color={Colors.green} />
            </View>
            <Text style={styles.qLabel}>Chart of Accounts</Text>
          </Pressable>
          <Pressable style={styles.qAction} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <View style={[styles.qIcon, { backgroundColor: Colors.purpleSoft }]}>
              <Ionicons name="sync-outline" size={20} color={Colors.purple} />
            </View>
            <Text style={styles.qLabel}>Tally Sync</Text>
          </Pressable>
        </View>

        {/* Period Selector */}
        <View style={styles.periodRow}>
          {(["MTD", "QTD", "YTD"] as Period[]).map(p => (
            <Pressable
              key={p}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setPeriod(p); }}
              style={[styles.periodPill, period === p && styles.periodPillActive]}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
            </Pressable>
          ))}
        </View>

        {/* Key Indicators */}
        <View style={styles.indicatorGrid}>
          <View style={[styles.indicatorCard, { borderLeftColor: Colors.green }]}>
            <Ionicons name="trending-up" size={18} color={Colors.green} />
            <Text style={styles.indicatorValue}>{data.sales}</Text>
            <Text style={styles.indicatorLabel}>Net Sales</Text>
          </View>
          <View style={[styles.indicatorCard, { borderLeftColor: Colors.red }]}>
            <Ionicons name="trending-down" size={18} color={Colors.red} />
            <Text style={styles.indicatorValue}>{data.expenses}</Text>
            <Text style={styles.indicatorLabel}>Expenses</Text>
          </View>
          <View style={[styles.indicatorCard, { borderLeftColor: Colors.accent }]}>
            <Ionicons name="cash-outline" size={18} color={Colors.accent} />
            <Text style={[styles.indicatorValue, { color: Colors.accent }]}>{data.profit}</Text>
            <Text style={styles.indicatorLabel}>Net Income</Text>
          </View>
          <View style={[styles.indicatorCard, { borderLeftColor: Colors.blue }]}>
            <Ionicons name="arrow-forward-circle-outline" size={18} color={Colors.blue} />
            <Text style={styles.indicatorValue}>{data.receivable}</Text>
            <Text style={styles.indicatorLabel}>Receivables</Text>
          </View>
        </View>

        {/* Balances */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Balances</Text>
          <View style={styles.balanceCard}>
            <View style={styles.balanceRow}>
              <View style={styles.balanceLeft}>
                <Ionicons name="wallet-outline" size={18} color={Colors.green} />
                <Text style={styles.balanceLabel}>Cash in Hand</Text>
              </View>
              <Text style={styles.balanceValue}>₹8,500</Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceRow}>
              <View style={styles.balanceLeft}>
                <Ionicons name="card-outline" size={18} color={Colors.blue} />
                <Text style={styles.balanceLabel}>Bank Balance</Text>
              </View>
              <Text style={styles.balanceValue}>₹1,24,350</Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceRow}>
              <View style={styles.balanceLeft}>
                <Ionicons name="arrow-up-circle-outline" size={18} color={Colors.accent} />
                <Text style={styles.balanceLabel}>Payables</Text>
              </View>
              <Text style={[styles.balanceValue, { color: Colors.accent }]}>{data.payable}</Text>
            </View>
          </View>
        </View>

        {/* Tools */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accounting Tools</Text>
          <View style={styles.toolsCard}>
            {[
              { icon: "pie-chart-outline", label: "Balance Sheet", color: Colors.blue },
              { icon: "scale-outline", label: "Trial Balance", color: Colors.purple },
              { icon: "document-text-outline", label: "P&L Statement", color: Colors.green },
              { icon: "receipt-outline", label: "GST Returns", color: Colors.accent },
            ].map((tool, i, arr) => (
              <View key={tool.label}>
                <Pressable
                  style={({ pressed }) => [styles.toolRow, { opacity: pressed ? 0.75 : 1 }]}
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                >
                  <View style={[styles.toolIcon, { backgroundColor: tool.color + "20" }]}>
                    <Ionicons name={tool.icon as any} size={18} color={tool.color} />
                  </View>
                  <Text style={styles.toolLabel}>{tool.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                </Pressable>
                {i < arr.length - 1 && <View style={styles.toolDivider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Recent Vouchers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Vouchers</Text>
          <View style={styles.voucherCard}>
            {VOUCHERS.map((v, i) => (
              <View key={v.id}>
                <VoucherRow v={v} />
                {i < VOUCHERS.length - 1 && <View style={styles.voucherDivider} />}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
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
  quickRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
    justifyContent: "space-between",
  },
  qAction: {
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  qIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  qLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  periodRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  periodPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  periodPillActive: {
    backgroundColor: Colors.accent,
  },
  periodText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textMuted,
  },
  periodTextActive: {
    color: Colors.textInverse,
  },
  indicatorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  indicatorCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    gap: 6,
  },
  indicatorValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  indicatorLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  balanceCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  balanceLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  balanceLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  balanceValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  balanceDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  toolsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  toolRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 14,
  },
  toolIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toolLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  toolDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 68,
  },
  voucherCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  voucherRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  voucherIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  voucherInfo: { flex: 1 },
  voucherParty: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  voucherMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  voucherAmount: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
  },
  voucherDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 62,
  },
});
