import React, { useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ViewStyle,
  ImageStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { DarkColors, ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';

const FREESPLIT_ICON = require('../../../assets/icons/freesplit-icon.png');

export interface AppLogoProps {
  size?: number;
  showWordmark?: boolean;
  wordmark?: string;
  subtitle?: string;
  elevated?: boolean;
  showGlow?: boolean;
  layout?: 'row' | 'column';
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  wordmarkStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 44,
  showWordmark = true,
  wordmark = 'FreeSplit',
  subtitle,
  elevated = true,
  showGlow = false,
  layout = 'row',
  style,
  imageStyle,
  wordmarkStyle,
  testID = 'app-logo',
}) => {
  const { colors, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, displayFont),
    [colors, displayFont],
  );

  // Subtle rounded-2xl (16px) edge blending on standard/card sizes, scaled cleanly for compact badges
  const cornerRadius = size >= 40 ? 16 : Math.max(8, Math.round(size * 0.32));
  const wordmarkFontSize = Math.max(15, Math.round(size * 0.48));
  const isStacked = layout === 'column';

  const renderWordmark = () => {
    if (!showWordmark) {
      return null;
    }

    const isDefaultBrand = wordmark === 'FreeSplit';
    return (
      <View style={[isStacked ? styles.stackedTextWrap : styles.rowTextWrap]}>
        {isDefaultBrand ? (
          <Text
            style={[
              styles.wordmark,
              { fontSize: wordmarkFontSize },
              wordmarkStyle,
            ]}
          >
            Free<Text style={styles.wordmarkAccent}>Split</Text>
          </Text>
        ) : (
          <Text
            style={[
              styles.wordmark,
              { fontSize: wordmarkFontSize },
              wordmarkStyle,
            ]}
          >
            {wordmark}
          </Text>
        )}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    );
  };

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        isStacked ? styles.columnLayout : styles.rowLayout,
        style,
      ]}
    >
      <View
        style={[
          styles.iconWrapper,
          {
            width: size,
            height: size,
            borderRadius: cornerRadius,
          },
          elevated && styles.elevatedBlend,
          showGlow && styles.glowShadow,
        ]}
      >
        <Image
          testID={`${testID}-image`}
          source={FREESPLIT_ICON}
          resizeMode="contain"
          accessibilityRole="image"
          accessibilityLabel="FreeSplit app icon"
          style={[
            styles.image,
            {
              width: size,
              height: size,
              borderRadius: cornerRadius,
            },
            imageStyle,
          ]}
        />
      </View>
      {renderWordmark()}
    </View>
  );
};

const createStyles = (colors: ThemeColors, displayFont: string) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowLayout: {
      flexDirection: 'row',
    },
    columnLayout: {
      flexDirection: 'column',
    },
    iconWrapper: {
      overflow: 'hidden',
      // Icon PNG has a dark-navy #02060B canvas; keep that backing inside the rounded tile
      backgroundColor: DarkColors.bg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    elevatedBlend: {
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    glowShadow: {
      shadowColor: colors.cyan,
      shadowOpacity: 0.45,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 0 },
      elevation: 8,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    rowTextWrap: {
      marginLeft: 10,
    },
    stackedTextWrap: {
      marginTop: 12,
      alignItems: 'center',
    },
    wordmark: {
      fontFamily: displayFont,
      fontWeight: '800',
      letterSpacing: 0.8,
      color: colors.textPrimary,
    },
    wordmarkAccent: {
      color: colors.cyan,
    },
    subtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.4,
      color: colors.cyan,
      marginTop: 2,
      textTransform: 'uppercase',
    },
  });
