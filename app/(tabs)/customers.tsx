import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Platform,
  RefreshControl,
  Modal,
  Linking,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  dues: number;
  points: number;
  lastVisit: string;
  totalPurchase: number;
}

interface LedgerEntry {
  id: string;
  date: string;
  type: "purchase" | "payment" | "credit";
  description: string;
  amount: number;
  balance: number;
}

const CUSTOMERS: Customer[] = [
  { id: "C001", name: "Rajesh Kumar", phone: "+91 98765 43210", email: "rajesh@email.com", address: "12 MG Road, Bangalore", dues: 2400, points: 240, lastVisit: "2 days ago", totalPurchase: 48000 },
  { id: "C002", name: "Priya Sharma", phone: "+91 87654 32109", email: "priya@email.com", address: "34 Brigade Road, Bangalore", dues: 0, points: 580, lastVisit: "Today", totalPurchase: 96000 },
  { id: "C003", name: "Amit Singh", phone: "+91 76543 21098", email: "amit@email.com", address: "56 Koramangala, Bangalore", dues: 5600, points: 130, lastVisit: "1 week ago", totalPurchase: 22000 },
  { id: "C004", name: "Meena Devi", phone: "+91 65432 10987", email: "meena@email.com", address: "78 Indiranagar, Bangalore", dues: 0, points: 890, lastVisit: "Yesterday", totalPurchase: 145000 },
  { id: "C005", name: "Suresh Reddy", phone: "+91 54321 09876", email: "suresh@email.com", address: "90 HSR Layout, Bangalore", dues: 1200, points: 320, lastVisit: "3 days ago", totalPurchase: 55000 },
  { id: "C006", name: "Lakshmi Nair", phone: "+91 43210 98765", email: "lakshmi@email.com", address: "102 Jayanagar, Bangalore", dues: 800, points: 70, lastVisit: "2 weeks ago", totalPurchase: 12000 },
  { id: "C007", name: "Vijay Patel", phone: "+91 32109 87654", email: "vijay@email.com", address: "23 Whitefield, Bangalore", dues: 3800, points: 450, lastVisit: "5 days ago", totalPurchase: 74000 },
  { id: "C008", name: "Anita Joshi", phone: "+91 21098 76543", email: "anita@email.com", address: "45 Electronic City, Bangalore", dues: 0, points: 1200, lastVisit: "Today", totalPurchase: 200000 },
];

const LEDGER: LedgerEntry[] = [
  { id: "L001", date: "01 Mar 2026", type: "purchase", description: "Bill #1041", amount: 1240, balance: 2400 },
  { id: "L002", date: "25 Feb 2026", type: "payment", description: "Cash payment", amount: -500, balance: 1160 },
  { id: "L003", date: "20 Feb 2026", type: "purchase", description: "Bill #1028", amount: 880, balance: 1660 },
  { id: "L004", date: "15 Feb 2026", type: "credit", description: "Opening credit", amount: 780, balance: 780 },
];

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

const ACCENT_COLORS = [Colors.accent, Colors.blue, Colors.green, Colors.purple, Colors.red];

function CustomerRow({ customer, onPress }: { customer: Customer; onPress: () => void }) {
  const idx = parseInt(customer.id.slice(1)) % ACCENT_COLORS.length;
  const color = ACCENT_COLORS[idx];
  const hasDues = customer.dues > 0;

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [styles.customerRow, { opacity: pressed ? 0.8 : 1 }]}
    >
      <View style={[styles.avatar, { backgroundColor: color + "20", borderColor: color + "40" }]}>
        <Text style={[styles.avatarText, { color }]}>{getInitials(customer.name)}</Text>
      </View>
      <View style={styles.customerInfo}>
        <Text style={styles.customerName}>{customer.name}</Text>
        <Text style={styles.customerPhone}>{customer.phone}</Text>
      </View>
      <View style={styles.customerRight}>
        {hasDues ? (
          <View style={[styles.duesBadge, { backgroundColor: Colors.redSoft }]}>
            <Text style={[styles.duesText, { color: Colors.red }]}>₹{customer.dues.toLocaleString()}</Text>
          </View>
        ) : (
          <View style={[styles.duesBadge, { backgroundColor: Colors.greenSoft }]}>
            <Text style={[styles.duesText, { color: Colors.green }]}>Cleared</Text>
          </View>
        )}
        <Text style={styles.pointsText}>{customer.points} pts</Text>
      </View>
    </Pressable>
  );
}

