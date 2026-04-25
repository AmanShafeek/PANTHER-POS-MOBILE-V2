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

interface PriceItem {
    id: string;
    name: string;
    sku: string;
    currentPrice: number;
    mrp: number;
    costRate: number;
    newPrice?: string;
    margin: number;
}

const MOCK_ITEMS: PriceItem[] = [
    { id: "i1", name: "Fortune Sunlite Oil 1L", sku: "FSO-100", currentPrice: 145, mrp: 160, costRate: 130, margin: 11.5 },
    { id: "i2", name: "Aashirvaad Atta 5kg", sku: "AA-500", currentPrice: 220, mrp: 260, costRate: 195, margin: 12.8 },
    { id: "i3", name: "Maggi Noodles 70g", sku: "MAG-70", currentPrice: 14, mrp: 14, costRate: 11.5, margin: 21.7 },
    { id: "i4", name: "Tata Salt 1kg", sku: "TS-100", currentPrice: 28, mrp: 30, costRate: 23, margin: 21.7 },
];

export default function PriceUpdateScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const [search, setSearch] = useState("");
    const [items, setItems] = useState<PriceItem[]>(MOCK_ITEMS);

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase())
    );

    const updatePrice = (id: string, value: string) => {
        setItems(prev => prev.map(item =>
            item.id === id ? { ...item, newPrice: value } : item
        ));
    };

    const handleSave = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // Reset new prices to simulate save
        setItems(prev => prev.map(item => ({
            ...item,
            currentPrice: item.newPrice ? parseFloat(item.newPrice) : item.currentPrice,
            newPrice: undefined
        })));
    };

    const hasChanges = items.some(item => item.newPrice !== undefined && item.newPrice !== "");

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Price Management</Text>
                </View>
                {hasChanges && (
                    <Pressable onPress={handleSave} style={styles.saveBtn}>
                        <Text style={styles.saveBtnText}>Save</Text>
                    </Pressable>
                )}
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search by name or SKU..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
                <Ionicons name="barcode-outline" size={20} color={Colors.textPrimary} />
            </View>

            <View style={styles.statsRow}>
                <Text style={styles.statsText}>{filteredItems.length} Products Found</Text>
                <Pressable style={styles.filterBtn}>
                    <Ionicons name="filter" size={14} color={Colors.textSecondary} />
                    <Text style={styles.filterBtnText}>Category</Text>
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.listContent}>
                {filteredItems.map(item => {
                    const newMargin = item.newPrice
                        ? ((parseFloat(item.newPrice) - item.costRate) / parseFloat(item.newPrice)) * 100
                        : item.margin;
                    const marginColor = (newMargin || 0) < 10 ? Colors.red : Colors.green;

                    return (
                        <View key={item.id} style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.itemName}>{item.name}</Text>
                                <Text style={styles.skuText}>SKU: {item.sku}</Text>
                            </View>

                            <View style={styles.priceRow}>
                                <View style={styles.priceDetail}>
                                    <Text style={styles.priceLabel}>Current Price</Text>
                                    <Text style={styles.priceVal}>₹{item.currentPrice}</Text>
                                </View>
                                <View style={styles.priceDetail}>
                                    <Text style={styles.priceLabel}>Cost / MRP</Text>
                                    <Text style={styles.priceValSec}>₹{item.costRate} / ₹{item.mrp}</Text>
                                </View>
                                <View style={[styles.priceDetail, { borderRightWidth: 0, paddingRight: 0 }]}>
                                    <Text style={styles.priceLabel}>Margin</Text>
                                    <Text style={[styles.priceVal, { color: marginColor }]}>
                                        {newMargin ? newMargin.toFixed(1) : '0'}%
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>New Selling Price (₹)</Text>
                                <View style={styles.inputWrap}>
                                    <TextInput
                                        value={item.newPrice ?? ""}
                                        onChangeText={(val) => updatePrice(item.id, val)}
                                        placeholder={item.currentPrice.toString()}
                                        placeholderTextColor={Colors.textMuted}
                                        keyboardType="decimal-pad"
                                        style={styles.priceInput}
                                    />
                                    {!!item.newPrice && (
                                        <Pressable
                                            onPress={() => updatePrice(item.id, "")}
                                            style={styles.clearBtn}
                                        >
                                            <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
                                        </Pressable>
                                    )}
                                </View>
                            </View>
                        </View>
                    );
                })}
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
    saveBtn: {
        backgroundColor: Colors.accent,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    saveBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 14,
        color: Colors.textInverse,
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
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingBottom: 16,
    },
    statsText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    filterBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: Colors.bgCard,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    filterBtnText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 12,
        color: Colors.textSecondary,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 16,
    },
    card: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardHeader: {
        marginBottom: 16,
    },
    itemName: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    skuText: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    priceRow: {
        flexDirection: "row",
        backgroundColor: Colors.bg,
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    priceDetail: {
        flex: 1,
        borderRightWidth: 1,
        borderRightColor: Colors.borderLight,
        paddingRight: 8,
        marginLeft: 8,
    },
    priceLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 11,
        color: Colors.textMuted,
        marginBottom: 4,
    },
    priceVal: {
        fontFamily: "DMSans_700Bold",
        fontSize: 15,
        color: Colors.textPrimary,
    },
    priceValSec: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 14,
        color: Colors.textSecondary,
    },
    inputContainer: {
        gap: 8,
    },
    inputLabel: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textPrimary,
    },
    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.bg,
        borderWidth: 1,
        borderColor: Colors.accent + "50",
        borderRadius: 10,
        paddingHorizontal: 14,
    },
    priceInput: {
        flex: 1,
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.accent,
        paddingVertical: 12,
    },
    clearBtn: {
        padding: 4,
    },
});
