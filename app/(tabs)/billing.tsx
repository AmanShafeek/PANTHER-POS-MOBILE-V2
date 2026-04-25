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
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";
import { SupabaseService } from "@/services/SupabaseService";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/context/CartContext";
import { useShift } from "@/context/ShiftContext";
import { CameraView, useCameraPermissions } from "expo-camera";

interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  stock: number;
  gst: number;
  sku: string;
  barcode?: string;
}

interface CartItem extends Product {
  qty: number;
  itemDiscount?: number;
  itemDiscountType?: "flat" | "percent";
}

// Static PRODUCTS array removed for Supabase sync
export default function BillingScreen() {
  const { colors: Colors } = useTheme();
  const { activeShift, isLoading: shiftLoading } = useShift();
  const { setCart: setGlobalCart, setDiscount: setGlobalDiscount, setNote: setGlobalNote } = useCart();
  const styles = createStyles(Colors);

  React.useEffect(() => {
    if (!shiftLoading && !activeShift) {
      router.replace("/shift-start");
    }
  }, [activeShift, shiftLoading]);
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

  function CartItemRow({ item, onInc, onDec, onRemove, onEditDiscount }: {
    item: CartItem;
    onInc: () => void;
    onDec: () => void;
    onRemove: () => void;
    onEditDiscount: () => void;
  }) {
    const itemDiscount = item.itemDiscount || 0;
    const discountVal = item.itemDiscountType === "percent" 
      ? (item.price * item.qty * itemDiscount / 100)
      : itemDiscount;
    const total = (item.price * item.qty) - discountVal;

    return (
      <View style={styles.cartItem}>
        <View style={styles.cartItemInfo}>
          <Text style={styles.cartItemName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cartItemPrice}>
            ₹{item.price} × {item.qty} {itemDiscount > 0 && <Text style={{ color: Colors.green }}>(-₹{discountVal.toFixed(0)})</Text>} = ₹{total.toFixed(0)}
          </Text>
        </View>
        <View style={styles.qtyControls}>
          <Pressable onPress={onEditDiscount} style={styles.qtyBtn}>
            <Ionicons name="pricetag-outline" size={14} color={Colors.textSecondary} />
          </Pressable>
          <View style={{ width: 4 }} />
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
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onRemove(); }}
            style={[styles.qtyBtn, { marginLeft: 4 }]}
          >
            <Ionicons name="trash-outline" size={14} color={Colors.red} />
          </Pressable>
        </View>
      </View>
    );
  }


  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [discount, setDiscount] = useState("");
  const [note, setNote] = useState("");

  const [scannerOpen, setScannerOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const { customerName, customerPhone, setCustomer } = useCart();
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [itemDiscountVal, setItemDiscountVal] = useState("");
  const [itemDiscountType, setItemDiscountType] = useState<"flat" | "percent">("flat");

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickPrice, setQuickPrice] = useState("");
  const [heldBills, setHeldBills] = useState<any[]>([]);
  const [heldModalOpen, setHeldModalOpen] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: () => SupabaseService.fetchProducts(500),
    staleTime: 1000 * 60 * 5,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: () => SupabaseService.fetchCustomers(100),
    enabled: customerModalOpen,
  });

  const filteredProducts = products.filter(p => {
    const s = search.toLowerCase();
    const matchSearch = search === "" || 
      p.name.toLowerCase().includes(s) || 
      p.sku.toLowerCase().includes(s) || 
      (p.barcode && p.barcode.toLowerCase().includes(s));
    const matchCat = category === "All" || p.category === category;
    return matchSearch && matchCat;
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
    (c.phone && c.phone.includes(customerSearch))
  );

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

  const subtotal = cart.reduce((acc, i) => {
    const itemDiscount = i.itemDiscount || 0;
    const discountVal = i.itemDiscountType === "percent" 
      ? (i.price * i.qty * itemDiscount / 100)
      : (itemDiscount * i.qty); // item-level flat discount is usually per unit or total? Let's say per unit for now or total?
      // Actually usually flat discount is on the total line.
      // Let's re-evaluate: if it's "₹50 off" on 2 items, is it ₹50 each or total?
      // Let's go with total for flat, percent for percent.
    const lineTotal = (i.price * i.qty) - (i.itemDiscountType === "percent" ? (i.price * i.qty * itemDiscount / 100) : itemDiscount);
    return acc + Math.max(0, lineTotal);
  }, 0);

  const discountAmount = discount ? parseFloat(discount) || 0 : 0;
  const gstAmount = cart.reduce((acc, i) => {
    const itemDiscount = i.itemDiscount || 0;
    const lineTotal = (i.price * i.qty) - (i.itemDiscountType === "percent" ? (i.price * i.qty * itemDiscount / 100) : itemDiscount);
    return acc + (Math.max(0, lineTotal) * i.gst / 100);
  }, 0);
  const total = Math.max(0, subtotal + gstAmount - discountAmount);
  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);

  const onScan = (data: string) => {
    const p = products.find(prod => prod.barcode === data || prod.sku === data);
    if (p) {
      addToCart(p);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScannerOpen(false);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const updateItemDiscount = () => {
    if (!editingItem) return;
    setCart(prev => prev.map(i => i.id === editingItem.id ? { 
      ...i, 
      itemDiscount: parseFloat(itemDiscountVal) || 0,
      itemDiscountType: itemDiscountType
    } : i));
    setEditingItem(null);
    setItemDiscountVal("");
  };

  const addQuickProduct = () => {
    if (!quickName || !quickPrice) return;
    const price = parseFloat(quickPrice) || 0;
    addToCart({
      id: `quick-${Date.now()}`,
      name: quickName,
      price: price,
      unit: "pcs",
      category: "Quick",
      stock: 0,
      gst: 0,
      sku: "QUICK",
    });
    setQuickAddOpen(false);
    setQuickName("");
    setQuickPrice("");
  };

  const handleHold = async () => {
    if (cart.length === 0) return;
    const held = {
      id: Date.now().toString(),
      customer: customerName || "Walk-in",
      items: cart,
      total,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const newHeld = [held, ...heldBills];
    setHeldBills(newHeld);
    await AsyncStorage.setItem("held_bills", JSON.stringify(newHeld));
    setCart([]);
    setCustomer("", "");
    setCartOpen(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const recallBill = (bill: any) => {
    setCart(bill.items);
    setCustomer(bill.customer, "");
    setHeldBills(prev => prev.filter(b => b.id !== bill.id));
    setHeldModalOpen(false);
    setCartOpen(true);
  };

  React.useEffect(() => {
    AsyncStorage.getItem("held_bills").then(val => {
      if (val) setHeldBills(JSON.parse(val));
    });
  }, []);

  const quickNotes = ["Home delivery", "Credit sale", "Wholesale", "Urgent"];

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <MenuButton />
        <View style={{ flex: 1, paddingHorizontal: 14 }}>
          <Text style={styles.headerTitle}>New Bill</Text>
          <Pressable onPress={() => setCustomerModalOpen(true)} style={styles.customerHeader}>
            <Ionicons name="person-circle" size={16} color={Colors.accent} />
            <Text style={styles.headerSub}>{customerName || "Walk-in Customer"}</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {heldBills.length > 0 && (
            <Pressable onPress={() => setHeldModalOpen(true)} style={styles.heldIndicator}>
              <Ionicons name="pause-circle" size={20} color={Colors.accent} />
              <View style={styles.heldBadge}>
                <Text style={styles.heldBadgeText}>{heldBills.length}</Text>
              </View>
            </Pressable>
          )}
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
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Name, Barcode or SKU..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable 
          onPress={async () => {
            const { status } = await requestPermission();
            if (status === 'granted') setScannerOpen(true);
          }}
          style={styles.scanBtn}
        >
          <Ionicons name="barcode-outline" size={20} color={Colors.accent} />
        </Pressable>
        <Pressable 
          onPress={() => setQuickAddOpen(true)}
          style={[styles.scanBtn, { backgroundColor: Colors.accent }]}
        >
          <Ionicons name="add" size={24} color={Colors.textInverse} />
        </Pressable>
      </View>

      {/* Category Filter Strip */}
      <View style={styles.catStrip}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
          bounces={false}
        >
          {CATEGORIES.map(cat => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[styles.catPill, category === cat && styles.catPillActive]}
            >
              <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
              {category === cat && <View style={styles.catActiveDot} />}
            </Pressable>
          ))}
        </ScrollView>
      </View>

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
                    onEditDiscount={() => {
                      setEditingItem(item);
                      setItemDiscountVal(item.itemDiscount?.toString() || "");
                      setItemDiscountType(item.itemDiscountType || "flat");
                    }}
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
            <View style={[styles.checkoutSection, { paddingBottom: insets.bottom + 16, gap: 10 }]}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Pressable onPress={handleHold} style={styles.holdBtn}>
                  <Ionicons name="pause" size={20} color={Colors.textSecondary} />
                  <Text style={styles.holdBtnText}>Hold</Text>
                </Pressable>
              </View>
              <Pressable
                onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  setGlobalCart(cart);
                  setGlobalDiscount(discount);
                  setGlobalNote(note);
                  setCartOpen(false);
                  router.push("/checkout");
                }}
                style={({ pressed }) => [styles.checkoutBtn, { opacity: pressed ? 0.9 : 1, flex: 1 }]}
              >
                <Ionicons name="checkmark-circle" size={20} color={Colors.textInverse} />
                <Text style={styles.checkoutBtnText}>Checkout · ₹{total.toFixed(0)}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </Modal>

      {/* Barcode Scanner Modal */}
      <Modal visible={scannerOpen} animationType="fade" transparent>
        <View style={styles.scannerOverlay}>
          <CameraView 
            style={StyleSheet.absoluteFill} 
            onBarcodeScanned={({ data }) => {
              if (scannerOpen) onScan(data);
            }}
          />
          <View style={styles.scannerHeader}>
            <Text style={styles.scannerTitle}>Scan Product Barcode</Text>
            <Pressable style={styles.scannerClose} onPress={() => setScannerOpen(false)}>
              <Ionicons name="close" size={24} color="#FFF" />
            </Pressable>
          </View>
          <View style={styles.scannerFrame} />
        </View>
      </Modal>

      {/* Customer Modal */}
      <Modal visible={customerModalOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setCustomerModalOpen(false)}>
        <View style={styles.modalSheet}>
          <View style={styles.cartSheetHandle} />
          <View style={styles.cartSheetHeader}>
            <Text style={styles.cartSheetTitle}>Select Customer</Text>
            <Pressable onPress={() => setCustomerModalOpen(false)}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
          <View style={{ padding: 20 }}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color={Colors.textMuted} />
              <TextInput
                value={customerSearch}
                onChangeText={setCustomerSearch}
                placeholder="Search by name or phone..."
                placeholderTextColor={Colors.textMuted}
                style={styles.searchInput}
              />
            </View>
          </View>
          <FlatList
            data={filteredCustomers}
            keyExtractor={c => c.id}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            renderItem={({ item }) => (
              <Pressable 
                onPress={() => {
                  setCustomer(item.name, item.phone || "");
                  setCustomerModalOpen(false);
                }}
                style={styles.customerItem}
              >
                <View style={styles.customerAvatar}>
                  <Text style={styles.customerInitial}>{item.name[0]}</Text>
                </View>
                <View>
                  <Text style={styles.customerItemName}>{item.name}</Text>
                  <Text style={styles.customerItemPhone}>{item.phone || "No phone"}</Text>
                </View>
              </Pressable>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No customers found</Text>
                <Pressable onPress={() => { setCustomer("Walk-in", ""); setCustomerModalOpen(false); }} style={styles.walkInBtn}>
                  <Text style={styles.walkInBtnText}>Use Walk-in Customer</Text>
                </Pressable>
              </View>
            }
          />
        </View>
      </Modal>

      {/* Item Discount Modal */}
      <Modal visible={!!editingItem} transparent animationType="fade">
        <View style={styles.centeredModal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Item Discount</Text>
            <Text style={styles.modalSub}>{editingItem?.name}</Text>
            
            <View style={[styles.tabRow, { marginBottom: 16 }]}>
              <Pressable 
                onPress={() => setItemDiscountType("flat")}
                style={[styles.tab, itemDiscountType === "flat" && styles.tabActive]}
              >
                <Text style={[styles.tabText, itemDiscountType === "flat" && styles.tabTextActive]}>Flat (₹)</Text>
              </Pressable>
              <Pressable 
                onPress={() => setItemDiscountType("percent")}
                style={[styles.tab, itemDiscountType === "percent" && styles.tabActive]}
              >
                <Text style={[styles.tabText, itemDiscountType === "percent" && styles.tabTextActive]}>Percent (%)</Text>
              </Pressable>
            </View>

            <TextInput
              value={itemDiscountVal}
              onChangeText={setItemDiscountVal}
              placeholder="0.00"
              keyboardType="numeric"
              style={styles.modalInput}
              autoFocus
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setEditingItem(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalApply} onPress={updateItemDiscount}>
                <Text style={styles.modalApplyText}>Apply</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick Add Modal */}
      <Modal
        visible={quickAddOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setQuickAddOpen(false)}
      >
        <View style={styles.centeredModal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Quick Add Item</Text>
            <Text style={styles.modalSub}>Add a custom item to cart</Text>
            
            <TextInput
              value={quickName}
              onChangeText={setQuickName}
              placeholder="Item Name (e.g. Service)"
              placeholderTextColor={Colors.textMuted}
              style={[styles.modalInput, { fontSize: 16, textAlign: "left", marginBottom: 12 }]}
            />
            <TextInput
              value={quickPrice}
              onChangeText={setQuickPrice}
              placeholder="Price (₹)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              style={[styles.modalInput, { fontSize: 16, textAlign: "left" }]}
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setQuickAddOpen(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalApply} onPress={addQuickProduct}>
                <Text style={styles.modalApplyText}>Add to Cart</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Held Bills Modal */}
      <Modal
        visible={heldModalOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setHeldModalOpen(false)}
      >
        <View style={styles.modalSheet}>
          <View style={styles.cartSheetHandle} />
          <View style={styles.cartSheetHeader}>
            <Text style={styles.cartSheetTitle}>Held Bills</Text>
            <Pressable onPress={() => setHeldModalOpen(false)}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {heldBills.length === 0 ? (
              <Text style={styles.emptyText}>No held bills found</Text>
            ) : (
              heldBills.map(bill => (
                <Pressable key={bill.id} style={styles.customerItem} onPress={() => recallBill(bill)}>
                  <View style={styles.customerAvatar}>
                    <Ionicons name="pause" size={20} color={Colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerItemName}>{bill.customer}</Text>
                    <Text style={styles.customerItemPhone}>{bill.items.length} items • ₹{bill.total.toFixed(0)} • {bill.time}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                </Pressable>
              ))
            )}
            <Pressable 
              onPress={async () => { setHeldBills([]); await AsyncStorage.removeItem("held_bills"); }}
              style={[styles.walkInBtn, { marginTop: 30, borderColor: Colors.red + "33" }]}
            >
              <Text style={[styles.walkInBtnText, { color: Colors.red }]}>Clear All Held Bills</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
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
  catStrip: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 16,
  },
  catRow: {
    paddingHorizontal: 12,
    paddingVertical: 0,
    gap: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  catPill: {
    height: 30,
    minWidth: 56,
    paddingHorizontal: 12,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  catPillActive: {},
  catText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: Colors.textMuted,
  },
  catTextActive: {
    fontFamily: "DMSans_700Bold",
    color: Colors.accent,
  },
  catActiveDot: {
    position: "absolute",
    bottom: 0,
    left: 10,
    right: 10,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: Colors.accent,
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
    height: 28,
    minWidth: 50,
    paddingHorizontal: 12,
    borderRadius: 50,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  noteChipActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  noteChipText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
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
  customerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  scanBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.accent + "33",
  },
  scannerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  scannerHeader: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scannerTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: "#FFF",
  },
  scannerClose: {
    padding: 8,
  },
  scannerFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: Colors.accent,
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  modalSheet: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  customerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  customerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  customerInitial: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: Colors.accent,
  },
  customerItemName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
  },
  customerItemPhone: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  walkInBtn: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  walkInBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: Colors.accent,
  },
  centeredModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 20,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  modalSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 20,
    marginTop: 4,
  },
  modalInput: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    fontFamily: "DMSans_700Bold",
    textAlign: "center",
    color: Colors.textPrimary,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
  },
  modalCancel: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalCancelText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  modalApply: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: Colors.accent,
  },
  modalApplyText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    color: Colors.textInverse,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: Colors.bg,
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: Colors.bgCard,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: Colors.textMuted,
  },
  tabTextActive: {
    fontFamily: "DMSans_700Bold",
    color: Colors.accent,
  },
  heldIndicator: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  heldBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: Colors.accent,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.bg,
  },
  heldBadgeText: {
    fontSize: 10,
    fontFamily: "DMSans_700Bold",
    color: Colors.textInverse,
  },
  holdBtn: {
    flex: 0.4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.bgElevated,
    borderRadius: 14,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  holdBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
