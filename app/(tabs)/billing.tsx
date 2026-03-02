import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  FlatList,
  Platform,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { MenuButton } from "@/components/Sidebar";

interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  stock: number;
  gst: number;
}

interface CartItem extends Product {
  qty: number;
}

const PRODUCTS: Product[] = [
  { id: "P001", name: "Basmati Rice 5kg", price: 450, unit: "bag", category: "Grains", stock: 142, gst: 5 },
  { id: "P002", name: "Sunflower Oil 1L", price: 180, unit: "bottle", category: "Oil", stock: 86, gst: 5 },
  { id: "P003", name: "Toor Dal 1kg", price: 120, unit: "pack", category: "Pulses", stock: 230, gst: 5 },
  { id: "P004", name: "Sugar 1kg", price: 45, unit: "pack", category: "Essentials", stock: 500, gst: 5 },
  { id: "P005", name: "Aashirvaad Atta 10kg", price: 380, unit: "bag", category: "Flour", stock: 65, gst: 5 },
  { id: "P006", name: "Detergent Powder 1kg", price: 95, unit: "pack", category: "Home", stock: 120, gst: 18 },
  { id: "P007", name: "Maggi Noodles 70g", price: 14, unit: "pack", category: "Snacks", stock: 800, gst: 12 },
  { id: "P008", name: "Good Day Biscuits 100g", price: 30, unit: "pack", category: "Snacks", stock: 450, gst: 12 },
  { id: "P009", name: "Amul Butter 500g", price: 270, unit: "pack", category: "Dairy", stock: 38, gst: 12 },
  { id: "P010", name: "Colgate Toothpaste 200g", price: 110, unit: "tube", category: "Personal Care", stock: 98, gst: 18 },
  { id: "P011", name: "Surf Excel 500g", price: 125, unit: "pack", category: "Home", stock: 167, gst: 18 },
  { id: "P012", name: "Lays Chips 26g", price: 20, unit: "pack", category: "Snacks", stock: 600, gst: 12 },
];

const CATEGORIES = ["All", "Grains", "Oil", "Pulses", "Essentials", "Flour", "Home", "Snacks", "Dairy", "Personal Care"];

function ProductCard({ product, onAdd }: { product: Product; onAdd: (p: Product) => void }) {
  const [pressed, setPressed] = useState(false);
  const isLow = product.stock < 50;

  return (
    <Pressable
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onAdd(product);
      }}
      style={[styles.productCard, pressed && styles.productCardPressed]}
    >
      <View style={styles.productIconWrap}>
        <Ionicons name="cube-outline" size={22} color={Colors.accent} />
      </View>
      <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
      <View style={styles.productFooter}>
        <Text style={styles.productPrice}>₹{product.price}</Text>
        <View style={[styles.stockBadge, { backgroundColor: isLow ? Colors.redSoft : Colors.greenSoft }]}>
          <Text style={[styles.stockText, { color: isLow ? Colors.red : Colors.green }]}>
            {product.stock}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function CartItemRow({ item, onInc, onDec, onRemove }: {
  item: CartItem;
  onInc: () => void;
  onDec: () => void;
  onRemove: () => void;
}) {
  const total = item.price * item.qty;
  return (
    <View style={styles.cartItem}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cartItemPrice}>₹{item.price} × {item.qty} = ₹{total}</Text>
      </View>
      <View style={styles.qtyControls}>
        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onDec(); }}
          style={styles.qtyBtn}
        >
          <Ionicons name="remove" size={14} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.qtyText}>{item.qty}</Text>
        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onInc(); }}
          style={[styles.qtyBtn, { backgroundColor: Colors.accentSoft }]}
        >
          <Ionicons name="add" size={14} color={Colors.accent} />
        </Pressable>
      </View>
    </View>
  );
}

