import React from 'react';
import * as ReactNative from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactTestRenderer from 'react-test-renderer';
import { ThemeProvider } from '../src/theme/ThemeContext';
import {
  DialogProvider,
  showAppDialog,
} from '../src/presentation/components/common/DialogContext';
import { ThemedDialog } from '../src/presentation/components/common/ThemedDialog';
import { DarkColors, LightColors, NewspaperColors } from '../src/theme/Colors';
import { STORAGE_KEYS } from '../src/data/api/apiClient';

describe('ThemedDialog & DialogProvider', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  it('renders custom themed dialog matching active theme colors across dark, light, and newspaper', async () => {
    const schemeSpy = jest
      .spyOn(ReactNative, 'useColorScheme')
      .mockReturnValue('light');

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ThemeProvider>
          <ThemedDialog
            visible
            title="DELETE GROUP"
            subtitle="DANGER ZONE"
            message="Confirm deletion"
            tone="danger"
            onDismiss={jest.fn()}
          />
        </ThemeProvider>,
      );
    });

    const jsonLight = JSON.stringify(renderer!.toJSON());
    expect(jsonLight).toContain(LightColors.card);
    expect(jsonLight).toContain(LightColors.textPrimary);
    expect(jsonLight).toContain('DELETE GROUP');

    await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, 'newspaper');
    schemeSpy.mockReturnValue('dark');

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ThemeProvider>
          <ThemedDialog
            visible
            title="NEWSPRINT ALERT"
            message="Monochrome modal check"
            tone="info"
            onDismiss={jest.fn()}
          />
        </ThemeProvider>,
      );
    });

    const jsonNewspaper = JSON.stringify(renderer!.toJSON());
    expect(jsonNewspaper).toContain(NewspaperColors.card);
    expect(jsonNewspaper).toContain(NewspaperColors.borderCyan);
    expect(jsonNewspaper).not.toContain(DarkColors.cyan);
  });

  it('handles imperative showAppDialog calls and action callbacks without native Alert', async () => {
    const alertSpy = jest.spyOn(ReactNative.Alert, 'alert');
    const onConfirm = jest.fn();

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ThemeProvider>
          <DialogProvider>
            <ReactNative.View />
          </DialogProvider>
        </ThemeProvider>,
      );
    });

    await ReactTestRenderer.act(async () => {
      showAppDialog({
        title: 'SIGN IN FAILED',
        message: 'Network error',
        tone: 'danger',
        actions: [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', style: 'default', onPress: onConfirm },
        ],
      });
    });

    const treeText = JSON.stringify(renderer!.toJSON());
    expect(treeText).toContain('SIGN IN FAILED');
    expect(treeText).toContain('Network error');
    expect(treeText).toContain('RETRY');
    expect(alertSpy).not.toHaveBeenCalled();

    const retryBtn = renderer!.root.findAll(
      (node) =>
        typeof node.props?.onPress === 'function' &&
        node.props?.title === 'RETRY',
    )[0];
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(renderer!.root.findAllByProps({ testID: 'themed-dialog' })).toHaveLength(0);
  });
});
