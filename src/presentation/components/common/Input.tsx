import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';

interface InputProps extends TextInputProps {
  label: string;
  prefix?: string;
  errorMessage?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const Input: React.FC<InputProps> = ({
  label,
  prefix,
  errorMessage,
  containerStyle,
  onFocus,
  onBlur,
  editable = true,
  value,
  placeholder,
  ...rest
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [isFocused, setIsFocused] = useState(false);

  const hasError = Boolean(errorMessage);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputContainer,
          isFocused && styles.focused,
          hasError && styles.error,
          !editable && styles.disabled,
        ]}
      >
        {prefix && <Text style={styles.prefix}>{prefix}</Text>}

        <TextInput
          style={[styles.input, prefix ? styles.inputWithPrefix : undefined]}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          editable={editable}
          value={value}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
      </View>

      {hasError && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      marginBottom: 16,
      width: '100%',
    },
    label: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.5,
      color: colors.textMuted,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.cardElevated,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 14,
      minHeight: 48,
    },
    focused: {
      borderColor: colors.cyan,
      shadowColor: colors.cyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
    },
    error: {
      borderColor: colors.danger,
    },
    disabled: {
      opacity: 0.6,
    },
    prefix: {
      fontFamily: Typography.family.mono,
      fontSize: 16,
      fontWeight: '700',
      color: colors.cyan,
      marginRight: 8,
    },
    input: {
      flex: 1,
      fontFamily: Typography.family.body,
      fontSize: 15,
      color: colors.textPrimary,
      paddingVertical: 10,
    },
    inputWithPrefix: {
      fontFamily: Typography.family.mono,
      fontSize: 18,
      fontWeight: '700',
    },
    errorText: {
      fontFamily: Typography.family.body,
      fontSize: 11,
      color: colors.danger,
      marginTop: 4,
    },
  });
