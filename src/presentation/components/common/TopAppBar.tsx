import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';
import { AppLogo } from './AppLogo';
import { AppIcon } from './AppIcon';
import { UserAvatar } from './UserAvatar';

interface TopAppBarProps {
  title?: string;
  subtitle?: string;
  avatar?: string;
  userName?: string;
  avatarText?: string;
  showLogo?: boolean;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  title = 'FREESPLIT',
  subtitle = 'FINANCIAL // SYSTEM',
  avatar,
  userName,
  avatarText = 'G',
  showLogo = true,
  onNotificationPress,
  onProfilePress,
  style,
}) => {
  const { colors, displayFont, isNewspaper } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, displayFont, isNewspaper),
    [colors, displayFont, isNewspaper],
  );

  return (
    <View style={[styles.header, style]}>
      <View style={styles.leftSection}>
        {showLogo && (
          <AppLogo
            size={34}
            showWordmark={false}
            elevated
            style={styles.logo}
          />
        )}
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>

      <View style={styles.rightSection}>
        <TouchableOpacity
          onPress={onNotificationPress}
          activeOpacity={0.7}
          style={styles.iconButton}
        >
          <AppIcon name="bell" size={16} color={colors.cyan} />
        </TouchableOpacity>

        <TouchableOpacity onPress={onProfilePress} activeOpacity={0.7}>
          <UserAvatar
            avatar={avatar || avatarText}
            name={userName || avatarText}
            size={34}
            color={colors.cyan}
            backgroundColor={colors.purpleSurface}
            borderColor={colors.borderCyan}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (
  colors: ThemeColors,
  displayFont: string,
  isNewspaper: boolean,
) =>
  StyleSheet.create({
    header: {
      height: 60,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      backgroundColor: colors.card,
      borderBottomWidth: isNewspaper ? 1.5 : 1,
      borderBottomColor: isNewspaper ? colors.borderCyan : colors.border,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    logo: {
      marginRight: 10,
    },
    title: {
      fontFamily: displayFont,
      fontSize: 16,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: colors.textPrimary,
    },
    subtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      letterSpacing: 1.2,
      color: colors.cyan,
      marginTop: 1,
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    iconButton: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
