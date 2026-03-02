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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

interface KPICardProps {
  label: string;
  value: string;
  sub?: string;
  trend?: number;
  color?: string;
  icon: string;
  iconLib?: "ion" | "mci";
}

function KPICard({ label, value, sub, trend, color = Colors.accent, icon, iconLib = "ion" }: KPICardProps) {
  return (
    <View style={[styles.kpiCard, { borderLeftColor: color }]}>
      <View style={styles.kpiTop}>
        <View style={[styles.kpiIconWrap, { backgroundColor: color + "20" }]}>
          {iconLib === "ion" ? (
            <Ionicons name={icon as any} size={18} color={color} />
          ) : (
            <MaterialCommunityIcons name={icon as any} size={18} color={color} />
          )}
        </View>
        {trend !== undefined && (
          <View style={[styles.trendBadge, { backgroundColor: trend >= 0 ? Colors.greenSoft : Colors.redSoft }]}>
            <Ionicons
              name={trend >= 0 ? "trending-up" : "trending-down"}
              size={12}
              color={trend >= 0 ? Colors.green : Colors.red}
            />
            <Text style={[styles.trendText, { color: trend >= 0 ? Colors.green : Colors.red }]}>
              {Math.abs(trend)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
      {sub && <Text style={styles.kpiSub}>{sub}</Text>}
    </View>
  );
}

interface QuickActionProps {
  icon: string;
  label: string;
  color: string;
  onPress: () => void;
}

function QuickAction({ icon, label, color, onPress }: QuickActionProps) {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [styles.quickAction, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: color + "20" }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </Pressable>
  );
}

interface RecentBillProps {
  id: string;
  customer: string;
  amount: string;
  time: string;
  items: number;
}

function RecentBillRow({ id, customer, amount, time, items }: RecentBillProps) {
  return (
    <View style={styles.billRow}>
      <View style={styles.billAvatar}>
        <Text style={styles.billAvatarText}>{customer.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.billInfo}>
        <Text style={styles.billCustomer}>{customer}</Text>
        <Text style={styles.billMeta}>
          #{id} · {items} item{items !== 1 ? "s" : ""} · {time}
        </Text>
      </View>
      <Text style={styles.billAmount}>{amount}</Text>
    </View>
  );
}

const RECENT_BILLS: RecentBillProps[] = [
  { id: "1042", customer: "Rajesh Kumar", amount: "₹1,240", time: "2m ago", items: 4 },
  { id: "1041", customer: "Priya Sharma", amount: "₹880", time: "15m ago", items: 2 },
  { id: "1040", customer: "Amit Singh", amount: "₹3,520", time: "32m ago", items: 7 },
  { id: "1039", customer: "Walk-in", amount: "₹450", time: "1h ago", items: 1 },
  { id: "1038", customer: "Meena Devi", amount: "₹2,100", time: "2h ago", items: 5 },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.accent}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <MenuButton />
          <View style={{ flex: 1, paddingHorizontal: 14 }}>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.businessName}>Panther Store</Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/notifications");
            }}
            style={({ pressed }) => [styles.notifBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="notifications" size={22} color={Colors.textPrimary} />
            <View style={styles.notifDot} />
          </Pressable>
        </View>

        {/* Date Bar */}
        <View style={styles.dateBanner}>
          <Ionicons name="calendar-outline" size={14} color={Colors.accent} />
          <Text style={styles.dateText}>Today · Mon, 2 Mar 2026</Text>
          <View style={styles.sessionBadge}>
            <View style={styles.sessionDot} />
            <Text style={styles.sessionText}>Session Active</Text>
          </View>
        </View>

        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          <KPICard
            label="Today's Sales"
            value="₹24,810"
            trend={12}
            color={Colors.accent}
            icon="cash"
            iconLib="ion"
          />
          <KPICard
            label="Bills Today"
            value="38"
            sub="Avg ₹653"
            color={Colors.blue}
            icon="receipt"
            iconLib="ion"
          />
          <KPICard
            label="Net Profit"
            value="₹6,420"
            trend={8}
            color={Colors.green}
            icon="trending-up"
            iconLib="ion"
          />
          <KPICard
            label="Pending Dues"
            value="₹12,300"
            sub="7 customers"
            color={Colors.red}
            icon="alert-circle"
            iconLib="ion"
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            <QuickAction
              icon="cart"
              label="New Bill"
              color={Colors.accent}
              onPress={() => router.push("/(tabs)/billing")}
            />
            <QuickAction
              icon="cube"
              label="Products"
              color={Colors.blue}
              onPress={() => router.push("/(tabs)/products")}
            />
            <QuickAction
              icon="people"
              label="Customers"
              color={Colors.green}
              onPress={() => router.push("/(tabs)/customers")}
            />
            <QuickAction
              icon="wallet"
              label="Cash"
              color={Colors.purple}
              onPress={() => router.push("/cash")}
            />
            <QuickAction
              icon="bar-chart"
              label="Reports"
              color={Colors.accentDim}
              onPress={() => router.push("/reports")}
            />
            <QuickAction
              icon="calculator"
              label="Accounting"
              color={Colors.blue}
              onPress={() => router.push("/accounting")}
            />
          </View>
        </View>

        {/* Recent Bills */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Bills</Text>
            <Pressable onPress={() => router.push("/(tabs)/billing")}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <View style={styles.card}>
            {RECENT_BILLS.map((bill, i) => (
              <View key={bill.id}>
                <RecentBillRow {...bill} />
                {i < RECENT_BILLS.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Cash Position */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cash Position</Text>
          <View style={styles.cashCard}>
            <View style={styles.cashRow}>
              <Text style={styles.cashLabel}>Cash in Drawer</Text>
              <Text style={styles.cashValue}>₹8,500</Text>
            </View>
            <View style={styles.cashDivider} />
            <View style={styles.cashRow}>
              <Text style={styles.cashLabel}>Expected Cash</Text>
              <Text style={[styles.cashValue, { color: Colors.textSecondary }]}>₹9,120</Text>
            </View>
            <View style={styles.cashDivider} />
            <View style={styles.cashRow}>
              <Text style={styles.cashLabel}>Variance</Text>
              <View style={[styles.varianceBadge, { backgroundColor: Colors.redSoft }]}>
                <Text style={[styles.varianceText, { color: Colors.red }]}>-₹620</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  greeting: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  businessName: {
    fontFamily: "DMSans_700Bold",
    fontSize: 22,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    borderWidth: 1.5,
    borderColor: Colors.bg,
  },
  dateBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: Colors.bgCard,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  sessionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  sessionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.green,
  },
  sessionText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: Colors.green,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  kpiCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    gap: 4,
  },
  kpiTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  kpiIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
  },
  trendText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
  },
  kpiValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 22,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  kpiLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  kpiSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  seeAll: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.accent,
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickAction: {
    alignItems: "center",
    gap: 8,
    width: "30%",
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  billRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  billAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.accentGlow,
    borderWidth: 1,
    borderColor: Colors.accent + "40",
    alignItems: "center",
    justifyContent: "center",
  },
  billAvatarText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.accent,
  },
  billInfo: {
    flex: 1,
  },
  billCustomer: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  billMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  billAmount: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 66,
  },
  cashCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 12,
  },
  cashRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cashLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  cashValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  cashDivider: {
    height: 1,
    backgroundColor: Colors.border,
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
});
