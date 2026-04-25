import React, { useState, useEffect, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    TextInput,
    Platform,
    Modal,
    ActivityIndicator,
    Image,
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
export default function SalesHistoryScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const STATUS_COLORS = {
        Paid: Colors.green,
        Pending: Colors.accent,
        Cancelled: Colors.red,
    };

    function BillRow({ bill, onPress }: { bill: Bill; onPress: () => void }) {
        return (
            <Pressable
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onPress();
                }}
                style={({ pressed }) => [styles.billCard, { opacity: pressed ? 0.75 : 1 }]}
            >
                <View style={styles.billHeader}>
                    <View style={styles.billNumberRow}>
                        <Ionicons name="receipt-outline" size={16} color={Colors.textMuted} />
                        <Text style={styles.billNumber}>{bill.billNo}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[bill.status] + "20" }]}>
                        <Text style={[styles.statusText, { color: STATUS_COLORS[bill.status] }]}>{bill.status}</Text>
                    </View>
                </View>

                <View style={styles.billBody}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.customerName}>{bill.customerName || "Walk-in Customer"}</Text>
                        <Text style={styles.billTime}>{bill.date} · {bill.time}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                        <Text style={styles.billTotal}>₹{bill.total.toFixed(2)}</Text>
                        <Text style={styles.paymentMode}>{bill.paymentMode} · {bill.items.length} items</Text>
                    </View>
                </View>
            </Pressable>
        );
    }


    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

    const {
        data: bills = [],
        isLoading,
        isRefetching,
        error: queryError,
        refetch,
    } = useQuery({
        queryKey: ["bills"],
        queryFn: () => SupabaseService.fetchBills(200),
        staleTime: 1000 * 60 * 5,
    });

    const filters = ["All", "Paid", "Pending", "Cancelled"];

    const handleRefresh = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        refetch();
    };

    const filteredBills = bills.filter((b: Bill) => {
        const matchSearch = search === "" ||
            b.billNo.toLowerCase().includes(search.toLowerCase()) ||
            b.customerName.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === "All" || b.status === statusFilter;
        return matchSearch && matchStatus;
    });

    if (isLoading && !isRefetching) {
        return (
            <View style={[styles.container, styles.centred]}>
                <Image
                    source={require("@/assets/images/panther.jpg")}
                    style={{ width: 100, height: 100, borderRadius: 20, marginBottom: 20 }}
                />
                <ActivityIndicator size="large" color={Colors.accent} />
            </View>
        );
    }





    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={styles.headerTitle}>Sales History</Text>
                        {queryError && (
                            <View style={{ backgroundColor: Colors.redSoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                <Text style={{ color: Colors.red, fontSize: 10, fontFamily: "DMSans_700Bold" }}>SYNC ERROR</Text>
                            </View>
                        )}
                    </View>
                </View>
                <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
                    <Ionicons name="barcode-outline" size={22} color={Colors.accent} />
                </Pressable>
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search bills, customers..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
                {search !== "" && (
                    <Pressable onPress={() => setSearch("")}>
                        <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
                    </Pressable>
                )}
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

            {/* List */}
            <ScrollView
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={handleRefresh}
                        tintColor={Colors.accent}
                    />
                }
            >
                {filteredBills.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
                        <Text style={styles.emptyText}>No transactions found</Text>
                    </View>
                ) : (
                    filteredBills.map(bill => (
                        <BillRow key={bill.id} bill={bill} onPress={() => setSelectedBill(bill)} />
                    ))
                )}
            </ScrollView>

            {/* Detail Sheet */}
            <Modal
                visible={!!selectedBill}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setSelectedBill(null)}
            >
                {selectedBill && (
                    <View style={styles.sheetContainer}>
                        <View style={styles.sheetHandle} />
                        <View style={styles.sheetHeader}>
                            <View>
                                <Text style={styles.sheetTitle}>{selectedBill.billNo}</Text>
                                <Text style={styles.sheetSubtitle}>{selectedBill.date} at {selectedBill.time}</Text>
                            </View>
                            <Pressable onPress={() => setSelectedBill(null)}>
                                <Ionicons name="close-circle" size={28} color={Colors.textMuted} />
                            </Pressable>
                        </View>

                        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
                            <View style={styles.customerCard}>
                                <Ionicons name="person-circle-outline" size={32} color={Colors.accent} />
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={styles.customerName}>{selectedBill.customerName || "Walk-in Customer"}</Text>
                                    <Text style={styles.billTime}>{selectedBill.customerPhone || "No phone number"}</Text>
                                </View>
                            </View>

                            <Text style={styles.sectionTitle}>Items ({selectedBill.items.length})</Text>
                            <View style={styles.itemsCard}>
                                {selectedBill.items.map((item, i) => (
                                    <View key={i} style={[styles.itemRow, i < selectedBill.items.length - 1 && styles.itemBorder]}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemName}>{item.name}</Text>
                                            <Text style={styles.itemMeta}>{item.qty} × ₹{item.price}</Text>
                                        </View>
                                        <Text style={styles.itemTotal}>₹{item.total.toFixed(2)}</Text>
                                    </View>
                                ))}
                            </View>

                            <View style={styles.summaryCard}>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryLabel}>Subtotal</Text>
                                    <Text style={styles.summaryValue}>₹{selectedBill.subtotal.toFixed(2)}</Text>
                                </View>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryLabel}>GST</Text>
                                    <Text style={styles.summaryValue}>₹{selectedBill.gst.toFixed(2)}</Text>
                                </View>
                                {selectedBill.discount > 0 && (
                                    <View style={styles.summaryRow}>
                                        <Text style={[styles.summaryLabel, { color: Colors.green }]}>Discount</Text>
                                        <Text style={[styles.summaryValue, { color: Colors.green }]}>-₹{selectedBill.discount.toFixed(2)}</Text>
                                    </View>
                                )}
                                <View style={[styles.summaryRow, styles.summaryTotalRow]}>
                                    <Text style={styles.summaryTotalLabel}>Grand Total</Text>
                                    <Text style={styles.summaryTotalValue}>₹{selectedBill.total.toFixed(2)}</Text>
                                </View>
                            </View>

                            <View style={styles.actionRow}>
                                <Pressable style={styles.actionBtn}>
                                    <Ionicons name="document-text-outline" size={20} color={Colors.textPrimary} />
                                    <Text style={styles.actionBtnText}>Receipt</Text>
                                </Pressable>
                                <Pressable style={styles.actionBtn}>
                                    <Ionicons name="share-outline" size={20} color={Colors.textPrimary} />
                                    <Text style={styles.actionBtnText}>Share</Text>
                                </Pressable>
                                {selectedBill.status !== "Cancelled" && (
                                    <Pressable style={[styles.actionBtn, { borderColor: Colors.red + "50" }]}>
                                        <Ionicons name="close-circle-outline" size={20} color={Colors.red} />
                                        <Text style={[styles.actionBtnText, { color: Colors.red }]}>Cancel</Text>
                                    </Pressable>
                                )}
                            </View>
                        </ScrollView>
                    </View>
                )}
            </Modal>
        </View>
    );
}