export default function BillingScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [discount, setDiscount] = useState("");
  const [note, setNote] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const filteredProducts = PRODUCTS.filter(p => {
    const matchSearch = search === "" || p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || p.category === category;
    return matchSearch && matchCat;
  });

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const incQty = (id: string) => setCart(prev => prev.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i));
  const decQty = (id: string) => setCart(prev => {
    const item = prev.find(i => i.id === id);
    if (item && item.qty <= 1) return prev.filter(i => i.id !== id);
    return prev.map(i => i.id === id ? { ...i, qty: i.qty - 1 } : i);
  });
  const removeItem = (id: string) => setCart(prev => prev.filter(i => i.id !== id));

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const discountAmount = discount ? parseFloat(discount) || 0 : 0;
  const gstAmount = cart.reduce((acc, i) => acc + (i.price * i.qty * i.gst / 100), 0);
  const total = Math.max(0, subtotal + gstAmount - discountAmount);
  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);

  const quickNotes = ["Home delivery", "Credit sale", "Wholesale", "Urgent"];

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <MenuButton />
        <View style={{ flex: 1, paddingHorizontal: 14 }}>
          <Text style={styles.headerTitle}>New Bill</Text>
          <Text style={styles.headerSub}>Tap products to add to cart</Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setCartOpen(true);
          }}
          style={styles.cartBubble}
        >
          <Ionicons name="cart" size={20} color={Colors.textInverse} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products..."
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

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {CATEGORIES.map(cat => (
          <Pressable
            key={cat}
            onPress={() => setCategory(cat)}
            style={[styles.catPill, category === cat && styles.catPillActive]}
          >
            <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Product Grid */}
      <FlatList
        data={filteredProducts}
        keyExtractor={p => p.id}
        numColumns={2}
        contentContainerStyle={styles.productGrid}
        columnWrapperStyle={{ gap: 10 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={{ flex: 1 }}>
            <ProductCard product={item} onAdd={addToCart} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />

      {/* Cart Bar */}
      {cartCount > 0 && (
        <View style={[styles.cartBar, { bottom: bottomPad + (Platform.OS === "web" ? 84 : 90) }]}>
          <View>
            <Text style={styles.cartBarItems}>{cartCount} item{cartCount !== 1 ? "s" : ""}</Text>
            <Text style={styles.cartBarTotal}>₹{subtotal.toFixed(0)}</Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setCartOpen(true);
            }}
            style={styles.reviewBtn}
          >
            <Text style={styles.reviewBtnText}>Review Cart</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textInverse} />
          </Pressable>
        </View>
      )}

      {/* Cart Modal */}
      <Modal
        visible={cartOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCartOpen(false)}
      >
        <View style={styles.cartSheet}>
          <View style={styles.cartSheetHandle} />
          <View style={styles.cartSheetHeader}>
            <Text style={styles.cartSheetTitle}>Shopping Cart</Text>
            <Pressable onPress={() => setCartOpen(false)}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
            {cart.length === 0 ? (
              <View style={styles.emptyCart}>
                <Ionicons name="cart-outline" size={60} color={Colors.textMuted} />
                <Text style={styles.emptyCartText}>Cart is empty</Text>
                <Text style={styles.emptyCartSub}>Tap products to add them</Text>
              </View>
            ) : (
              <>
                {cart.map(item => (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    onInc={() => incQty(item.id)}
                    onDec={() => decQty(item.id)}
                    onRemove={() => removeItem(item.id)}
                  />
                ))}

                {/* Discount */}
                <View style={styles.discountRow}>
                  <Ionicons name="pricetag-outline" size={16} color={Colors.textSecondary} />
                  <TextInput
                    value={discount}
                    onChangeText={setDiscount}
                    placeholder="Discount (₹)"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="numeric"
                    style={styles.discountInput}
                  />
                </View>

                {/* Note Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {quickNotes.map(n => (
                      <Pressable
                        key={n}
                        onPress={() => setNote(note === n ? "" : n)}
                        style={[styles.noteChip, note === n && styles.noteChipActive]}
                      >
                        <Text style={[styles.noteChipText, note === n && styles.noteChipTextActive]}>{n}</Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>

                {/* Summary */}
                <View style={styles.summaryCard}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal</Text>
                    <Text style={styles.summaryValue}>₹{subtotal.toFixed(2)}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>GST</Text>
                    <Text style={styles.summaryValue}>₹{gstAmount.toFixed(2)}</Text>
                  </View>
                  {discountAmount > 0 && (
                    <View style={styles.summaryRow}>
                      <Text style={[styles.summaryLabel, { color: Colors.green }]}>Discount</Text>
                      <Text style={[styles.summaryValue, { color: Colors.green }]}>-₹{discountAmount.toFixed(2)}</Text>
                    </View>
                  )}
                  <View style={[styles.summaryRow, styles.summaryTotal]}>
                    <Text style={styles.summaryTotalLabel}>Total Payable</Text>
                    <Text style={styles.summaryTotalValue}>₹{total.toFixed(2)}</Text>
                  </View>
                </View>
              </>
            )}
          </ScrollView>

          {cart.length > 0 && (
            <View style={[styles.checkoutSection, { paddingBottom: insets.bottom + 16 }]}>
              <Pressable
                onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  setCartOpen(false);
                  router.push("/checkout");
                }}
                style={({ pressed }) => [styles.checkoutBtn, { opacity: pressed ? 0.9 : 1 }]}
              >
                <Ionicons name="checkmark-circle" size={20} color={Colors.textInverse} />
                <Text style={styles.checkoutBtnText}>Checkout · ₹{total.toFixed(0)}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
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
    paddingBottom: 12,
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
  cartBubble: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.red,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: Colors.bg,
  },
  cartBadgeText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    color: Colors.white,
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
  catRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catPillActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  catText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  catTextActive: {
    color: Colors.accent,
  },
  productGrid: {
    paddingHorizontal: 16,
    paddingBottom: 180,
    gap: 10,
  },
  productCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  productCardPressed: {
    borderColor: Colors.accent,
    backgroundColor: Colors.bgElevated,
  },
  productIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  productName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  productFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productPrice: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.accent,
  },
  stockBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  stockText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
  },
  cartBar: {
    position: "absolute",
    left: 20,
    right: 20,
    backgroundColor: Colors.accent,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  cartBarItems: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textInverse + "CC",
  },
  cartBarTotal: {
    fontFamily: "DMSans_700Bold",
    fontSize: 18,
    color: Colors.textInverse,
  },
  reviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.2)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  reviewBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.textInverse,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.textMuted,
  },
  cartSheet: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  cartSheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  cartSheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cartSheetTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: Colors.textPrimary,
  },
  emptyCart: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyCartText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 18,
    color: Colors.textSecondary,
  },
  emptyCartSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  cartItemInfo: { flex: 1 },
  cartItemName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  cartItemPrice: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textPrimary,
    minWidth: 20,
    textAlign: "center",
  },
  discountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  discountInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  noteChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noteChipActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  noteChipText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  noteChipTextActive: {
    color: Colors.accent,
  },
  summaryCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
    marginTop: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
    marginTop: 2,
  },
  summaryTotalLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  summaryTotalValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: Colors.accent,
  },
  checkoutSection: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
  checkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: 18,
  },
  checkoutBtnText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 17,
    color: Colors.textInverse,
  },
});
