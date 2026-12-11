import React from 'react';
import * as ReactNative from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';
import { DarkColors, LightColors, NewspaperColors } from '../src/theme/Colors';
import { STORAGE_KEYS } from '../src/data/api/apiClient';
import { AuthProvider } from '../src/data/auth/AuthContext';
import { GroupProvider } from '../src/data/groups/GroupContext';
import { ExpenseProvider } from '../src/data/expenses/ExpenseContext';
import { SyncProvider } from '../src/data/sync/SyncContext';
import { ProfileModal } from '../src/presentation/components/common/ProfileModal';

const ThemeProbe: React.FC<{ onUpdate: (val: ReturnType<typeof useTheme>) => void }> = ({
  onUpdate,
}) => {
  const theme = useTheme();
  onUpdate(theme);
  return null;
};

describe('ThemeProvider & ProfileModal theme switching', () => {
  const initialMetrics = {
    frame: { x: 0, y: 0, width: 375, height: 812 },
    insets: { top: 44, left: 0, right: 0, bottom: 34 },
  };

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  it('defines matching token keys for dark, light, and newspaper palettes', () => {
    expect(Object.keys(LightColors).sort()).toEqual(
      Object.keys(DarkColors).sort(),
    );
    expect(Object.keys(NewspaperColors).sort()).toEqual(
      Object.keys(DarkColors).sort(),
    );
    expect(DarkColors.bg).toBe('#02060B');
    expect(DarkColors.card).toBe('#07111C');
    expect(LightColors.bg).toBe('#F4F8FC');
    expect(LightColors.card).toBe('#FFFFFF');
    expect(NewspaperColors.bg).toBe('#F5F2EB');
    expect(NewspaperColors.card).toBe('#FDFBF7');
    expect(NewspaperColors.cyan).toBe('#111111');
  });

  it('follows system color scheme by default when set to system', async () => {
    const schemeSpy = jest
      .spyOn(ReactNative, 'useColorScheme')
      .mockReturnValue('light');

    let latest: ReturnType<typeof useTheme> | undefined;
    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <ThemeProvider>
          <ThemeProbe onUpdate={(t) => { latest = t; }} />
        </ThemeProvider>,
      );
    });

    expect(latest?.themePreference).toBe('system');
    expect(latest?.resolvedTheme).toBe('light');
    expect(latest?.isDark).toBe(false);
    expect(latest?.colors.bg).toBe(LightColors.bg);

    schemeSpy.mockReturnValue('dark');
    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <ThemeProvider>
          <ThemeProbe onUpdate={(t) => { latest = t; }} />
        </ThemeProvider>,
      );
    });

    expect(latest?.resolvedTheme).toBe('dark');
    expect(latest?.isDark).toBe(true);
    expect(latest?.colors.bg).toBe(DarkColors.bg);
  });

  it('allows switching between system, dark, and light themes in ProfileModal and persists choice', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');

    let latest: ReturnType<typeof useTheme> | undefined;
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={initialMetrics}>
          <ThemeProvider>
            <AuthProvider>
              <SyncProvider>
                <GroupProvider>
                  <ExpenseProvider>
                    <ThemeProbe onUpdate={(t) => { latest = t; }} />
                    <ProfileModal visible onClose={jest.fn()} />
                  </ExpenseProvider>
                </GroupProvider>
              </SyncProvider>
            </AuthProvider>
          </ThemeProvider>
        </SafeAreaProvider>,
      );
    });

    expect(latest?.themePreference).toBe('system');
    expect(latest?.resolvedTheme).toBe('dark');

    const lightBtn = renderer!.root.findByProps({ testID: 'theme-option-light' });
    await ReactTestRenderer.act(async () => {
      lightBtn.props.onPress();
    });

    expect(latest?.themePreference).toBe('light');
    expect(latest?.resolvedTheme).toBe('light');
    expect(latest?.colors.bg).toBe(LightColors.bg);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEYS.THEME_MODE,
      'light',
    );

    const darkBtn = renderer!.root.findByProps({ testID: 'theme-option-dark' });
    await ReactTestRenderer.act(async () => {
      darkBtn.props.onPress();
    });

    expect(latest?.themePreference).toBe('dark');
    expect(latest?.resolvedTheme).toBe('dark');
    expect(latest?.colors.bg).toBe(DarkColors.bg);

    const newspaperBtn = renderer!.root.findByProps({
      testID: 'theme-option-newspaper',
    });
    await ReactTestRenderer.act(async () => {
      newspaperBtn.props.onPress();
    });

    expect(latest?.themePreference).toBe('newspaper');
    expect(latest?.resolvedTheme).toBe('newspaper');
    expect(latest?.isDark).toBe(false);
    expect(latest?.isNewspaper).toBe(true);
    expect(latest?.colors.bg).toBe(NewspaperColors.bg);
    expect(latest?.colors.cyan).toBe('#111111');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEYS.THEME_MODE,
      'newspaper',
    );
  });
});
