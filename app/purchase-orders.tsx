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
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";

interface PurchaseOrder {
    id: string;
    poNumber: string;
    date: string;
    supplier: string;
    amount: number;
    items: number;
    status: "DRAFT" | "PENDING" | "APPROVED" | "RECEIVED" | "CANCELLED";
}

const MOCK_POS: PurchaseOrder[] = [
    { id: "po1", poNumber: "PO-2026-042", date: "Today", supplier: "Metro Wholesale", amount: 24500, items: 12, status: "DRAFT" },
    { id: "po2", poNumber: "PO-2026-041", date: "Yesterday", supplier: "Unilever Distributors", amount: 12000, items: 4, status: "PENDING" },
    { id: "po3", poNumber: "PO-2026-040", date: "4 days ago", supplier: "Local Farms Co.", amount: 8900, items: 5, status: "RECEIVED" },
];
export default function PurchaseOrdersScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const STATUS_COLORS = {
      DRAFT: Colors.textMuted,
      PENDING: Colors.accent,
      APPROVED: Colors.blue,
      RECEIVED: Colors.green,
      CANCELLED: Colors.red,
  };
  
  function POCard({ po }: { po: PurchaseOrder }) {
      return (
          <View style={styles.card}>
              <View style={styles.cardHeader}>
                  <View>
                      <Text style={styles.poNumber}>{po.poNumber}</Text>
                      <Text style={styles.poDate}>{po.date}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[po.status] + "20" }]}>
                      <Text style={[styles.statusText, { color: STATUS_COLORS[po.status] }]}>{po.status}</Text>
                  </View>
              </View>
  
              <View style={styles.cardBody}>
                  <View style={styles.infoRow}>
                      <Ionicons name="business-outline" size={16} color={Colors.textSecondary} />
                      <Text style={styles.supplierText}>{po.supplier}</Text>
                  </View>
                  <View style={styles.infoRow}>
                      <Ionicons name="cube-outline" size={16} color={Colors.textSecondary} />
                      <Text style={styles.itemsText}>{po.items} items listed</Text>
                  </View>
              </View>
  
              <View style={styles.cardFooter}>
                  <Text style={styles.totalLabel}>Grand Total</Text>
                  <Text style={styles.totalValue}>₹{po.amount}</Text>
              </View>
          </View>
      );
  }
  
  
      const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const filters = ["All", "DRAFT", "PENDING", "APPROVED", "RECEIVED", "CANCELLED"];

    const filteredPOs = MOCK_POS.filter(po => {
        const matchSearch = search === "" ||
            po.poNumber.toLowerCase().includes(search.toLowerCase()) ||
            po.supplier.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === "All" || po.status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Purchase Orders</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="add-circle" size={28} color={Colors.accent} />
                </Pressable>
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search PO number or supplier..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
            </View>

            {/* Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                {filters.map(f => (
                    <Pressable
                        key={f}
                        onPress={() => setStatusFilter(f)}
                        style={[styles.filterChip, statusFilter === f && styles.filterChipActive]}
                    >
                        <Text style={[styles.filterText, statusFilter === f && styles.filterTextActive]}>{f}</Text>
                    </Pressable>
                ))}
            </ScrollView>

            <ScrollView contentContainerStyle={styles.listContent}>
                {filteredPOs.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="document-text-outline" size={48} color={Colors.textMuted} />
                        <Text style={styles.emptyText}>No purchase orders found</Text>
                    </View>
                ) : (
                    filteredPOs.map(po => <POCard key={po.id} po={po} />)
                )}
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
        paddingBottom: 14,
    },
    headerTitleWrap: { flex: 1, paddingHorizontal: 16 },
    headerTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.textPrimary,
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
    filterRow: {
        paddingHorizontal: 20,
        gap: 8,
        paddingBottom: 12,
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: Colors.bgCard,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    filterChipActive: {
        backgroundColor: Colors.accentSoft,
        borderColor: Colors.accent,
    },
    filterText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    filterTextActive: { color: Colors.accent },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 14,
    },
    emptyState: {
        alignItems: "center",
        paddingTop: 80,
        gap: 12,
    },
    emptyText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 15,
        color: Colors.textMuted,
    },
    card: {
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 14,
    },
    poNumber: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    poDate: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 11,
    },
    cardBody: {
        gap: 8,
        marginBottom: 16,
        backgroundColor: Colors.bgElevated,
        padding: 12,
        borderRadius: 10,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    supplierText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textPrimary,
    },
    itemsText: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        borderTopWidth: 1,
        borderTopColor: Colors.borderLight,
        paddingTop: 12,
    },
    totalLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    totalValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 18,
        color: Colors.textPrimary,
    },
});