export default function CustomersScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<"all" | "dues">("all");
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const filtered = CUSTOMERS.filter(c => {
    const matchSearch = search === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    const matchSeg = segment === "all" || (segment === "dues" && c.dues > 0);
    return matchSearch && matchSeg;
  });

  const totalDues = CUSTOMERS.reduce((acc, c) => acc + c.dues, 0);
  const debtors = CUSTOMERS.filter(c => c.dues > 0).length;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <MenuButton />
        <View style={{ flex: 1, paddingHorizontal: 14 }}>
          <Text style={styles.headerTitle}>Customers</Text>
          <Text style={styles.headerSub}>{CUSTOMERS.length} total contacts</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
        >
          <Ionicons name="person-add" size={20} color={Colors.textInverse} />
        </Pressable>
      </View>

      {/* KPI Bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
        <View style={styles.kpiChip}>
          <Text style={styles.kpiChipValue}>{CUSTOMERS.length}</Text>
          <Text style={styles.kpiChipLabel}>Total</Text>
        </View>
        <View style={[styles.kpiChip, { borderColor: Colors.red + "40" }]}>
          <Text style={[styles.kpiChipValue, { color: Colors.red }]}>₹{(totalDues / 1000).toFixed(1)}k</Text>
          <Text style={styles.kpiChipLabel}>Outstanding</Text>
        </View>
        <View style={[styles.kpiChip, { borderColor: Colors.red + "40" }]}>
          <Text style={[styles.kpiChipValue, { color: Colors.red }]}>{debtors}</Text>
          <Text style={styles.kpiChipLabel}>Debtors</Text>
        </View>
      </ScrollView>

      {/* Search + Segment */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name or phone..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>
        <View style={styles.segmentRow}>
          {(["all", "dues"] as const).map(s => (
            <Pressable
              key={s}
              onPress={() => setSegment(s)}
              style={[styles.segPill, segment === s && styles.segPillActive]}
            >
              <Text style={[styles.segText, segment === s && styles.segTextActive]}>
                {s === "all" ? "All" : "With Dues"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={c => c.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.accent} />
        }
        renderItem={({ item }) => (
          <CustomerRow customer={item} onPress={() => { setSelected(item); setLedgerOpen(true); }} />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={52} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No customers found</Text>
          </View>
        }
      />

      {/* Customer Detail Modal */}
      <Modal
        visible={ledgerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setLedgerOpen(false)}
      >
        {selected && (
          <View style={styles.detailSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Pressable onPress={() => setLedgerOpen(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
              <Text style={styles.sheetTitle}>Customer Profile</Text>
              {selected.phone && (
                <Pressable onPress={() => Linking.openURL(`tel:${selected.phone}`)}>
                  <Ionicons name="call" size={22} color={Colors.green} />
                </Pressable>
              )}
            </View>

            <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
              {/* Profile Card */}
              <View style={styles.profileCard}>
                <View style={[styles.profileAvatar, { backgroundColor: Colors.accentGlow, borderColor: Colors.accent + "40" }]}>
                  <Text style={[styles.profileAvatarText, { color: Colors.accent }]}>{getInitials(selected.name)}</Text>
                </View>
                <Text style={styles.profileName}>{selected.name}</Text>
                <Text style={styles.profilePhone}>{selected.phone}</Text>
                <Text style={styles.profileEmail}>{selected.email}</Text>
                <Text style={styles.profileAddress}>{selected.address}</Text>
              </View>

              {/* Stats Row */}
              <View style={styles.statRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>₹{(selected.totalPurchase / 1000).toFixed(0)}k</Text>
                  <Text style={styles.statLabel}>Lifetime</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: selected.dues > 0 ? Colors.red : Colors.green }]}>
                    {selected.dues > 0 ? `₹${selected.dues.toLocaleString()}` : "Cleared"}
                  </Text>
                  <Text style={styles.statLabel}>Dues</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: Colors.accent }]}>{selected.points}</Text>
                  <Text style={styles.statLabel}>Points</Text>
                </View>
              </View>

              {/* Ledger */}
              <Text style={styles.ledgerTitle}>Statement of Accounts</Text>
              <View style={styles.ledgerCard}>
                {LEDGER.map((entry, i) => (
                  <View key={entry.id}>
                    <View style={styles.ledgerRow}>
                      <View style={[styles.ledgerDot, { backgroundColor: entry.type === "payment" ? Colors.green : entry.type === "credit" ? Colors.blue : Colors.accent }]} />
                      <View style={styles.ledgerInfo}>
                        <Text style={styles.ledgerDesc}>{entry.description}</Text>
                        <Text style={styles.ledgerDate}>{entry.date}</Text>
                      </View>
                      <View style={styles.ledgerAmounts}>
                        <Text style={[styles.ledgerAmount, { color: entry.amount < 0 ? Colors.green : Colors.textPrimary }]}>
                          {entry.amount < 0 ? "-" : "+"}₹{Math.abs(entry.amount)}
                        </Text>
                        <Text style={styles.ledgerBalance}>Bal: ₹{entry.balance}</Text>
                      </View>
                    </View>
                    {i < LEDGER.length - 1 && <View style={styles.ledgerDivider} />}
                  </View>
                ))}
              </View>

              {/* Record Payment */}
              <Pressable
                style={({ pressed }) => [styles.paymentBtn, { opacity: pressed ? 0.85 : 1 }]}
                onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
              >
                <Ionicons name="cash-outline" size={18} color={Colors.textInverse} />
                <Text style={styles.paymentBtnText}>Record Payment</Text>
              </Pressable>
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiRow: {
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 14,
  },
  kpiChip: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 90,
    alignItems: "center",
  },
  kpiChipValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.textPrimary,
  },
  kpiChipLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  searchSection: {
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 6,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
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
  segmentRow: {
    flexDirection: "row",
    gap: 8,
  },
  segPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  segPillActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  segText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  segTextActive: { color: Colors.accent },
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
  },
  customerInfo: { flex: 1 },
  customerName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  customerPhone: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  customerRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  duesBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  duesText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 13,
  },
  pointsText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 78,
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
  detailSheet: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sheetTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.textPrimary,
  },
  profileCard: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 4,
  },
  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  profileAvatarText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 26,
  },
  profileName: {
    fontFamily: "DMSans_700Bold",
    fontSize: 22,
    color: Colors.textPrimary,
  },
  profilePhone: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  profileEmail: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  profileAddress: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: "center",
  },
  statRow: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  ledgerTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  ledgerCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
    overflow: "hidden",
  },
  ledgerRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  ledgerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  ledgerInfo: { flex: 1 },
  ledgerDesc: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  ledgerDate: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  ledgerAmounts: {
    alignItems: "flex-end",
  },
  ledgerAmount: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
  },
  ledgerBalance: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  ledgerDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 38,
  },
  paymentBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 4,
  },
  paymentBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textInverse,
  },
});
