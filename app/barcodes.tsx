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

interface LabelTemplate {
    id: string;
    name: string;
    size: string;
    fields: string[];
    isDefault: boolean;
}
export default function BarcodesScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const MOCK_TEMPLATES: LabelTemplate[] = [
      { id: "t1", name: "Standard Shelf Item", size: "50x25mm", fields: ["Name", "Price", "Barcode"], isDefault: true },
      { id: "t2", name: "Apparel Tag", size: "40x60mm", fields: ["Name", "Size", "Price", "Barcode"], isDefault: false },
      { id: "t3", name: "Jewelry Dumbbell", size: "70x12mm", fields: ["Name", "Weight", "Barcode"], isDefault: false },
      { id: "t4", name: "Bulk Box Label", size: "100x150mm", fields: ["Name", "SKU", "Batch", "Expiry", "Barcode"], isDefault: false },
  ];
  
  function TemplateCard({ template }: { template: LabelTemplate }) {
      return (
          <View style={styles.card}>
              <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                      <Text style={styles.templateName}>{template.name}</Text>
                      <Text style={styles.templateSize}>Size: {template.size}</Text>
                  </View>
                  {template.isDefault && (
                      <View style={styles.defaultBadge}>
                          <Text style={styles.defaultText}>DEFAULT</Text>
                      </View>
                  )}
              </View>
  
              <View style={styles.fieldsContainer}>
                  <Text style={styles.fieldsLabel}>Included Fields:</Text>
                  <View style={styles.fieldsRow}>
                      {template.fields.map((field, idx) => (
                          <View key={idx} style={styles.fieldChip}>
                              <Text style={styles.fieldText}>{field}</Text>
                          </View>
                      ))}
                  </View>
              </View>
  
              <View style={styles.actionRow}>
                  <Pressable style={styles.actionBtn}>
                      <Ionicons name="create-outline" size={16} color={Colors.textPrimary} />
                      <Text style={styles.actionBtnText}>Edit Design</Text>
                  </Pressable>
                  <Pressable style={[styles.actionBtn, { borderColor: Colors.accent + "50", backgroundColor: Colors.accentSoft }]}>
                      <Ionicons name="print-outline" size={16} color={Colors.accent} />
                      <Text style={[styles.actionBtnText, { color: Colors.accent }]}>Test Print</Text>
                  </Pressable>
              </View>
          </View>
      );
  }
  
  
      const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const [tab, setTab] = useState<"Templates" | "Print Queue">("Templates");

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Barcodes & Labels</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="add-circle" size={28} color={Colors.accent} />
                </Pressable>
            </View>

            <View style={styles.tabRow}>
                <Pressable
                    style={[styles.tab, tab === "Templates" && styles.tabActive]}
                    onPress={() => setTab("Templates")}
                >
                    <Text style={[styles.tabText, tab === "Templates" && styles.tabTextActive]}>Templates</Text>
                </Pressable>
                <Pressable
                    style={[styles.tab, tab === "Print Queue" && styles.tabActive]}
                    onPress={() => setTab("Print Queue")}
                >
                    <Text style={[styles.tabText, tab === "Print Queue" && styles.tabTextActive]}>Print Queue</Text>
                </Pressable>
            </View>

            {tab === "Templates" ? (
                <ScrollView contentContainerStyle={styles.listContent}>
                    {MOCK_TEMPLATES.map(t => <TemplateCard key={t.id} template={t} />)}
                </ScrollView>
            ) : (
                <View style={styles.emptyState}>
                    <Ionicons name="print-outline" size={64} color={Colors.textMuted} />
                    <Text style={styles.emptyTitle}>Queue is empty</Text>
                    <Text style={styles.emptySub}>Select products from the catalog to add them to the printing queue.</Text>
                    <Pressable style={styles.primaryBtn}>
                        <Ionicons name="cube-outline" size={18} color={Colors.textInverse} />
                        <Text style={styles.primaryBtnText}>Browse Products</Text>
                    </Pressable>
                </View>
            )}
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
    tabRow: {
        flexDirection: "row",
        marginHorizontal: 20,
        backgroundColor: Colors.bgCard,
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 8,
    },
    tabActive: {
        backgroundColor: Colors.bgElevated,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.textSecondary,
    },
    tabTextActive: {
        fontFamily: "DMSans_700Bold",
        color: Colors.textPrimary,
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
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 16,
    },
    templateName: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    templateSize: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    defaultBadge: {
        backgroundColor: Colors.greenSoft,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    defaultText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 10,
        color: Colors.green,
    },
    fieldsContainer: {
        backgroundColor: Colors.bg,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        marginBottom: 16,
    },
    fieldsLabel: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 12,
        color: Colors.textMuted,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    fieldsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },
    fieldChip: {
        backgroundColor: Colors.bgHighlight,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    fieldText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 12,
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
        paddingVertical: 12,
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

    emptyState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 40,
        marginTop: -60,
    },
    emptyTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.textPrimary,
        marginTop: 16,
        marginBottom: 8,
    },
    emptySub: {
        fontFamily: "DMSans_400Regular",
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: "center",
        lineHeight: 22,
        marginBottom: 24,
    },
    primaryBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.accent,
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    primaryBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 15,
        color: Colors.textInverse,
    },
});
