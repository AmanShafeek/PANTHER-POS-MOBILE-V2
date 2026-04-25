import React, { useState, useEffect, useCallback, useRef } from "react";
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
  ScrollView,
  Linking,
  KeyboardAvoidingView,
  Alert,
  Share,
  ActivityIndicator,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";
import { SupabaseService, Customer as FSCustomer } from "@/services/SupabaseService";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  balance: number; // positive = owes money
  points: number;
}

interface LedgerEntry {
  id: string;
  type: "DEBIT" | "CREDIT";
  amount: number;
  balance_after: number;
  description: string;
  date: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function mapCustomer(c: FSCustomer): Customer {
  return {
    id: c.id,
    name: c.name ?? "Unknown",
    phone: c.phone ?? "",
    email: c.email ?? "",
    address: c.address ?? "",
    balance: typeof c.balance === "number" ? Math.max(0, c.balance) : 0,
    points: 0,
  };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
export default function CustomersScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const AVATAR_COLORS = [
    Colors.accent,
    Colors.green,
    Colors.blue,
    Colors.purple,
    "#EC4899",
    "#14B8A6",
  ];

  function avatarColor(id: string) {
    let n = 0;
    for (let i = 0; i < id.length; i++) n += id.charCodeAt(i);
    return AVATAR_COLORS[n % AVATAR_COLORS.length];
  }

  function formatDate(iso: string) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
        "  " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return iso;
    }
  }

  // ─── KPI Card ──────────────────────────────────────────────────────────────────

  function KpiCard({ label, value, color, icon }: { label: string; value: string; color: string; icon: any }) {
    return (
      <View style={[kpiStyles.card, { borderColor: color + "30" }]}>
        <View style={[kpiStyles.iconWrap, { backgroundColor: color + "18" }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={[kpiStyles.value, { color }]}>{value}</Text>
        <Text style={kpiStyles.label}>{label}</Text>
      </View>
    );
  }

  const kpiStyles = StyleSheet.create({
    card: {
      backgroundColor: Colors.bgCard,
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 18,
      paddingVertical: 14,
      alignItems: "center",
      gap: 6,
      minWidth: 100,
    },
    iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    value: {
      fontFamily: "DMSans_700Bold",
      fontSize: 20,
    },
    label: {
      fontFamily: "DMSans_400Regular",
      fontSize: 11,
      color: Colors.textMuted,
    },
  });

  // ─── Customer Card ─────────────────────────────────────────────────────────────

  function CustomerCard({
    customer,
    onEdit,
    onStatement,
  }: {
    customer: Customer;
    onEdit: () => void;
    onStatement: () => void;
  }) {
    const color = avatarColor(customer.id);
    const hasDues = customer.balance > 0;

    return (
      <Pressable
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onEdit(); }}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.85, borderColor: Colors.borderLight }]}
      >
        {/* Top row */}
        <View style={styles.cardTop}>
          <View style={[styles.avatar, { backgroundColor: color + "20", borderColor: color + "40" }]}>
            <Text style={[styles.avatarText, { color }]}>{getInitials(customer.name)}</Text>
          </View>

          <View style={styles.cardInfo}>
            <Text style={styles.cardName} numberOfLines={1}>{customer.name}</Text>
            <View style={styles.cardPhoneRow}>
              <Ionicons name="call-outline" size={11} color={Colors.textMuted} />
              <Text style={styles.cardPhone}>
                {customer.phone || "Private Profile"}
              </Text>
            </View>
          </View>

          <View style={styles.cardRight}>
            <View style={[styles.duesBadge, { backgroundColor: hasDues ? Colors.redSoft : Colors.greenSoft }]}>
              <Text style={[styles.duesText, { color: hasDues ? Colors.red : Colors.green }]}>
                {hasDues ? `₹${customer.balance.toLocaleString("en-IN")}` : "Settled"}
              </Text>
            </View>
            {customer.points > 0 && (
              <Text style={styles.pointsText}>{customer.points} pts</Text>
            )}
          </View>
        </View>

        {/* Action row */}
        <View style={styles.cardActions}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onStatement(); }}
            style={styles.actionBtn}
          >
            <Ionicons name="document-text-outline" size={13} color={Colors.textSecondary} />
            <Text style={styles.actionBtnText}>Statement</Text>
          </Pressable>

          {customer.phone ? (
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Linking.openURL(`tel:${customer.phone}`);
              }}
              style={[styles.actionBtn, styles.actionBtnCall]}
            >
              <Ionicons name="call" size={13} color={Colors.green} />
              <Text style={[styles.actionBtnText, { color: Colors.green }]}>Call</Text>
            </Pressable>
          ) : null}
        </View>
      </Pressable>
    );
  }

  // ─── Add / Edit Bottom Sheet ───────────────────────────────────────────────────

  function EditSheet({
    visible,
    customer,
    onClose,
    onSave,
  }: {
    visible: boolean;
    customer: Partial<Customer> | null;
    onClose: () => void;
    onSave: (c: Partial<Customer>) => void;
  }) {
    const insets = useSafeAreaInsets();
    const isEdit = !!customer?.id;

    const [name, setName] = useState(customer?.name ?? "");
    const [phone, setPhone] = useState(customer?.phone ?? "");
    const [email, setEmail] = useState(customer?.email ?? "");
    const [address, setAddress] = useState(customer?.address ?? "");

    useEffect(() => {
      if (visible) {
        setName(customer?.name ?? "");
        setPhone(customer?.phone ?? "");
        setEmail(customer?.email ?? "");
        setAddress(customer?.address ?? "");
      }
    }, [visible, customer]);

    const handleSave = () => {
      if (!name.trim()) {
        Alert.alert("Name required", "Please enter the customer's full name.");
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSave({ ...customer, name: name.trim(), phone, email, address });
      onClose();
    };

    return (
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={[sheetStyles.container, { paddingBottom: insets.bottom + 16 }]}>
            <View style={sheetStyles.handle} />
            {/* Header */}
            <View style={sheetStyles.header}>
              <Pressable onPress={onClose} hitSlop={12}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
              <Text style={sheetStyles.title}>{isEdit ? "Edit Customer" : "Add Customer"}</Text>
              {isEdit && phone ? (
                <Pressable onPress={() => Linking.openURL(`tel:${phone}`)} hitSlop={12}>
                  <Ionicons name="call" size={22} color={Colors.green} />
                </Pressable>
              ) : <View style={{ width: 24 }} />}
            </View>

            <ScrollView contentContainerStyle={sheetStyles.body} keyboardShouldPersistTaps="handled">
              {/* Avatar preview */}
              {name.trim() ? (
                <View style={sheetStyles.previewRow}>
                  <View style={[sheetStyles.previewAvatar, { backgroundColor: avatarColor(customer?.id ?? name) + "25" }]}>
                    <Text style={[sheetStyles.previewAvatarText, { color: avatarColor(customer?.id ?? name) }]}>
                      {getInitials(name)}
                    </Text>
                  </View>
                </View>
              ) : null}

              <Text style={sheetStyles.fieldLabel}>Full Name *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Rahul Sharma"
                placeholderTextColor={Colors.textMuted}
                style={sheetStyles.input}
                autoFocus={!isEdit}
              />

              <Text style={sheetStyles.fieldLabel}>Phone Number</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. 9876543210"
                placeholderTextColor={Colors.textMuted}
                style={sheetStyles.input}
                keyboardType="phone-pad"
              />

              <Text style={sheetStyles.fieldLabel}>Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. rahul@example.com"
                placeholderTextColor={Colors.textMuted}
                style={sheetStyles.input}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={sheetStyles.fieldLabel}>Primary Address</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Street, City..."
                placeholderTextColor={Colors.textMuted}
                style={[sheetStyles.input, { height: 80, textAlignVertical: "top", paddingTop: 12 }]}
                multiline
              />
            </ScrollView>

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [sheetStyles.saveBtn, { opacity: pressed ? 0.9 : 1 }]}
            >
              <Ionicons name="checkmark-circle" size={20} color={Colors.textInverse} />
              <Text style={sheetStyles.saveBtnText}>Save Profile</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }

  const sheetStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    handle: {
      width: 36, height: 4, borderRadius: 2,
      backgroundColor: Colors.borderLight,
      alignSelf: "center", marginTop: 12, marginBottom: 8,
    },
    header: {
      flexDirection: "row", justifyContent: "space-between",
      alignItems: "center", paddingHorizontal: 20, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: Colors.border,
    },
    title: { fontFamily: "DMSans_700Bold", fontSize: 18, color: Colors.textPrimary },
    body: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
    previewRow: { alignItems: "center", marginBottom: 20 },
    previewAvatar: {
      width: 64, height: 64, borderRadius: 32,
      alignItems: "center", justifyContent: "center",
    },
    previewAvatarText: { fontFamily: "DMSans_700Bold", fontSize: 24 },
    fieldLabel: {
      fontFamily: "DMSans_600SemiBold", fontSize: 12,
      color: Colors.textMuted, textTransform: "uppercase",
      letterSpacing: 0.5, marginBottom: 6, marginTop: 16,
    },
    input: {
      backgroundColor: Colors.bgCard, borderWidth: 1,
      borderColor: Colors.border, borderRadius: 12,
      paddingHorizontal: 14, paddingVertical: 12,
      fontFamily: "DMSans_400Regular", fontSize: 14,
      color: Colors.textPrimary,
    },
    saveBtn: {
      flexDirection: "row", alignItems: "center", justifyContent: "center",
      gap: 10, backgroundColor: Colors.accent, borderRadius: 14,
      paddingVertical: 16, marginHorizontal: 20,
    },
    saveBtnText: { fontFamily: "DMSans_700Bold", fontSize: 16, color: Colors.textInverse },
  });

  // ─── Account Statement Modal ───────────────────────────────────────────────────

  function StatementModal({
    visible,
    customer,
    onClose,
  }: {
    visible: boolean;
    customer: Customer | null;
    onClose: () => void;
  }) {
    const insets = useSafeAreaInsets();
    const [settlement, setSettlement] = useState("");
    const [saving, setSaving] = useState(false);
    const [ledger, setLedger] = useState<LedgerEntry[]>([]);
    const [balance, setBalance] = useState(0);

    useEffect(() => {
      if (visible && customer) {
        setBalance(customer.balance);
        setLedger([]);
        setSettlement("");
      }
    }, [visible, customer]);

    const recordPayment = async () => {
      const amt = parseFloat(settlement);
      if (!amt || amt <= 0) {
        Alert.alert("Invalid amount", "Enter a positive amount to record.");
        return;
      }
      setSaving(true);
      await new Promise((r) => setTimeout(r, 600)); // simulate API
      const newEntry: LedgerEntry = {
        id: Date.now().toString(),
        type: "CREDIT",
        amount: amt,
        balance_after: Math.max(0, balance - amt),
        description: "Payment Received",
        date: new Date().toISOString(),
      };
      setLedger((prev) => [newEntry, ...prev]);
      setBalance((b) => Math.max(0, b - amt));
      setSettlement("");
      setSaving(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    const handleShare = async () => {
      if (!customer) return;
      const lines = [
        `Account Statement — ${customer.name}`,
        `Phone: ${customer.phone || "N/A"}`,
        `Outstanding Balance: ₹${balance.toLocaleString("en-IN")}`,
        "",
        "Transactions:",
        ...ledger.map(
          (e) =>
            `${formatDate(e.date)}  ${e.type === "DEBIT" ? "+" : "-"}₹${e.amount}  Bal: ₹${e.balance_after}`
        ),
      ];
      await Share.share({ message: lines.join("\n"), title: `Statement — ${customer.name}` });
    };

    if (!customer) return null;

    const settled = balance === 0;

    return (
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
        <View style={[stmtStyles.container, { paddingBottom: insets.bottom }]}>
          {/* Header */}
          <View style={stmtStyles.handle} />
          <View style={stmtStyles.header}>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
            <Text style={stmtStyles.headerTitle}>Account Statement</Text>
            <Pressable onPress={handleShare} hitSlop={12}>
              <Ionicons name="share-outline" size={22} color={Colors.accent} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
            {/* Balance Panel */}
            <View style={stmtStyles.balancePanel}>
              <View style={[stmtStyles.customerAvatarRow]}>
                <View style={[stmtStyles.bigAvatar, { backgroundColor: avatarColor(customer.id) + "20" }]}>
                  <Text style={[stmtStyles.bigAvatarText, { color: avatarColor(customer.id) }]}>
                    {getInitials(customer.name)}
                  </Text>
                </View>
                <Text style={stmtStyles.customerName}>{customer.name}</Text>
                {customer.phone ? <Text style={stmtStyles.customerPhone}>{customer.phone}</Text> : null}
              </View>

              <Text style={[stmtStyles.balanceAmount, { color: settled ? Colors.green : Colors.red }]}>
                ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </Text>
              <View style={[stmtStyles.statusBadge, { backgroundColor: settled ? Colors.greenSoft : Colors.redSoft }]}>
                <Text style={[stmtStyles.statusText, { color: settled ? Colors.green : Colors.red }]}>
                  {settled ? "Account Settled" : "Payment Required"}
                </Text>
              </View>
            </View>

            {/* Quick Settlement */}
            {!settled && (
              <View style={stmtStyles.settlementBox}>
                <Text style={stmtStyles.settlementTitle}>Quick Settlement</Text>
                <View style={stmtStyles.settlementRow}>
                  <View style={stmtStyles.amtInput}>
                    <Text style={stmtStyles.rupeeSign}>₹</Text>
                    <TextInput
                      value={settlement}
                      onChangeText={setSettlement}
                      placeholder="0.00"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="numeric"
                      style={stmtStyles.amtTextInput}
                    />
                  </View>
                  <Pressable
                    onPress={recordPayment}
                    disabled={saving}
                    style={[stmtStyles.recordBtn, saving && { opacity: 0.6 }]}
                  >
                    {saving
                      ? <ActivityIndicator size="small" color={Colors.textInverse} />
                      : <Text style={stmtStyles.recordBtnText}>Record</Text>}
                  </Pressable>
                </View>
              </View>
            )}

            {/* Ledger */}
            <View style={stmtStyles.ledgerSection}>
              <Text style={stmtStyles.ledgerTitle}>Transaction History</Text>
              {ledger.length === 0 ? (
                <View style={stmtStyles.emptyLedger}>
                  <Ionicons name="receipt-outline" size={36} color={Colors.textMuted} />
                  <Text style={stmtStyles.emptyLedgerText}>No transactions yet</Text>
                  <Text style={stmtStyles.emptyLedgerSub}>Ledger is loaded live from the desktop PC when connected</Text>
                </View>
              ) : (
                <View style={stmtStyles.ledgerCard}>
                  {/* Table header */}
                  <View style={[stmtStyles.ledgerRow, stmtStyles.ledgerHeader]}>
                    <Text style={[stmtStyles.colDesc, stmtStyles.colHeaderText]}>Description</Text>
                    <Text style={[stmtStyles.colAmt, stmtStyles.colHeaderText]}>Debit</Text>
                    <Text style={[stmtStyles.colAmt, stmtStyles.colHeaderText]}>Credit</Text>
                    <Text style={[stmtStyles.colBal, stmtStyles.colHeaderText]}>Balance</Text>
                  </View>
                  {ledger.map((entry, i) => (
                    <View key={entry.id}>
                      <View style={stmtStyles.ledgerRow}>
                        <View style={stmtStyles.colDesc}>
                          <Text style={stmtStyles.ledgerDesc} numberOfLines={1}>{entry.description}</Text>
                          <Text style={stmtStyles.ledgerDate}>{formatDate(entry.date)}</Text>
                        </View>
                        <Text style={[stmtStyles.colAmt, entry.type === "DEBIT" && { color: Colors.red }]}>
                          {entry.type === "DEBIT" ? `₹${entry.amount}` : "—"}
                        </Text>
                        <Text style={[stmtStyles.colAmt, entry.type === "CREDIT" && { color: Colors.green }]}>
                          {entry.type === "CREDIT" ? `₹${entry.amount}` : "—"}
                        </Text>
                        <Text style={stmtStyles.colBal}>₹{entry.balance_after}</Text>
                      </View>
                      {i < ledger.length - 1 && <View style={stmtStyles.ledgerDivider} />}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    );
  }

  const stmtStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    handle: {
      width: 36, height: 4, borderRadius: 2,
      backgroundColor: Colors.borderLight,
      alignSelf: "center", marginTop: 12, marginBottom: 8,
    },
    header: {
      flexDirection: "row", justifyContent: "space-between",
      alignItems: "center", paddingHorizontal: 20, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: Colors.border,
    },
    headerTitle: { fontFamily: "DMSans_700Bold", fontSize: 18, color: Colors.textPrimary },
    balancePanel: {
      alignItems: "center", paddingVertical: 28,
      paddingHorizontal: 20, gap: 10,
      borderBottomWidth: 1, borderBottomColor: Colors.border,
    },
    customerAvatarRow: { alignItems: "center", gap: 8 },
    bigAvatar: {
      width: 68, height: 68, borderRadius: 34,
      alignItems: "center", justifyContent: "center", marginBottom: 2,
    },
    bigAvatarText: { fontFamily: "DMSans_700Bold", fontSize: 26 },
    customerName: { fontFamily: "DMSans_700Bold", fontSize: 20, color: Colors.textPrimary },
    customerPhone: { fontFamily: "DMSans_400Regular", fontSize: 13, color: Colors.textMuted },
    balanceAmount: { fontFamily: "DMSans_700Bold", fontSize: 40, letterSpacing: -1, marginTop: 4 },
    statusBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
    statusText: { fontFamily: "DMSans_700Bold", fontSize: 12 },
    settlementBox: {
      margin: 20, backgroundColor: Colors.bgCard, borderRadius: 16,
      borderWidth: 1, borderColor: Colors.border, padding: 16,
    },
    settlementTitle: {
      fontFamily: "DMSans_700Bold", fontSize: 14, color: Colors.textPrimary, marginBottom: 12,
    },
    settlementRow: { flexDirection: "row", gap: 10, alignItems: "center" },
    amtInput: {
      flex: 1, flexDirection: "row", alignItems: "center",
      backgroundColor: Colors.bgElevated, borderRadius: 10,
      borderWidth: 1, borderColor: Colors.borderLight,
      paddingHorizontal: 12, paddingVertical: 10,
    },
    rupeeSign: { fontFamily: "DMSans_700Bold", fontSize: 16, color: Colors.accent, marginRight: 4 },
    amtTextInput: {
      flex: 1, fontFamily: "DMSans_500Medium", fontSize: 16, color: Colors.textPrimary,
    },
    recordBtn: {
      backgroundColor: Colors.green, borderRadius: 10,
      paddingHorizontal: 20, paddingVertical: 12,
      minWidth: 80, alignItems: "center",
    },
    recordBtnText: { fontFamily: "DMSans_700Bold", fontSize: 14, color: Colors.textInverse },
    ledgerSection: { paddingHorizontal: 20, paddingTop: 20 },
    ledgerTitle: {
      fontFamily: "DMSans_700Bold", fontSize: 15, color: Colors.textPrimary, marginBottom: 12,
    },
    emptyLedger: { alignItems: "center", paddingVertical: 32, gap: 8 },
    emptyLedgerText: { fontFamily: "DMSans_600SemiBold", fontSize: 15, color: Colors.textMuted },
    emptyLedgerSub: {
      fontFamily: "DMSans_400Regular", fontSize: 12, color: Colors.textMuted,
      textAlign: "center", lineHeight: 18,
    },
    ledgerCard: {
      backgroundColor: Colors.bgCard, borderRadius: 14,
      borderWidth: 1, borderColor: Colors.border, overflow: "hidden",
    },
    ledgerHeader: { backgroundColor: Colors.bgElevated },
    colHeaderText: { fontFamily: "DMSans_700Bold", fontSize: 11, color: Colors.textMuted },
    ledgerRow: {
      flexDirection: "row", alignItems: "center",
      paddingHorizontal: 12, paddingVertical: 10, gap: 6,
    },
    colDesc: { flex: 1 },
    colAmt: {
      width: 56, textAlign: "right",
      fontFamily: "DMSans_500Medium", fontSize: 12, color: Colors.textSecondary,
    },
    colBal: {
      width: 60, textAlign: "right",
      fontFamily: "DMSans_600SemiBold", fontSize: 12, color: Colors.textPrimary,
    },
    ledgerDesc: { fontFamily: "DMSans_500Medium", fontSize: 13, color: Colors.textPrimary },
    ledgerDate: { fontFamily: "DMSans_400Regular", fontSize: 10, color: Colors.textMuted, marginTop: 1 },
    ledgerDivider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 12 },
  });

  // ─── Main Screen ───────────────────────────────────────────────────────────────


  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const {
    data: rawCustomers = [],
    isLoading,
    isRefetching,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["customers"],
    queryFn: () => SupabaseService.fetchCustomers(500),
    staleTime: 1000 * 60 * 5,
  });

  // Use local state to allow manual updates (since we don't have a save mutation yet)
  const [localCustomers, setLocalCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    if (rawCustomers.length > 0) {
      setLocalCustomers(rawCustomers.map(mapCustomer));
    }
  }, [rawCustomers]);

  const customers = localCustomers;

  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<"all" | "dues">("all");

  const [editTarget, setEditTarget] = useState<Partial<Customer> | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const [stmtTarget, setStmtTarget] = useState<Customer | null>(null);
  const [stmtOpen, setStmtOpen] = useState(false);

  // ── Data loading ──────────────────────────────────────────────────────────────

  const handleRefresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    refetch();
  };

  // ── Derived ───────────────────────────────────────────────────────────────────

  const totalCredit = customers.reduce((a, c) => a + c.balance, 0);
  const withDuesCount = customers.filter((c) => c.balance > 0).length;

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.phone.includes(q);
    const matchSeg = segment === "all" || c.balance > 0;
    return matchSearch && matchSeg;
  });

  // ── Handlers ──────────────────────────────────────────────────────────────────

  const handleSave = async (data: Partial<Customer>) => {
    try {
      const savedId = await SupabaseService.upsertCustomer({
        id: data.id,
        name: data.name ?? "",
        phone: data.phone || undefined,
        email: data.email || undefined,
        address: data.address || undefined,
        balance: data.balance ?? 0,
      });

      if (data.id) {
        setLocalCustomers((prev) => prev.map((c) => (c.id === data.id ? { ...c, ...data } as Customer : c)));
      } else {
        const newC: Customer = {
          id: savedId,
          name: data.name ?? "",
          phone: data.phone ?? "",
          email: data.email ?? "",
          address: data.address ?? "",
          balance: data.balance ?? 0,
          points: 0,
        };
        setLocalCustomers((prev) => [newC, ...prev]);
      }
      refetch(); // Trigger background sync
    } catch (err: any) {
      Alert.alert("Save Error", err.message || "Failed to save customer to Supabase.");
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────────


  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <MenuButton />
        <View style={{ flex: 1, paddingHorizontal: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={styles.headerTitle}>CRM Workspace</Text>
            {queryError && (
              <View style={{ backgroundColor: Colors.redSoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                <Text style={{ color: Colors.red, fontSize: 10, fontFamily: "DMSans_700Bold" }}>SYNC ERROR</Text>
              </View>
            )}
          </View>
          <Text style={styles.headerSub}>People &amp; Accounts</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setEditTarget({});
            setEditOpen(true);
          }}
        >
          <Ionicons name="person-add" size={18} color={Colors.textInverse} />
        </Pressable>
      </View>

      {/* ── KPI Strip ── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
        <KpiCard
          label="Customers"
          value={String(customers.length)}
          color={Colors.accent}
          icon="people"
        />
        <KpiCard
          label="Total Credit"
          value={totalCredit > 0 ? `₹${(totalCredit / 1000).toFixed(1)}k` : "₹0"}
          color={Colors.red}
          icon="cash"
        />
        <KpiCard
          label="With Dues"
          value={String(withDuesCount)}
          color={withDuesCount > 0 ? Colors.red : Colors.green}
          icon="warning"
        />
      </ScrollView>

      {/* ── Segment + Search ── */}
      <View style={styles.filterSection}>
        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={15} color={Colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name or phone…"
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          {search ? (
            <Pressable onPress={() => setSearch("")} hitSlop={12}>
              <Ionicons name="close-circle" size={15} color={Colors.textMuted} />
            </Pressable>
          ) : null}
          <View style={styles.searchDivider} />
          <Pressable
            hitSlop={8}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setEditTarget({});
              setEditOpen(true);
            }}
          >
            <Ionicons name="person-add-outline" size={18} color={Colors.accent} />
          </Pressable>
        </View>

        {/* Segment */}
        <View style={styles.segmentBar}>
          {(["all", "dues"] as const).map((s) => (
            <Pressable
              key={s}
              onPress={() => setSegment(s)}
              style={[styles.segBtn, segment === s && styles.segBtnActive]}
            >
              <Text style={[styles.segText, segment === s && styles.segTextActive]}>
                {s === "all" ? "All" : "With Dues"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* ── List / States ── */}
      {false ? (
        <View />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={Colors.accent}
            />
          }
          renderItem={({ item }) => (
            <CustomerCard
              customer={item}
              onEdit={() => { setEditTarget(item); setEditOpen(true); }}
              onStatement={() => { setStmtTarget(item); setStmtOpen(true); }}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={
            <View style={styles.centred}>
              <Ionicons name="people-outline" size={52} color={Colors.textMuted} />
              <Text style={styles.emptyText}>
                {search ? "No customers match your search" : "No customers yet"}
              </Text>
            </View>
          }
        />
      )}

      {/* ── Modals ── */}
      <EditSheet
        visible={editOpen}
        customer={editTarget}
        onClose={() => setEditOpen(false)}
        onSave={handleSave}
      />
      <StatementModal
        visible={stmtOpen}
        customer={stmtTarget}
        onClose={() => setStmtOpen(false)}
      />
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const createStyles = (Colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  // Header
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 20, paddingBottom: 12,
  },
  headerTitle: { fontFamily: "DMSans_700Bold", fontSize: 22, color: Colors.textPrimary },
  headerSub: { fontFamily: "DMSans_400Regular", fontSize: 12, color: Colors.textMuted, marginTop: 1 },
  addBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: "center", justifyContent: "center",
  },

  // KPI
  kpiRow: { paddingHorizontal: 16, paddingBottom: 14, gap: 10 },

  // Filter section
  filterSection: { paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  segmentBar: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: 50, padding: 3,
    borderWidth: 1, borderColor: Colors.border,
    gap: 2,
    alignSelf: "center",
    width: 200,
    marginBottom: 16,
  },
  segBtn: {
    flex: 1, height: 28, borderRadius: 50,
    alignItems: "center", justifyContent: "center",
  },
  segBtnActive: { backgroundColor: Colors.accent },
  segText: { fontFamily: "DMSans_500Medium", fontSize: 10.5, color: Colors.textMuted },
  segTextActive: { fontFamily: "DMSans_700Bold", color: Colors.textInverse },

  // Search
  searchBox: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.bgCard, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  searchInput: {
    flex: 1, fontFamily: "DMSans_400Regular", fontSize: 14, color: Colors.textPrimary,
  },
  searchDivider: { width: 1, height: 16, backgroundColor: Colors.border },

  // States
  centred: {
    flex: 1, alignItems: "center", justifyContent: "center",
    paddingTop: 60, gap: 12,
  },
  loadingText: { fontFamily: "DMSans_400Regular", fontSize: 14, color: Colors.textMuted },
  errorText: {
    fontFamily: "DMSans_500Medium", fontSize: 14, color: Colors.textMuted,
    textAlign: "center", paddingHorizontal: 32,
  },
  retryBtn: {
    backgroundColor: Colors.accent, paddingHorizontal: 24,
    paddingVertical: 10, borderRadius: 10,
  },
  retryText: { fontFamily: "DMSans_700Bold", fontSize: 14, color: Colors.textInverse },
  emptyText: {
    fontFamily: "DMSans_500Medium", fontSize: 15, color: Colors.textMuted, textAlign: "center",
  },

  // Customer card
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16, borderWidth: 1, borderColor: Colors.border,
    overflow: "hidden",
  },
  cardTop: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 14, paddingTop: 14, paddingBottom: 10, gap: 12,
  },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    borderWidth: 1.5, alignItems: "center", justifyContent: "center",
  },
  avatarText: { fontFamily: "DMSans_700Bold", fontSize: 16 },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: "DMSans_600SemiBold", fontSize: 15, color: Colors.textPrimary },
  cardPhoneRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  cardPhone: { fontFamily: "DMSans_400Regular", fontSize: 12, color: Colors.textMuted },
  cardRight: { alignItems: "flex-end", gap: 4 },
  duesBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  duesText: { fontFamily: "DMSans_700Bold", fontSize: 12 },
  pointsText: { fontFamily: "DMSans_400Regular", fontSize: 11, color: Colors.textMuted },

  // Card actions
  cardActions: {
    flexDirection: "row",
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 10,
  },
  actionBtnCall: {
    borderLeftWidth: 1, borderLeftColor: Colors.border,
  },
  actionBtnText: {
    fontFamily: "DMSans_500Medium", fontSize: 12, color: Colors.textSecondary,
  },
});
