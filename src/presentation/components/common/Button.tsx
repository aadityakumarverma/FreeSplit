import React, { useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';

export type ButtonVariant =
  | 'primary'
  | 'gradient'
  | 'secondary'
  | 'ghost'
  | 'danger';
export type ButtonSize = 'sm' | 'default' | 'lg';

interface ButtonProps {
  title?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  icon,
  children,
  variant = 'primary',
  size = 'default',
  disabled = false,
  loading = false,
  onPress,
  style,
  textStyle,
}) => {
  const { colors, gradients, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const variantButtonStyles = useMemo(
    () => createVariantButtonStyles(colors),
    [colors],
  );
  const variantTextStyles = useMemo(
    () => createVariantTextStyles(colors, isDark),
    [colors, isDark],
  );

  const content = children || (
    <View style={styles.innerContentRow}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text
        style={[
          styles.baseText,
          sizeTextStyles[size],
          variantTextStyles[variant],
          disabled && variant === 'gradient' && styles.disabledGradientText,
          disabled && variant !== 'gradient' && styles.disabledText,
          textStyle,
        ]}
      >
        {title}
      </Text>
    </View>
  );

  if (variant === 'gradient') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.85}
        style={[styles.wrapper, style]}
      >
        <LinearGradient
          colors={
            disabled
              ? [colors.disabledButtonBg, colors.disabledButtonBg]
              : (gradients.primary as unknown as string[])
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.baseButton,
            sizeButtonStyles[size],
            disabled && styles.disabledGradientButton,
          ]}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.gradientButtonText}
            />
          ) : (
            content
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.baseButton,
        sizeButtonStyles[size],
        variantButtonStyles[variant],
        disabled && styles.disabledButton,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.cyan : colors.textPrimary}
        />
      ) : (
        content
      )}
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
    },
    baseButton: {
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      width: '100%',
    },
    innerContentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconContainer: {
      marginRight: 10,
    },
    baseText: {
      fontFamily: Typography.family.mono,
      fontWeight: '700',
      letterSpacing: 2.2,
      textTransform: 'uppercase',
    },
    disabledButton: {
      opacity: 0.5,
    },
    disabledGradientButton: {
      borderWidth: 1,
      borderColor: colors.border,
    },
    disabledText: {
      opacity: 0.6,
    },
    disabledGradientText: {
      color: colors.textSecondary,
    },
  });

const sizeButtonStyles = StyleSheet.create({
  sm: {
    height: 38,
    paddingHorizontal: 16,
  },
  default: {
    height: 48,
    paddingHorizontal: 20,
  },
  lg: {
    height: 52,
    paddingHorizontal: 24,
  },
});

const sizeTextStyles = StyleSheet.create({
  sm: {
    fontSize: 10,
  },
  default: {
    fontSize: 11,
  },
  lg: {
    fontSize: 12,
  },
});

const createVariantButtonStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    primary: {
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1.2,
    },
    gradient: {},
    secondary: {
      backgroundColor: colors.purpleSurface,
      borderColor: colors.purpleBorder,
      borderWidth: 1,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: colors.border,
      borderWidth: 1,
    },
    danger: {
      backgroundColor: colors.dangerSurface,
      borderColor: colors.dangerBorder,
      borderWidth: 1,
    },
  });

const createVariantTextStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    primary: {
      color: colors.cyan,
    },
    gradient: {
      color: colors.gradientButtonText,
    },
    secondary: {
      color: isDark ? '#A77BFF' : colors.purple,
    },
    ghost: {
      color: colors.textSecondary,
    },
    danger: {
      color: colors.danger,
    },
  });
