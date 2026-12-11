import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
import { Typography } from '../../../theme/Typography';
import {
  CURRENCIES,
  CurrencyCode,
  GroupVisibility,
  PRESET_ICONS,
  SplitType,
} from '../../../domain/models/Group';
import { SelectChip } from './SelectChip';
import { ToggleRow } from './ToggleRow';
import { Button } from './Button';
import { GroupIcon } from './GroupIcon';

const CURRENCY_LIST = Object.values(CURRENCIES);

const SPLIT_METHODS: Array<{ type: SplitType; label: string }> = [
  { type: 'EQUAL', label: 'Equal' },
  { type: 'EXACT', label: 'Exact Amounts' },
  { type: 'PERCENTAGE', label: 'Percentage' },
  { type: 'SHARES', label: 'Shares' },
];

const VISIBILITY_OPTIONS: Array<{ type: GroupVisibility; label: string }> = [
  { type: 'PRIVATE', label: 'Private' },
  { type: 'INVITE_ONLY', label: 'Invite Only' },
];

interface GroupSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (val: CurrencyCode) => void;
  icon: string;
  onChangeIcon: (val: string) => void;
  defaultSplitType: SplitType;
  onChangeDefaultSplitType: (val: SplitType) => void;
  simplifyDebts: boolean;
  onChangeSimplifyDebts: (val: boolean) => void;
  membersCanAddExpenses: boolean;
  onChangeMembersCanAddExpenses: (val: boolean) => void;
  membersCanInvite: boolean;
  onChangeMembersCanInvite: (val: boolean) => void;
  visibility: GroupVisibility;
  onChangeVisibility: (val: GroupVisibility) => void;
}

export const GroupSettingsModal: React.FC<GroupSettingsModalProps> = ({
  visible,
  onClose,
  currency,
  onChangeCurrency,
  icon,
  onChangeIcon,
  defaultSplitType,
  onChangeDefaultSplitType,
  simplifyDebts,
  onChangeSimplifyDebts,
  membersCanAddExpenses,
  onChangeMembersCanAddExpenses,
  membersCanInvite,
  onChangeMembersCanInvite,
  visibility,
  onChangeVisibility,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>GROUP SETTINGS</Text>
              <Text style={styles.subtitle}>
                CURRENCY, ICON & PERMISSIONS
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            showsVerticalScrollIndicator={false}
          >
            {/* Currency Selector */}
            <View style={styles.subSection}>
              <Text style={styles.label}>CURRENCY</Text>
              <View style={styles.chipsWrap}>
                {CURRENCY_LIST.map((c) => (
                  <SelectChip
                    key={c.code}
                    label={`${c.symbol} ${c.code}`}
                    selected={currency === c.code}
                    onPress={() => onChangeCurrency(c.code)}
                  />
                ))}
              </View>
            </View>

            {/* Group Icon Selector */}
            <View style={styles.subSection}>
              <Text style={styles.label}>GROUP ICON</Text>
              <View style={styles.iconGrid}>
                {PRESET_ICONS.map((ic) => {
                  const isSelected = icon === ic;
                  return (
                    <TouchableOpacity
                      key={ic}
                      style={[
                        styles.iconOption,
                        isSelected && styles.iconOptionSelected,
                      ]}
                      onPress={() => onChangeIcon(ic)}
                      activeOpacity={0.75}
                    >
                      <GroupIcon
                        icon={ic}
                        size={22}
                        color={isSelected ? Colors.cyan : Colors.textSecondary}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Default Split Method */}
            <View style={styles.subSection}>
              <Text style={styles.label}>DEFAULT SPLIT METHOD</Text>
              <View style={styles.chipsWrap}>
                {SPLIT_METHODS.map((sm) => (
                  <SelectChip
                    key={sm.type}
                    label={sm.label}
                    selected={defaultSplitType === sm.type}
                    onPress={() => onChangeDefaultSplitType(sm.type)}
                  />
                ))}
              </View>
            </View>

            {/* Simplify Debts Toggle */}
            <ToggleRow
              title="SIMPLIFY DEBTS"
              description="Reduce the number of payments needed between members."
              value={simplifyDebts}
              onValueChange={onChangeSimplifyDebts}
            />

            {/* Members Can Add Expenses Toggle */}
            <ToggleRow
              title="MEMBERS CAN ADD EXPENSES"
              description="Allow all group members to log shared transactions."
              value={membersCanAddExpenses}
              onValueChange={onChangeMembersCanAddExpenses}
            />

            {/* Members Can Invite Toggle */}
            <ToggleRow
              title="MEMBERS CAN INVITE PEOPLE"
              description="Allow all members to send invite codes to others."
              value={membersCanInvite}
              onValueChange={onChangeMembersCanInvite}
            />

            {/* Group Visibility */}
            <View style={styles.subSection}>
              <Text style={styles.label}>GROUP VISIBILITY</Text>
              <View style={styles.chipsWrap}>
                {VISIBILITY_OPTIONS.map((vo) => (
                  <SelectChip
                    key={vo.type}
                    label={vo.label}
                    selected={visibility === vo.type}
                    onPress={() => onChangeVisibility(vo.type)}
                  />
                ))}
              </View>
            </View>
          </ScrollView>

          <Button
            title="DONE"
            variant="primary"
            size="default"
            onPress={onClose}
            style={styles.doneBtn}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 11, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.4)',
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title: {
    fontFamily: Typography.family.mono,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1.5,
  },
  subtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginTop: 2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  scrollArea: {
    marginBottom: 14,
  },
  subSection: {
    marginVertical: 8,
  },
  label: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 1.2,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.cardElevated,
    borderColor: Colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionSelected: {
    borderColor: Colors.cyan,
    backgroundColor: '#092536',
    shadowColor: Colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  doneBtn: {
    width: '100%',
  },
});
