import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { Colors } from './src/theme/Colors';
import { AuthProvider } from './src/data/auth/AuthContext';
import { SyncProvider } from './src/data/sync/SyncContext';
import { GroupProvider } from './src/data/groups/GroupContext';
import { ExpenseProvider } from './src/data/expenses/ExpenseContext';
import { NotificationManager } from './src/data/notifications/NotificationManager';

const FreeSplitTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.cyan,
    background: Colors.bg,
    card: Colors.card,
    text: Colors.textPrimary,
    border: Colors.border,
    notification: Colors.purple,
  },
};

function App() {
  useEffect(() => {
    StatusBar.setBarStyle('light-content', true);

    // Initialize Push Notification Listeners
    NotificationManager.setupNotificationListeners();

    return () => {
      NotificationManager.cleanupListeners();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SyncProvider>
          <GroupProvider>
            <ExpenseProvider>
              <StatusBar barStyle="light-content" />
              <NavigationContainer theme={FreeSplitTheme}>
                <AppNavigator />
              </NavigationContainer>
            </ExpenseProvider>
          </GroupProvider>
        </SyncProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
