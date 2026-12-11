import React, { useEffect, useMemo } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { DialogProvider } from './src/presentation/components/common/DialogContext';
import { AuthProvider } from './src/data/auth/AuthContext';
import { SyncProvider } from './src/data/sync/SyncContext';
import { GroupProvider } from './src/data/groups/GroupContext';
import { ExpenseProvider } from './src/data/expenses/ExpenseContext';
import { NotificationManager } from './src/data/notifications/NotificationManager';

const AppContent: React.FC = () => {
  const { colors, isDark } = useTheme();

  useEffect(() => {
    StatusBar.setBarStyle(isDark ? 'light-content' : 'dark-content', true);
  }, [isDark]);

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.cyan,
        background: colors.bg,
        card: colors.card,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.purple,
      },
    };
  }, [colors, isDark]);

  return (
    <AuthProvider>
      <SyncProvider>
        <GroupProvider>
          <ExpenseProvider>
            <StatusBar
              barStyle={isDark ? 'light-content' : 'dark-content'}
            />
            <NavigationContainer theme={navigationTheme}>
              <AppNavigator />
            </NavigationContainer>
          </ExpenseProvider>
        </GroupProvider>
      </SyncProvider>
    </AuthProvider>
  );
};

function App() {
  useEffect(() => {
    // Initialize Push Notification Listeners
    NotificationManager.setupNotificationListeners();

    return () => {
      NotificationManager.cleanupListeners();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DialogProvider>
          <AppContent />
        </DialogProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
