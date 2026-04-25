import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    TextInput,
    Platform,
    Alert,
    KeyboardAvoidingView,
    ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { SupabaseService } from "@/services/SupabaseService";
import { useQueryClient } from "@tanstack/react-query";

const CATEGORIES = [
    "General", "Grocery", "Dairy", "Snacks", "Beverages",
    "Personal Care", "Household", "Stationery", "Electronics", "Other",
];

const UNITS = ["pcs", "kg", "g", "ltr", "ml", "pack", "box", "dozen", "pair"];

const GST_RATES = [0, 5, 12, 18, 28];

export default function ProductFormScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const queryClient = useQueryClient();
    const params = useLocalSearchParams<{
        id?: string;
        name?: string;
        price?: string;
        mrp?: string;
        stock?: string;
        category?: string;
        unit?: string;
        gst?: string;
        sku?: string;
        barcode?: string;
    }>();

    const isEditing = !!params.id;

    const [name, setName] = useState(params.name || "");
    const [price, setPrice] = useState(params.price || "");
    const [mrp, setMrp] = useState(params.mrp || "");
    const [stock, setStock] = useState(params.stock || "0");
    const [category, setCategory] = useState(params.category || "General");
    const [unit, setUnit] = useState(params.unit || "pcs");
    const [gst, setGst] = useState(params.gst || "0");
    const [sku, setSku] = useState(params.sku || "");
    const [barcode, setBarcode] = useState(params.barcode || "");
    const [saving, setSaving] = useState(false);

    async function handleSave() {
        if (!name.trim()) {
            Alert.alert("Required", "Product name is required.");
            return;
        }
        if (!price || isNaN(Number(price)) || Number(price) <= 0) {
            Alert.alert("Required", "Please enter a valid selling price.");
            return;
        }

        setSaving(true);
        try {
            await SupabaseService.upsertProduct({
                id: params.id || undefined,
                name: name.trim(),
                price: Number(price),
                mrp: mrp ? Number(mrp) : Number(price),
                stock: Number(stock) || 0,
                category,
                unit,
                gst: Number(gst),
                sku: sku.trim() || undefined,
                barcode: barcode.trim() || undefined,
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            Alert.alert(
                isEditing ? "Updated" : "Created",
                `${name.trim()} has been ${isEditing ? "updated" : "added"} successfully.`,
                [{ text: "OK", onPress: () => router.back() }]
            );
        } catch (err: any) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Error", err?.message || "Failed to save product.");
        } finally {
            setSaving(false);
        }
    }

    function FormField({ label, children }: { label: string; children: React.ReactNode }) {
        return (
            <View style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>{label}</Text>
                {children}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                {/* Header */}
                <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
                    </Pressable>
                    <Text style={styles.headerTitle}>
                        {isEditing ? "Edit Product" : "New Product"}
                    </Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView
                    contentContainerStyle={styles.form}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Product Info Section */}
                    <Text style={styles.sectionTitle}>Product Information</Text>
                    <View style={styles.card}>
                        <FormField label="Product Name *">
                            <TextInput
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g. Amul Butter 500g"
                                placeholderTextColor={Colors.textMuted}
                                style={styles.input}
                            />
                        </FormField>

                        <View style={styles.fieldRow}>
                            <FormField label="Selling Price (₹) *">
                                <TextInput
                                    value={price}
                                    onChangeText={setPrice}
                                    placeholder="0.00"
                                    placeholderTextColor={Colors.textMuted}
                                    keyboardType="numeric"
                                    style={styles.input}
                                />
                            </FormField>
                            <FormField label="MRP (₹)">
                                <TextInput
                                    value={mrp}
                                    onChangeText={setMrp}
                                    placeholder={price || "0.00"}
                                    placeholderTextColor={Colors.textMuted}
                                    keyboardType="numeric"
                                    style={styles.input}
                                />
                            </FormField>
                        </View>

                        <View style={styles.fieldRow}>
                            <FormField label="Opening Stock">
                                <TextInput
                                    value={stock}
                                    onChangeText={setStock}
                                    placeholder="0"
                                    placeholderTextColor={Colors.textMuted}
                                    keyboardType="numeric"
                                    style={styles.input}
                                />
                            </FormField>
                            <FormField label="Unit">
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    <View style={styles.chipRow}>
                                        {UNITS.map(u => (
                                            <Pressable
                                                key={u}
                                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setUnit(u); }}
                                                style={[styles.chip, unit === u && styles.chipActive]}
                                            >
                                                <Text style={[styles.chipText, unit === u && styles.chipTextActive]}>{u}</Text>
                                            </Pressable>
                                        ))}
                                    </View>
                                </ScrollView>
                            </FormField>
                        </View>
                    </View>

                    {/* Category & Tax */}
                    <Text style={styles.sectionTitle}>Category & Tax</Text>
                    <View style={styles.card}>
                        <FormField label="Category">
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={styles.chipRow}>
                                    {CATEGORIES.map(c => (
                                        <Pressable
                                            key={c}
                                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCategory(c); }}
                                            style={[styles.chip, category === c && styles.chipActive]}
                                        >
                                            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
                                        </Pressable>
                                    ))}
                                </View>
                            </ScrollView>
                        </FormField>

                        <FormField label="GST Rate (%)">
                            <View style={styles.chipRow}>
                                {GST_RATES.map(rate => (
                                    <Pressable
                                        key={rate}
                                        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setGst(String(rate)); }}
                                        style={[styles.chip, Number(gst) === rate && styles.chipActive]}
                                    >
                                        <Text style={[styles.chipText, Number(gst) === rate && styles.chipTextActive]}>
                                            {rate}%
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </FormField>
                    </View>

                    {/* Identification */}
                    <Text style={styles.sectionTitle}>Identification</Text>
                    <View style={styles.card}>
                        <View style={styles.fieldRow}>
                            <FormField label="SKU Code">
                                <TextInput
                                    value={sku}
                                    onChangeText={setSku}
                                    placeholder="Auto-generated"
                                    placeholderTextColor={Colors.textMuted}
                                    style={styles.input}
                                    autoCapitalize="characters"
                                />
                            </FormField>
                            <FormField label="Barcode">
                                <TextInput
                                    value={barcode}
                                    onChangeText={setBarcode}
                                    placeholder="Scan or type"
                                    placeholderTextColor={Colors.textMuted}
                                    style={styles.input}
                                    keyboardType="numeric"
                                />
                            </FormField>
                        </View>
                    </View>

                    {/* Price Preview */}
                    {name.trim() && price ? (
                        <View style={styles.previewCard}>
                            <View style={styles.previewRow}>
                                <View>
                                    <Text style={styles.previewName}>{name.trim()}</Text>
                                    <Text style={styles.previewMeta}>
                                        {category} · {unit} · GST {gst}%
                                    </Text>
                                </View>
                                <View style={{ alignItems: "flex-end" }}>
                                    <Text style={styles.previewPrice}>₹{Number(price).toFixed(2)}</Text>
                                    {mrp && Number(mrp) > Number(price) && (
                                        <Text style={styles.previewMrp}>MRP ₹{Number(mrp).toFixed(2)}</Text>
                                    )}
                                </View>
                            </View>
                        </View>
                    ) : null}

                    <View style={{ height: 100 }} />
                </ScrollView>

                {/* Save Button */}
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
                                <Text style={styles.saveBtnText}>
                                    {isEditing ? "Update Product" : "Save Product"}
                                </Text>
                            </>
                        )}
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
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
    form: {
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 12,
        color: Colors.textMuted,
        letterSpacing: 0.8,
        textTransform: "uppercase",
        marginTop: 20,
        marginBottom: 10,
        paddingLeft: 4,
    },
    card: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: 14,
    },
    fieldWrap: {
        flex: 1,
        gap: 6,
    },
    fieldLabel: {
        fontFamily: "DMSans_500Medium",
        fontSize: 12,
        color: Colors.textSecondary,
    },
    fieldRow: {
        flexDirection: "row",
        gap: 12,
    },
    input: {
        backgroundColor: Colors.bgElevated,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === "ios" ? 12 : 10,
        fontFamily: "DMSans_500Medium",
        fontSize: 15,
        color: Colors.textPrimary,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
        backgroundColor: Colors.bgElevated,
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
    previewCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: 14,
        padding: 16,
        marginTop: 20,
        borderWidth: 1.5,
        borderColor: Colors.accent + "40",
    },
    previewRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    previewName: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    previewMeta: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textMuted,
    },
    previewPrice: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.accent,
    },
    previewMrp: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textMuted,
        textDecorationLine: "line-through",
        marginTop: 2,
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
