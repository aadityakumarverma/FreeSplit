import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { ThemeColors, ThemePreference } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';
import { Button } from './Button';
import { useLocalDialog } from './DialogContext';
import { HudCard } from './HudCard';
import { StatusBadge } from './StatusBadge';
import { useAuth } from '../../../data/auth/AuthContext';
import { useGroups } from '../../../data/groups/GroupContext';
import { useExpenses } from '../../../data/expenses/ExpenseContext';
import { useSync } from '../../../data/sync/SyncContext';
import { GoogleIcon } from './GoogleIcon';
import { UserAvatar } from './UserAvatar';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const THEME_OPTIONS: Array<{
  id: ThemePreference;
  label: string;
  swatchColor: string;
}> = [
  { id: 'system', label: 'SYSTEM', swatchColor: '' },
  { id: 'dark', label: 'DARK', swatchColor: '#02060B' },
  { id: 'light', label: 'LIGHT', swatchColor: '#F4F8FC' },
  { id: 'newspaper', label: 'NEWSPAPER', swatchColor: '#F5F2EB' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    colors,
    isNewspaper,
    displayFont,
    themePreference,
    resolvedTheme,
    setThemePreference,
  } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isNewspaper, displayFont),
    [colors, isNewspaper, displayFont],
  );
  const { showDialog, dialogElement } = useLocalDialog(true);

  const {
    user,
    isAuthenticated,
    isLoading: isAuthLoading,
    signInWithGoogle,
    signOut,
  } = useAuth();
  const { groups } = useGroups();
  const { getOverallMetrics } = useExpenses();
  const { pendingCount } = useSync();

  const metrics = getOverallMetrics(groups);

  const handleSignOut = () => {
    const warning =
      pendingCount > 0
        ? `You have ${pendingCount} unsynced offline ${pendingCount === 1 ? 'entry' : 'entries'}. Signing out keeps local data on this device until you sign in again.`
        : 'Are you sure you want to sign out from FreeSplit?';
    showDialog({
      title: 'SIGN OUT',
      subtitle: 'ACCOUNT // CONFIRMATION',
      message: warning,
      tone: 'danger',
      actions: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            onClose();
          },
        },
      ],
    });
  };

  const handleSignIn = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      onClose();
    }
  };

  const displayName = isAuthenticated && user?.name ? user.name : 'Guest User';
  const displayEmail =
    isAuthenticated && user?.email
      ? user.email
      : 'Local Device Storage • Not backed up';
  const displayAvatar = isAuthenticated ? user?.avatar : 'G';

  const isPos = metrics.netBalance > 0.009;
  const isNeg = metrics.netBalance < -0.009;
  const netFormatted = isPos
    ? `+₹${metrics.netBalance.toFixed(2)}`
    : isNeg
    ? `-₹${Math.abs(metrics.netBalance).toFixed(2)}`
    : '₹0.00';
  const netColor = isPos
    ? colors.green
    : isNeg
    ? colors.danger
    : colors.textMuted;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>USER PROFILE</Text>
              <Text style={styles.subtitle}>ACCOUNT // COMMAND CENTER</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* User Info Card */}
            <HudCard elevated style={styles.userCard}>
              <View style={styles.avatarRow}>
                <UserAvatar
                  avatar={displayAvatar}
                  name={displayName}
                  size={48}
                  color={colors.cyan}
                  backgroundColor={colors.cyanSurfaceStrong}
                  borderColor={colors.cyan}
                  borderWidth={1.5}
                  style={styles.avatar}
                />
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{displayName}</Text>
                  <Text style={styles.userEmail}>{displayEmail}</Text>
                  <View style={styles.statusBadgeWrapper}>
                    {isAuthenticated ? (
                      <StatusBadge status="synced" label="VERIFIED ACCOUNT" />
                    ) : (
                      <StatusBadge status="pending" label="GUEST // LOCAL ONLY" />
                    )}
                  </View>
                </View>
              </View>
            </HudCard>

            {/* Metrics Overview */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>ACTIVE GROUPS</Text>
                <Text style={styles.metricValue}>
                  {groups.length < 10 ? `0${groups.length}` : groups.length}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>NET BALANCE</Text>
                <Text style={[styles.metricValue, { color: netColor }]}>
                  {netFormatted}
                </Text>
              </View>
            </View>

            <View style={styles.subMetricsRow}>
              <View style={styles.subMetric}>
                <Text style={styles.subMetricLabel}>YOU ARE OWED</Text>
                <Text style={[styles.subMetricValue, { color: colors.green }]}>
                  ₹{metrics.totalOwed.toFixed(2)}
                </Text>
              </View>
              <View style={styles.subMetric}>
                <Text style={styles.subMetricLabel}>YOU OWE</Text>
                <Text style={[styles.subMetricValue, { color: colors.danger }]}>
                  ₹{metrics.totalOwe.toFixed(2)}
                </Text>
              </View>
            </View>

            {/* Theme Mode Selector */}
            <View style={styles.themeSection}>
              <View style={styles.themeHeaderRow}>
                <Text style={styles.themeSectionLabel}>APPEARANCE</Text>
                <Text style={styles.themeActiveTag}>
                  {themePreference === 'system'
                    ? `AUTO (${resolvedTheme.toUpperCase()})`
                    : resolvedTheme === 'newspaper'
                    ? 'B&W PRINT'
                    : resolvedTheme.toUpperCase()}
                </Text>
              </View>
              <View style={styles.themeOptionsGrid}>
                {THEME_OPTIONS.map((option) => {
                  const selected = themePreference === option.id;
                  const dotBg =
                    option.id === 'system'
                      ? colors.cyan
                      : option.id === 'newspaper'
                      ? '#111111'
                      : option.id === 'dark'
                      ? '#00D9FF'
                      : '#0091B2';
                  return (
                    <TouchableOpacity
                      key={option.id}
                      testID={`theme-option-${option.id}`}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      activeOpacity={0.75}
                      onPress={() => {
                        setThemePreference(option.id);
                      }}
                      style={[
                        styles.themeOptionBtn,
                        selected && styles.themeOptionBtnSelected,
                      ]}
                    >
                      <View
                        style={[
                          styles.themeDot,
                          { backgroundColor: dotBg },
                          option.swatchColor
                            ? styles.themeDotSwatch
                            : undefined,
                          selected && styles.themeDotSelected,
                        ]}
                      />
                      <Text
                        style={[
                          styles.themeOptionText,
                          selected && styles.themeOptionTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* App Info */}
            <View style={styles.appInfoRow}>
              <Text style={styles.appInfoText}>
                FreeSplit v0.0.1 • Engine v2.0
              </Text>
              <Text style={styles.appInfoText}>Debt Optimization: Active</Text>
            </View>

            {/* Auth Action Button */}
            {isAuthenticated ? (
              <Button
                title="SIGN OUT"
                variant="danger"
                size="default"
                onPress={handleSignOut}
                style={styles.signOutBtn}
              />
            ) : (
              <Button
                title="SIGN IN WITH GOOGLE TO SECURE DATA"
                icon={<GoogleIcon size={16} />}
                variant="gradient"
                size="default"
                loading={isAuthLoading}
                onPress={handleSignIn}
                style={styles.signOutBtn}
              />
            )}
          </ScrollView>
        </View>
        {dialogElement}
      </View>
    </Modal>
  );
};

const createStyles = (
  colors: ThemeColors,
  isNewspaper: boolean,
  displayFont: string,
) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.backdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    modalCard: {
      width: '100%',
      maxHeight: '88%',
      backgroundColor: colors.card,
      borderRadius: isNewspaper ? 6 : 14,
      borderWidth: isNewspaper ? 1.5 : 1,
      borderColor: colors.cyanBorder,
      padding: 20,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    title: {
      fontFamily: isNewspaper ? displayFont : Typography.family.mono,
      fontSize: isNewspaper ? 17 : 14,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: isNewspaper ? 0.5 : 1.2,
    },
    subtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.cyan,
      letterSpacing: 1.2,
      marginTop: 2,
    },
    closeButton: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.subtleSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeIcon: {
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: '700',
    },
    userCard: {
      padding: 14,
      marginBottom: 14,
    },
    avatarRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatar: {
      marginRight: 14,
    },
    userInfo: {
      flex: 1,
    },
    userName: {
      fontFamily: Typography.family.body,
      fontSize: 15,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    userEmail: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    statusBadgeWrapper: {
      marginTop: 6,
      alignSelf: 'flex-start',
    },
    metricsGrid: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 10,
    },
    metricItem: {
      flex: 1,
      backgroundColor: colors.subtleSurface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 12,
    },
    metricLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      color: colors.textMuted,
      letterSpacing: 1,
      marginBottom: 4,
    },
    metricValue: {
      fontFamily: Typography.family.mono,
      fontSize: 16,
      fontWeight: '700',
      color: colors.cyan,
    },
    subMetricsRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 14,
    },
    subMetric: {
      flex: 1,
      backgroundColor: colors.subtleSurface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 10,
    },
    subMetricLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      color: colors.textMuted,
      letterSpacing: 1,
      marginBottom: 2,
    },
    subMetricValue: {
      fontFamily: Typography.family.mono,
      fontSize: 13,
      fontWeight: '700',
    },
    themeSection: {
      backgroundColor: colors.subtleSurface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 12,
      marginBottom: 14,
    },
    themeHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    themeSectionLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1.2,
      color: colors.textSecondary,
    },
    themeActiveTag: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
      color: colors.cyan,
    },
    themeOptionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    themeOptionBtn: {
      width: '48%',
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 9,
      paddingHorizontal: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      gap: 6,
    },
    themeOptionBtnSelected: {
      borderColor: colors.cyan,
      backgroundColor: colors.cyanSurface,
    },
    themeDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.textMuted,
    },
    themeDotSwatch: {
      borderColor: colors.textPrimary,
      borderWidth: 1,
    },
    themeDotSelected: {
      transform: [{ scale: 1.15 }],
    },
    themeOptionText: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.9,
      color: colors.textSecondary,
    },
    themeOptionTextSelected: {
      color: colors.cyan,
    },
    appInfoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: colors.subtleBorder,
      marginBottom: 14,
    },
    appInfoText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.textMuted,
    },
    signOutBtn: {
      width: '100%',
    },
  });
