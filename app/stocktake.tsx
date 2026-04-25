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

interface StocktakeSession {
    id: string;
    name: string;
    date: string;
    status: "OPEN" | "COUNTING" | "COMPLETED";
    itemsCounted: number;
    variance: number;
}

const MOCK_SESSIONS: StocktakeSession[] = [
    { id: "st1", name: "End of Month March", date: "Today, 10:00 AM", status: "COUNTING", itemsCounted: 145, variance: -12 },
    { id: "st2", name: "Snacks Category Audit", date: "Yesterday", status: "COMPLETED", itemsCounted: 42, variance: 0 },
    { id: "st3", name: "Dairy Quick Check", date: "2 days ago", status: "COMPLETED", itemsCounted: 8, variance: -2 },
];
export default function StocktakeScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const STATUS_COLORS = {
      OPEN: Colors.blue,
      COUNTING: Colors.accent,
      COMPLETED: Colors.green,
  };
  
  function SessionCard({ session }: { session: StocktakeSession }) {
      const isCounting = session.status === "COUNTING";
  
      return (
          <View style={[styles.card, isCounting && styles.cardActive]}>
              <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                      <Text style={styles.sessionName}>{session.name}</Text>
                      <Text style={styles.sessionDate}>{session.date}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[session.status] + "20" }]}>
                      <Text style={[styles.statusText, { color: STATUS_COLORS[session.status] }]}>{session.status}</Text>
                  </View>
              </View>
  
              <View style={styles.cardBody}>
                  <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Items</Text>
                      <Text style={styles.statValue}>{session.itemsCounted}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Variance</Text>
                      <Text style={[styles.statValue, { color: session.variance < 0 ? Colors.red : session.variance > 0 ? Colors.green : Colors.textPrimary }]}>
                          {session.variance > 0 ? "+" : ""}{session.variance}
                      </Text>
                  </View>
              </View>
  
              {isCounting && (
                  <Pressable
                      style={styles.resumeBtn}
                      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  >
                      <Ionicons name="barcode-outline" size={18} color={Colors.textInverse} />
                      <Text style={styles.resumeBtnText}>Resume Counting</Text>
                  </Pressable>
              )}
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
                    <Text style={styles.headerTitle}>Stocktake</Text>
                </View>
            </View>

            <View style={styles.newSessionCard}>
                <View style={styles.newSessionIcon}>
                    <Ionicons name="cube-outline" size={28} color={Colors.accent} />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={styles.newSessionTitle}>Start New Audit</Text>
                    <Text style={styles.newSessionSub}>Create a new physical count session</Text>
                </View>
                <Pressable
                    style={styles.newSessionBtn}
                    onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
                >
                    <Ionicons name="add" size={20} color={Colors.textInverse} />
                </Pressable>
            </View>

            <Text style={styles.sectionHeader}>Recent Sessions</Text>

            <ScrollView contentContainerStyle={styles.listContent}>
                {MOCK_SESSIONS.map(session => (
                    <SessionCard key={session.id} session={session} />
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
        paddingBottom: 20,
    },
    headerTitleWrap: { flex: 1, paddingHorizontal: 16 },
    headerTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.textPrimary,
    },
    newSessionCard: {
        marginHorizontal: 20,
        marginBottom: 24,
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: Colors.accent + "40",
    },
    newSessionIcon: {
        width: 50,
        height: 50,
        borderRadius: 14,
        backgroundColor: Colors.accentSoft,
        alignItems: "center",
        justifyContent: "center",
    },
    newSessionTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    newSessionSub: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    newSessionBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.accent,
        alignItems: "center",
        justifyContent: "center",
    },
    sectionHeader: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textMuted,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        paddingHorizontal: 20,
        marginBottom: 12,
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
    cardActive: {
        borderColor: Colors.accent + "50",
        backgroundColor: Colors.bgElevated,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    sessionName: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 16,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    sessionDate: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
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
        flexDirection: "row",
        backgroundColor: Colors.bg,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    statBox: {
        flex: 1,
        alignItems: "center",
    },
    statDivider: {
        width: 1,
        backgroundColor: Colors.borderLight,
        marginHorizontal: 12,
    },
    statLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    statValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 18,
        color: Colors.textPrimary,
    },
    resumeBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: Colors.accent,
        paddingVertical: 12,
        borderRadius: 10,
        marginTop: 16,
    },
    resumeBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 15,
        color: Colors.textInverse,
    },
});
