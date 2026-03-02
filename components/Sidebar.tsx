import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { usePathname, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSidebar } from "@/context/SidebarContext";
import Colors from "@/constants/colors";

const SIDEBAR_WIDTH = 288;
const DURATION = 260;

interface NavItem {
  id: string;
  icon: string;
  label: string;
  path: string;
  color: string;
  badge?: number;
  dividerBefore?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "index",         icon: "home",          label: "Dashboard",       path: "/(tabs)/index",     color: Colors.accent },
  { id: "billing",       icon: "cart",          label: "Billing",         path: "/(tabs)/billing",   color: Colors.blue },
  { id: "products",      icon: "cube",          label: "Products",        path: "/(tabs)/products",  color: Colors.purple },
  { id: "customers",     icon: "people",        label: "Customers",       path: "/(tabs)/customers", color: Colors.green },
  { id: "accounting",    icon: "calculator",    label: "Accounting",      path: "/accounting",       color: Colors.blue,  dividerBefore: true },
  { id: "cash",          icon: "wallet",        label: "Cash / EOD",      path: "/cash",             color: Colors.purple },
  { id: "reports",       icon: "bar-chart",     label: "Reports",         path: "/reports",          color: Colors.green },
  { id: "notifications", icon: "notifications", label: "Notifications",   path: "/notifications",    color: Colors.red,   badge: 3, dividerBefore: true },
  { id: "settings",      icon: "settings",      label: "Settings",        path: "",                  color: Colors.textSecondary },
];

function NavRow({ item, isActive, onPress }: { item: NavItem; isActive: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.navRow,
        isActive && styles.navRowActive,
        { opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <View style={[styles.navIcon, { backgroundColor: isActive ? item.color + "25" : item.color + "15" }]}>
        <Ionicons name={item.icon as any} size={19} color={isActive ? item.color : Colors.textSecondary} />
      </View>
      <Text style={[styles.navLabel, isActive && { color: item.color, fontFamily: "DMSans_700Bold" }]}>
        {item.label}
      </Text>
      {item.badge != null && (
        <View style={[styles.badge, { backgroundColor: Colors.red }]}>
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
      )}
      {isActive && <View style={[styles.activeBar, { backgroundColor: item.color }]} />}
    </Pressable>
  );
}

export function MenuButton({ style }: { style?: object }) {
  const { toggleSidebar } = useSidebar();
  return (
    <Pressable
      testID="menu-button"
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toggleSidebar();
      }}
      style={[styles.menuBtn, style]}
    >
      <View style={styles.menuLine} />
      <View style={[styles.menuLine, { width: 14 }]} />
      <View style={[styles.menuLine, { width: 18 }]} />
    </Pressable>
  );
}

export function Sidebar() {
  const { isOpen, closeSidebar } = useSidebar();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const translateX = useSharedValue(-SIDEBAR_WIDTH);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    const easing = isOpen ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic);
    translateX.value = withTiming(isOpen ? 0 : -SIDEBAR_WIDTH, { duration: DURATION, easing });
    backdropOpacity.value = withTiming(isOpen ? 1 : 0, { duration: DURATION });
  }, [isOpen]);

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  function handleNav(item: NavItem) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    closeSidebar();
    if (item.path) {
      router.push(item.path as any);
    }
  }

  function isRouteActive(item: NavItem): boolean {
    if (item.id === "index") return pathname === "/" || pathname === "/index" || pathname === "/(tabs)";
    return pathname.includes(item.id);
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={isOpen ? "auto" : "none"}>
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, backdropStyle]} pointerEvents={isOpen ? "auto" : "none"}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
      </Animated.View>

      {/* Drawer */}
      <Animated.View
        style={[styles.drawer, drawerStyle, { paddingTop: topPad, paddingBottom: bottomPad }]}
        pointerEvents="auto"
      >
        {/* Header */}
        <View style={styles.drawerHeader}>
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Ionicons name="flash" size={16} color={Colors.textInverse} />
            </View>
            <View>
              <Text style={styles.brandName}>PantherPOS</Text>
              <Text style={styles.brandSub}>Mobile</Text>
            </View>
          </View>
          <Pressable onPress={closeSidebar} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={Colors.textMuted} />
          </Pressable>
        </View>

        {/* Business Card */}
        <View style={styles.businessCard}>
          <View style={styles.businessAvatar}>
            <Text style={styles.businessAvatarText}>P</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.businessName}>Panther Store</Text>
            <Text style={styles.businessSub}>GSTIN: 29ABCDE1234F1Z5</Text>
          </View>
          <View style={styles.sessionDot} />
        </View>

        {/* Nav Items */}
        <View style={styles.navList}>
          {NAV_ITEMS.map((item) => (
            <View key={item.id}>
              {item.dividerBefore && <View style={styles.navDivider} />}
              <NavRow
                item={item}
                isActive={isRouteActive(item)}
                onPress={() => handleNav(item)}
              />
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.drawerFooter}>
          <View style={styles.footerRow}>
            <View style={styles.serverDot} />
            <Text style={styles.serverText}>Hub · 192.168.1.100</Text>
          </View>
          <Text style={styles.versionText}>v1.0.0</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.62)",
  },
  drawer: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: Colors.bgCard,
    borderRightWidth: 1,
    borderRightColor: Colors.borderLight,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 14,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  brandSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  businessCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    marginBottom: 14,
    backgroundColor: Colors.bgElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 10,
  },
  businessAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  businessAvatarText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.accent,
  },
  businessName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: Colors.textPrimary,
  },
  businessSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 1,
  },
  sessionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.green,
  },
  navList: {
    flex: 1,
    paddingHorizontal: 8,
  },
  navDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 6,
    marginHorizontal: 6,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 12,
    position: "relative",
    overflow: "hidden",
  },
  navRowActive: {
    backgroundColor: Colors.bgHighlight,
  },
  navIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  navLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: "center",
  },
  badgeText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    color: Colors.white,
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderRadius: 2,
  },
  drawerFooter: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  serverDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.green,
  },
  serverText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  versionText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  menuLine: {
    width: 18,
    height: 1.5,
    backgroundColor: Colors.textPrimary,
    borderRadius: 1,
  },
});
