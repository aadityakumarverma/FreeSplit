import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/data/auth/AuthContext';
import { GroupProvider } from '../src/data/groups/GroupContext';
import { ExpenseProvider } from '../src/data/expenses/ExpenseContext';
import { CreateGroupScreen } from '../src/presentation/screens/CreateGroupScreen';
import { HomeScreen } from '../src/presentation/screens/HomeScreen';
import { GroupDetailsScreen } from '../src/presentation/screens/GroupDetailsScreen';
import { AddExpenseScreen } from '../src/presentation/screens/AddExpenseScreen';
import { SettleUpScreen } from '../src/presentation/screens/SettleUpScreen';
import { GroupActivityScreen } from '../src/presentation/screens/GroupActivityScreen';
import { GroupSettingsScreen } from '../src/presentation/screens/GroupSettingsScreen';
import { ProfileModal } from '../src/presentation/components/common/ProfileModal';
import { NotificationsModal } from '../src/presentation/components/common/NotificationsModal';

// Mock navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
      goBack: mockGoBack,
    }),
    useRoute: () => ({
      params: { groupId: 'grp_mock_test' },
    }),
  };
});

describe('Screens Rendering Tests', () => {
  const initialMetrics = {
    frame: { x: 0, y: 0, width: 375, height: 812 },
    insets: { top: 44, left: 0, right: 0, bottom: 34 },
  };

  it('renders HomeScreen correctly with GroupProvider and ExpenseProvider', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <HomeScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
    const json = renderer?.toJSON();
    expect(json).toBeDefined();
  });

  it('renders CreateGroupScreen correctly with all form fields', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <CreateGroupScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
    const tree = renderer?.toTree();
    expect(tree).toBeDefined();
  });

  it('renders GroupDetailsScreen correctly with mock parameters', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <GroupDetailsScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
  });

  it('renders AddExpenseScreen correctly with mock parameters', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <AddExpenseScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
  });

  it('renders SettleUpScreen correctly with mock parameters', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <SettleUpScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
  });

  it('renders GroupActivityScreen correctly', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <GroupActivityScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
  });

  it('renders GroupSettingsScreen correctly', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <NavigationContainer>
                  <GroupSettingsScreen />
                </NavigationContainer>
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
  });

  it('renders ProfileModal and NotificationsModal correctly', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <AuthProvider>
            <GroupProvider>
              <ExpenseProvider>
                <ProfileModal visible={true} onClose={() => {}} />
                <NotificationsModal visible={true} onClose={() => {}} />
              </ExpenseProvider>
            </GroupProvider>
          </AuthProvider>
        </SafeAreaProvider>
      );
    });
    expect(renderer).toBeDefined();
  });
});
