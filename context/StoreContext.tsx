import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Company, Store } from "@/shared/schema";

interface StoreContextValue {
  activeCompany: Company | null;
  activeStore: Store | null;
  stores: Store[];
  isLoading: boolean;
  onboardingCompleted: boolean;
  completeOnboarding: (companyData: Partial<Company>, storeData: Partial<Store>) => Promise<void>;
  switchStore: (storeId: string) => void;
  refreshStores: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
    ONBOARDING_COMPLETED: "panther_onboarding_completed",
    ACTIVE_STORE_ID: "panther_active_store_id",
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [activeStore, setActiveStore] = useState<Store | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  useEffect(() => {
    loadStoreData();
  }, []);

  const loadStoreData = async () => {
    try {
      const onboarded = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
      if (onboarded === "true") {
        setOnboardingCompleted(true);
        // TODO: Fetch from DB
        // Mock data for now
        const mockCompany: Company = {
          id: "comp_1",
          name: "Panther Store",
          vertical: "Retail",
          licenseKey: "1234-5678-9012-3456",
          licenseActive: true,
          onboardingCompleted: true,
          createdAt: new Date(),
        };
        const mockStores: Store[] = [
          { id: "store_1", companyId: "comp_1", name: "Main Store", address: "123 Bengaluru", gstNumber: "29ABCDE1234F1Z5", createdAt: new Date() },
          { id: "store_2", companyId: "comp_1", name: "Whitefield Branch", address: "456 Whitefield", gstNumber: "29ABCDE1234F1Z5", createdAt: new Date() },
        ];
        
        setActiveCompany(mockCompany);
        setStores(mockStores);
        
        const lastStoreId = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_STORE_ID);
        const currentStore = mockStores.find(s => s.id === lastStoreId) || mockStores[0];
        setActiveStore(currentStore);
      }
    } catch (e) {
      console.error("Failed to load store data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = useCallback(async (companyData: Partial<Company>, storeData: Partial<Store>) => {
    // TODO: Real DB insertion
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, "true");
    setOnboardingCompleted(true);
    await loadStoreData();
  }, []);

  const switchStore = useCallback((storeId: string) => {
    const store = stores.find(s => s.id === storeId);
    if (store) {
      setActiveStore(store);
      AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_STORE_ID, storeId);
    }
  }, [stores]);

  const refreshStores = useCallback(async () => {
    await loadStoreData();
  }, []);

  const value = useMemo(() => ({
    activeCompany,
    activeStore,
    stores,
    isLoading,
    onboardingCompleted,
    completeOnboarding,
    switchStore,
    refreshStores,
  }), [activeCompany, activeStore, stores, isLoading, onboardingCompleted, completeOnboarding, switchStore, refreshStores]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
}
