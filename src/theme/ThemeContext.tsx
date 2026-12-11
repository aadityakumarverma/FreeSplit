import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../data/api/apiClient';
import {
  GradientTokens,
  ThemeColors,
  ThemeGradients,
  ThemeId,
  ThemePalettes,
  ThemePreference,
} from './Colors';
import { Typography } from './Typography';

export interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: ThemeId;
  systemTheme: 'dark' | 'light';
  isDark: boolean;
  isNewspaper: boolean;
  displayFont: string;
  colors: ThemeColors;
  gradients: GradientTokens;
  setThemePreference: (preference: ThemePreference) => Promise<void>;
}

const VALID_PREFERENCES: ReadonlyArray<ThemePreference> = [
  'system',
  'dark',
  'light',
  'newspaper',
];

const isValidPreference = (val: string | null): val is ThemePreference =>
  Boolean(val && VALID_PREFERENCES.includes(val as ThemePreference));

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemScheme = useColorScheme();
  const systemTheme: 'dark' | 'light' =
    systemScheme === 'light' ? 'light' : 'dark';
  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>('system');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE)
      .then((stored) => {
        if (mounted && isValidPreference(stored)) {
          setThemePreferenceState(stored);
        }
      })
      .catch(() => {
        // Keep system default if storage read fails
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setThemePreference = useCallback(async (preference: ThemePreference) => {
    setThemePreferenceState(preference);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, preference);
    } catch {
      // Non-fatal persistence error; in-memory state still updates immediately
    }
  }, []);

  const resolvedTheme: ThemeId =
    themePreference === 'system' ? systemTheme : themePreference;

  const value = useMemo<ThemeContextValue>(() => {
    const isNewspaper = resolvedTheme === 'newspaper';
    return {
      themePreference,
      resolvedTheme,
      systemTheme,
      isDark: resolvedTheme === 'dark',
      isNewspaper,
      displayFont: isNewspaper
        ? Typography.family.serif
        : Typography.family.display,
      colors: ThemePalettes[resolvedTheme],
      gradients: ThemeGradients[resolvedTheme],
      setThemePreference,
    };
  }, [themePreference, resolvedTheme, systemTheme, setThemePreference]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  const systemScheme = useColorScheme();
  const fallbackTheme: 'dark' | 'light' =
    systemScheme === 'light' ? 'light' : 'dark';

  return useMemo<ThemeContextValue>(() => {
    if (ctx) {
      return ctx;
    }
    return {
      themePreference: 'system',
      resolvedTheme: fallbackTheme,
      systemTheme: fallbackTheme,
      isDark: fallbackTheme === 'dark',
      isNewspaper: false,
      displayFont: Typography.family.display,
      colors: ThemePalettes[fallbackTheme],
      gradients: ThemeGradients[fallbackTheme],
      setThemePreference: async () => {},
    };
  }, [ctx, fallbackTheme]);
}
