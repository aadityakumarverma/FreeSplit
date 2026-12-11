import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';
import { AppIcon, AppIconName } from './AppIcon';
import { Button, ButtonVariant } from './Button';

export type DialogTone = 'info' | 'warning' | 'danger' | 'success';

export interface DialogAction {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

export interface ThemedDialogProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  message?: string;
  tone?: DialogTone;
  actions?: DialogAction[];
  dismissible?: boolean;
  inline?: boolean;
  onDismiss: () => void;
  testID?: string;
}

const TONE_ICON_MAP: Record<DialogTone, AppIconName> = {
  info: 'bolt',
  warning: 'warning',
  danger: 'warning',
  success: 'transfer',
};

export const ThemedDialog: React.FC<ThemedDialogProps> = ({
  visible,
  title,
  subtitle,
  message,
  tone = 'info',
  actions,
  dismissible = true,
  inline = false,
  onDismiss,
  testID = 'themed-dialog',
}) => {
  const { colors, gradients, isDark, isNewspaper, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isDark, isNewspaper, displayFont, tone),
    [colors, isDark, isNewspaper, displayFont, tone],
  );

  if (!visible) {
    return null;
  }

  const resolvedActions: DialogAction[] =
    actions && actions.length > 0
      ? actions
      : [{ text: 'OK', style: 'default' }];

  const toneColor =
    tone === 'danger'
      ? colors.danger
      : tone === 'warning'
      ? colors.amber
      : tone === 'success'
      ? colors.green
      : colors.cyan;

  const mapButtonVariant = (
    actionStyle: DialogAction['style'],
    index: number,
    total: number,
  ): ButtonVariant => {
    if (actionStyle === 'destructive') return 'danger';
    if (actionStyle === 'cancel') return 'ghost';
    if (total === 1 || index === total - 1) return 'primary';
    return 'ghost';
  };

  const handleActionPress = (action: DialogAction) => {
    onDismiss();
    action.onPress?.();
  };

  const isHorizontalRow = resolvedActions.length === 2;

  const dialogBody = (
    <View testID={testID} style={styles.backdrop}>
      <View style={styles.card}>
        <LinearGradient
          colors={gradients.cardTopLine as unknown as string[]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.topAccentLine}
        />

        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.toneIconBox}>
              <AppIcon
                name={TONE_ICON_MAP[tone]}
                size={18}
                color={toneColor}
              />
            </View>
            <View style={styles.titleWrap}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? (
                <Text style={styles.subtitle}>{subtitle}</Text>
              ) : null}
            </View>
          </View>

          {dismissible && (
            <TouchableOpacity
              testID={`${testID}-close`}
              onPress={onDismiss}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {message ? (
          <ScrollView
            style={styles.messageScroll}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.message}>{message}</Text>
          </ScrollView>
        ) : null}

        <View
          style={[
            styles.actionsContainer,
            isHorizontalRow
              ? styles.actionsHorizontal
              : styles.actionsVertical,
          ]}
        >
          {resolvedActions.map((action, idx) => (
            <Button
              key={`${action.text}-${idx}`}
              title={action.text.toUpperCase()}
              variant={mapButtonVariant(
                action.style,
                idx,
                resolvedActions.length,
              )}
              size="default"
              onPress={() => handleActionPress(action)}
              style={isHorizontalRow ? styles.halfBtn : styles.fullBtn}
            />
          ))}
        </View>
      </View>
    </View>
  );

  if (inline) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.inlineOverlay]}>
        {dialogBody}
      </View>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={() => {
        if (dismissible) {
          onDismiss();
        }
      }}
    >
      {dialogBody}
    </Modal>
  );
};

const createStyles = (
  colors: ThemeColors,
  isDark: boolean,
  isNewspaper: boolean,
  displayFont: string,
  tone: DialogTone,
) => {
  const borderColor = isNewspaper
    ? colors.borderCyan
    : tone === 'danger'
    ? colors.dangerBorder
    : tone === 'warning'
    ? colors.amberBorder
    : tone === 'success'
    ? colors.greenBorder
    : colors.cyanBorder;

  const toneSurface =
    tone === 'danger'
      ? colors.dangerSurface
      : tone === 'warning'
      ? colors.amberSurface
      : tone === 'success'
      ? colors.greenSurface
      : colors.cyanSurface;

  return StyleSheet.create({
    inlineOverlay: {
      zIndex: 1000,
    },
    backdrop: {
      flex: 1,
      backgroundColor: colors.backdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: colors.card,
      borderRadius: isNewspaper ? 6 : 16,
      borderWidth: isNewspaper ? 1.5 : 1,
      borderColor,
      padding: 20,
      position: 'relative',
      overflow: 'hidden',
      ...(!isDark &&
        !isNewspaper && {
          shadowColor: '#07111C',
          shadowOpacity: 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
        }),
    },
    topAccentLine: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: isNewspaper ? 2 : 1.5,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 14,
    },
    headerLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 10,
    },
    toneIconBox: {
      width: 34,
      height: 34,
      borderRadius: isNewspaper ? 6 : 10,
      backgroundColor: toneSurface,
      borderWidth: 1,
      borderColor,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    titleWrap: {
      flex: 1,
    },
    title: {
      fontFamily: isNewspaper ? displayFont : Typography.family.mono,
      fontSize: isNewspaper ? 16 : 13,
      fontWeight: '700',
      letterSpacing: isNewspaper ? 0.4 : 1.2,
      color: colors.textPrimary,
    },
    subtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.1,
      color: colors.cyan,
      marginTop: 2,
      textTransform: 'uppercase',
    },
    closeBtn: {
      width: 28,
      height: 28,
      borderRadius: isNewspaper ? 6 : 14,
      backgroundColor: colors.subtleSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    messageScroll: {
      maxHeight: 260,
      marginBottom: 18,
    },
    message: {
      fontFamily: Typography.family.body,
      fontSize: 13,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    actionsContainer: {
      gap: 10,
    },
    actionsHorizontal: {
      flexDirection: 'row',
    },
    actionsVertical: {
      flexDirection: 'column',
    },
    halfBtn: {
      flex: 1,
    },
    fullBtn: {
      width: '100%',
    },
  });
};
