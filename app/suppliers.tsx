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

interface Supplier {
    id: string;
    name: string;
    contactPerson: string;
    phone: string;
    gstin: string;
    balance: number;
    lastTransaction: string;
}
export default function SuppliersScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const MOCK_SUPPLIERS: Supplier[] = [
        { id: "sup1", name: "Metro Wholesale", contactPerson: "Rajiv Sethi", phone: "9870011223", gstin: "27AABCU9603R1Z2", balance: 45000, lastTransaction: "Today" },
        { id: "sup2", name: "Unilever Distributors", contactPerson: "Sanjay Gupta", phone: "9870011224", gstin: "27AABCU9603R1Z3", balance: 12500, lastTransaction: "Yesterday" },
        { id: "sup3", name: "Local Farms Co.", contactPerson: "Meena Singh", phone: "9870011225", gstin: "27AABCU9603R1Z4", balance: 0, lastTransaction: "3 days ago" },
        { id: "sup4", name: "Parle Products Auth", contactPerson: "Vikash", phone: "9870011226", gstin: "27AABCU9603R1Z5", balance: -500, lastTransaction: "1 week ago" },
    ];

    function SupplierCard({ supplier }: { supplier: Supplier }) {
        const isPayable = supplier.balance > 0;
        const isAdvance = supplier.balance < 0;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.iconWrap}>
                        <Ionicons name="business" size={24} color={Colors.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.supplierName}>{supplier.name}</Text>
                        <Text style={styles.contactPerson}>{supplier.contactPerson} · {supplier.phone}</Text>
                    </View>
                    <Pressable style={styles.callBtn}>
                        <Ionicons name="call" size={18} color={Colors.green} />
                    </Pressable>
                </View>

                <View style={styles.cardFooter}>
                    <View>
                        <Text style={styles.statLabel}>GSTIN</Text>
                        <Text style={styles.statValueText}>{supplier.gstin}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                        <Text style={styles.statLabel}>Outstanding Balance</Text>
                        {isPayable ? (
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                <Text style={[styles.statValue, { color: Colors.red }]}>₹{supplier.balance}</Text>
                                <View style={[styles.badge, { backgroundColor: Colors.redSoft }]}>
                                    <Text style={[styles.badgeText, { color: Colors.red }]}>PAYABLE</Text>
                                </View>
                            </View>
                        ) : isAdvance ? (
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                <Text style={[styles.statValue, { color: Colors.green }]}>₹{Math.abs(supplier.balance)}</Text>
                                <View style={[styles.badge, { backgroundColor: Colors.greenSoft }]}>
                                    <Text style={[styles.badgeText, { color: Colors.green }]}>ADVANCE</Text>
                                </View>
                            </View>
                        ) : (
                            <Text style={[styles.statValue, { color: Colors.textMuted }]}>Clear</Text>
                        )}
                    </View>
                </View>

                <View style={styles.actionRow}>
                    <Pressable style={styles.actionBtn}>
                        <Ionicons name="list-outline" size={16} color={Colors.textPrimary} />
                        <Text style={styles.actionBtnText}>Ledger</Text>
                    </Pressable>
                    <Pressable style={[styles.actionBtn, { backgroundColor: Colors.bgHighlight }]}>
                        <Ionicons name="cash-outline" size={16} color={Colors.green} />
                        <Text style={[styles.actionBtnText, { color: Colors.green }]}>Pay</Text>
                    </Pressable>
                </View>
            </View>
        );
    }


    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const [search, setSearch] = useState("");

    const filteredSuppliers = MOCK_SUPPLIERS.filter(s =>
        search === "" ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.phone.includes(search)
    );

    const totalPayable = MOCK_SUPPLIERS.reduce((acc, s) => s.balance > 0 ? acc + s.balance : acc, 0);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Suppliers</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="add-circle" size={28} color={Colors.accent} />
                </Pressable>
            </View>

            {/* KPI Cards */}
            <View style={styles.kpiRow}>
                <View style={[styles.kpiCard, { borderColor: Colors.borderLight }]}>
                    <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>Total Suppliers</Text>
                    <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>{MOCK_SUPPLIERS.length}</Text>
                </View>
                <View style={[styles.kpiCard, { borderColor: Colors.redSoft, backgroundColor: Colors.red + "10" }]}>
                    <Text style={[styles.kpiLabel, { color: Colors.red }]} numberOfLines={1} adjustsFontSizeToFit>Total Payable</Text>
                    <Text style={[styles.kpiValue, { color: Colors.red }]} numberOfLines={1} adjustsFontSizeToFit>₹{totalPayable}</Text>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search supplier name or phone..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
            </View>

            <ScrollView contentContainerStyle={styles.listContent}>
                {filteredSuppliers.map(supplier => (
                    <SupplierCard key={supplier.id} supplier={supplier} />
                ))}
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
    kpiRow: {
        flexDirection: "row",
        paddingHorizontal: 20,
        gap: 12,
        paddingBottom: 16,
    },
    kpiCard: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        backgroundColor: Colors.bgCard,
        borderWidth: 1,
    },
    kpiLabel: {
        fontFamily: "DMSans_500Medium",
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    kpiValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 18,
        color: Colors.textPrimary,
    },
    searchRow: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 20,
        marginBottom: 16,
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
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 14,
    },
    card: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 16,
    },
    iconWrap: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: Colors.accentSoft,
        alignItems: "center",
        justifyContent: "center",
    },
    supplierName: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    contactPerson: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    callBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.greenSoft,
        alignItems: "center",
        justifyContent: "center",
    },
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.borderLight,
        paddingVertical: 12,
        marginBottom: 12,
    },
    statLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    statValueText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textPrimary,
    },
    statValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
    },
    badge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    badgeText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 10,
    },
    actionRow: {
        flexDirection: "row",
        gap: 10,
    },
    actionBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        backgroundColor: Colors.bgElevated,
    },
    actionBtnText: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textPrimary,
    },
});
