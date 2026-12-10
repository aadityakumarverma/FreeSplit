import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../theme/Colors';
import { Typography } from '../../theme/Typography';
import { HudCard } from '../components/common/HudCard';
import { BalanceCard } from '../components/cards/BalanceCard';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/StatusBadge';
import { InviteModal } from '../components/common/InviteModal';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { useGroups } from '../../data/groups/GroupContext';
import { useExpenses } from '../../data/expenses/ExpenseContext';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { InviteService } from '../../data/services/InviteService';

type RouteProps = RouteProp<RootStackParamList, 'GroupDetails'>;
type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'GroupDetails'
>;

export const GroupDetailsScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { groupId } = route.params;
  const { getGroupById } = useGroups();
  const { getGroupSummary } = useExpenses();

  const group = getGroupById(groupId);

  const summary = useMemo(() => {
    return group ? getGroupSummary(group) : null;
  }, [group, getGroupSummary]);

  const [toastMessage, setToastMessage] = useState<string | null>(
    'Group created successfully! Welcome to your new shared space.',
  );
  const [inviteModalVisible, setInviteModalVisible] = useState(false);

  const handleShare = async () => {
    if (group) {
      await InviteService.shareInvite(group.name, group.id);
    }
  };

  if (!group) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.notFoundTitle}>GROUP NOT FOUND</Text>
        <Text style={styles.notFoundSubtitle}>
          The requested group ID could not be loaded.
        </Text>
        <Button
          title="RETURN TO HOME"
          variant="primary"
          onPress={() => navigation.navigate('Home')}
          style={styles.returnButton}
        />
      </View>
    );
  }

  const symbol = group.currencySymbol || '₹';

  const userBal = summary?.userBalance || 0;
  const isPos = userBal > 0.009;
  const isNeg = userBal < -0.009;
  const netBalanceFormatted = isPos
    ? `+${symbol}${userBal.toFixed(2)}`
    : isNeg
    ? `-${symbol}${Math.abs(userBal).toFixed(2)}`
    : `${symbol}0.00`;
  const netVariant = isPos ? 'positive' : isNeg ? 'negative' : 'neutral';
  const netSubtitle = isPos
    ? 'You are owed money overall in this group.'
    : isNeg
    ? 'You owe money overall in this group.'
    : 'All expenses currently settled. No pending debt.';

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {group.name}
          </Text>
          <Text style={styles.headerSubtitle}>
            {`${group.type} // ${group.currency}`}
          </Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            onPress={handleShare}
            style={styles.headerShareBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.headerShareText}>↗ SHARE</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('GroupSettings', { groupId: group.id })
            }
            style={styles.headerSettingsBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.headerSettingsText}>⚙</Text>
          </TouchableOpacity>
        </View>
      </View>

      <AuthSyncBanner />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: Math.max(insets.bottom + 30, 40) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Toast feedback banner */}
        {toastMessage && (
          <View style={styles.toastCard}>
            <Text style={styles.toastIcon}>✓</Text>
            <Text style={styles.toastText}>{toastMessage}</Text>
            <TouchableOpacity onPress={() => setToastMessage(null)}>
              <Text style={styles.toastClose}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Group Hero Card */}
        <HudCard elevated style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroIconBox}>
              <Text style={styles.heroIcon}>{group.icon}</Text>
            </View>
            <View style={styles.heroMeta}>
              <Text style={styles.groupName}>{group.name}</Text>
              <View style={styles.badgeRow}>
                <StatusBadge status="synced" label={group.type} />
                <View style={styles.currencyBadge}>
                  <Text style={styles.currencyBadgeText}>
                    {group.currency} ({group.currencySymbol})
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {group.description ? (
            <Text style={styles.groupDescription}>{group.description}</Text>
          ) : null}

          <View style={styles.detailsDivider} />

          <View style={styles.quickStatsRow}>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>MEMBERS</Text>
              <Text style={styles.quickStatValue}>
                {group.members.length < 10
                  ? `0${group.members.length}`
                  : group.members.length}
              </Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>DEBT OPTIMIZATION</Text>
              <Text style={styles.quickStatValue}>
                {group.settings.simplifyDebts ? 'ACTIVE' : 'OFF'}
              </Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>VISIBILITY</Text>
              <Text style={styles.quickStatValue}>
                {group.settings.visibility}
              </Text>
            </View>
          </View>
        </HudCard>

        {/* Financial Overview Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>FINANCIAL OVERVIEW</Text>

          <BalanceCard
            amount={netBalanceFormatted}
            label="NET BALANCE"
            variant={netVariant}
            subtitle={netSubtitle}
            style={styles.mainBalanceCard}
          />

          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <BalanceCard
                amount={`${symbol}${(summary?.userOwed || 0).toFixed(2)}`}
                label="YOU ARE OWED"
                variant={summary && summary.userOwed > 0 ? 'positive' : 'neutral'}
              />
            </View>
            <View style={styles.metricItem}>
              <BalanceCard
                amount={`${symbol}${(summary?.userOwes || 0).toFixed(2)}`}
                label="YOU OWE"
                variant={summary && summary.userOwes > 0 ? 'negative' : 'neutral'}
              />
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <BalanceCard
                amount={`${symbol}${(summary?.totalExpenses || 0).toFixed(2)}`}
                label="TOTAL EXPENSES"
                variant="neutral"
              />
            </View>
            <View style={styles.metricItem}>
              <BalanceCard
                amount={`${symbol}${(summary?.userPaid || 0).toFixed(2)}`}
                label="YOU PAID"
                variant="neutral"
              />
            </View>
          </View>
        </View>

        {/* Primary Action */}
        <View style={styles.actionSection}>
          <Button
            title="+ ADD EXPENSE"
            variant="gradient"
            size="lg"
            onPress={() =>
              navigation.navigate('AddExpense', { groupId: group.id })
            }
            style={styles.primaryActionBtn}
          />

          {/* Secondary Actions Grid */}
          <View style={styles.actionsGrid}>
            <Button
              title="SETTLE UP"
              variant="primary"
              size="default"
              onPress={() =>
                navigation.navigate('SettleUp', { groupId: group.id })
              }
              style={styles.gridBtn}
            />
            <Button
              title="ACTIVITY"
              variant="ghost"
              size="default"
              onPress={() =>
                navigation.navigate('GroupActivity', { groupId: group.id })
              }
              style={styles.gridBtn}
            />
          </View>

          <View style={styles.actionsGrid}>
            <Button
              title="INVITE CODE"
              variant="secondary"
              size="default"
              onPress={() => setInviteModalVisible(true)}
              style={styles.gridBtn}
            />
            <Button
              title="SETTINGS"
              variant="ghost"
              size="default"
              onPress={() =>
                navigation.navigate('GroupSettings', { groupId: group.id })
              }
              style={styles.gridBtn}
            />
          </View>
        </View>

        {/* Debt Minimization / Settlement Plan (if any active debts exist) */}
        {summary && summary.debts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.membersHeaderRow}>
              <Text style={styles.sectionHeader}>
                DEBT SETTLEMENT PLAN {group.settings?.simplifyDebts ? '(OPTIMIZED)' : '(DIRECT)'}
              </Text>
            </View>
            <HudCard elevated style={styles.debtsCard}>
              {summary.debts.map((debt, index) => (
                <TouchableOpacity
                  key={`${debt.fromMemberId}_${debt.toMemberId}_${index}`}
                  onPress={() =>
                    navigation.navigate('SettleUp', {
                      groupId: group.id,
                      prefillFromId: debt.fromMemberId,
                      prefillToId: debt.toMemberId,
                      prefillAmount: debt.amount,
                    })
                  }
                  activeOpacity={0.7}
                  style={[
                    styles.debtRow,
                    index === summary.debts.length - 1 && styles.debtRowLast,
                  ]}
                >
                  <View style={styles.debtInfo}>
                    <Text style={styles.debtFrom}>{debt.fromMemberName}</Text>
                    <Text style={styles.debtArrow}> ➔ owes ➔ </Text>
                    <Text style={styles.debtTo}>{debt.toMemberName}</Text>
                  </View>
                  <View style={styles.debtRight}>
                    <Text style={styles.debtAmount}>
                      {symbol}{debt.amount.toFixed(2)}
                    </Text>
                    <View style={styles.settleMiniBadge}>
                      <Text style={styles.settleMiniBadgeText}>SETTLE ➔</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </HudCard>
          </View>
        )}

        {/* Members List Section */}
        <View style={styles.section}>
          <View style={styles.membersHeaderRow}>
            <Text style={styles.sectionHeader}>
              MEMBERS ({group.members.length})
            </Text>
            <TouchableOpacity
              onPress={() => setInviteModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.inviteLinkText}>+ INVITE</Text>
            </TouchableOpacity>
          </View>

          <HudCard elevated style={styles.membersCard}>
            {group.members.map((member, index) => {
              const isOwner = member.role === 'OWNER';
              const memBal = summary?.memberBalances[member.id] || 0;
              const isMemPos = memBal > 0.009;
              const isMemNeg = memBal < -0.009;
              const memBalFormatted = isMemPos
                ? `+${symbol}${memBal.toFixed(2)}`
                : isMemNeg
                ? `-${symbol}${Math.abs(memBal).toFixed(2)}`
                : 'SETTLED';
              const memBalColor = isMemPos
                ? Colors.green
                : isMemNeg
                ? Colors.danger
                : Colors.textMuted;

              return (
                <View
                  key={member.id}
                  style={[
                    styles.memberRow,
                    index === group.members.length - 1 && styles.memberRowLast,
                  ]}
                >
                  <View
                    style={[
                      styles.memberAvatar,
                      isOwner ? styles.avatarOwner : styles.avatarMember,
                    ]}
                  >
                    <Text
                      style={[
                        styles.memberAvatarText,
                        isOwner
                          ? styles.avatarTextOwner
                          : styles.avatarTextMember,
                      ]}
                    >
                      {member.avatar || member.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.memberInfo}>
                    <View style={styles.memberNameRow}>
                      <Text style={styles.memberName}>
                        {isOwner ? `${member.name} (YOU)` : member.name}
                      </Text>
                      <View
                        style={[
                          styles.roleBadge,
                          isOwner
                            ? styles.roleBadgeOwner
                            : styles.roleBadgeMember,
                        ]}
                      >
                        <Text
                          style={[
                            styles.roleBadgeText,
                            isOwner
                              ? styles.roleTextOwner
                              : styles.roleTextMember,
                          ]}
                        >
                          {member.role}
                        </Text>
                      </View>
                    </View>
                    {member.email ? (
                      <Text style={styles.memberEmail}>{member.email}</Text>
                    ) : null}
                  </View>

                  <Text style={[styles.memberBalance, { color: memBalColor }]}>
                    {memBalFormatted}
                  </Text>
                </View>
              );
            })}
          </HudCard>
        </View>
      </ScrollView>

      {/* Invite Modal */}
      <InviteModal
        visible={inviteModalVisible}
        onClose={() => setInviteModalVisible(false)}
        groupName={group.name}
        groupId={group.id}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.danger,
    letterSpacing: 1,
    marginBottom: 8,
  },
  notFoundSubtitle: {
    fontFamily: Typography.family.body,
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
  },
  returnButton: {
    width: 200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderColor: 'rgba(0, 217, 255, 0.25)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  backArrow: {
    color: Colors.cyan,
    fontSize: 24,
    fontWeight: '600',
    marginTop: -2,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.8,
  },
  headerSubtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.cyan,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerShareBtn: {
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderColor: 'rgba(0, 217, 255, 0.25)',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  headerShareText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1,
  },
  headerSettingsBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(0, 217, 255, 0.25)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSettingsText: {
    fontSize: 14,
    color: Colors.cyan,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 245, 160, 0.12)',
    borderColor: 'rgba(0, 245, 160, 0.4)',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  toastIcon: {
    color: Colors.green,
    fontSize: 14,
    fontWeight: '700',
    marginRight: 8,
  },
  toastText: {
    flex: 1,
    fontFamily: Typography.family.mono,
    fontSize: 10,
    color: Colors.green,
    letterSpacing: 0.5,
  },
  toastClose: {
    color: Colors.textMuted,
    fontSize: 12,
    padding: 4,
  },
  heroCard: {
    marginBottom: 16,
    padding: 16,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    borderColor: 'rgba(0, 217, 255, 0.35)',
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  heroIcon: {
    fontSize: 26,
  },
  heroMeta: {
    flex: 1,
  },
  groupName: {
    fontFamily: Typography.family.mono,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyBadge: {
    backgroundColor: 'rgba(124, 60, 255, 0.15)',
    borderColor: 'rgba(124, 60, 255, 0.35)',
    borderWidth: 0.8,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  currencyBadgeText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '600',
    color: '#A77BFF',
    letterSpacing: 0.8,
  },
  groupDescription: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  detailsDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    marginVertical: 10,
  },
  quickStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickStatItem: {
    alignItems: 'center',
  },
  quickStatLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  quickStatValue: {
    fontFamily: Typography.family.mono,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.cyan,
  },
  section: {
    marginBottom: 18,
  },
  sectionHeader: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  mainBalanceCard: {
    marginBottom: 10,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  metricItem: {
    flex: 1,
  },
  actionSection: {
    marginBottom: 20,
  },
  primaryActionBtn: {
    width: '100%',
    marginBottom: 10,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  gridBtn: {
    flex: 1,
  },
  membersHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inviteLinkText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.cyan,
    letterSpacing: 1,
    fontWeight: '700',
  },
  membersCard: {
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.06)',
  },
  memberRowLast: {
    borderBottomWidth: 0,
  },
  memberAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarOwner: {
    borderColor: 'rgba(0, 245, 160, 0.5)',
    backgroundColor: 'rgba(0, 245, 160, 0.12)',
  },
  avatarMember: {
    borderColor: 'rgba(0, 217, 255, 0.4)',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
  },
  memberAvatarText: {
    fontFamily: Typography.family.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  avatarTextOwner: {
    color: Colors.green,
  },
  avatarTextMember: {
    color: Colors.cyan,
  },
  memberInfo: {
    flex: 1,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberName: {
    fontFamily: Typography.family.body,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  roleBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    borderWidth: 0.8,
  },
  roleBadgeOwner: {
    backgroundColor: 'rgba(0, 245, 160, 0.1)',
    borderColor: 'rgba(0, 245, 160, 0.3)',
  },
  roleBadgeMember: {
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderColor: 'rgba(0, 217, 255, 0.25)',
  },
  roleBadgeText: {
    fontFamily: Typography.family.mono,
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  roleTextOwner: {
    color: Colors.green,
  },
  roleTextMember: {
    color: Colors.cyan,
  },
  memberEmail: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
    marginTop: 1,
  },
  memberBalance: {
    fontFamily: Typography.family.mono,
    fontSize: 11,
    color: Colors.cyan,
    fontWeight: '700',
  },
  debtsCard: {
    paddingVertical: 4,
    paddingHorizontal: 14,
  },
  debtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.08)',
  },
  debtRowLast: {
    borderBottomWidth: 0,
  },
  debtInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  debtFrom: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.danger,
  },
  debtArrow: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    color: Colors.textMuted,
  },
  debtTo: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.green,
  },
  debtAmount: {
    fontFamily: Typography.family.mono,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.cyan,
  },
  debtRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  settleMiniBadge: {
    backgroundColor: 'rgba(0, 245, 160, 0.12)',
    borderColor: 'rgba(0, 245, 160, 0.35)',
    borderWidth: 0.8,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  settleMiniBadgeText: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    fontWeight: '700',
    color: Colors.green,
    letterSpacing: 0.8,
  },
});
