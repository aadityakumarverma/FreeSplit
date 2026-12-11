import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../theme/Colors';
import { Typography } from '../../theme/Typography';
import { HudCard } from '../components/common/HudCard';
import { Button } from '../components/common/Button';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { AppIcon } from '../components/common/AppIcon';
import { UserAvatar } from '../components/common/UserAvatar';
import { useGroups } from '../../data/groups/GroupContext';
import { useExpenses } from '../../data/expenses/ExpenseContext';
import { RootStackParamList } from '../../navigation/AppNavigator';
import {
  PaymentMethod,
  CreateSettlementDto,
} from '../../domain/models/Expense';

type RouteProps = RouteProp<RootStackParamList, 'SettleUp'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SettleUp'>;

interface PaymentOption {
  type: PaymentMethod;
  label: string;
  icon: string;
}

const PAYMENT_METHODS: PaymentOption[] = [
  { type: 'UPI', label: 'UPI / QR', icon: 'upi' },
  { type: 'CASH', label: 'Cash', icon: 'cash' },
  { type: 'BANK_TRANSFER', label: 'Bank Transfer', icon: 'bank' },
  { type: 'OTHER', label: 'Other', icon: 'card' },
];

export const SettleUpScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { groupId, prefillFromId, prefillToId, prefillAmount } =
    route.params || {};

  const { getGroupById } = useGroups();
  const { getGroupSummary, addSettlement } = useExpenses();

  const group = getGroupById(groupId);

  const summary = useMemo(() => {
    return group ? getGroupSummary(group) : null;
  }, [group, getGroupSummary]);

  const debts = useMemo(() => summary?.debts || [], [summary]);

  // Default payer & payee
  const defaultFromId = useMemo(() => {
    if (prefillFromId) return prefillFromId;
    if (debts.length > 0) return debts[0].fromMemberId;
    return group?.members[0]?.id || '';
  }, [prefillFromId, debts, group]);

  const defaultToId = useMemo(() => {
    if (prefillToId) return prefillToId;
    if (debts.length > 0) return debts[0].toMemberId;
    return (
      group?.members.find((m) => m.id !== defaultFromId)?.id ||
      group?.members[1]?.id ||
      ''
    );
  }, [prefillToId, debts, group, defaultFromId]);

  const defaultAmountStr = useMemo(() => {
    if (prefillAmount && prefillAmount > 0) {
      return prefillAmount.toFixed(2);
    }
    if (debts.length > 0) {
      return debts[0].amount.toFixed(2);
    }
    return '';
  }, [prefillAmount, debts]);

  // Form State
  const [fromMemberId, setFromMemberId] = useState<string>(defaultFromId);
  const [toMemberId, setToMemberId] = useState<string>(defaultToId);
  const [amountStr, setAmountStr] = useState<string>(defaultAmountStr);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Sync state if initial defaults resolve after mount
  useEffect(() => {
    if (!fromMemberId && defaultFromId) {
      setFromMemberId(defaultFromId);
    }
    if (!toMemberId && defaultToId) {
      setToMemberId(defaultToId);
    }
    if (!amountStr && defaultAmountStr) {
      setAmountStr(defaultAmountStr);
    }
  }, [defaultFromId, defaultToId, defaultAmountStr, fromMemberId, toMemberId, amountStr]);

  const symbol = group?.currencySymbol || '₹';
  const parsedAmount = parseFloat(amountStr) || 0;

  // Active debt matching selected pair if any
  const matchedDebt = useMemo(() => {
    return debts.find(
      (d) => d.fromMemberId === fromMemberId && d.toMemberId === toMemberId
    );
  }, [debts, fromMemberId, toMemberId]);

  const isFormValid =
    fromMemberId !== '' &&
    toMemberId !== '' &&
    fromMemberId !== toMemberId &&
    parsedAmount > 0;

  const handleApplyQuickSettle = (
    fromId: string,
    toId: string,
    amount: number
  ) => {
    setFromMemberId(fromId);
    setToMemberId(toId);
    setAmountStr(amount.toFixed(2));
    setErrorBanner(null);
  };

  const handleSave = async () => {
    if (!isFormValid || !group) {
      if (fromMemberId === toMemberId) {
        setErrorBanner('Payer and recipient cannot be the same person.');
      } else if (parsedAmount <= 0) {
        setErrorBanner('Please enter a valid payment amount.');
      } else {
        setErrorBanner('Please select both payer and recipient.');
      }
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorBanner(null);

      const fromMember = group.members.find((m) => m.id === fromMemberId);
      const toMember = group.members.find((m) => m.id === toMemberId);

      if (!fromMember || !toMember) {
        throw new Error('Selected member not found in group.');
      }

      const dto: CreateSettlementDto = {
        groupId: group.id,
        fromMemberId: fromMember.id,
        fromMemberName: fromMember.name,
        toMemberId: toMember.id,
        toMemberName: toMember.name,
        amount: parsedAmount,
        currency: group.currency,
        paymentMethod,
        notes: notes.trim() || undefined,
      };

      await addSettlement(dto);
      navigation.goBack();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to record settlement.';
      setErrorBanner(msg);
      Alert.alert('Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!group) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.notFoundTitle}>GROUP NOT FOUND</Text>
        <Text style={styles.notFoundSubtitle}>
          The specified group could not be located.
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

  const fromMember = group.members.find((m) => m.id === fromMemberId);
  const toMember = group.members.find((m) => m.id === toMemberId);

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>SETTLE UP</Text>
          <Text style={styles.headerSubtitle}>
            {`${group.name.toUpperCase()} // RECORD PAYMENT`}
          </Text>
        </View>

        <View style={styles.headerBadge}>
          <AppIcon name="transfer" size={20} color={Colors.cyan} />
        </View>
      </View>

      <AuthSyncBanner />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 100, 120) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Error Banner */}
          {errorBanner && (
            <View style={styles.errorBanner}>
              <View style={styles.errorBannerIcon}>
                <AppIcon name="warning" size={16} color={Colors.danger} />
              </View>
              <Text style={styles.errorBannerText}>{errorBanner}</Text>
            </View>
          )}

          {/* Quick Settle Suggestions */}
          {debts.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SUGGESTED SETTLEMENTS</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickDebtsRow}
              >
                {debts.map((debt, idx) => {
                  const isCurrentSelection =
                    debt.fromMemberId === fromMemberId &&
                    debt.toMemberId === toMemberId;

                  return (
                    <TouchableOpacity
                      key={`${debt.fromMemberId}_${debt.toMemberId}_${idx}`}
                      onPress={() =>
                        handleApplyQuickSettle(
                          debt.fromMemberId,
                          debt.toMemberId,
                          debt.amount
                        )
                      }
                      activeOpacity={0.75}
                      style={[
                        styles.quickDebtCard,
                        isCurrentSelection && styles.quickDebtCardSelected,
                      ]}
                    >
                      <View style={styles.quickDebtHeader}>
                        <Text style={styles.quickDebtFrom} numberOfLines={1}>
                          {debt.fromMemberName}
                        </Text>
                        <Text style={styles.quickDebtArrow}>➔</Text>
                        <Text style={styles.quickDebtTo} numberOfLines={1}>
                          {debt.toMemberName}
                        </Text>
                      </View>
                      <Text style={styles.quickDebtAmount}>
                        {symbol}
                        {debt.amount.toFixed(2)}
                      </Text>
                      <Text
                        style={[
                          styles.quickDebtActionText,
                          isCurrentSelection && styles.quickDebtActionTextActive,
                        ]}
                      >
                        {isCurrentSelection ? '✓ SELECTED' : 'TAP TO SETTLE'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Transfer Amount HUD Card */}
          <HudCard elevated style={styles.mainInputCard}>
            <Text style={styles.fieldLabel}>SETTLEMENT AMOUNT</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currencyPrefix}>{symbol}</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor="rgba(0, 217, 255, 0.3)"
                keyboardType="decimal-pad"
                value={amountStr}
                onChangeText={(val) => {
                  if (/^\d*\.?\d{0,2}$/.test(val) || val === '') {
                    setAmountStr(val);
                  }
                }}
                autoFocus
              />
            </View>

            {/* Quick full amount chip if debt matches */}
            {matchedDebt && (
              <View style={styles.matchedDebtRow}>
                <Text style={styles.matchedDebtLabel}>
                  Total balance between them: {symbol}
                  {matchedDebt.amount.toFixed(2)}
                </Text>
                <TouchableOpacity
                  onPress={() => setAmountStr(matchedDebt.amount.toFixed(2))}
                  style={styles.fullAmountBtn}
                >
                  <Text style={styles.fullAmountBtnText}>SET FULL</Text>
                </TouchableOpacity>
              </View>
            )}
          </HudCard>

          {/* Who Paid (Payer) */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>WHO PAID? (SENDER)</Text>
            <HudCard elevated style={styles.membersCard}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.membersList}
              >
                {group.members.map((m) => {
                  const isSelected = fromMemberId === m.id;
                  return (
                    <TouchableOpacity
                      key={m.id}
                      onPress={() => setFromMemberId(m.id)}
                      activeOpacity={0.75}
                      style={[
                        styles.memberChip,
                        isSelected && styles.memberChipSelected,
                      ]}
                    >
                      <UserAvatar
                        avatar={m.avatar}
                        name={m.name}
                        size={26}
                        color={isSelected ? Colors.cyan : Colors.textSecondary}
                        borderColor={
                          isSelected ? Colors.cyan : 'rgba(0, 217, 255, 0.3)'
                        }
                        backgroundColor={
                          isSelected
                            ? 'rgba(0, 217, 255, 0.18)'
                            : 'rgba(0, 217, 255, 0.08)'
                        }
                        borderWidth={1}
                        fontSize={11}
                        style={styles.avatarBoxGap}
                      />
                      <Text
                        style={[
                          styles.memberNameText,
                          isSelected && styles.memberNameTextSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {m.name}
                      </Text>
                      {isSelected && (
                        <View style={styles.badgeCheck}>
                          <Text style={styles.badgeCheckText}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </HudCard>
          </View>

          {/* Who Received (Recipient) */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>WHO RECEIVED? (RECIPIENT)</Text>
            <HudCard elevated style={styles.membersCard}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.membersList}
              >
                {group.members
                  .filter((m) => m.id !== fromMemberId)
                  .map((m) => {
                    const isSelected = toMemberId === m.id;
                    return (
                      <TouchableOpacity
                        key={m.id}
                        onPress={() => setToMemberId(m.id)}
                        activeOpacity={0.75}
                        style={[
                          styles.memberChip,
                          isSelected && styles.memberChipSelected,
                        ]}
                      >
                        <UserAvatar
                          avatar={m.avatar}
                          name={m.name}
                          size={26}
                          color={isSelected ? Colors.cyan : Colors.textSecondary}
                          borderColor={
                            isSelected ? Colors.cyan : 'rgba(0, 217, 255, 0.3)'
                          }
                          backgroundColor={
                            isSelected
                              ? 'rgba(0, 217, 255, 0.18)'
                              : 'rgba(0, 217, 255, 0.08)'
                          }
                          borderWidth={1}
                          fontSize={11}
                          style={styles.avatarBoxGap}
                        />
                        <Text
                          style={[
                            styles.memberNameText,
                            isSelected && styles.memberNameTextSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {m.name}
                        </Text>
                        {isSelected && (
                          <View style={styles.badgeCheck}>
                            <Text style={styles.badgeCheckText}>✓</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
            </HudCard>
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PAYMENT METHOD</Text>
            <View style={styles.methodsGrid}>
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method.type;
                return (
                  <TouchableOpacity
                    key={method.type}
                    onPress={() => setPaymentMethod(method.type)}
                    activeOpacity={0.75}
                    style={[
                      styles.methodChip,
                      isSelected && styles.methodChipSelected,
                    ]}
                  >
                    <View style={styles.methodIcon}>
                      <AppIcon
                        name={method.icon}
                        size={18}
                        color={isSelected ? Colors.cyan : Colors.textSecondary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.methodLabel,
                        isSelected && styles.methodLabelSelected,
                      ]}
                    >
                      {method.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Optional Reference / Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>TRANSACTION NOTES (OPTIONAL)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="e.g. Sent via Google Pay UPI reference #98765"
              placeholderTextColor={Colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={2}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <View style={styles.bottomBarSummary}>
          <Text style={styles.summaryLabel}>
            {fromMember ? fromMember.name : 'Sender'} ➔{' '}
            {toMember ? toMember.name : 'Recipient'}
          </Text>
          <Text style={styles.summaryValue}>
            {symbol}
            {parsedAmount.toFixed(2)}
          </Text>
        </View>

        <Button
          title={isSubmitting ? 'RECORDING...' : '✓ RECORD SETTLEMENT'}
          variant="gradient"
          size="lg"
          disabled={!isFormValid || isSubmitting}
          onPress={handleSave}
          style={styles.submitButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  flex: {
    flex: 1,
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
    fontFamily: Typography.family.mono,
    fontSize: 22,
    color: Colors.cyan,
    lineHeight: 24,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.cyan,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  headerBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 245, 160, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 245, 160, 0.3)',
  },
  headerBadgeText: {
    fontSize: 18,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 77, 106, 0.12)',
    borderColor: Colors.danger,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorBannerIcon: {
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBannerText: {
    flex: 1,
    fontFamily: Typography.family.body,
    fontSize: 12,
    color: Colors.danger,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  quickDebtsRow: {
    gap: 10,
    paddingVertical: 2,
  },
  quickDebtCard: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 160,
  },
  quickDebtCardSelected: {
    backgroundColor: 'rgba(0, 245, 160, 0.1)',
    borderColor: Colors.green,
  },
  quickDebtHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickDebtFrom: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
    maxWidth: 60,
  },
  quickDebtArrow: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    color: Colors.textMuted,
    marginHorizontal: 4,
  },
  quickDebtTo: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.green,
    maxWidth: 60,
  },
  quickDebtAmount: {
    fontFamily: Typography.family.mono,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.cyan,
    marginBottom: 6,
  },
  quickDebtActionText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  quickDebtActionTextActive: {
    color: Colors.green,
  },
  mainInputCard: {
    padding: 16,
    marginBottom: 18,
  },
  fieldLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencyPrefix: {
    fontFamily: Typography.family.mono,
    fontSize: 32,
    fontWeight: '700',
    color: Colors.cyan,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontFamily: Typography.family.mono,
    fontSize: 36,
    fontWeight: '700',
    color: Colors.textPrimary,
    padding: 0,
  },
  matchedDebtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 217, 255, 0.1)',
  },
  matchedDebtLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    color: Colors.textSecondary,
  },
  fullAmountBtn: {
    backgroundColor: 'rgba(0, 217, 255, 0.12)',
    borderColor: Colors.cyan,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  fullAmountBtnText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '700',
    color: Colors.cyan,
  },
  membersCard: {
    padding: 10,
  },
  membersList: {
    gap: 10,
  },
  memberChip: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 80,
    position: 'relative',
  },
  memberChipSelected: {
    backgroundColor: 'rgba(0, 245, 160, 0.12)',
    borderColor: Colors.green,
  },
  avatarBoxGap: {
    marginBottom: 6,
  },
  memberNameText: {
    fontFamily: Typography.family.body,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  memberNameTextSelected: {
    color: Colors.green,
    fontWeight: '600',
  },
  badgeCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCheckText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#000',
  },
  methodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: '48%',
    flex: 1,
  },
  methodChipSelected: {
    backgroundColor: 'rgba(0, 217, 255, 0.15)',
    borderColor: Colors.cyan,
  },
  methodIcon: {
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodLabel: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  methodLabelSelected: {
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  notesInput: {
    fontFamily: Typography.family.body,
    fontSize: 13,
    color: Colors.textPrimary,
    backgroundColor: Colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bottomBarSummary: {
    flex: 1,
  },
  summaryLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  summaryValue: {
    fontFamily: Typography.family.mono,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.cyan,
  },
  submitButton: {
    flex: 1.8,
  },
});
