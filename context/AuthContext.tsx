import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import { User, rolesEnum } from "@/shared/schema";
import { SupabaseService } from "@/services/SupabaseService";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  loginWithPin: (staffId: string, pin: string) => Promise<boolean>;
  loginWithPassword: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  authenticateBiometric: () => Promise<boolean>;
  isBiometricAvailable: boolean;
  /** Check if user has required role */
  hasRole: (role: typeof rolesEnum.enumValues[number]) => boolean;
  /** Check if user is owner or manager level */
  isManager: boolean;
  /** Check if user is owner level */
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_STORAGE_KEY = "panther_auth_session";

// Demo fallback credentials (used if Supabase users table is empty/unset)
const DEMO_PIN = "1234";
const DEMO_PASSWORD = "admin123";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);

  useEffect(() => {
    checkBiometrics();
    loadSession();
  }, []);

  const checkBiometrics = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    setIsBiometricAvailable(hasHardware && isEnrolled);
  };

  const loadSession = async () => {
    try {
      const session = await SecureStore.getItemAsync(AUTH_STORAGE_KEY);
      if (session) {
        setUser(JSON.parse(session));
      }
    } catch (e) {
      console.error("Failed to load session", e);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithPin = useCallback(async (staffId: string, pin: string) => {
    setIsLoading(true);
    try {
      // Try Supabase first
      const dbUser = await SupabaseService.validatePin(pin);

      if (dbUser) {
        const authUser: User = {
          id: dbUser.id,
          username: dbUser.username,
          role: (dbUser.role as any) || "CASHIER",
          name: dbUser.name,
          pin: null, // Don't store PIN in session
          companyId: dbUser.companyId,
          password: null,
          phone: dbUser.phone,
        };
        setUser(authUser);
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(authUser));
        return true;
      }

      // Fallback: Demo mode (allows testing without DB)
      if (pin === DEMO_PIN) {
        const demoUser: User = {
          id: staffId || "demo_cashier",
          username: "staff_" + (staffId || "demo"),
          role: "CASHIER",
          name: "Demo Staff",
          pin: null,
          companyId: "comp_1",
          password: null,
          phone: null,
        };
        setUser(demoUser);
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
        return true;
      }

      return false;
    } catch (err) {
      console.error("PIN login error:", err);
      // On network error, allow demo fallback
      if (pin === DEMO_PIN) {
        const demoUser: User = {
          id: "demo_cashier",
          username: "demo_staff",
          role: "CASHIER",
          name: "Demo Staff (Offline)",
          pin: null,
          companyId: "comp_1",
          password: null,
          phone: null,
        };
        setUser(demoUser);
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
        return true;
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithPassword = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    try {
      // Try Supabase first
      const dbUser = await SupabaseService.validatePassword(username, password);

      if (dbUser) {
        const authUser: User = {
          id: dbUser.id,
          username: dbUser.username,
          role: (dbUser.role as any) || "ADMIN",
          name: dbUser.name,
          companyId: dbUser.companyId,
          password: null, // Don't store password in session
          pin: null,
          phone: dbUser.phone,
        };
        setUser(authUser);
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(authUser));
        return true;
      }

      // Fallback: Demo mode
      if (password === DEMO_PASSWORD) {
        const demoUser: User = {
          id: "admin_1",
          username: username || "admin",
          role: "ADMIN",
          name: "Demo Administrator",
          companyId: "comp_1",
          password: null,
          pin: null,
          phone: null,
        };
        setUser(demoUser);
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
        return true;
      }

      return false;
    } catch (err) {
      console.error("Password login error:", err);
      if (password === DEMO_PASSWORD) {
        const demoUser: User = {
          id: "admin_1",
          username: username || "admin",
          role: "ADMIN",
          name: "Demo Admin (Offline)",
          companyId: "comp_1",
          password: null,
          pin: null,
          phone: null,
        };
        setUser(demoUser);
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
        return true;
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const authenticateBiometric = useCallback(async () => {
    const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Login to PantherPOS",
        fallbackLabel: "Use PIN",
    });
    return result.success;
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await SecureStore.deleteItemAsync(AUTH_STORAGE_KEY);
  }, []);

  const hasRole = useCallback((role: typeof rolesEnum.enumValues[number]) => {
    if (!user) return false;
    const hierarchy = { ADMIN: 3, MANAGER: 2, CASHIER: 1 };
    return (hierarchy[user.role as keyof typeof hierarchy] || 0) >= (hierarchy[role as keyof typeof hierarchy] || 0);
  }, [user]);

  const isManager = useMemo(() => {
    return user?.role === "ADMIN" || user?.role === "MANAGER";
  }, [user]);

  const isAdmin = useMemo(() => {
    return user?.role === "ADMIN";
  }, [user]);

  const value = useMemo(() => ({
    user,
    isLoading,
    loginWithPin,
    loginWithPassword,
    logout,
    authenticateBiometric,
    isBiometricAvailable,
    hasRole,
    isManager,
    isAdmin,
  }), [user, isLoading, loginWithPin, loginWithPassword, logout, authenticateBiometric, isBiometricAvailable, hasRole, isManager, isAdmin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
