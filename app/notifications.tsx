import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

type AlertCategory = "All" | "Inventory" | "Financial" | "Compliance";

interface Alert {
  id: string;
  category: Exclude<AlertCategory, "All">;
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon: string;
  color: string;
}

const INITIAL_ALERTS: Alert[] = [
  { id: "A001", category: "Inventory", title: "Out of Stock Alert", message: "Parle-G Biscuits 800g is out of stock. Reorder immediately.", time: "2m ago", read: false, icon: "cube", color: Colors.red },
  { id: "A002", category: "Financial", title: "High Credit Alert", message: "Vijay Patel has outstanding dues of ₹3,800. Consider follow-up.", time: "15m ago", read: false, icon: "card", color: Colors.accent },
  { id: "A003", category: "Compliance", title: "GST Filing Due", message: "GSTR-3B filing due in 3 days. Review and file to avoid penalties.", time: "1h ago", read: false, icon: "document-text", color: Colors.blue },
  { id: "A004", category: "Inventory", title: "Low Stock Warning", message: "Amul Butter 500g — only 38 units remaining. Reorder recommended.", time: "2h ago", read: true, icon: "warning", color: Colors.accent },
  { id: "A005", category: "Financial", title: "Cash Variance Detected", message: "Session S001 shows a variance of -₹620. Review and reconcile.", time: "4h ago", read: true, icon: "analytics", color: Colors.purple },
  { id: "A006", category: "Inventory", title: "Lifebuoy Soap Out of Stock", message: "Lifebuoy Soap 100g has 0 units. Supplier order pending.", time: "6h ago", read: true, icon: "cube", color: Colors.red },
  { id: "A007", category: "Compliance", title: "TDS Payment Reminder", message: "TDS payment for February due tomorrow. Ensure timely payment.", time: "1d ago", read: true, icon: "calendar", color: Colors.blue },
];

function AlertCard({ alert, onRead }: { alert: Alert; onRead: () => void }) {
  return (
    <Pressable
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onRead(); }}
      style={({ pressed }) => [
        styles.alertCard,
        !alert.read && styles.alertCardUnread,
        { opacity: pressed ? 0.8 : 1 }
      ]}
    >
      <View style={[styles.alertIcon, { backgroundColor: alert.color + "20" }]}>
        <Ionicons name={alert.icon as any} size={20} color={alert.color} />
      </View>
      <View style={styles.alertContent}>
        <View style={styles.alertTop}>
          <Text style={styles.alertTitle}>{alert.title}</Text>
          {!alert.read && <View style={[styles.unreadDot, { backgroundColor: alert.color }]} />}
        </View>
        <Text style={styles.alertMessage} numberOfLines={2}>{alert.message}</Text>
        <View style={styles.alertMeta}>
          <View style={[styles.catBadge, { backgroundColor: alert.color + "20" }]}>
            <Text style={[styles.catBadgeText, { color: alert.color }]}>{alert.category}</Text>
          </View>
          <Text style={styles.alertTime}>{alert.time}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [category, setCategory] = useState<AlertCategory>("All");
  const [search, setSearch] = useState("");

  const filtered = alerts.filter(a => {
    const matchCat = category === "All" || a.category === category;
    const matchSearch = search === "" || a.title.toLowerCase().includes(search.toLowerCase()) || a.message.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const unreadCount = alerts.filter(a => !a.read).length;

  const markRead = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const markAllRead = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  };

  const categories: AlertCategory[] = ["All", "Inventory", "Financial", "Compliance"];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Pressable onPress={markAllRead}>
            <Text style={styles.markAllText}>Mark all</Text>
          </Pressable>
          <MenuButton />
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={16} color={Colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search alerts..."
          placeholderTextColor={Colors.textMuted}
          style={styles.searchInput}
        />
        {search !== "" && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {categories.map(cat => (
          <Pressable
            key={cat}
            onPress={() => setCategory(cat)}
            style={[styles.catChip, category === cat && styles.catChipActive]}
          >
            <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={52} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No alerts found</Text>
          </View>
        ) : (
          filtered.map(alert => (
            <AlertCard key={alert.id} alert={alert} onRead={() => markRead(alert.id)} />
          ))
        )}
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
    paddingBottom: 14,
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: Colors.textPrimary,
  },
  unreadBadge: {
    backgroundColor: Colors.red,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: "center",
  },
  unreadBadgeText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 11,
    color: Colors.white,
  },
  markAllText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.accent,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  catRow: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 12,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catChipActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  catText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  catTextActive: { color: Colors.accent },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 10,
  },
  alertCard: {
    flexDirection: "row",
    gap: 14,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  alertCardUnread: {
    borderColor: Colors.accent + "30",
    backgroundColor: Colors.bgElevated,
  },
  alertIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  alertContent: { flex: 1, gap: 6 },
  alertTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  alertTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textPrimary,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 3,
  },
  alertMessage: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  alertMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  catBadgeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
  },
  alertTime: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.textMuted,
  },
});
