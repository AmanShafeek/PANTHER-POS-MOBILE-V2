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

interface Expense {
    id: string;
    account: string;
    amount: number;
    date: string;
    note: string;
    mode: "Cash" | "UPI" | "Bank";
    synced: boolean;
}

const MOCK_EXPENSES: Expense[] = [
    { id: "e1", account: "Utility Bills", amount: 4500, date: "Today", note: "Electricity bill for March", mode: "Bank", synced: false },
    { id: "e2", account: "Miscellaneous", amount: 250, date: "Yesterday", note: "Tea and snacks for staff", mode: "Cash", synced: true },
    { id: "e3", account: "Repairs", amount: 1200, date: "3 days ago", note: "Printer repair service", mode: "UPI", synced: true },
];

export default function ExpenseEntryScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;

    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [account, setAccount] = useState("Miscellaneous");
    const [mode, setMode] = useState<"Cash" | "UPI" | "Bank">("Cash");

    const accounts = ["Miscellaneous", "Utility Bills", "Repairs", "Salaries", "Rent", "Marketing"];
    const modes: ("Cash" | "UPI" | "Bank")[] = ["Cash", "UPI", "Bank"];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Expense Entry</Text>
                </View>
                <Ionicons name="cloud-offline-outline" size={24} color={Colors.textMuted} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Form Card */}
                <View style={styles.formCard}>
                    <Text style={styles.label}>Amount (₹)</Text>
                    <View style={styles.inputGroup}>
                        <Ionicons name="cash-outline" size={20} color={Colors.textMuted} />
                        <TextInput
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="0.00"
                            placeholderTextColor={Colors.textMuted}
                            keyboardType="numeric"
                            style={styles.amountInput}
                        />
                    </View>

                    <Text style={styles.label}>Ledger Account</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                        <View style={{ flexDirection: "row", gap: 8 }}>
                            {accounts.map(acc => (
                                <Pressable
                                    key={acc}
                                    onPress={() => setAccount(acc)}
                                    style={[styles.chip, account === acc && styles.chipActive]}
                                >
                                    <Text style={[styles.chipText, account === acc && styles.chipTextActive]}>{acc}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </ScrollView>

                    <Text style={styles.label}>Payment Mode</Text>
                    <View style={styles.modeRow}>
                        {modes.map(m => (
                            <Pressable
                                key={m}
                                onPress={() => setMode(m)}
                                style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
                            >
                                <Ionicons
                                    name={m === 'Cash' ? 'wallet-outline' : m === 'UPI' ? 'qr-code-outline' : 'business-outline'}
                                    size={18}
                                    color={mode === m ? Colors.accent : Colors.textMuted}
                                />
                                <Text style={[styles.modeText, mode === m && styles.modeTextActive]}>{m}</Text>
                            </Pressable>
                        ))}
                    </View>

                    <Text style={styles.label}>Description / Note</Text>
                    <View style={[styles.inputGroup, { alignItems: "flex-start", paddingVertical: 12 }]}>
                        <TextInput
                            value={note}
                            onChangeText={setNote}
                            placeholder="Reason for expense..."
                            placeholderTextColor={Colors.textMuted}
                            multiline
                            numberOfLines={3}
                            style={styles.textArea}
                        />
                    </View>

                    <Pressable
                        style={styles.saveBtn}
                        onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
                    >
                        <Ionicons name="save-outline" size={20} color={Colors.textInverse} />
                        <Text style={styles.saveBtnText}>Record Expense</Text>
                    </Pressable>
                </View>

                {/* Recent Info */}
                <View style={styles.recentHeader}>
                    <Text style={styles.sectionTitle}>Recent Expenses</Text>
                    <Text style={styles.syncStatusText}>1 pending sync</Text>
                </View>

                <View style={styles.recentList}>
                    {MOCK_EXPENSES.map(expense => (
                        <View key={expense.id} style={styles.expenseRow}>
                            <View style={styles.expenseIcon}>
                                <Ionicons name="receipt-outline" size={20} color={Colors.textSecondary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.expenseAccount}>{expense.account}</Text>
                                <Text style={styles.expenseNote} numberOfLines={1}>{expense.note || expense.date}</Text>
                            </View>
                            <View style={{ alignItems: "flex-end" }}>
                                <Text style={styles.expenseAmount}>₹{expense.amount.toFixed(2)}</Text>
                                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}>
                                    {!expense.synced ? (
                                        <>
                                            <Ionicons name="cloud-offline" size={12} color={Colors.accent} />
                                            <Text style={[styles.expenseMode, { color: Colors.accent }]}>Pending</Text>
                                        </>
                                    ) : (
                                        <Text style={styles.expenseMode}>{expense.mode}</Text>
                                    )}
                                </View>
                            </View>
                        </View>
                    ))}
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
        paddingBottom: 20,
    },
    headerTitleWrap: { flex: 1, paddingHorizontal: 16 },
    headerTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.textPrimary,
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    formCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 24,
    },
    label: {
        fontFamily: "DMSans_500Medium",
        fontSize: 13,
        color: Colors.textSecondary,
        marginBottom: 8,
        marginTop: 4,
    },
    inputGroup: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.bg,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        borderRadius: 12,
        paddingHorizontal: 14,
        marginBottom: 16,
    },
    amountInput: {
        flex: 1,
        fontFamily: "DMSans_700Bold",
        fontSize: 24,
        color: Colors.textPrimary,
        paddingVertical: 12,
        marginLeft: 10,
    },
    textArea: {
        flex: 1,
        fontFamily: "DMSans_400Regular",
        fontSize: 14,
        color: Colors.textPrimary,
        minHeight: 60,
        textAlignVertical: "top",
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: Colors.bg,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    chipActive: {
        backgroundColor: Colors.accentSoft,
        borderColor: Colors.accent,
    },
    chipText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    chipTextActive: {
        color: Colors.accent,
    },
    modeRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 20,
    },
    modeBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: Colors.bg,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    modeBtnActive: {
        backgroundColor: Colors.accentSoft,
        borderColor: Colors.accent + "50",
    },
    modeText: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    modeTextActive: {
        color: Colors.accent,
    },
    saveBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: Colors.accent,
        borderRadius: 14,
        paddingVertical: 16,
        marginTop: 6,
    },
    saveBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textInverse,
    },
    recentHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    sectionTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 14,
        color: Colors.textPrimary,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    syncStatusText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 12,
        color: Colors.accent,
    },
    recentList: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: "hidden",
    },
    expenseRow: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
        gap: 12,
    },
    expenseIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.bgHighlight,
        alignItems: "center",
        justifyContent: "center",
    },
    expenseAccount: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    expenseNote: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    expenseAmount: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
    },
    expenseMode: {
        fontFamily: "DMSans_500Medium",
        fontSize: 11,
        color: Colors.textMuted,
    },
});
