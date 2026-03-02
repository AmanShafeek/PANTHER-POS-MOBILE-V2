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
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

interface RecentBillProps {
  id: string;
  customer: string;
  amount: string;
  time: string;
  items: number;
  status: "paid" | "credit";
}

function RecentBillRow({ id, customer, amount, time, items, status }: RecentBillProps) {
  const initials = customer.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
  return (
    <Pressable
      style={({ pressed }) => [styles.billRow, { opacity: pressed ? 0.75 : 1 }]}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
    >
      <View style={styles.billAvatar}>
        <Text style={styles.billAvatarText}>{initials}</Text>
      </View>
      <View style={styles.billInfo}>
        <Text style={styles.billCustomer}>{customer}</Text>
        <Text style={styles.billMeta}>
          #{id} · {items} item{items !== 1 ? "s" : ""} · {time}
        </Text>
      </View>
      <View style={{ alignItems: "flex-end", gap: 4 }}>
        <Text style={styles.billAmount}>{amount}</Text>
        <View style={[styles.statusChip, { backgroundColor: status === "paid" ? Colors.greenSoft : Colors.accentSoft }]}>
          <Text style={[styles.statusText, { color: status === "paid" ? Colors.green : Colors.accent }]}>
            {status === "paid" ? "Paid" : "Credit"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const RECENT_BILLS: RecentBillProps[] = [
  { id: "1042", customer: "Rajesh Kumar",  amount: "₹1,240", time: "2m ago",  items: 4, status: "paid" },
  { id: "1041", customer: "Priya Sharma",  amount: "₹880",   time: "15m ago", items: 2, status: "credit" },
  { id: "1040", customer: "Amit Singh",    amount: "₹3,520", time: "32m ago", items: 7, status: "paid" },
  { id: "1039", customer: "Walk-in",       amount: "₹450",   time: "1h ago",  items: 1, status: "paid" },
  { id: "1038", customer: "Meena Devi",    amount: "₹2,100", time: "2h ago",  items: 5, status: "credit" },
];

const QUICK_ACTIONS = [
  { icon: "cart",        label: "New Bill",    color: Colors.accent,  path: "/(tabs)/billing"   },
  { icon: "cube",        label: "Products",    color: Colors.blue,    path: "/(tabs)/products"  },
  { icon: "people",      label: "Customers",   color: Colors.green,   path: "/(tabs)/customers" },
  { icon: "wallet",      label: "Cash",        color: Colors.purple,  path: "/cash"             },
  { icon: "bar-chart",   label: "Reports",     color: Colors.accentDim, path: "/reports"        },
  { icon: "calculator",  label: "Accounting",  color: Colors.blue,    path: "/accounting"       },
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
      {/* Ambient glow */}
      <View style={styles.ambientGlow} pointerEvents="none" />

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
            <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
            <View style={styles.notifDot} />
          </Pressable>
        </View>

        {/* Hero Revenue Card */}
        <Pressable
          style={({ pressed }) => [styles.heroCard, { opacity: pressed ? 0.94 : 1 }]}
          onPress={() => router.push("/reports")}
        >
          <LinearGradient
            colors={["#1C1408", "#0A0A0F"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroGlowCircle} pointerEvents="none" />
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Today's Revenue</Text>
              <Text style={styles.heroValue}>₹24,810</Text>
            </View>
            <View style={styles.heroBadge}>
              <Ionicons name="trending-up" size={13} color={Colors.green} />
              <Text style={styles.heroBadgeText}>+12%</Text>
            </View>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>38</Text>
              <Text style={styles.heroStatLabel}>Bills</Text>
            </View>
            <View style={styles.heroStatSep} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>₹653</Text>
              <Text style={styles.heroStatLabel}>Avg Ticket</Text>
            </View>
            <View style={styles.heroStatSep} />
            <View style={styles.heroStat}>
              <Text style={[styles.heroStatValue, { color: Colors.green }]}>₹6,420</Text>
              <Text style={styles.heroStatLabel}>Net Profit</Text>
            </View>
          </View>
        </Pressable>

        {/* KPI Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.kpiRow}
        >
          {[
            { label: "Cash Drawer",  value: "₹8,500",  color: Colors.accent,  icon: "cash-outline" },
            { label: "Pending Dues", value: "₹12,300", color: Colors.red,     icon: "alert-circle-outline" },
            { label: "Low Stock",    value: "3 SKUs",   color: Colors.purple,  icon: "warning-outline" },
            { label: "Customers",    value: "124",      color: Colors.blue,    icon: "people-outline" },
          ].map((chip) => (
            <Pressable
              key={chip.label}
              style={({ pressed }) => [styles.kpiChip, { opacity: pressed ? 0.7 : 1 }]}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <View style={[styles.kpiChipIcon, { backgroundColor: chip.color + "20" }]}>
                <Ionicons name={chip.icon as any} size={16} color={chip.color} />
              </View>
              <View>
                <Text style={styles.kpiChipValue}>{chip.value}</Text>
                <Text style={styles.kpiChipLabel}>{chip.label}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>
          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((action) => (
              <Pressable
                key={action.label}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push(action.path as any);
                }}
                style={({ pressed }) => [styles.quickAction, { opacity: pressed ? 0.7 : 1 }]}
              >
                <LinearGradient
                  colors={[action.color + "28", action.color + "08"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.quickActionGrad}
                >
                  <Ionicons name={action.icon as any} size={26} color={action.color} />
                </LinearGradient>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Bills */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Bills</Text>
            <Pressable
              onPress={() => router.push("/(tabs)/billing")}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Text style={styles.seeAll}>View all</Text>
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

        {/* Session Banner */}
        <View style={styles.sessionBanner}>
          <View style={styles.sessionLeft}>
            <View style={styles.sessionPulse} />
            <Text style={styles.sessionText}>Session Active · Mon, 2 Mar 2026</Text>
          </View>
          <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}>
            <Text style={styles.sessionEnd}>End Day</Text>
          </Pressable>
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
  ambientGlow: {
    position: "absolute",
    top: -60,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Colors.accent,
    opacity: 0.045,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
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
    marginTop: 1,
    letterSpacing: -0.4,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    borderWidth: 1.5,
    borderColor: Colors.bg,
  },

  /* Hero Card */
  heroCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.accent + "30",
    overflow: "hidden",
    padding: 20,
  },
  heroGlowCircle: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.accent,
    opacity: 0.07,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  heroLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  heroValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 38,
    color: Colors.textPrimary,
    letterSpacing: -1.5,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.greenSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 4,
  },
  heroBadgeText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 12,
    color: Colors.green,
  },
  heroDivider: {
    height: 1,
    backgroundColor: Colors.accent + "18",
    marginBottom: 16,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroStat: {
    flex: 1,
    alignItems: "center",
  },
  heroStatValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  heroStatLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  heroStatSep: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },

  /* KPI Chips */
  kpiRow: {
    paddingHorizontal: 20,
    gap: 10,
    paddingBottom: 4,
  },
  kpiChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  kpiChipIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiChipValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  kpiChipLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },

  /* Sections */
  section: {
    paddingHorizontal: 20,
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  seeAll: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.accent,
  },

  /* Quick Actions */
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
  quickActionGrad: {
    width: 62,
    height: 62,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickActionLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: Colors.textSecondary,
  },

  /* Bills */
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  billRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  billAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accent + "30",
    alignItems: "center",
    justifyContent: "center",
  },
  billAvatarText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 13,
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
    fontSize: 14,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  statusChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "flex-end",
  },
  statusText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 68,
  },

  /* Session Banner */
  sessionBanner: {
    marginHorizontal: 20,
    marginTop: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  sessionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sessionPulse: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.green,
  },
  sessionText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  sessionEnd: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: Colors.red,
  },
});
