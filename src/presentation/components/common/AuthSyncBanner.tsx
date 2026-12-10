import React, { useEffect, useRef, useState } from 'react';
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
  const { isOnline, isSyncing, pendingCount, failedCount, lastError, syncNow } =
    useSync();

  const [justSecured, setJustSecured] = useState(false);
  const wasAuthenticatedRef = useRef(isAuthenticated);

  useEffect(() => {
    if (!wasAuthenticatedRef.current && isAuthenticated) {
      setJustSecured(true);
      const timer = setTimeout(() => setJustSecured(false), 3500);
      return () => clearTimeout(timer);
    }
    wasAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  const handleSignIn = async () => {
    if (isAuthLoading) return;
    await signInWithGoogle();
  };

  // 1. Guest / Not Logged In
  if (!isAuthenticated) {
    return (
      <View style={[styles.banner, styles.guestBanner]}>
        <View style={styles.leftContent}>
          <View style={[styles.dot, { backgroundColor: Colors.amber }]} />
          <View style={styles.textGroup}>
            <Text style={styles.titleText} numberOfLines={1}>
              Local mode • Sign in to secure & sync data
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
              <Text style={[styles.actionBtnText, { color: Colors.cyan }]}>
                SIGN IN
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  // 2. Just secured confirmation
  if (justSecured && !isSyncing && pendingCount === 0 && !lastError) {
    return (
      <View style={[styles.banner, styles.successBanner]}>
        <View style={styles.leftContent}>
          <View style={[styles.dot, { backgroundColor: Colors.green }]} />
          <Text style={[styles.titleText, { color: Colors.green }]} numberOfLines={1}>
            Account connected • Data backed up & synced
          </Text>
        </View>
      </View>
    );
  }

  // 3. Authenticated + Syncing
  if (isSyncing) {
    return (
      <View style={[styles.banner, styles.syncingBanner]}>
        <View style={styles.leftContent}>
          <ActivityIndicator size="small" color={Colors.cyan} style={styles.spinner} />
          <Text style={[styles.titleText, { color: Colors.cyan }]} numberOfLines={1}>
            {pendingCount > 0
              ? `Syncing ${pendingCount} offline ${pendingCount === 1 ? 'entry' : 'entries'}...`
              : 'Syncing with cloud...'}
          </Text>
        </View>
      </View>
    );
  }

  // 4. Authenticated + Offline
  if (!isOnline) {
    return (
      <View style={[styles.banner, styles.offlineBanner]}>
        <View style={styles.leftContent}>
          <View style={[styles.dot, { backgroundColor: Colors.amber }]} />
          <View style={styles.textGroup}>
            <Text style={styles.titleText} numberOfLines={1}>
              {pendingCount > 0
                ? `Offline • ${pendingCount} ${pendingCount === 1 ? 'entry' : 'entries'} queued`
                : 'Offline mode • Entries will auto-sync when online'}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // 5. Authenticated + Sync Error
  if (lastError || failedCount > 0) {
    return (
      <View style={[styles.banner, styles.errorBanner]}>
        <View style={styles.leftContent}>
          <View style={[styles.dot, { backgroundColor: Colors.danger }]} />
          <View style={styles.textGroup}>
            <Text style={[styles.titleText, { color: Colors.danger }]} numberOfLines={1}>
              {failedCount > 0
                ? `${failedCount} ${failedCount === 1 ? 'entry' : 'entries'} failed to sync`
                : lastError}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => syncNow(true)}
          activeOpacity={0.75}
          style={[styles.actionBtn, styles.retryBtn]}
        >
          <Text style={[styles.actionBtnText, { color: Colors.danger }]}>RETRY</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 6. Authenticated + Online + Pending items queued
  if (pendingCount > 0) {
    return (
      <View style={[styles.banner, styles.syncingBanner]}>
        <View style={styles.leftContent}>
          <View style={[styles.dot, { backgroundColor: Colors.cyan }]} />
          <Text style={styles.titleText} numberOfLines={1}>
            {`${pendingCount} offline ${pendingCount === 1 ? 'entry' : 'entries'} ready to sync`}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => syncNow(true)}
          activeOpacity={0.75}
          style={[styles.actionBtn, styles.signInBtn]}
        >
          <Text style={[styles.actionBtnText, { color: Colors.cyan }]}>SYNC</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 7. Authenticated + Online + All Synced
  return null;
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
  offlineBanner: {
    backgroundColor: 'rgba(255, 170, 0, 0.08)',
    borderBottomColor: 'rgba(255, 170, 0, 0.25)',
  },
  syncingBanner: {
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderBottomColor: 'rgba(0, 217, 255, 0.25)',
  },
  successBanner: {
    backgroundColor: 'rgba(0, 245, 160, 0.08)',
    borderBottomColor: 'rgba(0, 245, 160, 0.28)',
  },
  errorBanner: {
    backgroundColor: 'rgba(255, 77, 109, 0.09)',
    borderBottomColor: 'rgba(255, 77, 109, 0.3)',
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
    marginRight: 8,
  },
  spinner: {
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
  retryBtn: {
    backgroundColor: 'rgba(255, 77, 109, 0.12)',
    borderColor: 'rgba(255, 77, 109, 0.45)',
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
    letterSpacing: 1,
  },
});
