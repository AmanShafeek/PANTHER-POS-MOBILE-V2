import React, { createContext, useContext, useState, useCallback } from "react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  stock: number;
  gst: number;
  qty: number;
  itemDiscount?: number;
  itemDiscountType?: "flat" | "percent";
}

interface CartContextValue {
  cart: CartItem[];
  discount: string;
  note: string;
  customerName: string;
  customerPhone: string;
  setCart: (cart: CartItem[] | ((prev: CartItem[]) => CartItem[])) => void;
  setDiscount: (discount: string) => void;
  setNote: (note: string) => void;
  setCustomer: (name: string, phone: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState("");
  const [note, setNote] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const setCustomer = useCallback((name: string, phone: string) => {
    setCustomerName(name);
    setCustomerPhone(phone);
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setDiscount("");
    setNote("");
    setCustomerName("");
    setCustomerPhone("");
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        discount,
        note,
        customerName,
        customerPhone,
        setCart,
        setDiscount,
        setNote,
        setCustomer,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
