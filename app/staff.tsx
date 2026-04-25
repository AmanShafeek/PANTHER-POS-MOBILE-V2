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

interface Staff {
    id: string;
    name: string;
    role: "ADMIN" | "MANAGER" | "CASHIER";
    salary: number;
    pendingSalary: number;
    phone: string;
}

const MOCK_STAFF: Staff[] = [
    { id: "s1", name: "Ramesh Kumar", role: "ADMIN", salary: 35000, pendingSalary: 0, phone: "9876500001" },
    { id: "s2", name: "Suresh Das", role: "MANAGER", salary: 25000, pendingSalary: 12000, phone: "9876500002" },
    { id: "s3", name: "Priya Singh", role: "CASHIER", salary: 18000, pendingSalary: 18000, phone: "9876500003" },
    { id: "s4", name: "Amit Shah", role: "CASHIER", salary: 18000, pendingSalary: 4500, phone: "9876500004" },
];
export default function StaffScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const ROLE_COLORS = {
        ADMIN: Colors.red,
        MANAGER: Colors.purple,
        CASHIER: Colors.blue,
    };

    function StaffCard({ staff }: { staff: Staff }) {
        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{staff.name.charAt(0)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.staffName}>{staff.name}</Text>
                        <Text style={styles.staffPhone}>{staff.phone}</Text>
                    </View>
                    <View style={[styles.roleBadge, { backgroundColor: ROLE_COLORS[staff.role] + "20" }]}>
                        <Text style={[styles.roleText, { color: ROLE_COLORS[staff.role] }]}>{staff.role}</Text>
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <View>
                        <Text style={styles.statLabel}>Monthly Salary</Text>
                        <Text style={styles.statValue}>₹{staff.salary}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                        <Text style={styles.statLabel}>Pending</Text>
                        <Text style={[styles.statValue, { color: staff.pendingSalary > 0 ? Colors.accent : Colors.green }]}>
                            ₹{staff.pendingSalary}
                        </Text>
                    </View>
                </View>

                <View style={styles.actionRow}>
                    <Pressable style={styles.actionBtn}>
                        <Ionicons name="calendar-outline" size={16} color={Colors.textPrimary} />
                        <Text style={styles.actionBtnText}>Attendance</Text>
                    </Pressable>
                    <Pressable style={[styles.actionBtn, { backgroundColor: Colors.accentSoft, borderColor: Colors.accent + "50" }]}>
                        <Ionicons name="wallet-outline" size={16} color={Colors.accent} />
                        <Text style={[styles.actionBtnText, { color: Colors.accent }]}>Pay Salary</Text>
                    </Pressable>
                </View>
            </View>
        );
    }


    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");

    const filters = ["All", "ADMIN", "MANAGER", "CASHIER"];

    const filteredStaff = MOCK_STAFF.filter(s => {
        const matchSearch = search === "" || s.name.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === "All" || s.role === roleFilter;
        return matchSearch && matchRole;
    });

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Staff Directory</Text>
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
                    placeholder="Search staff..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
            </View>

            {/* Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                {filters.map(f => (
                    <Pressable
                        key={f}
                        onPress={() => setRoleFilter(f)}
                        style={[styles.filterChip, roleFilter === f && styles.filterChipActive]}
                    >
                        <Text style={[styles.filterText, roleFilter === f && styles.filterTextActive]}>{f}</Text>
                    </Pressable>
                ))}
            </ScrollView>

            <ScrollView contentContainerStyle={styles.listContent}>
                {filteredStaff.map(staff => (
                    <StaffCard key={staff.id} staff={staff} />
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
        gap: 6,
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
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.bgHighlight,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.textSecondary,
    },
    staffName: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    staffPhone: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textMuted,
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    roleText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 10,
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
        marginBottom: 2,
    },
    statValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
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