const createStyles = (Colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    centred: { justifyContent: "center", alignItems: "center", gap: 8 },
    retryBtn: {
        marginTop: 16,
        backgroundColor: Colors.accent,
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 10,
    },
    retryBtnText: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 14,
        color: Colors.textInverse,
    },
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
        paddingBottom: 16,
    },
    filterChip: {
        height: 28,
        minWidth: 50,
        paddingHorizontal: 12,
        borderRadius: 50,
        alignItems: "center",
        justifyContent: "center",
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
        fontSize: 11,
        color: Colors.textSecondary,
    },
    filterTextActive: { color: Colors.accent },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 12,
    },
    billCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    billHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
        paddingBottom: 10,
        marginBottom: 10,
    },
    billNumberRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    billNumber: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 14,
        color: Colors.textSecondary,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 11,
    },
    billBody: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
    },
    customerName: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    billTime: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textMuted,
    },
    billTotal: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    paymentMode: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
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

    // Sheet Styles
    sheetContainer: {
        flex: 1,
        backgroundColor: Colors.bg,
    },
    sheetHandle: {
        width: 40,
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
        fontSize: 20,
        color: Colors.textPrimary,
    },
    sheetSubtitle: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    customerCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.bgCard,
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 20,
    },
    sectionTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textMuted,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 10,
        paddingLeft: 4,
    },
    itemsCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 20,
        overflow: "hidden",
    },
    itemRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 14,
    },
    itemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
    },
    itemName: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    itemMeta: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
    },
    itemTotal: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textPrimary,
    },
    summaryCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: 10,
        marginBottom: 24,
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    summaryLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 14,
        color: Colors.textSecondary,
    },
    summaryValue: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textPrimary,
    },
    summaryTotalRow: {
        borderTopWidth: 1,
        borderTopColor: Colors.borderLight,
        paddingTop: 12,
        marginTop: 4,
    },
    summaryTotalLabel: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
    },
    summaryTotalValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.accent,
    },
    actionRow: {
        flexDirection: "row",
        gap: 12,
    },
    actionBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: Colors.bgCard,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    actionBtnText: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 14,
        color: Colors.textPrimary,
    },
});
