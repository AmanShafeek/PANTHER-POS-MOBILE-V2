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


interface Campaign {
    id: string;
    title: string;
    type: "SMS" | "WhatsApp" | "Email";
    audience: string;
    sentCount: number;
    deliveredCount: number;
    status: "DRAFT" | "SCHEDULED" | "COMPLETED";
    date: string;
}
export default function MarketingScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const MOCK_CAMPAIGNS: Campaign[] = [
      { id: "c1", title: "Diwali Mega Sale", type: "WhatsApp", audience: "All Customers", sentCount: 1250, deliveredCount: 1210, status: "COMPLETED", date: "24 Oct 2025" },
      { id: "c2", title: "Weekend Grocery Offer", type: "SMS", audience: "Loyal Customers", sentCount: 300, deliveredCount: 295, status: "COMPLETED", date: "15 Jan 2026" },
      { id: "c3", title: "New Year Special", type: "Email", audience: "Recent Shoppers", sentCount: 150, deliveredCount: 0, status: "SCHEDULED", date: "31 Dec 2026" },
  ];
  
  function CampaignCard({ campaign }: { campaign: Campaign }) {
      const isCompleted = campaign.status === "COMPLETED";
  
      return (
          <View style={styles.card}>
              <View style={styles.cardHeader}>
                  <View style={styles.titleWrap}>
                      <Ionicons
                          name={campaign.type === 'WhatsApp' ? 'logo-whatsapp' : campaign.type === 'SMS' ? 'chatbubble-ellipses-outline' : 'mail-outline'}
                          size={18}
                          color={campaign.type === 'WhatsApp' ? Colors.green : Colors.accent}
                      />
                      <Text style={styles.campaignTitle}>{campaign.title}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: isCompleted ? Colors.greenSoft : Colors.accentSoft }]}>
                      <Text style={[styles.statusText, { color: isCompleted ? Colors.green : Colors.accent }]}>{campaign.status}</Text>
                  </View>
              </View>
  
              <View style={styles.cardBody}>
                  <View style={styles.infoRow}>
                      <Ionicons name="people-outline" size={16} color={Colors.textSecondary} />
                      <Text style={styles.infoText}>Audience: {campaign.audience}</Text>
                  </View>
                  <View style={styles.infoRow}>
                      <Ionicons name="calendar-outline" size={16} color={Colors.textSecondary} />
                      <Text style={styles.infoText}>{campaign.date}</Text>
                  </View>
              </View>
  
              {isCompleted && (
                  <View style={styles.metricsBox}>
                      <View style={styles.metricItem}>
                          <Text style={styles.metricLabel}>Sent</Text>
                          <Text style={styles.metricValue}>{campaign.sentCount}</Text>
                      </View>
                      <View style={styles.metricDivider} />
                      <View style={styles.metricItem}>
                          <Text style={styles.metricLabel}>Delivered</Text>
                          <Text style={[styles.metricValue, { color: Colors.green }]}>{campaign.deliveredCount}</Text>
                      </View>
                      <View style={styles.metricDivider} />
                      <View style={styles.metricItem}>
                          <Text style={styles.metricLabel}>Rate</Text>
                          <Text style={styles.metricValue}>{Math.round((campaign.deliveredCount / campaign.sentCount) * 100)}%</Text>
                      </View>
                  </View>
              )}
  
              {!isCompleted && (
                  <Pressable style={styles.editBtn}>
                      <Ionicons name="create-outline" size={16} color={Colors.accent} />
                      <Text style={styles.editBtnText}>Edit Campaign</Text>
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
                    <Text style={styles.headerTitle}>Marketing Hub</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="add-circle" size={28} color={Colors.accent} />
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Digital Catalogue Section */}
                <View style={styles.catalogueCard}>
                    <View style={styles.catalogueIconWrap}>
                        <Ionicons name="storefront" size={28} color={Colors.purple} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.catalogueTitle}>Digital Catalogue</Text>
                        <Text style={styles.catalogueSub}>Share your inventory online via web link</Text>
                    </View>

                    <View style={styles.catalogueActions}>
                        <Pressable style={styles.shareBtn}>
                            <Ionicons name="share-social" size={18} color={Colors.textInverse} />
                            <Text style={styles.shareBtnText}>Share</Text>
                        </Pressable>
                        <Pressable style={styles.settingsBtn}>
                            <Ionicons name="settings-outline" size={18} color={Colors.textPrimary} />
                        </Pressable>
                    </View>
                </View>

                {/* Campaigns List */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Campaigns</Text>
                    <Pressable>
                        <Text style={styles.seeAllText}>See all</Text>
                    </Pressable>
                </View>

                {MOCK_CAMPAIGNS.map(campaign => (
                    <CampaignCard key={campaign.id} campaign={campaign} />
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
    content: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    catalogueCard: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.purple + "40",
        marginBottom: 24,
    },
    catalogueIconWrap: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: Colors.purple + "15",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
    catalogueTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 18,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    catalogueSub: {
        fontFamily: "DMSans_400Regular",
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 20,
        marginBottom: 20,
    },
    catalogueActions: {
        flexDirection: "row",
        gap: 12,
    },
    shareBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.purple,
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
    },
    shareBtnText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 15,
        color: Colors.textInverse,
    },
    settingsBtn: {
        width: 46,
        height: 46,
        borderRadius: 12,
        backgroundColor: Colors.bgHighlight,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    sectionTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 16,
        color: Colors.textPrimary,
    },
    seeAllText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 14,
        color: Colors.accent,
    },
    card: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    titleWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flex: 1,
    },
    campaignTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 15,
        color: Colors.textPrimary,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginLeft: 8,
    },
    statusText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 10,
    },
    cardBody: {
        gap: 8,
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    infoText: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    metricsBox: {
        flexDirection: "row",
        backgroundColor: Colors.bg,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    metricItem: {
        flex: 1,
        alignItems: "center",
    },
    metricLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    metricValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
    },
    metricDivider: {
        width: 1,
        backgroundColor: Colors.borderLight,
        marginHorizontal: 8,
    },
    editBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.accentSoft,
        paddingVertical: 12,
        borderRadius: 10,
        gap: 8,
    },
    editBtnText: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 14,
        color: Colors.accent,
    },
});
