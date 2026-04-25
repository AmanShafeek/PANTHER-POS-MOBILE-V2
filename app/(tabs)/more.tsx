import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";

interface MenuItemProps {
  icon: string;
  label: string;
  sub: string;
  color: string;
  onPress: () => void;
  badge?: string;
}

export default function MoreScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  function MenuItem({ icon, label, sub, color, onPress, badge }: MenuItemProps) {
    return (
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.75 : 1 }]}
      >
        <View style={[styles.menuIcon, { backgroundColor: color + "20" }]}>
          <Ionicons name={icon as any} size={22} color={color} />
        </View>
        <View style={styles.menuText}>
          <Text style={styles.menuLabel}>{label}</Text>
          <Text style={styles.menuSub}>{sub}</Text>
        </View>
        {badge && (
          <View style={[styles.menuBadge, { backgroundColor: Colors.redSoft }]}>
            <Text style={[styles.menuBadgeText, { color: Colors.red }]}>{badge}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      </Pressable>
    );
  }

  function SectionHeader({ title }: { title: string }) {
    return <Text style={styles.sectionHeader}>{title}</Text>;
  }

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <MenuButton style={{ marginRight: 14 }} />
        <View>
          <Text style={styles.headerTitle}>More</Text>
          <Text style={styles.headerSub}>Tools & settings</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <SectionHeader title="Finance" />
        <View style={styles.menuGroup}>
          <MenuItem
            icon="receipt-outline"
            label="Sales History"
            sub="View and reprint past invoices"
            color={Colors.blue}
            onPress={() => router.push("/sales-history")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="calculator"
            label="Accounting"
            sub="P&L, Balance Sheet, Vouchers"
            color={Colors.purple}
            onPress={() => router.push("/accounting")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="cash-outline"
            label="Expense Entry"
            sub="Record daily petty cash and expenses"
            color={Colors.red}
            onPress={() => router.push("/expense-entry")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="wallet"
            label="Cash Management"
            sub="Drawer sessions, EOD"
            color={Colors.green}
            onPress={() => router.push("/cash")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="bar-chart"
            label="Reports"
            sub="Sales, GST, Profit & Loss"
            color={Colors.accent}
            onPress={() => router.push("/reports")}
          />
        </View>

        <SectionHeader title="Operations" />
        <View style={styles.menuGroup}>
          <MenuItem
            icon="people-outline"
            label="Staff & Attendance"
            sub="Manage employees, roles, and salaries"
            color={Colors.purple}
            onPress={() => router.push("/staff")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="business-outline"
            label="Suppliers"
            sub="Manage vendors and outstanding balances"
            color={Colors.blue}
            onPress={() => router.push("/suppliers")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="document-text-outline"
            label="Purchase Orders"
            sub="Create and track supplier POs"
            color={Colors.accent}
            onPress={() => router.push("/purchase-orders")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="cube-outline"
            label="Stocktake Audit"
            sub="Perform physical inventory counts"
            color={Colors.green}
            onPress={() => router.push("/stocktake")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="pricetags-outline"
            label="Price Management"
            sub="Update selling prices and margins"
            color={Colors.purple}
            onPress={() => router.push("/price-update")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="barcode-outline"
            label="Barcode & Labels"
            sub="Print custom product stickers"
            color={Colors.red}
            onPress={() => router.push("/barcodes")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="copy-outline"
            label="Label Templates"
            sub="Design sticker shapes and fields"
            color={Colors.blue}
            onPress={() => router.push("/labels")}
          />
        </View>
        <View style={styles.menuGroup}>
          <MenuItem
            icon="megaphone"
            label="Marketing & Catalogue"
            sub="Campaigns, offers, broadcasts"
            color={Colors.textPrimary}
            onPress={() => router.push("/marketing")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="pricetag-outline"
            label="Coupons & Promos"
            sub="Manage discount codes and limits"
            color={Colors.red}
            onPress={() => router.push("/promotions")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="notifications"
            label="Notifications"
            sub="Alerts & compliance warnings"
            color={Colors.accentDim}
            onPress={() => router.push("/notifications")}
            badge="3"
          />
        </View>

        <SectionHeader title="System" />
        <View style={styles.menuGroup}>
          <MenuItem
            icon="wifi"
            label="Server Connection"
            sub="Connect to PantherPOS desktop hub"
            color={Colors.green}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="settings"
            label="Settings"
            sub="Theme, hardware, preferences"
            color={Colors.textSecondary}
            onPress={() => router.push("/settings")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="shield-checkmark-outline"
            label="Audit Logs"
            sub="View system events and security logs"
            color={Colors.textSecondary}
            onPress={() => router.push("/audit-logs")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="book-outline"
            label="Features"
            sub="Detailed mobile app feature documentation"
            color={Colors.purple}
            onPress={() => router.push("/features")}
          />
        </View>

        {/* Server Status */}
        <View style={styles.serverCard}>
          <View style={styles.serverStatus}>
            <View style={[styles.serverDot, { backgroundColor: Colors.green }]} />
            <Text style={styles.serverLabel}>Hub Connected</Text>
          </View>
          <Text style={styles.serverDetail}>192.168.1.100:8080 · Desktop v4.2.1</Text>
        </View>

        {/* AI Assistant Banner */}
        <Pressable
          style={({ pressed }) => [styles.aiBanner, { opacity: pressed ? 0.9 : 1 }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/ai-assistant");
          }}
        >
          <View style={styles.aiLeft}>
            <Ionicons name="sparkles" size={22} color={Colors.accent} />
            <View>
              <Text style={styles.aiTitle}>AI Assistant</Text>
              <Text style={styles.aiSub}>Ask anything about your business</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.accent} />
        </Pressable>

        {/* Version */}
        <Text style={styles.version}>PantherPOS Mobile v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 24,
    color: Colors.textPrimary,
  },
  headerSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: "uppercase",
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 10,
  },
  menuGroup: {
    marginHorizontal: 20,
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  menuText: { flex: 1 },
  menuLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  menuSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 74,
  },
  menuBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  menuBadgeText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 12,
  },
  serverCard: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 6,
  },
  serverStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  serverDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  serverLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  serverDetail: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  aiBanner: {
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: Colors.accentSoft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.accent + "40",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  aiLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  aiTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  aiSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  version: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: 28,
    marginBottom: 8,
  },
});
