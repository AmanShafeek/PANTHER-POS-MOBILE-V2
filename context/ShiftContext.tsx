import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Shift } from "@/shared/schema";
import { useAuth } from "./AuthContext";
import { useStore } from "./StoreContext";

interface ShiftContextValue {
  activeShift: Shift | null;
  isLoading: boolean;
  startShift: (openingBalance: number) => Promise<void>;
  endShift: (closingBalance: number) => Promise<void>;
}

const ShiftContext = createContext<ShiftContextValue | null>(null);

const STORAGE_KEY = "panther_active_shift";

export function ShiftProvider({ children }: { children: React.ReactNode }) {
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { activeStore } = useStore();

  useEffect(() => {
    loadActiveShift();
  }, [user, activeStore]);

  const loadActiveShift = async () => {
    if (!user || !activeStore) {
        setActiveShift(null);
        setIsLoading(false);
        return;
    }
    
    try {
      const saved = await AsyncStorage.getItem(`${STORAGE_KEY}_${activeStore.id}`);
      if (saved) {
        setActiveShift(JSON.parse(saved));
      } else {
        setActiveShift(null);
      }
    } catch (e) {
      console.error("Failed to load shift", e);
    } finally {
      setIsLoading(false);
    }
  };

  const startShift = useCallback(async (openingBalance: number) => {
    if (!user || !activeStore) return;

    const newShift: Shift = {
      id: Math.random().toString(36).substr(2, 9),
      storeId: activeStore.id,
      staffId: user.id,
      startTime: new Date(),
      endTime: null,
      openingBalance: openingBalance.toString(),
      closingBalance: null,
      status: "OPEN",
    };

    setActiveShift(newShift);
    await AsyncStorage.setItem(`${STORAGE_KEY}_${activeStore.id}`, JSON.stringify(newShift));
  }, [user, activeStore]);

  const endShift = useCallback(async (closingBalance: number) => {
    if (!activeShift || !activeStore) return;

    const updatedShift = {
      ...activeShift,
      endTime: new Date(),
      closingBalance: closingBalance.toString(),
      status: "CLOSED",
    };

    setActiveShift(null);
    await AsyncStorage.removeItem(`${STORAGE_KEY}_${activeStore.id}`);
    
    // In a real app, sync this to DB
    console.log("Shift ended:", updatedShift);
  }, [activeShift, activeStore]);

  const value = useMemo(() => ({
    activeShift,
    isLoading,
    startShift,
    endShift,
  }), [activeShift, isLoading, startShift, endShift]);

  return <ShiftContext.Provider value={value}>{children}</ShiftContext.Provider>;
}

export function useShift() {
  const context = useContext(ShiftContext);
  if (!context) throw new Error("useShift must be used within ShiftProvider");
  return context;
}
