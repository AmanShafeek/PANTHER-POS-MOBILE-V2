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

interface AuditLog {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    target: string;
    severity: "INFO" | "WARNING" | "CRITICAL";
    details: string;
}

const MOCK_LOGS: AuditLog[] = [
    { id: "L1", timestamp: "Today, 14:32", user: "Ramesh (Admin)", action: "PRICE_UPDATE", target: "Basmati Rice 5kg", severity: "WARNING", details: "Old Price: ₹420 -> New Price: ₹450" },
    { id: "L2", timestamp: "Today, 11:15", user: "Priya (Cashier)", action: "BILL_CREATED", target: "INV-2026-1041", severity: "INFO", details: "Total: ₹393.20 (Cash)" },
    { id: "L3", timestamp: "Yesterday, 18:45", user: "Suresh (Manager)", action: "STOCK_ADJUSTMENT", target: "Maggi Noodles 70g", severity: "CRITICAL", details: "Count adjusted from 850 to 800 (-50 variance)" },
    { id: "L4", timestamp: "Yesterday, 10:05", user: "Priya (Cashier)", action: "BILL_CANCELLED", target: "INV-2026-1038", severity: "WARNING", details: "Reason: Customer changed mind. Amount: ₹156.80" },
    { id: "L5", timestamp: "2 days ago", user: "System Server", action: "CLOUD_SYNC", target: "Firebase DB", severity: "INFO", details: "Background sync completed successfully" },
];

const SEVERITY_ICONS = {
    INFO: "information-circle",
    WARNING: "warning",
    CRITICAL: "alert-circle",
};

export default function AuditLogsScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const SEVERITY_COLORS = {
        INFO: Colors.blue,
        WARNING: Colors.accent,
        CRITICAL: Colors.red,
    };

    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const filters = ["All", "INFO", "WARNING", "CRITICAL"];

    const filteredLogs = MOCK_LOGS.filter((log: AuditLog) => {
        const matchSearch = search === "" ||
            log.action.toLowerCase().includes(search.toLowerCase()) ||
            log.target.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === "All" || log.severity === filter;
        return matchSearch && matchFilter;
    });

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>System Audit Logs</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="download-outline" size={24} color={Colors.textPrimary} />
                </Pressable>
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search actions or targets..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
            </View>

            {/* Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                {filters.map(f => (
                    <Pressable
                        key={f}
                        onPress={() => setFilter(f)}
                        style={[styles.filterChip, filter === f && styles.filterChipActive]}
                    >
                        <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
                    </Pressable>
                ))}
            </ScrollView>

            <ScrollView contentContainerStyle={styles.listContent}>
                <View style={styles.timeline}>
                    <View style={styles.timelineLine} />

                    {filteredLogs.map((log: AuditLog, index: number) => {
                        const iconName = SEVERITY_ICONS[log.severity] as any;
                        return (
                            <View key={log.id} style={styles.logItem}>
                                <View style={[styles.timelineDot, { backgroundColor: SEVERITY_COLORS[log.severity] + "20" }]}>
                                    {/* @ts-ignore */}
                                    <Ionicons name={iconName} size={14} color={SEVERITY_COLORS[log.severity]} />
                                </View>

                                <View style={styles.logCard}>
                                    <View style={styles.logHeader}>
                                        <View style={styles.actionBadge}>
                                            <Text style={styles.actionText}>{log.action}</Text>
                                        </View>
                                        <Text style={styles.logTime}>{log.timestamp}</Text>
                                    </View>

                                    <Text style={styles.logTarget}>{log.target}</Text>

                                    <View style={styles.logFooter}>
                                        <View style={styles.userWrap}>
                                            <Ionicons name="person-circle-outline" size={14} color={Colors.textSecondary} />
                                            <Text style={styles.logUser}>{log.user}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailsBox}>
                                        <Text style={styles.detailsText}>{log.details}</Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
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
        paddingBottom: 16,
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
    },
    timeline: {
        position: "relative",
    },
    timelineLine: {
        position: "absolute",
        left: 15,
        top: 10,
        bottom: 10,
        width: 2,
        backgroundColor: Colors.border,
    },
    logItem: {
        flexDirection: "row",
        marginBottom: 24,
    },
    timelineDot: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.bgCard,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: Colors.bg,
        zIndex: 2,
        marginTop: 4,
    },
    logCard: {
        flex: 1,
        marginLeft: 16,
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    logHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    actionBadge: {
        backgroundColor: Colors.bgHighlight,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    actionText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 10,
        color: Colors.textPrimary,
    },
    logTime: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
    },
    logTarget: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textPrimary,
        marginBottom: 6,
    },
    logFooter: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    userWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    logUser: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    detailsBox: {
        backgroundColor: Colors.bg,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        borderLeftWidth: 3,
        borderLeftColor: Colors.accent,
    },
    detailsText: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textPrimary,
        lineHeight: 18,
    },
});
