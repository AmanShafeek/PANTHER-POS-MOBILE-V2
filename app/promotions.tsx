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

interface Promotion {
    id: string;
    code: string;
    type: "Percentage" | "Flat";
    value: number;
    minOrderValue: number;
    usageLimit: number;
    usedCount: number;
    isActive: boolean;
    validUntil: string;
}
export default function PromotionsScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const MOCK_PROMOS: Promotion[] = [
      { id: "p1", code: "WELCOME20", type: "Percentage", value: 20, minOrderValue: 500, usageLimit: 100, usedCount: 84, isActive: true, validUntil: "31 Mar 2026" },
      { id: "p2", code: "FLAT100", type: "Flat", value: 100, minOrderValue: 1000, usageLimit: 50, usedCount: 50, isActive: false, validUntil: "15 Jan 2026" },
      { id: "p3", code: "FESTIVE50", type: "Percentage", value: 50, minOrderValue: 2000, usageLimit: 200, usedCount: 15, isActive: true, validUntil: "Diwali 2026" },
  ];
  
  function PromoCard({ promo }: { promo: Promotion }) {
      const isExhausted = promo.usedCount >= promo.usageLimit;
      const activeDisplay = promo.isActive && !isExhausted;
  
      return (
          <View style={[styles.card, !activeDisplay && styles.cardInactive]}>
              <View style={styles.cardHeader}>
                  <View style={styles.codeWrap}>
                      <Ionicons name="pricetag" size={16} color={activeDisplay ? Colors.accent : Colors.textMuted} />
                      <Text style={[styles.codeText, !activeDisplay && { color: Colors.textSecondary }]}>{promo.code}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: activeDisplay ? Colors.greenSoft : Colors.bgHighlight }]}>
                      <Text style={[styles.statusText, { color: activeDisplay ? Colors.green : Colors.textSecondary }]}>
                          {activeDisplay ? "ACTIVE" : isExhausted ? "EXHAUSTED" : "INACTIVE"}
                      </Text>
                  </View>
              </View>
  
              <View style={styles.cardBody}>
                  <View style={styles.offerRow}>
                      <Text style={styles.offerValue}>
                          {promo.type === "Percentage" ? `${promo.value}% OFF` : `₹${promo.value} OFF`}
                      </Text>
                      <Text style={styles.minOrder}>Min. ₹{promo.minOrderValue}</Text>
                  </View>
  
                  <View style={styles.usageTrack}>
                      <View style={styles.usageLabels}>
                          <Text style={styles.usageLabel}>Usage: {promo.usedCount} / {promo.usageLimit}</Text>
                          <Text style={styles.usageLabel}>Valid: {promo.validUntil}</Text>
                      </View>
                      <View style={styles.progressBarBg}>
                          <View style={[
                              styles.progressBarFill,
                              { width: `${Math.min(100, (promo.usedCount / promo.usageLimit) * 100)}%` },
                              isExhausted && { backgroundColor: Colors.textMuted }
                          ]} />
                      </View>
                  </View>
              </View>
  
              <View style={styles.actionRow}>
                  <Pressable style={styles.actionBtn}>
                      <Ionicons name="create-outline" size={16} color={Colors.textPrimary} />
                      <Text style={styles.actionBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable style={styles.actionBtn}>
                      <Ionicons name="share-social-outline" size={16} color={Colors.textPrimary} />
                      <Text style={styles.actionBtnText}>Share</Text>
                  </Pressable>
                  <Pressable style={[styles.actionBtn, { borderColor: activeDisplay ? Colors.red + "50" : Colors.green + "50" }]}>
                      <Ionicons name={activeDisplay ? "pause-circle-outline" : "play-circle-outline"} size={16} color={activeDisplay ? Colors.red : Colors.green} />
                      <Text style={[styles.actionBtnText, { color: activeDisplay ? Colors.red : Colors.green }]}>
                          {activeDisplay ? "Deactivate" : "Activate"}
                      </Text>
                  </Pressable>
              </View>
          </View>
      );
  }
  
  
      const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <Text style={styles.headerTitle}>Coupons & Promos</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="add-circle" size={28} color={Colors.accent} />
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.listContent}>
                {MOCK_PROMOS.map(promo => <PromoCard key={promo.id} promo={promo} />)}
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
    cardInactive: {
        opacity: 0.8,
        backgroundColor: Colors.bgElevated,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    codeWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: Colors.bg,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        borderStyle: "dashed",
    },
    codeText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
        letterSpacing: 1,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 10,
    },
    cardBody: {
        marginBottom: 16,
    },
    offerRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 16,
    },
    offerValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 24,
        color: Colors.accent,
    },
    minOrder: {
        fontFamily: "DMSans_500Medium",
        fontSize: 13,
        color: Colors.textSecondary,
        backgroundColor: Colors.bgHighlight,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    usageTrack: {
        backgroundColor: Colors.bg,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    usageLabels: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    usageLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
    },
    progressBarBg: {
        height: 6,
        backgroundColor: Colors.borderLight,
        borderRadius: 3,
        overflow: "hidden",
    },
    progressBarFill: {
        height: "100%",
        backgroundColor: Colors.accent,
        borderRadius: 3,
    },
    actionRow: {
        flexDirection: "row",
        gap: 8,
    },
    actionBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
        borderRadius: 8,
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
