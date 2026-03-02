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

type PresetPeriod = "Today" | "Yesterday" | "Last 7 Days" | "This Month" | "Last Month" | "Custom";

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [selectedPeriod, setSelectedPeriod] = useState<PresetPeriod>("Today");
  const [search, setSearch] = useState("");

  const periods: PresetPeriod[] = ["Today", "Yesterday", "Last 7 Days", "This Month", "Last Month", "Custom"];

  const filteredReports = REPORTS.filter(r =>
    search === "" || r.label.toLowerCase().includes(search.toLowerCase())
  );

  const topStats = [
    { label: "Total Sales", value: "₹24,810", sub: "+12% vs yesterday", color: Colors.accent },
    { label: "Transactions", value: "38", sub: "bills today", color: Colors.blue },
    { label: "Gross Profit", value: "32%", sub: "margin rate", color: Colors.green },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
            <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>Reports</Text>
          <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <Ionicons name="share-outline" size={22} color={Colors.textSecondary} />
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

        {/* Top Stats */}
        <View style={styles.statsRow}>
          {topStats.map(stat => (
            <View key={stat.label} style={[styles.statCard, { borderTopColor: stat.color }]}>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statSub}>{stat.sub}</Text>
            </View>
          ))}
        </View>

        {/* Mini Bar Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sales This Week</Text>
          <View style={styles.chartCard}>
            {[
              { day: "Mon", val: 18000, max: 30000 },
              { day: "Tue", val: 22000, max: 30000 },
              { day: "Wed", val: 15000, max: 30000 },
              { day: "Thu", val: 28000, max: 30000 },
              { day: "Fri", val: 30000, max: 30000 },
              { day: "Sat", val: 24000, max: 30000 },
              { day: "Sun", val: 24810, max: 30000 },
            ].map((d, i) => {
              const pct = (d.val / d.max) * 100;
              const isToday = i === 6;
              return (
                <View key={d.day} style={styles.barItem}>
                  <Text style={[styles.barValue, isToday && { color: Colors.accent }]}>
                    {d.val >= 1000 ? `₹${(d.val / 1000).toFixed(0)}k` : `₹${d.val}`}
                  </Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height: `${pct}%`, backgroundColor: isToday ? Colors.accent : Colors.bgHighlight }]} />
                  </View>
                  <Text style={[styles.barDay, isToday && { color: Colors.accent }]}>{d.day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Report Hub */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Report Hub</Text>
          <View style={styles.reportGrid}>
            {filteredReports.map(report => (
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
