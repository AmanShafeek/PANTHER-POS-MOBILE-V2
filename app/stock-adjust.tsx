import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    TextInput,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { SupabaseService } from "@/services/SupabaseService";
import { useQueryClient } from "@tanstack/react-query";

const REASONS = [
    { id: "purchase", label: "Purchase Received", icon: "cube-outline", direction: "in" },
    { id: "return", label: "Customer Return", icon: "arrow-undo-outline", direction: "in" },
    { id: "found", label: "Stock Found", icon: "search-outline", direction: "in" },
    { id: "sold", label: "Manual Sale", icon: "cart-outline", direction: "out" },
    { id: "damaged", label: "Damaged / Expired", icon: "trash-outline", direction: "out" },
    { id: "lost", label: "Lost / Shrinkage", icon: "alert-circle-outline", direction: "out" },
    { id: "transfer", label: "Store Transfer", icon: "swap-horizontal-outline", direction: "out" },
];

export default function StockAdjustScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const queryClient = useQueryClient();

    const params = useLocalSearchParams<{
        id: string;
        name: string;
        currentStock: string;
    }>();

    const [qty, setQty] = useState("");
    const [reason, setReason] = useState("purchase");
    const [note, setNote] = useState("");
    const [saving, setSaving] = useState(false);

    const selectedReason = REASONS.find(r => r.id === reason)!;
    const isAdding = selectedReason.direction === "in";
    const numQty = Math.abs(parseInt(qty) || 0);
    const currentStock = parseInt(params.currentStock || "0");
    const newStock = isAdding ? currentStock + numQty : Math.max(0, currentStock - numQty);

    async function handleSave() {
        if (!numQty || numQty <= 0) {
            Alert.alert("Required", "Enter a quantity greater than 0.");
            return;
        }

        setSaving(true);
        try {
            const adjustment = isAdding ? numQty : -numQty;
            await SupabaseService.adjustStock(params.id, adjustment, reason);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            Alert.alert(
                "Updated",
                `${params.name} stock adjusted by ${isAdding ? "+" : "-"}${numQty}. New stock: ${newStock}`,
                [{ text: "OK", onPress: () => router.back() }]
            );
        } catch (err: any) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Error", err?.message || "Failed to adjust stock.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
                </Pressable>
                <Text style={styles.headerTitle}>Adjust Stock</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Product Info */}
            <View style={styles.productCard}>
                <View style={styles.productIcon}>
                    <Ionicons name="cube" size={24} color={Colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.productName}>{params.name}</Text>
                    <Text style={styles.productStock}>
                        Current Stock: <Text style={{ color: Colors.accent }}>{currentStock}</Text>
                    </Text>
                </View>
            </View>

            {/* Direction Selector */}
            <View style={styles.directionRow}>
                <Pressable
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setReason("purchase"); }}
                    style={[styles.directionBtn, isAdding && styles.directionBtnActiveIn]}
                >
                    <Ionicons name="add-circle" size={20} color={isAdding ? Colors.green : Colors.textMuted} />
                    <Text style={[styles.directionText, isAdding && { color: Colors.green }]}>Stock In</Text>
                </Pressable>
                <Pressable
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setReason("damaged"); }}
                    style={[styles.directionBtn, !isAdding && styles.directionBtnActiveOut]}
                >
                    <Ionicons name="remove-circle" size={20} color={!isAdding ? Colors.red : Colors.textMuted} />
                    <Text style={[styles.directionText, !isAdding && { color: Colors.red }]}>Stock Out</Text>
                </Pressable>
            </View>

            {/* Reason Chips */}
            <View style={styles.reasonWrap}>
                <Text style={styles.sectionLabel}>Reason</Text>
                <View style={styles.reasonGrid}>
                    {REASONS.filter(r => r.direction === selectedReason.direction).map(r => (
                        <Pressable
                            key={r.id}
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setReason(r.id); }}
                            style={[styles.reasonChip, reason === r.id && styles.reasonChipActive]}
                        >
                            <Ionicons
                                name={r.icon as any}
                                size={16}
                                color={reason === r.id ? Colors.accent : Colors.textMuted}
                            />
                            <Text style={[styles.reasonText, reason === r.id && styles.reasonTextActive]}>
                                {r.label}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            </View>

            {/* Quantity Input */}
            <View style={styles.qtySection}>
                <Text style={styles.sectionLabel}>Quantity</Text>
                <View style={styles.qtyRow}>
                    <Pressable
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setQty(String(Math.max(0, numQty - 1)));
                        }}
                        style={styles.qtyBtn}
                    >
                        <Ionicons name="remove" size={20} color={Colors.textPrimary} />
                    </Pressable>
                    <TextInput
                        value={qty}
                        onChangeText={setQty}
                        keyboardType="numeric"
                        style={styles.qtyInput}
                        placeholder="0"
                        placeholderTextColor={Colors.textMuted}
                        selectTextOnFocus
                    />
                    <Pressable
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setQty(String(numQty + 1));
                        }}
                        style={[styles.qtyBtn, { backgroundColor: Colors.accentSoft }]}
                    >
                        <Ionicons name="add" size={20} color={Colors.accent} />
                    </Pressable>
                </View>
            </View>

            {/* Preview */}
            {numQty > 0 && (
                <View style={styles.previewCard}>
                    <View style={styles.previewRow}>
                        <Text style={styles.previewLabel}>Before</Text>
                        <Text style={styles.previewValue}>{currentStock}</Text>
                    </View>
                    <Ionicons
                        name="arrow-forward"
                        size={16}
                        color={isAdding ? Colors.green : Colors.red}
                    />
                    <View style={styles.previewRow}>
                        <Text style={styles.previewLabel}>After</Text>
                        <Text style={[styles.previewValue, {
                            color: isAdding ? Colors.green : Colors.red,
                        }]}>
                            {newStock}
                        </Text>
                    </View>
                    <View style={[styles.changeBadge, {
                        backgroundColor: isAdding ? Colors.greenSoft : Colors.redSoft,
                    }]}>
                        <Text style={[styles.changeText, {
                            color: isAdding ? Colors.green : Colors.red,
                        }]}>
                            {isAdding ? "+" : "-"}{numQty}
                        </Text>
                    </View>
                </View>
            )}

            {/* Save */}
            <View style={{ flex: 1 }} />
            <View style={[styles.saveBar, { paddingBottom: insets.bottom + 12 }]}>
                <Pressable
                    onPress={handleSave}
                    disabled={saving}
                    style={({ pressed }) => [styles.saveBtn, { opacity: pressed || saving ? 0.7 : 1 }]}
                >
                    {saving ? (
                        <ActivityIndicator size="small" color={Colors.textInverse} />
                    ) : (
                        <>
                            <Ionicons name="checkmark-circle" size={20} color={Colors.textInverse} />
                            <Text style={styles.saveBtnText}>Confirm Adjustment</Text>
                        </>
                    )}
                </Pressable>
            </View>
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
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.bgCard,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.border,
    },
    headerTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 18,
        color: Colors.textPrimary,
    },
    productCard: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 20,
        padding: 16,
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: 14,
    },
    productIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: Colors.accentSoft,
        alignItems: "center",
        justifyContent: "center",
    },
    productName: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    productStock: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    directionRow: {
        flexDirection: "row",
        marginHorizontal: 20,
        marginTop: 16,
        gap: 10,
    },
    directionBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: Colors.bgCard,
        borderWidth: 1.5,
        borderColor: Colors.border,
    },
    directionBtnActiveIn: {
        borderColor: Colors.green,
        backgroundColor: Colors.greenSoft,
    },
    directionBtnActiveOut: {
        borderColor: Colors.red,
        backgroundColor: Colors.redSoft,
    },
    directionText: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textMuted,
    },
    reasonWrap: {
        marginHorizontal: 20,
        marginTop: 20,
    },
    sectionLabel: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 12,
        color: Colors.textMuted,
        letterSpacing: 0.5,
        textTransform: "uppercase",
        marginBottom: 10,
        paddingLeft: 4,
    },
    reasonGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    reasonChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
        backgroundColor: Colors.bgCard,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    reasonChipActive: {
        backgroundColor: Colors.accentSoft,
        borderColor: Colors.accent,
    },
    reasonText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    reasonTextActive: {
        color: Colors.accent,
    },
    qtySection: {
        marginHorizontal: 20,
        marginTop: 20,
    },
    qtyRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    qtyBtn: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: Colors.bgElevated,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.border,
    },
    qtyInput: {
        flex: 1,
        fontFamily: "DMSans_700Bold",
        fontSize: 28,
        color: Colors.textPrimary,
        textAlign: "center",
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    previewCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginHorizontal: 20,
        marginTop: 16,
        padding: 16,
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.accent + "40",
        gap: 16,
    },
    previewRow: {
        alignItems: "center",
        gap: 4,
    },
    previewLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 11,
        color: Colors.textMuted,
    },
    previewValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 24,
        color: Colors.textPrimary,
    },
    changeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    changeText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 15,
    },
    saveBar: {
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: Colors.bg,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    saveBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        backgroundColor: Colors.accent,
        borderRadius: 14,
        paddingVertical: 16,
    },
    saveBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textInverse,
    },
});
