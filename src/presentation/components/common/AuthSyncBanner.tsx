import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
import { Typography } from '../../../theme/Typography';
import { GoogleIcon } from './GoogleIcon';
import { useAuth } from '../../../data/auth/AuthContext';
import { useSync } from '../../../data/sync/SyncContext';

export const AuthSyncBanner: React.FC = () => {
  const { isAuthenticated, isLoading: isAuthLoading, signInWithGoogle } = useAuth();
  const { pendingCount } = useSync();

  const handleSignIn = async () => {
    if (isAuthLoading) return;
    await signInWithGoogle();
  };

  // Show login prompt only when user is in Guest / local-only mode.
  // Once authenticated, all offline/cloud syncing runs silently in the background.
  if (isAuthenticated) {
    return null;
  }

  return (
    <View style={[styles.banner, styles.guestBanner]}>
      <View style={styles.leftContent}>
        <View style={styles.dot} />
        <View style={styles.textGroup}>
          <Text style={styles.titleText} numberOfLines={1}>
            Local mode • Sign in to secure your data
          </Text>
          {pendingCount > 0 && (
            <Text style={styles.subtitleText} numberOfLines={1}>
              {`${pendingCount} local ${pendingCount === 1 ? 'entry' : 'entries'} not backed up`}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        onPress={handleSignIn}
        disabled={isAuthLoading}
        activeOpacity={0.75}
        style={[styles.actionBtn, styles.signInBtn]}
      >
        {isAuthLoading ? (
          <ActivityIndicator size="small" color={Colors.cyan} />
        ) : (
          <View style={styles.btnInner}>
            <GoogleIcon size={12} />
            <Text style={styles.actionBtnText}>SIGN IN</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 10,
  },
  guestBanner: {
    backgroundColor: 'rgba(255, 170, 0, 0.08)',
    borderBottomColor: 'rgba(255, 170, 0, 0.25)',
  },
  leftContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.amber,
    marginRight: 8,
  },
  textGroup: {
    flex: 1,
  },
  titleText: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  subtitleText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.amber,
    marginTop: 1,
    letterSpacing: 0.4,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInBtn: {
    backgroundColor: 'rgba(0, 217, 255, 0.12)',
    borderColor: 'rgba(0, 217, 255, 0.45)',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionBtnText: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1,
  },
});
