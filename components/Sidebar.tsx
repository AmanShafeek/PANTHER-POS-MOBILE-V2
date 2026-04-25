import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Image,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { usePathname, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSidebar } from "@/context/SidebarContext";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { LIGHT as StaticColors } from "@/constants/colors";

const SIDEBAR_WIDTH = 290;
const DURATION = 0;

export function MenuButton({ style }: { style?: object }) {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
  const { toggleSidebar, isOpen } = useSidebar();

  return (
    <Pressable
      testID="menu-button"
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toggleSidebar();
      }}
      style={({ pressed }) => [styles.menuBtn, style, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={styles.menuLine} />
      <View style={[styles.menuLine, { width: 12 }]} />
      <View style={[styles.menuLine, { width: 16 }]} />
    </Pressable>
  );
}

export function Sidebar() {
  const { colors: Colors } = useTheme();
  const { user } = useAuth();
  const { activeStore, activeCompany } = useStore();
  const styles = createStyles(Colors);

  interface NavItem {
    id: string;
    icon: string;
    label: string;
    path: string;
    color: string;
    badge?: number;
    dividerBefore?: boolean;
  }

  const ALL_NAV_ITEMS: NavItem[] = [
    { id: "index", icon: "grid", label: "Dashboard", path: "/", color: Colors.accent },
    { id: "billing", icon: "receipt", label: "Billing", path: "/(tabs)/billing", color: Colors.blue },
    { id: "products", icon: "cube", label: "Products", path: "/(tabs)/products", color: Colors.purple },
    { id: "price-update", icon: "pricetags-outline", label: "Price Manage", path: "/price-update", color: Colors.blue },
    { id: "customers", icon: "people", label: "Customers", path: "/(tabs)/customers", color: Colors.green },
    { id: "accounting", icon: "stats-chart", label: "Accounting", path: "/accounting", color: Colors.blue, dividerBefore: true },
    { id: "sales-history", icon: "receipt-outline", label: "Sales History", path: "/sales-history", color: Colors.blue },
    { id: "cash", icon: "wallet", label: "Cash / EOD", path: "/cash", color: Colors.purple },
    { id: "expense-entry", icon: "cash-outline", label: "Expense Entry", path: "/expense-entry", color: Colors.red },
    { id: "reports", icon: "bar-chart", label: "Reports", path: "/reports", color: Colors.accent },
    { id: "staff", icon: "people-outline", label: "Staff & Atnd", path: "/staff", color: Colors.purple, dividerBefore: true },
    { id: "suppliers", icon: "business-outline", label: "Suppliers", path: "/suppliers", color: Colors.green },
    { id: "purchase-orders", icon: "document-text-outline", label: "Purchase Orders", path: "/purchase-orders", color: Colors.accent },
    { id: "stocktake", icon: "cube-outline", label: "Stocktake Audit", path: "/stocktake", color: Colors.green },
    { id: "barcodes", icon: "barcode-outline", label: "Labels", path: "/barcodes", color: Colors.red },
    { id: "labels", icon: "copy-outline", label: "Label Templates", path: "/labels", color: Colors.purple },
    { id: "marketing", icon: "megaphone", label: "Marketing", path: "/marketing", color: Colors.textPrimary, dividerBefore: true },
    { id: "promotions", icon: "pricetag-outline", label: "Promotions", path: "/promotions", color: Colors.red },
    { id: "ai-assistant", icon: "sparkles", label: "AI Assistant", path: "/ai-assistant", color: Colors.accent },
    { id: "audit-logs", icon: "shield-checkmark-outline", label: "Audit Logs", path: "/audit-logs", color: Colors.textSecondary, dividerBefore: true },
    { id: "features", icon: "book-outline", label: "App Features", path: "/features", color: Colors.purple },
    { id: "notifications", icon: "notifications", label: "Notifications", path: "/notifications", color: Colors.red, badge: 3 },
    { id: "settings", icon: "settings", label: "Settings", path: "/settings", color: Colors.textSecondary, dividerBefore: true },
  ];

  const NAV_ITEMS = ALL_NAV_ITEMS.filter(item => {
      if (!user) return false;
      if (user.role === "ADMIN") return true;
      if (user.role === "MANAGER") {
          const restricted = ["staff", "audit-logs", "features"];
          return !restricted.includes(item.id);
      }
      if (user.role === "CASHIER") {
          const allowed = ["index", "billing", "products", "customers", "sales-history", "notifications", "settings"];
          return allowed.includes(item.id);
      }
      return false;
  });

  function NavRow({ item, isActive, onPress }: { item: NavItem; isActive: boolean; onPress: () => void }) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.navRow,
          { opacity: pressed ? 0.8 : 1 },
        ]}
      >
        {isActive && (
          <LinearGradient
            colors={[item.color + "22", item.color + "08"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[StyleSheet.absoluteFill, { borderRadius: 13 }]}
          />
        )}
        {isActive && (
          <View style={[styles.activeBar, { backgroundColor: item.color }]} />
        )}
        <View style={[
          styles.navIcon,
          { backgroundColor: isActive ? item.color + "28" : item.color + "12" },
        ]}>
          <Ionicons
            name={item.icon as any}
            size={18}
            color={isActive ? item.color : Colors.textSecondary}
          />
        </View>
        <Text style={[
          styles.navLabel,
          isActive && { color: item.color, fontFamily: "DMSans_600SemiBold" },
        ]}>
          {item.label}
        </Text>
        {item.badge != null && (
          <View style={[styles.badge, { backgroundColor: Colors.red }]}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        {isActive && (
          <Ionicons name="chevron-forward" size={13} color={item.color + "80"} />
        )}
      </Pressable>
    );
  }

  const { isOpen, closeSidebar } = useSidebar();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const translateX = useSharedValue(-SIDEBAR_WIDTH);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (isOpen) {
      translateX.value = withTiming(0, { duration: 0 });
      backdropOpacity.value = withTiming(1, { duration: 0 });
    } else {
      translateX.value = withTiming(-SIDEBAR_WIDTH, {
        duration: 0,
        easing: Easing.in(Easing.cubic),
      });
      backdropOpacity.value = withTiming(0, { duration: 0 });
    }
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
    if (!item.path) return;
    // Tab-group routes must use push; replace into a tab group from a
    // Stack screen triggers expo-router's "Go to home screen" fallback.
    const isTabRoute = item.path === "/" || item.path.startsWith("/(tabs)");
    if (isTabRoute) {
      router.push(item.path as any);
    } else {
      router.replace(item.path as any);
    }
  }

  function isRouteActive(item: NavItem): boolean {
    if (item.id === "index") return pathname === "/" || pathname === "/index" || pathname === "/(tabs)";
    return pathname.includes(item.id);
  }

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: isOpen ? "auto" : "none" }]}>
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, backdropStyle, { pointerEvents: isOpen ? "auto" : "none" }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
      </Animated.View>

      {/* Drawer */}
      <Animated.View
        style={[styles.drawer, drawerStyle, { paddingTop: topPad, paddingBottom: bottomPad }]}
        pointerEvents="auto"
      >
        {/* Top gradient band */}
        <LinearGradient
          colors={[Colors.accent + "14", "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.drawerTopGrad}
        />

        {/* Header */}
        <View style={styles.drawerHeader}>
          <View style={styles.brandRow}>
            <Image
              source={require("@/assets/images/panther.jpg")}
              style={styles.brandIcon}
              resizeMode="cover"
            />
            <View>
              <Text style={styles.brandName}>PantherPOS</Text>
              <Text style={styles.brandSub}>Point of Sale</Text>
            </View>
          </View>
          <Pressable
            onPress={closeSidebar}
            style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name="close" size={18} color={Colors.textMuted} />
          </Pressable>
        </View>

        {/* Business Card */}
        <View style={styles.businessCard}>
          <View style={styles.businessAvatar}>
            <Image
              source={require("@/assets/images/panther.jpg")}
              style={styles.businessAvatarImage}
              resizeMode="cover"
            />
          </View>
          <Pressable 
            onPress={() => {
                if (user?.role === "ADMIN") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    // In a real app, this would open a Store Selection Modal
                    alert("Store Switcher: Coming Soon for Multi-branch Support");
                }
            }}
            style={({ pressed }) => [
                { flex: 1, opacity: (pressed && user?.role === "ADMIN") ? 0.7 : 1 }
            ]}
          >
            <Text style={styles.bizName}>{activeStore?.name || "Panther Store"}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={styles.bizSub}>GSTIN: {activeStore?.gstNumber || "Not Set"}</Text>
                {user?.role === "ADMIN" && <Ionicons name="chevron-down" size={12} color={Colors.textMuted} />}
            </View>
          </Pressable>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Live</Text>
          </View>
        </View>

        {/* Nav Items */}
        <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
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
          <View style={{ height: 40 }} />
        </ScrollView>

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

const createStyles = (Colors: any) => StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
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
  drawerTopGrad: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
    letterSpacing: -0.4,
  },
  brandSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  businessCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    marginBottom: 12,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 10,
  },
  businessAvatar: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accent + "35",
    overflow: "hidden",
  },
  businessAvatarImage: {
    width: "100%",
    height: "100%",
  },
  bizName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: Colors.textPrimary,
  },
  bizSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 1,
  },
  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.greenSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  onlineDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.green,
  },
  onlineText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
    color: Colors.green,
  },
  navList: {
    flex: 1,
    paddingHorizontal: 8,
    paddingTop: 2,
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
    paddingVertical: 11,
    borderRadius: 13,
    gap: 11,
    marginBottom: 1,
    overflow: "hidden",
    position: "relative",
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderRadius: 2,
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
    width: 6,
    height: 6,
    borderRadius: 3,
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
