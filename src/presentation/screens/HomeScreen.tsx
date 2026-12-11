import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThemeColors } from '../../theme/Colors';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/Typography';
import { TopAppBar } from '../components/common/TopAppBar';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { AppIcon } from '../components/common/AppIcon';
import { StatusBadge } from '../components/common/StatusBadge';
import { BalanceCard } from '../components/cards/BalanceCard';
import { GroupCard } from '../components/cards/GroupCard';
import { GroupIcon } from '../components/common/GroupIcon';
import { TransactionRow } from '../components/cards/TransactionRow';
import { Button } from '../components/common/Button';
import { HudCard } from '../components/common/HudCard';
import { ParticleBackground } from '../components/common/ParticleBackground';
import { ProfileModal } from '../components/common/ProfileModal';
import { NotificationsModal } from '../components/common/NotificationsModal';

import { useAuth } from '../../data/auth/AuthContext';
import { useGroups } from '../../data/groups/GroupContext';
import { useExpenses } from '../../data/expenses/ExpenseContext';
import { useSync } from '../../data/sync/SyncContext';
import { RootStackParamList } from '../../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export const HomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { user, isAuthenticated } = useAuth();
  const { isOnline } = useSync();
  const { groups, isLoading: isGroupsLoading, refreshGroups } = useGroups();
  const {
    getOverallMetrics,
    isLoading: isExpensesLoading,
    refreshExpenses,
  } = useExpenses();

  const [profileVisible, setProfileVisible] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);

  const metrics = useMemo(
    () => getOverallMetrics(groups),
    [getOverallMetrics, groups],
  );

  const groupCount = groups.length;
  const groupCountStr =
    groupCount < 10 ? `0${groupCount} TOTAL` : `${groupCount} TOTAL`;
  const statusLabel =
    groupCount > 0
      ? `SYSTEM READY // ${groupCount} GROUP${groupCount !== 1 ? 'S' : ''} ACTIVE`
      : 'SYSTEM READY // 0 GROUPS ACTIVE';

  const isPositive = metrics.netBalance > 0.009;
  const isNegative = metrics.netBalance < -0.009;
  const netBalanceFormatted = isPositive
    ? `+₹${metrics.netBalance.toFixed(2)}`
    : isNegative
    ? `-₹${Math.abs(metrics.netBalance).toFixed(2)}`
    : `₹0.00`;
  const netVariant = isPositive
    ? 'positive'
    : isNegative
    ? 'negative'
    : 'neutral';
  const netSubtitle = isPositive
    ? `You are owed ₹${metrics.totalOwed.toFixed(2)} in total across your groups.`
    : isNegative
    ? `You owe ₹${metrics.totalOwe.toFixed(2)} in total across your groups.`
    : groupCount > 0
    ? `${groupCount} active expense group${groupCount !== 1 ? 's' : ''} connected. All balances settled.`
    : 'All balances settled. No pending debts.';

  const isRefreshing = isGroupsLoading || isExpensesLoading;
  const handleRefresh = async () => {
    await Promise.all([refreshGroups(), refreshExpenses()]);
  };

  return (
    <View style={styles.container}>
      <ParticleBackground nodeCount={10} maxDistance={100} />

      <View style={[styles.topBarWrapper, { paddingTop: insets.top }]}>
        <TopAppBar
          title="FREESPLIT"
          subtitle={
            isAuthenticated && user?.email
              ? user.email.toUpperCase()
              : 'GUEST // LOCAL MODE'
          }
          avatar={isAuthenticated ? user?.avatar : undefined}
          userName={isAuthenticated ? user?.name : 'Guest'}
          avatarText={
            isAuthenticated && user?.name
              ? user.name.charAt(0).toUpperCase()
              : 'G'
          }
          onNotificationPress={() => setNotificationsVisible(true)}
          onProfilePress={() => setProfileVisible(true)}
        />
      </View>

      <AuthSyncBanner />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: Math.max(insets.bottom + 20, 32) },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.cyan}
            colors={[colors.cyan]}
          />
        }
      >
        <View style={styles.statusRow}>
          <StatusBadge
            status={isOnline ? 'online' : 'pending'}
            label={
              isOnline
                ? statusLabel
                : `OFFLINE MODE // ${groupCount} GROUP${groupCount !== 1 ? 'S' : ''} LOCAL`
            }
          />
        </View>

        <BalanceCard
          amount={netBalanceFormatted}
          label="OVERALL NET BALANCE"
          variant={netVariant}
          subtitle={netSubtitle}
          style={styles.mainBalanceCard}
        />

        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <BalanceCard
              amount={`₹${metrics.totalOwed.toFixed(2)}`}
              label="YOU ARE OWED"
              variant={metrics.totalOwed > 0 ? 'positive' : 'neutral'}
            />
          </View>
          <View style={styles.metricItem}>
            <BalanceCard
              amount={`₹${metrics.totalOwe.toFixed(2)}`}
              label="YOU OWE"
              variant={metrics.totalOwe > 0 ? 'negative' : 'neutral'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Text style={styles.sectionTitle}>ACTIVE GROUPS</Text>
              <Text style={styles.sectionCount}>{groupCountStr}</Text>
            </View>
            {groupCount > 0 && (
              <TouchableOpacity
                onPress={() => navigation.navigate('CreateGroup')}
                style={styles.headerCreateBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.headerCreateText}>+ NEW GROUP</Text>
              </TouchableOpacity>
            )}
          </View>

          {groupCount === 0 ? (
            <HudCard elevated style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIconText}>⬡</Text>
              </View>
              <Text style={styles.emptyTitle}>NO ACTIVE GROUPS</Text>
              <Text style={styles.emptySubtitle}>
                You haven't joined or created any groups yet. Create a group to
                start tracking and splitting shared expenses.
              </Text>
              <Button
                title="+ CREATE FIRST GROUP"
                variant="primary"
                size="default"
                onPress={() => navigation.navigate('CreateGroup')}
                style={styles.emptyButton}
              />
            </HudCard>
          ) : (
            <View style={styles.groupList}>
              {groups.map((group) => {
                const memberInitials = group.members.map(
                  (m) => m.avatar || m.name.charAt(0).toUpperCase(),
                );
                const summary = metrics.groupSummaries[group.id];
                const groupTotal = summary
                  ? summary.totalExpenses
                  : group.totalExpenses || 0;

                return (
                  <GroupCard
                    key={group.id}
                    name={group.name}
                    icon={<GroupIcon icon={group.icon} size={20} />}
                    members={group.members.length}
                    total={`${group.currencySymbol || '₹'}${groupTotal.toFixed(2)}`}
                    active
                    memberInitials={memberInitials}
                    onPress={() =>
                      navigation.navigate('GroupDetails', { groupId: group.id })
                    }
                  />
                );
              })}

              <Button
                title="+ CREATE ANOTHER GROUP"
                variant="ghost"
                size="default"
                onPress={() => navigation.navigate('CreateGroup')}
                style={styles.createMoreBtn}
              />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
              <Text style={styles.sectionCount}>
                {metrics.recentActivities.length < 10
                  ? `0${metrics.recentActivities.length} TRANSACTIONS`
                  : `${metrics.recentActivities.length} TRANSACTIONS`}
              </Text>
            </View>
          </View>

          {metrics.recentActivities.length === 0 ? (
            <HudCard elevated style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIconText}>⌁</Text>
              </View>
              <Text style={styles.emptyTitle}>NO ACTIVITY YET</Text>
              <Text style={styles.emptySubtitle}>
                Transactions, payments, and debt optimizations will appear here
                once expenses are added.
              </Text>
              <Button
                title="+ ADD NEW EXPENSE"
                variant="ghost"
                size="default"
                onPress={() => {
                  if (groupCount > 0) {
                    navigation.navigate('AddExpense', {
                      groupId: groups[0].id,
                    });
                  } else {
                    navigation.navigate('CreateGroup');
                  }
                }}
                style={styles.emptyButton}
              />
            </HudCard>
          ) : (
            <View style={styles.activityList}>
              {metrics.recentActivities.map((act) => {
                const isOwed = act.userNetEffect >= 0;
                const formattedDate = new Date(act.date).toLocaleDateString(
                  undefined,
                  {
                    month: 'short',
                    day: 'numeric',
                  },
                );
                return (
                  <TransactionRow
                    key={act.id}
                    name={`${act.title} (${act.groupName})`}
                    amount={`${act.currencySymbol}${Math.abs(act.amount).toFixed(2)}`}
                    direction={isOwed ? 'owed' : 'owe'}
                    date={`${formattedDate} • ${act.primaryParticipant}`}
                    avatar={
                      <AppIcon
                        name={act.type === 'EXPENSE' ? 'receipt' : 'transfer'}
                        size={18}
                        color={
                          act.type === 'EXPENSE' ? colors.cyan : colors.green
                        }
                      />
                    }
                    onPress={() =>
                      navigation.navigate('GroupDetails', {
                        groupId: act.groupId,
                      })
                    }
                  />
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <ProfileModal
        visible={profileVisible}
        onClose={() => setProfileVisible(false)}
      />

      <NotificationsModal
        visible={notificationsVisible}
        onClose={() => setNotificationsVisible(false)}
        onSelectGroup={(groupId) =>
          navigation.navigate('GroupDetails', { groupId })
        }
      />
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    topBarWrapper: {
      backgroundColor: colors.card,
    },
    scrollView: {
      flex: 1,
    },
    contentContainer: {
      padding: 16,
    },
    statusRow: {
      marginBottom: 14,
    },
    mainBalanceCard: {
      marginBottom: 12,
    },
    metricsRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 20,
    },
    metricItem: {
      flex: 1,
    },
    section: {
      marginBottom: 22,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    headerCreateBtn: {
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    headerCreateText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1,
    },
    groupList: {
      width: '100%',
    },
    createMoreBtn: {
      marginTop: 8,
    },
    sectionTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      letterSpacing: 1.5,
      color: colors.cyan,
      fontWeight: '700',
    },
    sectionCount: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.2,
      color: colors.textMuted,
    },
    emptyCard: {
      alignItems: 'center',
      paddingVertical: 24,
      paddingHorizontal: 20,
    },
    emptyIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    emptyIconText: {
      fontSize: 20,
      color: colors.cyan,
    },
    emptyTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.2,
      color: colors.textPrimary,
      marginBottom: 6,
    },
    emptySubtitle: {
      fontFamily: Typography.family.body,
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 18,
      marginBottom: 16,
    },
    emptyButton: {
      width: '100%',
    },
    activityList: {
      marginTop: 4,
    },
  });
