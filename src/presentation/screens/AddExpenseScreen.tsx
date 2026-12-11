import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThemeColors } from '../../theme/Colors';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/Typography';
import { HudCard } from '../components/common/HudCard';
import { Button } from '../components/common/Button';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { GroupIcon } from '../components/common/GroupIcon';
import { AppIcon } from '../components/common/AppIcon';
import { UserAvatar } from '../components/common/UserAvatar';
import { useLocalDialog } from '../components/common/DialogContext';
import { useGroups } from '../../data/groups/GroupContext';
import { useExpenses } from '../../data/expenses/ExpenseContext';
import { useAuth } from '../../data/auth/AuthContext';
import { RootStackParamList } from '../../navigation/AppNavigator';
import {
  ExpenseCategory,
  EXPENSE_CATEGORIES,
  SplitType,
  CreateExpenseDto,
} from '../../domain/models/Expense';
import { BalanceCalculator } from '../../domain/services/BalanceCalculator';

type RouteProps = RouteProp<RootStackParamList, 'AddExpense'>;
type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'AddExpense'
>;

const CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES) as ExpenseCategory[];

export const AddExpenseScreen: React.FC = () => {
  const { colors, isNewspaper } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { showDialog, dialogElement } = useLocalDialog();
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { groupId } = route.params;

  const { getGroupById } = useGroups();
  const { addExpense } = useExpenses();
  const { user } = useAuth();

  const group = getGroupById(groupId);

  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('FOOD');
  const [splitType, setSplitType] = useState<SplitType>(
    group?.settings?.defaultSplitType || 'EQUAL',
  );
  const [paidById, setPaidById] = useState<string>(
    group?.members[0]?.id || '',
  );
  const [participatingMemberIds, setParticipatingMemberIds] = useState<
    string[]
  >(group ? group.members.map((m) => m.id) : []);
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const symbol = group?.currencySymbol || '₹';
  const parsedAmount = parseFloat(amountStr) || 0;
  const groupMembers = useMemo(() => group?.members || [], [group]);

  const participatingMembers = useMemo(() => {
    return groupMembers.filter((m) => participatingMemberIds.includes(m.id));
  }, [groupMembers, participatingMemberIds]);

  const numericCustomInputs = useMemo(() => {
    const res: Record<string, number> = {};
    Object.keys(customValues).forEach((k) => {
      res[k] = parseFloat(customValues[k]) || 0;
    });
    return res;
  }, [customValues]);

  const calculatedSplits = useMemo(() => {
    return BalanceCalculator.calculateSplitAmounts(
      parsedAmount,
      splitType,
      participatingMembers,
      numericCustomInputs,
    );
  }, [parsedAmount, splitType, participatingMembers, numericCustomInputs]);

  const splitValidation = useMemo(() => {
    if (parsedAmount <= 0) {
      return { isValid: false, message: 'Enter a valid expense amount.' };
    }
    if (participatingMembers.length === 0) {
      return { isValid: false, message: 'Select at least one member to split.' };
    }

    if (splitType === 'EXACT') {
      const sumExact = Object.values(numericCustomInputs).reduce(
        (a, b) => a + b,
        0,
      );
      const diff = Math.round((parsedAmount - sumExact) * 100) / 100;
      if (Math.abs(diff) > 0.01) {
        return {
          isValid: false,
          message:
            diff > 0
              ? `Remaining to allocate: ${symbol}${diff.toFixed(2)}`
              : `Allocated exceeds total by: ${symbol}${Math.abs(diff).toFixed(2)}`,
        };
      }
    }

    if (splitType === 'PERCENTAGE') {
      const sumPct = Object.values(numericCustomInputs).reduce(
        (a, b) => a + b,
        0,
      );
      const diff = Math.round((100 - sumPct) * 10) / 10;
      if (Math.abs(diff) > 0.1) {
        return {
          isValid: false,
          message:
            diff > 0
              ? `Remaining percentage: ${diff.toFixed(1)}%`
              : `Total percentages exceeds 100% by: ${Math.abs(diff).toFixed(1)}%`,
        };
      }
    }

    return { isValid: true, message: null };
  }, [
    parsedAmount,
    participatingMembers.length,
    splitType,
    numericCustomInputs,
    symbol,
  ]);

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

  const isFormValid =
    title.trim().length > 0 &&
    parsedAmount > 0 &&
    participatingMembers.length > 0 &&
    splitValidation.isValid;

  const toggleMember = (memberId: string) => {
    setParticipatingMemberIds((prev) => {
      if (prev.includes(memberId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== memberId);
      } else {
        return [...prev, memberId];
      }
    });
  };

  const handleSelectAllMembers = () => {
    setParticipatingMemberIds(group.members.map((m) => m.id));
  };

  const handleCustomValueChange = (memberId: string, val: string) => {
    setCustomValues((prev) => ({
      ...prev,
      [memberId]: val,
    }));
  };

  const handleSave = async () => {
    if (!isFormValid) {
      setErrorBanner(
        splitValidation.message || 'Please fill in all required fields.',
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorBanner(null);

      const payer =
        group.members.find((m) => m.id === paidById) || group.members[0];

      const dto: CreateExpenseDto = {
        groupId: group.id,
        title: title.trim(),
        amount: parsedAmount,
        currency: group.currency,
        category,
        paidById: payer.id,
        paidByName: payer.name,
        splitType,
        splits: calculatedSplits,
        notes: notes.trim() || undefined,
      };

      await addExpense(dto);
      navigation.goBack();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save expense.';
      setErrorBanner(msg);
      showDialog({
        title: 'SAVE EXPENSE FAILED',
        subtitle: 'EXPENSE // ERROR',
        message: msg,
        tone: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          <Text style={styles.headerTitle}>ADD EXPENSE</Text>
          <Text style={styles.headerSubtitle}>
            {`${group.name.toUpperCase()} // ${group.currency}`}
          </Text>
        </View>

        <View style={styles.headerBadge}>
          <GroupIcon icon={group.icon} size={20} />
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
          {errorBanner && (
            <View style={styles.errorBanner}>
              <View style={styles.errorBannerIcon}>
                <AppIcon name="warning" size={16} color={colors.danger} />
              </View>
              <Text style={styles.errorBannerText}>{errorBanner}</Text>
            </View>
          )}

          <HudCard elevated style={styles.mainInputCard}>
            <Text style={styles.fieldLabel}>EXPENSE AMOUNT</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currencyPrefix}>{symbol}</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor={colors.cyanBorder}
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

            <View style={styles.inputDivider} />

            <Text style={styles.fieldLabel}>DESCRIPTION</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="What was this expense for? (e.g. Dinner, Fuel)"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              maxLength={60}
            />
          </HudCard>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {CATEGORY_KEYS.map((catKey) => {
                const cat = EXPENSE_CATEGORIES[catKey];
                const isSelected = category === catKey;
                return (
                  <TouchableOpacity
                    key={catKey}
                    onPress={() => setCategory(catKey)}
                    activeOpacity={0.7}
                    style={[
                      styles.categoryChip,
                      isSelected && styles.categoryChipSelected,
                    ]}
                  >
                    <View style={styles.categoryIcon}>
                      <AppIcon
                        name={cat.icon}
                        size={16}
                        color={
                          isSelected
                            ? colors.cyan
                            : isNewspaper
                            ? colors.textSecondary
                            : cat.color
                        }
                      />
                    </View>
                    <Text
                      style={[
                        styles.categoryLabel,
                        isSelected && styles.categoryLabelSelected,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PAID BY</Text>
            <HudCard elevated style={styles.payerCard}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.payerList}
              >
                {group.members.map((member) => {
                  const isSelected = paidById === member.id;
                  const isCurrentUser =
                    member.email && user?.email === member.email;

                  return (
                    <TouchableOpacity
                      key={member.id}
                      onPress={() => setPaidById(member.id)}
                      activeOpacity={0.75}
                      style={[
                        styles.payerChip,
                        isSelected && styles.payerChipSelected,
                      ]}
                    >
                      <UserAvatar
                        avatar={member.avatar}
                        name={member.name}
                        size={26}
                        color={isSelected ? colors.cyan : colors.textSecondary}
                        borderColor={
                          isSelected ? colors.cyan : colors.borderCyan
                        }
                        backgroundColor={
                          isSelected
                            ? colors.cyanSurfaceStrong
                            : colors.cyanSurface
                        }
                        borderWidth={1}
                        fontSize={11}
                        style={styles.payerAvatarGap}
                      />
                      <Text
                        style={[
                          styles.payerName,
                          isSelected && styles.payerNameSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {isCurrentUser ? 'You' : member.name}
                      </Text>
                      {isSelected && (
                        <View style={styles.checkBadge}>
                          <Text style={styles.checkBadgeText}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </HudCard>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>SPLIT METHOD</Text>
              {splitType === 'EQUAL' && (
                <TouchableOpacity onPress={handleSelectAllMembers}>
                  <Text style={styles.selectAllText}>SELECT ALL</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.splitTabs}>
              {(['EQUAL', 'EXACT', 'PERCENTAGE', 'SHARES'] as SplitType[]).map(
                (type) => {
                  const isSelected = splitType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setSplitType(type)}
                      style={[
                        styles.splitTab,
                        isSelected && styles.splitTabSelected,
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.splitTabText,
                          isSelected && styles.splitTabTextSelected,
                        ]}
                      >
                        {type === 'PERCENTAGE' ? '%' : type}
                      </Text>
                    </TouchableOpacity>
                  );
                },
              )}
            </View>

            <HudCard elevated style={styles.breakdownCard}>
              {splitValidation.message && (
                <View style={styles.splitValidationBanner}>
                  <Text style={styles.splitValidationText}>
                    {splitValidation.message}
                  </Text>
                </View>
              )}

              {group.members.map((member, index) => {
                const isParticipating = participatingMemberIds.includes(
                  member.id,
                );
                const split = calculatedSplits.find(
                  (s) => s.memberId === member.id,
                );

                return (
                  <View
                    key={member.id}
                    style={[
                      styles.splitMemberRow,
                      index === group.members.length - 1 &&
                        styles.splitMemberRowLast,
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => toggleMember(member.id)}
                      style={styles.memberLeft}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          isParticipating && styles.checkboxActive,
                        ]}
                      >
                        {isParticipating && (
                          <Text style={styles.checkboxCheck}>✓</Text>
                        )}
                      </View>
                      <UserAvatar
                        avatar={member.avatar}
                        name={member.name}
                        size={24}
                        color={colors.cyan}
                        borderColor={colors.borderCyan}
                        backgroundColor={colors.cyanSurface}
                        borderWidth={1}
                        fontSize={10}
                        style={styles.memberAvatarMiniGap}
                      />
                      <Text
                        style={[
                          styles.memberName,
                          !isParticipating && styles.memberNameInactive,
                        ]}
                        numberOfLines={1}
                      >
                        {member.name}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.memberRight}>
                      {splitType === 'EQUAL' && (
                        <Text
                          style={[
                            styles.splitAmountText,
                            !isParticipating && styles.splitAmountInactive,
                          ]}
                        >
                          {isParticipating && split
                            ? `${symbol}${split.amount.toFixed(2)}`
                            : 'EXCLUDED'}
                        </Text>
                      )}

                      {splitType === 'EXACT' && (
                        <View style={styles.customInputRow}>
                          <Text style={styles.customInputPrefix}>{symbol}</Text>
                          <TextInput
                            style={styles.customInput}
                            placeholder="0"
                            placeholderTextColor={colors.textMuted}
                            keyboardType="decimal-pad"
                            value={customValues[member.id] || ''}
                            onChangeText={(val) =>
                              handleCustomValueChange(member.id, val)
                            }
                            editable={isParticipating}
                          />
                        </View>
                      )}

                      {splitType === 'PERCENTAGE' && (
                        <View style={styles.customInputRow}>
                          <TextInput
                            style={styles.customInput}
                            placeholder="0"
                            placeholderTextColor={colors.textMuted}
                            keyboardType="decimal-pad"
                            value={customValues[member.id] || ''}
                            onChangeText={(val) =>
                              handleCustomValueChange(member.id, val)
                            }
                            editable={isParticipating}
                          />
                          <Text style={styles.customInputSuffix}>%</Text>
                          {split && (
                            <Text style={styles.resolvedMiniText}>
                              ({symbol}
                              {split.amount.toFixed(2)})
                            </Text>
                          )}
                        </View>
                      )}

                      {splitType === 'SHARES' && (
                        <View style={styles.customInputRow}>
                          <TextInput
                            style={styles.customInput}
                            placeholder="1"
                            placeholderTextColor={colors.textMuted}
                            keyboardType="number-pad"
                            value={customValues[member.id] || '1'}
                            onChangeText={(val) =>
                              handleCustomValueChange(member.id, val)
                            }
                            editable={isParticipating}
                          />
                          <Text style={styles.customInputSuffix}>share</Text>
                          {split && (
                            <Text style={styles.resolvedMiniText}>
                              ({symbol}
                              {split.amount.toFixed(2)})
                            </Text>
                          )}
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </HudCard>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>NOTES (OPTIONAL)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add extra context or payment details..."
              placeholderTextColor={colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <View style={styles.bottomBarSummary}>
          <Text style={styles.summaryLabel}>TOTAL EXPENSE</Text>
          <Text style={styles.summaryValue}>
            {symbol}
            {parsedAmount.toFixed(2)}
          </Text>
        </View>

        <Button
          title={isSubmitting ? 'SAVING...' : '+ CONFIRM EXPENSE'}
          variant="gradient"
          size="lg"
          disabled={!isFormValid || isSubmitting}
          onPress={handleSave}
          style={styles.submitButton}
        />
      </View>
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
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.cyanSurface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.borderCyan,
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
      backgroundColor: colors.dangerSurface,
      borderColor: colors.danger,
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
      color: colors.danger,
    },
    mainInputCard: {
      padding: 16,
      marginBottom: 18,
    },
    fieldLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      color: colors.cyan,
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
      color: colors.cyan,
      marginRight: 8,
    },
    amountInput: {
      flex: 1,
      fontFamily: Typography.family.mono,
      fontSize: 36,
      fontWeight: '700',
      color: colors.textPrimary,
      padding: 0,
    },
    inputDivider: {
      height: 1,
      backgroundColor: colors.subtleBorder,
      marginVertical: 14,
    },
    titleInput: {
      fontFamily: Typography.family.body,
      fontSize: 15,
      color: colors.textPrimary,
      paddingVertical: 4,
    },
    section: {
      marginBottom: 18,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    sectionTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1.5,
      marginBottom: 8,
    },
    selectAllText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1,
    },
    categoryRow: {
      gap: 8,
      paddingVertical: 2,
    },
    categoryChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    categoryChipSelected: {
      backgroundColor: colors.cyanSurfaceStrong,
      borderColor: colors.cyan,
    },
    categoryIcon: {
      marginRight: 6,
      alignItems: 'center',
      justifyContent: 'center',
    },
    categoryLabel: {
      fontFamily: Typography.family.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    categoryLabelSelected: {
      color: colors.textPrimary,
      fontWeight: '600',
    },
    payerCard: {
      padding: 10,
    },
    payerList: {
      gap: 10,
    },
    payerChip: {
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.subtleSurface,
      borderWidth: 1,
      borderColor: colors.border,
      minWidth: 80,
      position: 'relative',
    },
    payerChipSelected: {
      backgroundColor: colors.cyanSurfaceStrong,
      borderColor: colors.cyan,
    },
    payerAvatarGap: {
      marginBottom: 6,
    },
    payerName: {
      fontFamily: Typography.family.body,
      fontSize: 11,
      color: colors.textSecondary,
    },
    payerNameSelected: {
      color: colors.cyan,
      fontWeight: '600',
    },
    checkBadge: {
      position: 'absolute',
      top: 4,
      right: 4,
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: colors.cyan,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkBadgeText: {
      fontSize: 9,
      fontWeight: '900',
      color: colors.gradientButtonText,
    },
    splitTabs: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 3,
      marginBottom: 10,
    },
    splitTab: {
      flex: 1,
      paddingVertical: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 6,
    },
    splitTabSelected: {
      backgroundColor: colors.cyanSurfaceStrong,
      borderColor: colors.borderCyan,
      borderWidth: 1,
    },
    splitTabText: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      fontWeight: '700',
      color: colors.textMuted,
      letterSpacing: 0.8,
    },
    splitTabTextSelected: {
      color: colors.cyan,
    },
    breakdownCard: {
      paddingVertical: 4,
      paddingHorizontal: 14,
    },
    splitValidationBanner: {
      backgroundColor: colors.amberSurface,
      borderColor: colors.amber,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      marginVertical: 8,
    },
    splitValidationText: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      color: colors.amber,
    },
    splitMemberRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.subtleBorder,
    },
    splitMemberRowLast: {
      borderBottomWidth: 0,
    },
    memberLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    checkboxActive: {
      backgroundColor: colors.cyan,
      borderColor: colors.cyan,
    },
    checkboxCheck: {
      fontSize: 12,
      fontWeight: '900',
      color: colors.gradientButtonText,
    },
    memberAvatarMiniGap: {
      marginRight: 8,
    },
    memberName: {
      fontFamily: Typography.family.body,
      fontSize: 13,
      color: colors.textPrimary,
      flex: 1,
    },
    memberNameInactive: {
      color: colors.textMuted,
    },
    memberRight: {
      alignItems: 'flex-end',
    },
    splitAmountText: {
      fontFamily: Typography.family.mono,
      fontSize: 13,
      fontWeight: '700',
      color: colors.cyan,
    },
    splitAmountInactive: {
      color: colors.textMuted,
      fontSize: 10,
    },
    customInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    customInputPrefix: {
      fontFamily: Typography.family.mono,
      fontSize: 13,
      color: colors.cyan,
      marginRight: 4,
    },
    customInputSuffix: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      color: colors.textMuted,
      marginLeft: 4,
    },
    customInput: {
      fontFamily: Typography.family.mono,
      fontSize: 13,
      fontWeight: '700',
      color: colors.textPrimary,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
      minWidth: 60,
      textAlign: 'right',
    },
    resolvedMiniText: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      color: colors.textMuted,
      marginLeft: 6,
    },
    notesInput: {
      fontFamily: Typography.family.body,
      fontSize: 13,
      color: colors.textPrimary,
      backgroundColor: colors.card,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 10,
      textAlignVertical: 'top',
    },
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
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
      color: colors.textMuted,
      letterSpacing: 1,
    },
    summaryValue: {
      fontFamily: Typography.family.mono,
      fontSize: 18,
      fontWeight: '700',
      color: colors.cyan,
    },
    submitButton: {
      flex: 1.8,
    },
  });
