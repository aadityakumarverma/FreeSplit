import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';

interface HudCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  highlightLine?: boolean;
}

export const HudCard: React.FC<HudCardProps> = ({
  children,
  style,
  elevated = false,
  highlightLine = true,
}) => {
  const { colors, gradients, isDark, isNewspaper } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isDark, isNewspaper),
    [colors, isDark, isNewspaper],
  );

  return (
    <View
      style={[styles.card, elevated && styles.cardElevated, style]}
    >
      {highlightLine && (
        <LinearGradient
          colors={gradients.cardTopLine as unknown as string[]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.topHighlight}
        />
      )}
      {children}
    </View>
  );
};

const createStyles = (
  colors: ThemeColors,
  isDark: boolean,
  isNewspaper: boolean,
) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderColor: isNewspaper ? colors.borderCyan : colors.border,
      borderWidth: isNewspaper ? 1.2 : 1,
      borderRadius: isNewspaper ? 6 : 16,
      padding: 20,
      position: 'relative',
      overflow: 'hidden',
      ...(!isDark &&
        !isNewspaper && {
          shadowColor: '#07111C',
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        }),
    },
    cardElevated: {
      backgroundColor: colors.cardElevated,
    },
    topHighlight: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: isNewspaper ? 2 : 1.5,
    },
  });
