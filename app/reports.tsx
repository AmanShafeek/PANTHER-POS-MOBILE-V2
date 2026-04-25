import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";
import { SupabaseService, Bill } from "@/services/SupabaseService";
import { useQuery } from "@tanstack/react-query";

type PresetPeriod = "Today" | "Yesterday" | "Last 7 Days" | "This Month" | "Last Month" | "Custom";

function getDateRange(period: PresetPeriod): { start: string; end: string } {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0];

  switch (period) {
    case "Today":
      return { start: fmt(now), end: fmt(now) };
    case "Yesterday": {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return { start: fmt(y), end: fmt(y) };
    }
    case "Last 7 Days": {
      const s = new Date(now);
      s.setDate(s.getDate() - 6);
      return { start: fmt(s), end: fmt(now) };
    }
    case "This Month": {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start: fmt(s), end: fmt(now) };
    }
    case "Last Month": {
      const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const e = new Date(now.getFullYear(), now.getMonth(), 0);
      return { start: fmt(s), end: fmt(e) };
    }
    default:
      return { start: fmt(now), end: fmt(now) };
  }
}

export default function ReportsScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);

  const REPORTS = [
    { id: "R01", icon: "bar-chart", label: "Sales Report", desc: "Daily, weekly, monthly breakdown", color: Colors.accent },
    { id: "R02", icon: "trending-up", label: "Profit & Loss", desc: "Revenue, expenses, net profit", color: Colors.green },
    { id: "R03", icon: "receipt", label: "GST Summary", desc: "GSTR-1, GSTR-3B, HSN data", color: Colors.blue },
    { id: "R04", icon: "cube", label: "Stock Report", desc: "Inventory value, movements", color: Colors.purple },
    { id: "R05", icon: "people", label: "Customer Report", desc: "Top customers, dues, CRM", color: Colors.accentDim },
    { id: "R06", icon: "card", label: "Payment Report", desc: "Cash, UPI, card collection", color: Colors.green },
    { id: "R07", icon: "document-text", label: "Purchase Report", desc: "Supplier invoices, costs", color: Colors.red },
    { id: "R08", icon: "analytics", label: "Category Sales", desc: "Group-wise performance", color: Colors.blue },
  ];

  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [selectedPeriod, setSelectedPeriod] = useState<PresetPeriod>("Today");
  const periods: PresetPeriod[] = ["Today", "Yesterday", "Last 7 Days", "This Month", "Last Month"];

  const dateRange = useMemo(() => getDateRange(selectedPeriod), [selectedPeriod]);

  // Live sales stats from Supabase
  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
    isRefetching,
  } = useQuery({
    queryKey: ["sales-stats", dateRange.start, dateRange.end],
    queryFn: () => SupabaseService.fetchSalesStats(dateRange.start, dateRange.end),
    staleTime: 1000 * 60 * 2,
  });

  // Top products
  const { data: topProducts = [] } = useQuery({
    queryKey: ["top-products"],
    queryFn: () => SupabaseService.fetchTopProducts(5),
    staleTime: 1000 * 60 * 5,
  });

  // Bills for weekly chart
  const { data: weekBills = [] } = useQuery({
    queryKey: ["bills-week"],
    queryFn: () => SupabaseService.fetchBills(200),
    staleTime: 1000 * 60 * 5,
  });

  // Compute daily totals for bar chart (last 7 days)
  const weeklyData = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const result: { day: string; val: number; isToday: boolean }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = days[d.getDay()];

      const dayTotal = weekBills
        .filter((b: Bill) => b.date === dateStr)
        .reduce((acc: number, b: Bill) => acc + b.total, 0);

      result.push({ day: dayName, val: dayTotal, isToday: i === 0 });
    }

    return result;
  }, [weekBills]);

  const maxVal = Math.max(...weeklyData.map(d => d.val), 1);

  const totalSales = stats?.totalSales ?? 0;
  const totalBills = stats?.totalBills ?? 0;
  const grossMargin = totalSales > 0 ? Math.round((totalSales - (stats?.totalDiscount ?? 0)) / totalSales * 100) : 0;

  // Payment breakdown for pie-like display
  const paymentBreakdown = stats?.paymentBreakdown ?? {};

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetchStats()}
            tintColor={Colors.accent}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <MenuButton />
          <Text style={styles.headerTitle}>Reports</Text>
          <Pressable onPress={() => router.push("/sales-history")} style={styles.historyBtn}>
            <Ionicons name="time-outline" size={20} color={Colors.accent} />
          </Pressable>
        </View>

        {/* Period Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.periodRow}
        >
          {periods.map(p => (
            <Pressable
              key={p}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedPeriod(p); }}
              style={[styles.periodChip, selectedPeriod === p && styles.periodChipActive]}
            >
              <Text style={[styles.periodText, selectedPeriod === p && styles.periodTextActive]}>{p}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Top Stats — LIVE */}
        {statsLoading ? (
          <View style={{ padding: 40, alignItems: "center" }}>
            <ActivityIndicator size="large" color={Colors.accent} />
            <Text style={[styles.statSub, { marginTop: 12 }]}>Loading live data...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { borderTopColor: Colors.accent }]}>
                <Text style={[styles.statValue, { color: Colors.accent }]}>
                  ₹{totalSales >= 1000 ? `${(totalSales / 1000).toFixed(1)}k` : totalSales.toFixed(0)}
                </Text>
                <Text style={styles.statLabel}>Total Sales</Text>
                <Text style={styles.statSub}>{selectedPeriod}</Text>
              </View>
              <View style={[styles.statCard, { borderTopColor: Colors.blue }]}>
                <Text style={[styles.statValue, { color: Colors.blue }]}>{totalBills}</Text>
                <Text style={styles.statLabel}>Transactions</Text>
                <Text style={styles.statSub}>bills {selectedPeriod.toLowerCase()}</Text>
              </View>
              <View style={[styles.statCard, { borderTopColor: Colors.green }]}>
                <Text style={[styles.statValue, { color: Colors.green }]}>{grossMargin}%</Text>
                <Text style={styles.statLabel}>Net Margin</Text>
                <Text style={styles.statSub}>after discounts</Text>
              </View>
            </View>

            {/* Payment Breakdown */}
            {Object.keys(paymentBreakdown).length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Breakdown</Text>
                <View style={styles.paymentCard}>
                  {Object.entries(paymentBreakdown).map(([mode, amount]) => {
                    const pct = totalSales > 0 ? (amount / totalSales) * 100 : 0;
                    const modeColor = mode.includes("Cash") ? Colors.green
                      : mode.includes("UPI") ? Colors.blue
                      : mode.includes("Card") ? Colors.purple
                      : Colors.accent;

                    return (
                      <View key={mode} style={styles.paymentRow}>
                        <View style={styles.paymentLeft}>
                          <View style={[styles.paymentDot, { backgroundColor: modeColor }]} />
                          <Text style={styles.paymentMode}>{mode}</Text>
                        </View>
                        <View style={styles.paymentRight}>
                          <Text style={styles.paymentAmount}>₹{amount.toFixed(0)}</Text>
                          <View style={styles.paymentBarTrack}>
                            <View style={[styles.paymentBarFill, {
                              width: `${pct}%`,
                              backgroundColor: modeColor,
                            }]} />
                          </View>
                          <Text style={styles.paymentPct}>{pct.toFixed(0)}%</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Weekly Chart — LIVE */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sales This Week</Text>
              <View style={styles.chartCard}>
                {weeklyData.map((d) => {
                  const pct = maxVal > 0 ? (d.val / maxVal) * 100 : 0;
                  return (
                    <View key={d.day} style={styles.barItem}>
                      <Text style={[styles.barValue, d.isToday && { color: Colors.accent }]}>
                        {d.val >= 1000 ? `₹${(d.val / 1000).toFixed(0)}k` : d.val > 0 ? `₹${d.val}` : "—"}
                      </Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, {
                          height: `${Math.max(pct, 2)}%`,
                          backgroundColor: d.isToday ? Colors.accent : Colors.bgHighlight,
                        }]} />
                      </View>
                      <Text style={[styles.barDay, d.isToday && { color: Colors.accent }]}>{d.day}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Top Products — LIVE */}
            {topProducts.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Top Selling Products</Text>
                <View style={styles.topProductsCard}>
                  {topProducts.map((p, i) => (
                    <View key={p.name} style={[styles.topProductRow, i < topProducts.length - 1 && styles.topProductBorder]}>
                      <View style={styles.topProductRank}>
                        <Text style={styles.topProductRankText}>#{i + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.topProductName} numberOfLines={1}>{p.name}</Text>
                        <Text style={styles.topProductMeta}>{p.totalQty} sold</Text>
                      </View>
                      <Text style={styles.topProductRevenue}>₹{p.totalRevenue.toFixed(0)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}

        {/* Report Hub */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Report Hub</Text>
          <View style={styles.reportGrid}>
            {REPORTS.map(report => (
              <Pressable
                key={report.id}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                style={({ pressed }) => [styles.reportCard, { opacity: pressed ? 0.75 : 1 }]}
              >
                <View style={[styles.reportIcon, { backgroundColor: report.color + "20" }]}>
                  <Ionicons name={report.icon as any} size={22} color={report.color} />
                </View>
                <Text style={styles.reportLabel}>{report.label}</Text>
                <Text style={styles.reportDesc} numberOfLines={2}>{report.desc}</Text>
                <View style={styles.reportFooter}>
                  <Ionicons name="cloud-download-outline" size={14} color={Colors.textMuted} />
                  <Text style={styles.exportText}>PDF</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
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
  historyBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  periodRow: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 16,
  },
  periodChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  periodChipActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  periodText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  periodTextActive: { color: Colors.accent },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopWidth: 2,
    gap: 3,
  },
  statValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: Colors.textSecondary,
  },
  statSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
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
  // Payment Breakdown
  paymentCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  paymentLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: 80,
  },
  paymentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  paymentMode: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textPrimary,
  },
  paymentRight: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "flex-end",
  },
  paymentAmount: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
    width: 70,
    textAlign: "right",
  },
  paymentBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.bgHighlight,
    borderRadius: 3,
    overflow: "hidden",
    maxWidth: 80,
  },
  paymentBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  paymentPct: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    width: 30,
    textAlign: "right",
  },
  // Chart
  chartCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    height: 160,
  },
  barItem: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
    gap: 4,
  },
  barValue: {
    fontFamily: "DMSans_400Regular",
    fontSize: 9,
    color: Colors.textMuted,
  },
  barTrack: {
    flex: 1,
    width: "70%",
    maxWidth: 28,
    backgroundColor: Colors.bgHighlight,
    borderRadius: 4,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: 4,
    minHeight: 4,
  },
  barDay: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
    color: Colors.textMuted,
  },
  // Top Products
  topProductsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  topProductRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  topProductBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  topProductRank: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  topProductRankText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 12,
    color: Colors.accent,
  },
  topProductName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  topProductMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  topProductRevenue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  // Report Hub Grid
  reportGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  reportCard: {
    width: "47%",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  reportIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  reportLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  reportDesc: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  reportFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  exportText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: Colors.textMuted,
  },
});
