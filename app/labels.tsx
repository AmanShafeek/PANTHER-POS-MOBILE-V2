import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";


export default function LabelsScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;

    const [selectedSize, setSelectedSize] = useState("50x25mm");
    const [activeFields, setActiveFields] = useState(["Store Name", "Product Name", "Price", "Barcode"]);

    const toggleField = (field: string) => {
        if (activeFields.includes(field)) {
            setActiveFields(prev => prev.filter(f => f !== field));
        } else {
            setActiveFields(prev => [...prev, field]);
        }
    };

    const SIZES = ["50x25mm", "40x60mm", "100x150mm", "70x12mm"];
    const AVAILABLE_FIELDS = ["Store Name", "Product Name", "SKU", "Price", "MRP", "Batch", "Expiry", "Barcode", "QR Code"];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Template Designer</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Text style={styles.saveBtnText}>Save</Text>
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Preview Canvas */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Live Preview</Text>
                    <View style={styles.canvasWrap}>
                        <View style={[
                            styles.labelCanvas,
                            selectedSize === "40x60mm" ? { width: 140, height: 210 } :
                                selectedSize === "100x150mm" ? { width: 220, height: 330 } :
                                    selectedSize === "70x12mm" ? { width: 250, height: 40 } :
                                        { width: 200, height: 100 } // Default 50x25mm
                        ]}>
                            {activeFields.map(field => (
                                <View key={field} style={styles.canvasElement}>
                                    <View style={styles.placeholderDot} />
                                    <Text style={styles.canvasElementText}>{field}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                {/* Size Selection */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Label Size</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                        {SIZES.map(size => (
                            <Pressable
                                key={size}
                                onPress={() => setSelectedSize(size)}
                                style={[styles.chip, selectedSize === size && styles.chipActive]}
                            >
                                <Text style={[styles.chipText, selectedSize === size && styles.chipTextActive]}>{size}</Text>
                            </Pressable>
                        ))}
                    </ScrollView>
                </View>

                {/* Fields Selection */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Included Fields</Text>
                    <View style={styles.fieldGrid}>
                        {AVAILABLE_FIELDS.map(field => {
                            const isActive = activeFields.includes(field);
                            return (
                                <Pressable
                                    key={field}
                                    onPress={() => toggleField(field)}
                                    style={[styles.fieldRow, isActive && styles.fieldRowActive]}
                                >
                                    <View style={[styles.checkbox, isActive && styles.checkboxActive]}>
                                        {isActive && <Ionicons name="checkmark" size={14} color={Colors.textInverse} />}
                                    </View>
                                    <Text style={[styles.fieldText, isActive && styles.fieldTextActive]}>{field}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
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
    saveBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.accent,
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textSecondary,
        marginBottom: 12,
    },
    canvasWrap: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.border,
        borderStyle: "dashed",
        minHeight: 250,
    },
    labelCanvas: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E0E0E0",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        padding: 8,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 4,
        alignContent: "flex-start",
    },
    canvasElement: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#F5F5F5",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: "#E0E0E0",
    },
    placeholderDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.accent,
    },
    canvasElementText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 10,
        color: "#333",
    },
    chipRow: {
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: Colors.bgCard,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    chipActive: {
        backgroundColor: Colors.accentSoft,
        borderColor: Colors.accent,
    },
    chipText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textSecondary,
    },
    chipTextActive: {
        color: Colors.accent,
        fontFamily: "DMSans_700Bold",
    },
    fieldGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },
    fieldRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: Colors.bgCard,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        width: "48%",
    },
    fieldRowActive: {
        borderColor: Colors.accent + "50",
        backgroundColor: Colors.accentSoft,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: Colors.borderLight,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.bg,
    },
    checkboxActive: {
        backgroundColor: Colors.accent,
        borderColor: Colors.accent,
    },
    fieldText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textSecondary,
    },
    fieldTextActive: {
        color: Colors.textPrimary,
        fontFamily: "DMSans_600SemiBold",
    },
});
