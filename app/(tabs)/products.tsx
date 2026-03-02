import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

interface Product {
  id: string;
  name: string;
  price: number;
  mrp: number;
  unit: string;
  category: string;
  stock: number;
  gst: number;
  sku: string;
}

const ALL_PRODUCTS: Product[] = [
  { id: "P001", name: "Basmati Rice 5kg", price: 450, mrp: 480, unit: "bag", category: "Grains", stock: 142, gst: 5, sku: "GR001" },
  { id: "P002", name: "Sunflower Oil 1L", price: 180, mrp: 200, unit: "bottle", category: "Oil", stock: 86, gst: 5, sku: "OL001" },
  { id: "P003", name: "Toor Dal 1kg", price: 120, mrp: 135, unit: "pack", category: "Pulses", stock: 230, gst: 5, sku: "PU001" },
  { id: "P004", name: "Sugar 1kg", price: 45, mrp: 50, unit: "pack", category: "Essentials", stock: 500, gst: 5, sku: "ES001" },
  { id: "P005", name: "Aashirvaad Atta 10kg", price: 380, mrp: 420, unit: "bag", category: "Flour", stock: 65, gst: 5, sku: "FL001" },
  { id: "P006", name: "Detergent Powder 1kg", price: 95, mrp: 110, unit: "pack", category: "Home", stock: 120, gst: 18, sku: "HO001" },
  { id: "P007", name: "Maggi Noodles 70g", price: 14, mrp: 14, unit: "pack", category: "Snacks", stock: 800, gst: 12, sku: "SN001" },
  { id: "P008", name: "Good Day Biscuits 100g", price: 30, mrp: 35, unit: "pack", category: "Snacks", stock: 450, gst: 12, sku: "SN002" },
  { id: "P009", name: "Amul Butter 500g", price: 270, mrp: 290, unit: "pack", category: "Dairy", stock: 38, gst: 12, sku: "DA001" },
  { id: "P010", name: "Colgate Toothpaste 200g", price: 110, mrp: 130, unit: "tube", category: "Personal Care", stock: 98, gst: 18, sku: "PC001" },
  { id: "P011", name: "Surf Excel 500g", price: 125, mrp: 145, unit: "pack", category: "Home", stock: 167, gst: 18, sku: "HO002" },
  { id: "P012", name: "Lays Chips 26g", price: 20, mrp: 20, unit: "pack", category: "Snacks", stock: 600, gst: 12, sku: "SN003" },
  { id: "P013", name: "Haldiram Bhujia 200g", price: 85, mrp: 95, unit: "pack", category: "Snacks", stock: 320, gst: 12, sku: "SN004" },
  { id: "P014", name: "Parle-G Biscuits 800g", price: 45, mrp: 50, unit: "pack", category: "Snacks", stock: 2, gst: 5, sku: "SN005" },
  { id: "P015", name: "Lifebuoy Soap 100g", price: 35, mrp: 40, unit: "bar", category: "Personal Care", stock: 0, gst: 18, sku: "PC002" },
];

const GROUPS = ["All", "Grains", "Oil", "Pulses", "Essentials", "Flour", "Home", "Snacks", "Dairy", "Personal Care"];

type StockFilter = "all" | "low" | "out";

function getStockStatus(stock: number): { label: string; color: string; bg: string } {
  if (stock === 0) return { label: "Out", color: Colors.red, bg: Colors.redSoft };
  if (stock < 10) return { label: "Low", color: Colors.accent, bg: Colors.accentSoft };
  return { label: "In Stock", color: Colors.green, bg: Colors.greenSoft };
}

