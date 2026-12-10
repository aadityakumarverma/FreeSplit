import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
import { Typography } from '../../../theme/Typography';
import { Button } from './Button';
import { HudCard } from './HudCard';
import { StatusBadge } from './StatusBadge';
import { useAuth } from '../../../data/auth/AuthContext';
import { useGroups } from '../../../data/groups/GroupContext';
import { useExpenses } from '../../../data/expenses/ExpenseContext';
import { useSync } from '../../../data/sync/SyncContext';
import { GoogleIcon } from './GoogleIcon';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  visible,
  onClose,
}) => {
  const { user, isAuthenticated, isLoading: isAuthLoading, signInWithGoogle, signOut } =
    useAuth();
  const { groups } = useGroups();
  const { getOverallMetrics } = useExpenses();
  const { pendingCount, isOnline, isSyncing, syncNow } = useSync();

  const metrics = getOverallMetrics(groups);

  const handleSignOut = () => {
    const warning =
      pendingCount > 0
        ? `You have ${pendingCount} unsynced offline ${pendingCount === 1 ? 'entry' : 'entries'}. Signing out keeps local data on this device until you sign in again.`
        : 'Are you sure you want to sign out from FreeSplit?';
    Alert.alert('Sign Out', warning, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          onClose();
        },
      },
    ]);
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
  const displayAvatar =
    isAuthenticated && user?.avatar
      ? user.avatar.length > 2
        ? displayName.charAt(0).toUpperCase()
        : user.avatar
      : 'G';

  const isPos = metrics.netBalance > 0.009;
  const isNeg = metrics.netBalance < -0.009;
  const netFormatted = isPos
    ? `+₹${metrics.netBalance.toFixed(2)}`
    : isNeg
    ? `-₹${Math.abs(metrics.netBalance).toFixed(2)}`
    : '₹0.00';
  const netColor = isPos ? Colors.green : isNeg ? Colors.danger : Colors.textMuted;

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

          {/* User Info Card */}
          <HudCard elevated style={styles.userCard}>
            <View style={styles.avatarRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{displayAvatar}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{displayName}</Text>
                <Text style={styles.userEmail}>{displayEmail}</Text>
                <View style={styles.statusBadgeWrapper}>
                  {isAuthenticated ? (
                    <StatusBadge
                      status={pendingCount > 0 ? 'pending' : 'synced'}
                      label={
                        pendingCount > 0
                          ? `${pendingCount} PENDING SYNC`
                          : isOnline
                          ? 'VERIFIED & SYNCED'
                          : 'VERIFIED (OFFLINE)'
                      }
                    />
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
              <Text style={[styles.subMetricValue, { color: Colors.green }]}>
                ₹{metrics.totalOwed.toFixed(2)}
              </Text>
            </View>
            <View style={styles.subMetric}>
              <Text style={styles.subMetricLabel}>YOU OWE</Text>
              <Text style={[styles.subMetricValue, { color: Colors.danger }]}>
                ₹{metrics.totalOwe.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* App Info */}
          <View style={styles.appInfoRow}>
            <Text style={styles.appInfoText}>FreeSplit v0.0.1 • Engine v2.0</Text>
            <Text style={styles.appInfoText}>Debt Optimization: Active</Text>
          </View>

          {/* Auth / Sync Action Button */}
          {isAuthenticated ? (
            <View style={styles.authActionsCol}>
              {pendingCount > 0 && isOnline && (
                <Button
                  title={isSyncing ? 'SYNCING...' : `SYNC ${pendingCount} PENDING`}
                  variant="primary"
                  size="default"
                  loading={isSyncing}
                  onPress={() => syncNow(true)}
                />
              )}
              <Button
                title="SIGN OUT"
                variant="danger"
                size="default"
                onPress={handleSignOut}
                style={styles.signOutBtn}
              />
            </View>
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
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontFamily: Typography.family.mono,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1.2,
  },
  subtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.cyan,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize: 13,
    color: Colors.textSecondary,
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
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 217, 255, 0.15)',
    borderWidth: 1.5,
    borderColor: Colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontFamily: Typography.family.mono,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.cyan,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: Typography.family.body,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  userEmail: {
    fontFamily: Typography.family.mono,
    fontSize: 11,
    color: Colors.textSecondary,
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
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
  },
  metricLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  metricValue: {
    fontFamily: Typography.family.mono,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.cyan,
  },
  subMetricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  subMetric: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
  },
  subMetricLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  subMetricValue: {
    fontFamily: Typography.family.mono,
    fontSize: 13,
    fontWeight: '700',
  },
  appInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 217, 255, 0.08)',
    marginBottom: 14,
  },
  appInfoText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
  },
  signOutBtn: {
    width: '100%',
  },
  authActionsCol: {
    gap: 8,
  },
});
