import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeContext';
import { CoverScreen } from '../presentation/screens/CoverScreen';
import { OnboardingScreen } from '../presentation/screens/OnboardingScreen';
import { HomeScreen } from '../presentation/screens/HomeScreen';
import { CreateGroupScreen } from '../presentation/screens/CreateGroupScreen';
import { GroupDetailsScreen } from '../presentation/screens/GroupDetailsScreen';
import { AddExpenseScreen } from '../presentation/screens/AddExpenseScreen';
import { SettleUpScreen } from '../presentation/screens/SettleUpScreen';
import { GroupActivityScreen } from '../presentation/screens/GroupActivityScreen';
import { GroupSettingsScreen } from '../presentation/screens/GroupSettingsScreen';

export type RootStackParamList = {
  Cover: undefined;
  Onboarding: undefined;
  Home: undefined;
  CreateGroup: undefined;
  GroupDetails: { groupId: string };
  AddExpense: { groupId: string };
  SettleUp: {
    groupId: string;
    prefillFromId?: string;
    prefillToId?: string;
    prefillAmount?: number;
  };
  GroupActivity: { groupId: string };
  GroupSettings: { groupId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      initialRouteName="Cover"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Cover"
        component={CoverScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
      <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
      <Stack.Screen name="SettleUp" component={SettleUpScreen} />
      <Stack.Screen name="GroupActivity" component={GroupActivityScreen} />
      <Stack.Screen name="GroupSettings" component={GroupSettingsScreen} />
    </Stack.Navigator>
  );
};