function ProductListItem({ product, isGrid }: { product: Product; isGrid: boolean }) {
  const status = getStockStatus(product.stock);
  const margin = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  if (isGrid) {
    return (
      <Pressable
        style={({ pressed }) => [styles.gridCard, { opacity: pressed ? 0.8 : 1 }]}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        <View style={styles.gridCardTop}>
          <View style={[styles.gridIcon, { backgroundColor: Colors.accentSoft }]}>
            <Ionicons name="cube-outline" size={20} color={Colors.accent} />
          </View>
          <View style={[styles.stockDot, { backgroundColor: status.color }]} />
        </View>
        <Text style={styles.gridName} numberOfLines={2}>{product.name}</Text>
        <View style={styles.gridFooter}>
          <Text style={styles.gridPrice}>₹{product.price}</Text>
          <Text style={styles.gridSku}>{product.sku}</Text>
        </View>
        <View style={[styles.gridStockBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.gridStockText, { color: status.color }]}>{product.stock} {product.unit}s</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.listItem, { opacity: pressed ? 0.8 : 1 }]}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
    >
      <View style={[styles.listIcon, { backgroundColor: Colors.accentSoft }]}>
        <Ionicons name="cube-outline" size={18} color={Colors.accent} />
      </View>
      <View style={styles.listInfo}>
        <Text style={styles.listName} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.listSku}>{product.sku} · GST {product.gst}%</Text>
      </View>
      <View style={styles.listRight}>
        <Text style={styles.listPrice}>₹{product.price}</Text>
        <View style={[styles.listStockBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.listStockText, { color: status.color }]}>{product.stock}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [isGrid, setIsGrid] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const filtered = ALL_PRODUCTS.filter(p => {
    const matchSearch = search === "" || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchGroup = group === "All" || p.category === group;
    const matchStock =
      stockFilter === "all" ||
      (stockFilter === "low" && p.stock > 0 && p.stock < 10) ||
      (stockFilter === "out" && p.stock === 0);
    return matchSearch && matchGroup && matchStock;
  });

  const outCount = ALL_PRODUCTS.filter(p => p.stock === 0).length;
  const lowCount = ALL_PRODUCTS.filter(p => p.stock > 0 && p.stock < 10).length;

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <MenuButton />
        <View style={{ flex: 1, paddingHorizontal: 14 }}>
          <Text style={styles.headerTitle}>Products</Text>
          <Text style={styles.headerSub}>{ALL_PRODUCTS.length} SKUs in inventory</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setIsGrid(!isGrid);
            }}
            style={styles.toggleBtn}
          >
            <Ionicons name={isGrid ? "list" : "grid"} size={20} color={Colors.textPrimary} />
          </Pressable>
          <Pressable
            style={styles.addBtn}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Ionicons name="add" size={22} color={Colors.textInverse} />
          </Pressable>
        </View>
      </View>

      {/* Stock Alert Row */}
      <View style={styles.alertRow}>
        {outCount > 0 && (
          <Pressable
            onPress={() => setStockFilter(stockFilter === "out" ? "all" : "out")}
            style={[styles.alertBadge, { backgroundColor: Colors.redSoft }, stockFilter === "out" && { borderWidth: 1, borderColor: Colors.red }]}
          >
            <Ionicons name="alert-circle" size={13} color={Colors.red} />
            <Text style={[styles.alertText, { color: Colors.red }]}>{outCount} Out of Stock</Text>
          </Pressable>
        )}
        {lowCount > 0 && (
          <Pressable
            onPress={() => setStockFilter(stockFilter === "low" ? "all" : "low")}
            style={[styles.alertBadge, { backgroundColor: Colors.accentSoft }, stockFilter === "low" && { borderWidth: 1, borderColor: Colors.accent }]}
          >
            <Ionicons name="warning" size={13} color={Colors.accent} />
            <Text style={[styles.alertText, { color: Colors.accent }]}>{lowCount} Low Stock</Text>
          </Pressable>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or SKU..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Group Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.groupRow}
      >
        {GROUPS.map(g => (
          <Pressable
            key={g}
            onPress={() => setGroup(g)}
            style={[styles.groupPill, group === g && styles.groupPillActive]}
          >
            <Text style={[styles.groupText, group === g && styles.groupTextActive]}>{g}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* List / Grid */}
      {isGrid ? (
        <FlatList
          key="grid"
          data={filtered}
          keyExtractor={p => p.id}
          numColumns={2}
          contentContainerStyle={[styles.gridContent, { paddingBottom: 100 }]}
          columnWrapperStyle={{ gap: 10 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.accent} />
          }
          renderItem={({ item }) => (
            <View style={{ flex: 1 }}>
              <ProductListItem product={item} isGrid />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="cube-outline" size={52} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          key="list"
          data={filtered}
          keyExtractor={p => p.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.accent} />
          }
          renderItem={({ item }) => <ProductListItem product={item} isGrid={false} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="cube-outline" size={52} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 24,
    color: Colors.textPrimary,
  },
  headerSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  toggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  alertRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  alertBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  alertText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
  },
  searchRow: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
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
  groupRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  groupPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  groupPillActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  groupText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  groupTextActive: { color: Colors.accent },
  gridContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  gridCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  gridCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  gridIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  gridName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  gridFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  gridPrice: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.accent,
  },
  gridSku: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  gridStockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  gridStockText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  listIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  listInfo: { flex: 1 },
  listName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  listSku: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  listRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  listPrice: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  listStockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  listStockText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.textMuted,
  },
});
