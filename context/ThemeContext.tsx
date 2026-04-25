import React, {
    createContext,
    useContext,
    useState,
    useMemo,
    useCallback,
    ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";
import { DARK, LIGHT } from "@/constants/colors";

type ColorPalette = typeof DARK;

interface ThemeContextValue {
    isDark: boolean;
    colors: ColorPalette;
    toggleTheme: () => void;
    setDark: () => void;
    setLight: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "@panther_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [isDark, setIsDark] = useState(true); // default dark

    // Load saved preference on mount
    useEffect(() => {
        AsyncStorage.getItem(STORAGE_KEY)
            .then((val) => {
                if (val === "light") setIsDark(false);
                else setIsDark(true);
            })
            .catch(() => { });
    }, []);

    const toggleTheme = useCallback(() => {
        setIsDark((prev) => {
            const next = !prev;
            AsyncStorage.setItem(STORAGE_KEY, next ? "dark" : "light").catch(() => { });
            return next;
        });
    }, []);

    const setDark = useCallback(() => {
        setIsDark(true);
        AsyncStorage.setItem(STORAGE_KEY, "dark").catch(() => { });
    }, []);

    const setLight = useCallback(() => {
        setIsDark(false);
        AsyncStorage.setItem(STORAGE_KEY, "light").catch(() => { });
    }, []);

    const value = useMemo(
        () => ({
            isDark,
            colors: isDark ? DARK : LIGHT,
            toggleTheme,
            setDark,
            setLight,
        }),
        [isDark, toggleTheme, setDark, setLight]
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
    return ctx;
}
