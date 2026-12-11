import React, { useMemo } from 'react';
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
import { ThemeColors } from '../../theme/Colors';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/Typography';
import { HudCard } from '../components/common/HudCard';
import { Button } from '../components/common/Button';
import { TransactionRow } from '../components/cards/TransactionRow';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { useGroups } from '../../data/groups/GroupContext';
import { useExpenses } from '../../data/expenses/ExpenseContext';
import { useAuth } from '../../data/auth/AuthContext';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { EXPENSE_CATEGORIES } from '../../domain/models/Expense';
import { AppIcon } from '../components/common/AppIcon';
import { useLocalDialog } from '../components/common/DialogContext';

type RouteProps = RouteProp<RootStackParamList, 'GroupActivity'>;
type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'GroupActivity'
>;

export const GroupActivityScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { showDialog, dialogElement } = useLocalDialog();
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { groupId } = route.params;

  const { getGroupById } = useGroups();
  const { getExpensesForGroup, getSettlementsForGroup } = useExpenses();
  const { user } = useAuth();
  const currentUserId = user?.id || 'current_user';

  const group = getGroupById(groupId);

  const expenses = useMemo(
    () => (group ? getExpensesForGroup(group.id) : []),
    [group, getExpensesForGroup],
  );
  const settlements = useMemo(
    () => (group ? getSettlementsForGroup(group.id) : []),
    [group, getSettlementsForGroup],
  );

  const timelineItems = useMemo(() => {
    const list: Array<{
      id: string;
      type: 'EXPENSE' | 'SETTLEMENT';
      title: string;
      amount: number;
      currencySymbol: string;
      date: string;
      primaryText: string;
      secondaryText: string;
      userNetEffect: number;
      icon: string;
      item: any;
    }> = [];

    expenses.forEach((exp) => {
      const isPayer = exp.paidById === currentUserId;
      const userSplit = exp.splits.find((s) => s.memberId === currentUserId);
      const catInfo = EXPENSE_CATEGORIES[exp.category];

      let userNetEffect = 0;
      if (isPayer && userSplit) {
        userNetEffect = exp.amount - userSplit.amount;
      } else if (isPayer && !userSplit) {
        userNetEffect = exp.amount;
      } else if (!isPayer && userSplit) {
        userNetEffect = -userSplit.amount;
      }

      list.push({
        id: exp.id,
        type: 'EXPENSE',
        title: exp.title,
        amount: exp.amount,
        currencySymbol: exp.currencySymbol,
        date: exp.date,
        primaryText: isPayer ? 'You paid' : `${exp.paidByName} paid`,
        secondaryText: `Split: ${exp.splitType} (${exp.splits.length} members)`,
        userNetEffect,
        icon: catInfo?.icon || 'receipt',
        item: exp,
      });
    });

    settlements.forEach((stl) => {
      const isSender = stl.fromMemberId === currentUserId;
      const isReceiver = stl.toMemberId === currentUserId;

      let userNetEffect = 0;
      if (isSender) userNetEffect = -stl.amount;
      if (isReceiver) userNetEffect = stl.amount;

      list.push({
        id: stl.id,
        type: 'SETTLEMENT',
        title: 'Payment Settlement',
        amount: stl.amount,
        currencySymbol: stl.currencySymbol,
        date: stl.date,
        primaryText: `${stl.fromMemberName} paid ${stl.toMemberName}`,
        secondaryText: `Method: ${stl.paymentMethod}`,
        userNetEffect,
        icon: 'transfer',
        item: stl,
      });
    });

    list.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    return list;
  }, [expenses, settlements, currentUserId]);

  if (!group) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.notFoundTitle}>GROUP NOT FOUND</Text>
        <Text style={styles.notFoundSubtitle}>
          The requested group could not be located.
        </Text>
        <Button
          title="GO BACK"
          variant="primary"
          onPress={() => navigation.goBack()}
          style={styles.returnButton}
        />
      </View>
    );
  }

  const handleItemPress = (item: any, type: 'EXPENSE' | 'SETTLEMENT') => {
    if (type === 'EXPENSE') {
      const splitsSummary = item.splits
        .map(
          (s: any) =>
            `• ${s.memberName}: ${item.currencySymbol}${s.amount.toFixed(2)}`,
        )
        .join('\n');

      showDialog({
        title: item.title,
        subtitle: `EXPENSE // ${item.category}`,
        message: `Amount: ${item.currencySymbol}${item.amount.toFixed(2)}\nPaid by: ${item.paidByName}\nDate: ${new Date(item.date).toLocaleString()}\n\nSplit Breakdown:\n${splitsSummary}${item.notes ? `\n\nNotes: ${item.notes}` : ''}`,
        tone: 'info',
        actions: [{ text: 'Close', style: 'default' }],
      });
    } else {
      showDialog({
        title: 'SETTLEMENT DETAILS',
        subtitle: `PAYMENT // ${item.paymentMethod}`,
        message: `Transfer: ${item.fromMemberName} ➔ ${item.toMemberName}\nAmount: ${item.currencySymbol}${item.amount.toFixed(2)}\nMethod: ${item.paymentMethod}\nDate: ${new Date(item.date).toLocaleString()}${item.notes ? `\n\nNotes: ${item.notes}` : ''}`,
        tone: 'success',
        actions: [{ text: 'Close', style: 'default' }],
      });
    }
  };

  const totalCount = timelineItems.length;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>GROUP ACTIVITY</Text>
          <Text style={styles.headerSubtitle}>
            {`${group.name.toUpperCase()} // AUDIT LOG`}
          </Text>
        </View>

        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>
            {totalCount < 10 ? `0${totalCount}` : totalCount}
          </Text>
        </View>
      </View>

      <AuthSyncBanner />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 30, 40) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>TRANSACTION TIMELINE</Text>
          <Text style={styles.sectionCount}>
            {totalCount} RECORD{totalCount !== 1 ? 'S' : ''}
          </Text>
        </View>

        {timelineItems.length === 0 ? (
          <HudCard elevated style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Text style={styles.emptyIconText}>⌁</Text>
            </View>
            <Text style={styles.emptyTitle}>NO ACTIVITY LOGGED YET</Text>
            <Text style={styles.emptySubtitle}>
              Shared expenses and debt settlements recorded in this group will
              appear here.
            </Text>
            <Button
              title="+ ADD FIRST EXPENSE"
              variant="primary"
              size="default"
              onPress={() =>
                navigation.navigate('AddExpense', { groupId: group.id })
              }
              style={styles.emptyBtn}
            />
          </HudCard>
        ) : (
          <View style={styles.timelineList}>
            {timelineItems.map((act) => {
              const isOwed = act.userNetEffect >= 0;
              const formattedDate = new Date(act.date).toLocaleDateString(
                undefined,
                {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                },
              );

              return (
                <TransactionRow
                  key={act.id}
                  name={act.title}
                  amount={`${act.currencySymbol}${act.amount.toFixed(2)}`}
                  direction={isOwed ? 'owed' : 'owe'}
                  date={`${formattedDate} • ${act.primaryText}`}
                  avatar={
                    <AppIcon
                      name={act.icon}
                      size={18}
                      color={
                        act.type === 'EXPENSE' ? colors.cyan : colors.green
                      }
                    />
                  }
                  onPress={() => handleItemPress(act.item, act.type)}
                  style={styles.rowItem}
                />
              );
            })}
          </View>
        )}
      </ScrollView>
      {dialogElement}
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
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
      color: colors.danger,
      letterSpacing: 1,
      marginBottom: 8,
    },
    notFoundSubtitle: {
      fontFamily: Typography.family.body,
      fontSize: 13,
      color: colors.textSecondary,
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
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    backArrow: {
      fontFamily: Typography.family.mono,
      fontSize: 22,
      color: colors.cyan,
      lineHeight: 24,
    },
    headerInfo: {
      flex: 1,
    },
    headerTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 15,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: 1,
    },
    headerSubtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.cyan,
      letterSpacing: 1.2,
      marginTop: 2,
    },
    headerBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      backgroundColor: colors.cyanSurface,
      borderWidth: 1,
      borderColor: colors.borderCyan,
    },
    headerBadgeText: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      fontWeight: '700',
      color: colors.cyan,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 16,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1.5,
    },
    sectionCount: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      color: colors.textMuted,
      letterSpacing: 1,
    },
    emptyCard: {
      alignItems: 'center',
      paddingVertical: 32,
      paddingHorizontal: 20,
      marginTop: 10,
    },
    emptyIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    emptyIconText: {
      fontSize: 22,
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
      marginBottom: 18,
    },
    emptyBtn: {
      width: 200,
    },
    timelineList: {
      gap: 8,
    },
    rowItem: {
      marginVertical: 4,
    },
  });
