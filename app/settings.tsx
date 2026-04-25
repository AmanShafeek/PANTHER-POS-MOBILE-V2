import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    Switch,
    Platform,
    Alert,
    TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";
import { LoadingModal } from "@/components/LoadingModal";

// ─── Section + Row helpers ──────────────────────────────────────────────────

function SectionHeader({
    title,
    icon,
    colors,
}: {
    title: string;
    icon: string;
    colors: any;
}) {
    return (
        <View style={[sh.sectionHeader]}>
            <Ionicons name={icon as any} size={13} color={colors.accent} />
            <Text style={[sh.sectionTitle, { color: colors.textMuted }]}>{title}</Text>
        </View>
    );
}

function SettingCard({
    children,
    colors,
}: {
    children: React.ReactNode;
    colors: any;
}) {
    return (
        <View
            style={[
                sh.card,
                {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.border,
                },
            ]}
        >
            {children}
        </View>
    );
}

function SettingRow({
    icon,
    iconColor,
    label,
    sublabel,
    right,
    onPress,
    isLast = false,
    colors,
}: {
    icon: string;
    iconColor: string;
    label: string;
    sublabel?: string;
    right?: React.ReactNode;
    onPress?: () => void;
    isLast?: boolean;
    colors: any;
}) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                sh.row,
                { opacity: pressed && onPress ? 0.7 : 1 },
                !isLast && { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
            ]}
        >
            <View style={[sh.iconWrap, { backgroundColor: iconColor + "18" }]}>
                <Ionicons name={icon as any} size={17} color={iconColor} />
            </View>
            <View style={sh.rowText}>
                <Text style={[sh.rowLabel, { color: colors.textPrimary }]}>{label}</Text>
                {sublabel ? (
                    <Text style={[sh.rowSub, { color: colors.textMuted }]}>{sublabel}</Text>
                ) : null}
            </View>
            {right}
        </Pressable>
    );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function SettingsScreen() {
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;
    const { isDark, colors, toggleTheme } = useTheme();

    // Local toggles (could be persisted similarly to theme)
    const [notifSales, setNotifSales] = useState(true);
    const [notifLowStock, setNotifLowStock] = useState(true);
    const [notifSync, setNotifSync] = useState(false);
    const [autoSync, setAutoSync] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [hapticsEnabled, setHapticsEnabled] = useState(true);
    const [gstEnabled, setGstEnabled] = useState(true);
    const [storeName, setStoreName] = useState("Panther Store");
    const [gstNumber, setGstNumber] = useState("29ABCDE1234F1Z5");
    const [editingStore, setEditingStore] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    function handleThemeToggle() {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toggleTheme();
    }

    function handleClearData() {
        Alert.alert(
            "Clear Local Data",
            "This will remove all offline cached data. Live data from the server is not affected.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Clear",
                    style: "destructive",
                    onPress: () => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                        setIsSyncing(true);
                        setTimeout(() => {
                            setIsSyncing(false);
                            Alert.alert("Done", "Local cache cleared successfully.");
                        }, 1500);
                    },
                },
            ]
        );
    }

    const accentToggle = (val: boolean) => (
        <Switch
            value={val}
            thumbColor={colors.white}
            trackColor={{ false: colors.border, true: colors.accent }}
            ios_backgroundColor={colors.border}
        />
    );

    return (
        <View style={[sh.container, { backgroundColor: colors.bg }]}>
            {/* Header */}
            <LinearGradient
                colors={[colors.accent + "14", "transparent"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
            />
            <View style={[sh.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={{ flex: 1, paddingHorizontal: 14 }}>
                    <Text style={[sh.headerTitle, { color: colors.textPrimary }]}>Settings</Text>
                    <Text style={[sh.headerSub, { color: colors.textMuted }]}>App & Business Config</Text>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={[sh.content, { paddingBottom: insets.bottom + 40 }]}
                showsVerticalScrollIndicator={false}
            >
                {/* ── Appearance ── */}
                <SectionHeader title="APPEARANCE" icon="color-palette" colors={colors} />
                <SettingCard colors={colors}>
                    <SettingRow
                        icon="moon"
                        iconColor={colors.purple}
                        label="Dark Mode"
                        sublabel={isDark ? "Currently using dark theme" : "Currently using light theme"}
                        colors={colors}
                        isLast
                        right={
                            <Switch
                                value={isDark}
                                onValueChange={handleThemeToggle}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                </SettingCard>

                {/* Theme preview pill */}
                <View style={[sh.themeRow]}>
                    <Pressable
                        onPress={() => {
                            if (!isDark) return;
                            handleThemeToggle();
                        }}
                        style={[
                            sh.themePill,
                            {
                                backgroundColor: !isDark ? colors.accent : colors.bgCard,
                                borderColor: !isDark ? colors.accent : colors.border,
                            },
                        ]}
                    >
                        <Ionicons name="sunny" size={14} color={!isDark ? colors.textInverse : colors.textMuted} />
                        <Text style={[sh.themePillText, { color: !isDark ? colors.textInverse : colors.textMuted }]}>
                            Light
                        </Text>
                    </Pressable>
                    <Pressable
                        onPress={() => {
                            if (isDark) return;
                            handleThemeToggle();
                        }}
                        style={[
                            sh.themePill,
                            {
                                backgroundColor: isDark ? colors.accent : colors.bgCard,
                                borderColor: isDark ? colors.accent : colors.border,
                            },
                        ]}
                    >
                        <Ionicons name="moon" size={14} color={isDark ? colors.textInverse : colors.textMuted} />
                        <Text style={[sh.themePillText, { color: isDark ? colors.textInverse : colors.textMuted }]}>
                            Dark
                        </Text>
                    </Pressable>
                </View>

                {/* ── Business ── */}
                <SectionHeader title="BUSINESS INFO" icon="business" colors={colors} />
                <SettingCard colors={colors}>
                    {editingStore ? (
                        <View style={sh.editBox}>
                            <Text style={[sh.editLabel, { color: colors.textMuted }]}>Store Name</Text>
                            <TextInput
                                value={storeName}
                                onChangeText={setStoreName}
                                style={[sh.editInput, { color: colors.textPrimary, borderColor: colors.borderLight, backgroundColor: colors.bgElevated }]}
                                autoFocus
                            />
                            <Text style={[sh.editLabel, { color: colors.textMuted }]}>GSTIN</Text>
                            <TextInput
                                value={gstNumber}
                                onChangeText={setGstNumber}
                                style={[sh.editInput, { color: colors.textPrimary, borderColor: colors.borderLight, backgroundColor: colors.bgElevated }]}
                                autoCapitalize="characters"
                                maxLength={15}
                            />
                            <Pressable
                                style={[sh.saveEditBtn, { backgroundColor: colors.accent }]}
                                onPress={() => {
                                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                    setEditingStore(false);
                                }}
                            >
                                <Text style={[sh.saveEditText, { color: colors.textInverse }]}>Save Changes</Text>
                            </Pressable>
                        </View>
                    ) : (
                        <>
                            <SettingRow
                                icon="storefront"
                                iconColor={colors.blue}
                                label="Store Name"
                                sublabel={storeName}
                                colors={colors}
                                onPress={() => setEditingStore(true)}
                                right={<Ionicons name="chevron-forward" size={15} color={colors.textMuted} />}
                            />
                            <SettingRow
                                icon="document-text"
                                iconColor={colors.green}
                                label="GSTIN"
                                sublabel={gstNumber}
                                colors={colors}
                                isLast
                                onPress={() => setEditingStore(true)}
                                right={<Ionicons name="chevron-forward" size={15} color={colors.textMuted} />}
                            />
                        </>
                    )}
                </SettingCard>

                {/* ── Notifications ── */}
                <SectionHeader title="NOTIFICATIONS" icon="notifications" colors={colors} />
                <SettingCard colors={colors}>
                    <SettingRow
                        icon="receipt"
                        iconColor={colors.blue}
                        label="New Sales Alerts"
                        sublabel="Notify on every new bill"
                        colors={colors}
                        right={
                            <Switch
                                value={notifSales}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setNotifSales(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                    <SettingRow
                        icon="alert-circle"
                        iconColor={colors.red}
                        label="Low Stock Alerts"
                        sublabel="Warn when stock falls below threshold"
                        colors={colors}
                        right={
                            <Switch
                                value={notifLowStock}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setNotifLowStock(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                    <SettingRow
                        icon="cloud-done"
                        iconColor={colors.green}
                        label="Sync Completed"
                        sublabel="Notify after background sync"
                        colors={colors}
                        isLast
                        right={
                            <Switch
                                value={notifSync}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setNotifSync(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                </SettingCard>

                {/* ── Audio & Feedback ── */}
                <SectionHeader title="AUDIO & FEEDBACK" icon="volume-high" colors={colors} />
                <SettingCard colors={colors}>
                    <SettingRow
                        icon="musical-notes"
                        iconColor={colors.purple}
                        label="Bill Sounds"
                        sublabel="Play sound on checkout success"
                        colors={colors}
                        right={
                            <Switch
                                value={soundEnabled}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSoundEnabled(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                    <SettingRow
                        icon="phone-portrait"
                        iconColor={colors.accent}
                        label="Haptic Feedback"
                        sublabel="Vibration on button presses"
                        colors={colors}
                        isLast
                        right={
                            <Switch
                                value={hapticsEnabled}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setHapticsEnabled(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                </SettingCard>

                {/* ── Sync ── */}
                <SectionHeader title="DATA & SYNC" icon="sync" colors={colors} />
                <SettingCard colors={colors}>
                    <SettingRow
                        icon="cloud-upload"
                        iconColor={colors.blue}
                        label="Auto Background Sync"
                        sublabel="Sync pending actions automatically"
                        colors={colors}
                        right={
                            <Switch
                                value={autoSync}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setAutoSync(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                    <SettingRow
                        icon="calculator"
                        iconColor={colors.green}
                        label="GST / Tax Engine"
                        sublabel={gstEnabled ? "SGST + CGST enabled" : "Tax disabled"}
                        colors={colors}
                        right={
                            <Switch
                                value={gstEnabled}
                                onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setGstEnabled(v); }}
                                thumbColor={colors.white}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                ios_backgroundColor={colors.border}
                            />
                        }
                    />
                    <SettingRow
                        icon="sync"
                        iconColor={colors.accent}
                        label="Sync Now"
                        sublabel="Last synced: 5 mins ago"
                        colors={colors}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            setIsSyncing(true);
                            setTimeout(() => setIsSyncing(false), 2000);
                        }}
                        right={<Ionicons name="chevron-forward" size={15} color={colors.textMuted} />}
                    />
                    <SettingRow
                        icon="trash-bin"
                        iconColor={colors.red}
                        label="Clear Local Cache"
                        sublabel="Remove cached offline data"
                        colors={colors}
                        isLast
                        onPress={handleClearData}
                        right={<Ionicons name="chevron-forward" size={15} color={colors.textMuted} />}
                    />
                </SettingCard>

                {/* ── About ── */}
                <SectionHeader title="ABOUT" icon="information-circle" colors={colors} />
                <SettingCard colors={colors}>
                    <SettingRow
                        icon="flash"
                        iconColor={colors.accent}
                        label="PantherPOS Mobile"
                        sublabel="Version 1.0.0 (Build 1)"
                        colors={colors}
                    />
                    <SettingRow
                        icon="server"
                        iconColor={colors.green}
                        label="Hub Address"
                        sublabel="192.168.1.100 · Connected"
                        colors={colors}
                        isLast
                    />
                </SettingCard>

                {/* Logout button */}
                <Pressable
                    style={[sh.logoutBtn, { borderColor: colors.red + "50", backgroundColor: colors.red + "0F" }]}
                    onPress={() => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                        Alert.alert("Sign Out", "You will be signed out of the app.", [
                            { text: "Cancel", style: "cancel" },
                            { text: "Sign Out", style: "destructive" },
                        ]);
                    }}
                >
                    <Ionicons name="log-out" size={18} color={colors.red} />
                    <Text style={[sh.logoutText, { color: colors.red }]}>Sign Out</Text>
                </Pressable>
            </ScrollView>

            <LoadingModal visible={isSyncing} message="Syncing with Hub..." />
        </View>
    );
}

const sh = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingBottom: 12,
    },
    headerTitle: { fontFamily: "DMSans_700Bold", fontSize: 22 },
    headerSub: { fontFamily: "DMSans_400Regular", fontSize: 12, marginTop: 1 },

    content: { paddingHorizontal: 16, paddingTop: 4 },

    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 20,
        marginBottom: 8,
        paddingHorizontal: 4,
    },
    sectionTitle: { fontFamily: "DMSans_600SemiBold", fontSize: 11, letterSpacing: 0.8 },

    card: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: "hidden",
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 13,
        gap: 12,
    },
    iconWrap: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    rowText: { flex: 1 },
    rowLabel: { fontFamily: "DMSans_500Medium", fontSize: 14 },
    rowSub: { fontFamily: "DMSans_400Regular", fontSize: 11, marginTop: 1 },

    // Theme pills
    themeRow: {
        flexDirection: "row",
        gap: 10,
        marginTop: 10,
        paddingHorizontal: 2,
    },
    themePill: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
    },
    themePillText: { fontFamily: "DMSans_600SemiBold", fontSize: 13 },

    // Inline edit
    editBox: { padding: 16, gap: 6 },
    editLabel: { fontFamily: "DMSans_500Medium", fontSize: 12, marginBottom: 2 },
    editInput: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontFamily: "DMSans_400Regular",
        fontSize: 14,
        marginBottom: 12,
    },
    saveEditBtn: {
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
    },
    saveEditText: { fontFamily: "DMSans_700Bold", fontSize: 14 },

    // Logout
    logoutBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginTop: 24,
        paddingVertical: 14,
        borderRadius: 14,
        borderWidth: 1,
    },
    logoutText: { fontFamily: "DMSans_700Bold", fontSize: 15 },
});
