import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../theme/Colors';
import { Typography } from '../../theme/Typography';
import { HudCard } from '../components/common/HudCard';
import { Button } from '../components/common/Button';
import { SelectChip } from '../components/common/SelectChip';
import { ToggleRow } from '../components/common/ToggleRow';
import { MemberPickerModal } from '../components/common/MemberPickerModal';
import { InviteModal } from '../components/common/InviteModal';
import { CurrencyPickerModal } from '../components/common/CurrencyPickerModal';
import {
  GROUP_TYPES,
  PRESET_ICONS,
  CURRENCIES,
  SplitType,
  GroupVisibility,
} from '../../domain/models/Group';
import { useCreateGroup } from '../hooks/useCreateGroup';
import { RootStackParamList } from '../../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'CreateGroup'
>;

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

export const CreateGroupScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();

  const {
    name,
    setName,
    nameTouched,
    setNameTouched,
    nameError,
    description,
    setDescription,
    descriptionCharCount,
    type,
    setType,
    currency,
    setCurrency,
    icon,
    setIcon,
    members,
    removeMember,
    toggleMember,
    defaultSplitType,
    setDefaultSplitType,
    simplifyDebts,
    setSimplifyDebts,
    membersCanAddExpenses,
    setMembersCanAddExpenses,
    membersCanInvite,
    setMembersCanInvite,
    visibility,
    setVisibility,
    isValid,
    isSubmitting,
    submitError,
    submitGroup,
  } = useCreateGroup();

  // Modals
  const [memberModalVisible, setMemberModalVisible] = useState(false);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);

  const selectedCurrencyInfo = CURRENCIES[currency];

  const handleCreate = async () => {
    const created = await submitGroup();
    if (created) {
      // Navigate to Group Details screen
      navigation.navigate('GroupDetails', { groupId: created.id });
    }
  };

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
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>CREATE GROUP</Text>
          <Text style={styles.headerSubtitle}>
            SET UP YOUR SHARED EXPENSE SPACE
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 40, 60) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Error Banner */}
          {submitError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerIcon}>⚠️</Text>
              <Text style={styles.errorBannerText}>{submitError}</Text>
            </View>
          )}

          {/* Section: Basic Details Card */}
          <HudCard elevated style={styles.sectionCard}>
            {/* A. Group Name */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>GROUP NAME *</Text>
                <Text style={styles.requiredIndicator}>REQUIRED</Text>
              </View>
              <View
                style={[
                  styles.inputBox,
                  nameTouched && nameError ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Goa Trip"
                  placeholderTextColor={Colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  onBlur={() => setNameTouched(true)}
                  maxLength={50}
                  autoCorrect={false}
                />
              </View>
              {nameTouched && nameError && (
                <Text style={styles.inlineError}>{nameError}</Text>
              )}
            </View>

            {/* B. Group Description */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>DESCRIPTION (OPTIONAL)</Text>
                <Text style={styles.charCounter}>
                  {descriptionCharCount}/150
                </Text>
              </View>
              <View style={[styles.inputBox, styles.multilineBox]}>
                <TextInput
                  style={[styles.textInput, styles.multilineInput]}
                  placeholder="What is this group for? (e.g. Apartment Expenses, Road Trip)"
                  placeholderTextColor={Colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={150}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>

            {/* C. Group Type */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>GROUP TYPE</Text>
              <View style={styles.chipsWrap}>
                {GROUP_TYPES.map(gt => (
                  <SelectChip
                    key={gt.type}
                    label={gt.label}
                    icon={gt.icon}
                    selected={type === gt.type}
                    onPress={() => setType(gt.type)}
                  />
                ))}
              </View>
            </View>

            {/* D. Currency Selector */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>CURRENCY</Text>
              <TouchableOpacity
                style={styles.currencyCard}
                onPress={() => setCurrencyModalVisible(true)}
                activeOpacity={0.75}
              >
                <View style={styles.currencyLeft}>
                  <View style={styles.currencySymbolBox}>
                    <Text style={styles.currencySymbol}>
                      {selectedCurrencyInfo.symbol}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.currencyCode}>
                      {selectedCurrencyInfo.code}
                    </Text>
                    <Text style={styles.currencyName}>
                      {selectedCurrencyInfo.name}
                    </Text>
                  </View>
                </View>
                <View style={styles.currencyChangeBtn}>
                  <Text style={styles.currencyChangeText}>CHANGE ▾</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* E. Group Icon */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>GROUP ICON</Text>
              <View style={styles.iconGrid}>
                {PRESET_ICONS.map(ic => {
                  const isSelected = icon === ic;
                  return (
                    <TouchableOpacity
                      key={ic}
                      style={[
                        styles.iconOption,
                        isSelected && styles.iconOptionSelected,
                      ]}
                      onPress={() => setIcon(ic)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.iconText}>{ic}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </HudCard>

          {/* Section: Group Members */}
          <HudCard elevated style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>GROUP MEMBERS</Text>
                <Text style={styles.sectionSubtitle}>
                  {members.length} MEMBER{members.length !== 1 ? 'S' : ''} IN
                  GROUP
                </Text>
              </View>
            </View>

            {/* Member List */}
            <View style={styles.membersContainer}>
              {members.map(member => {
                const isOwner = member.role === 'OWNER';
                return (
                  <View key={member.id} style={styles.memberRow}>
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
                          {isOwner ? 'YOU' : member.name}
                        </Text>
                        {isOwner && (
                          <View style={styles.ownerBadge}>
                            <Text style={styles.ownerBadgeText}>OWNER</Text>
                          </View>
                        )}
                      </View>
                      {member.email ? (
                        <Text style={styles.memberEmail}>{member.email}</Text>
                      ) : null}
                    </View>

                    {!isOwner && (
                      <TouchableOpacity
                        onPress={() => removeMember(member.id)}
                        style={styles.removeMemberBtn}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.removeMemberText}>✕</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Member Action Buttons */}
            <View style={styles.memberActionsRow}>
              <Button
                title="+ ADD MEMBERS"
                variant="primary"
                size="sm"
                onPress={() => setMemberModalVisible(true)}
                style={styles.memberActionButton}
              />
              <Button
                title="+ INVITE PEOPLE"
                variant="secondary"
                size="sm"
                onPress={() => setInviteModalVisible(true)}
                style={styles.memberActionButton}
              />
            </View>
          </HudCard>

          {/* Section: Group Settings */}
          <HudCard elevated style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>GROUP SETTINGS</Text>
                <Text style={styles.sectionSubtitle}>
                  DEFAULT SPLIT & PERMISSIONS
                </Text>
              </View>
            </View>

            {/* Default Split Method */}
            <View style={styles.settingsSubSection}>
              <Text style={styles.settingsLabel}>DEFAULT SPLIT METHOD</Text>
              <View style={styles.chipsWrap}>
                {SPLIT_METHODS.map(sm => (
                  <SelectChip
                    key={sm.type}
                    label={sm.label}
                    selected={defaultSplitType === sm.type}
                    onPress={() => setDefaultSplitType(sm.type)}
                  />
                ))}
              </View>
            </View>

            {/* Simplify Debts Toggle */}
            <ToggleRow
              title="SIMPLIFY DEBTS"
              description="Reduce the number of payments needed between members."
              value={simplifyDebts}
              onValueChange={setSimplifyDebts}
            />

            {/* Members Can Add Expenses Toggle */}
            <ToggleRow
              title="MEMBERS CAN ADD EXPENSES"
              description="Allow all group members to log shared transactions."
              value={membersCanAddExpenses}
              onValueChange={setMembersCanAddExpenses}
            />

            {/* Members Can Invite Toggle */}
            <ToggleRow
              title="MEMBERS CAN INVITE PEOPLE"
              description="Allow all members to send invite codes to others."
              value={membersCanInvite}
              onValueChange={setMembersCanInvite}
            />

            {/* Group Visibility */}
            <View style={styles.settingsSubSection}>
              <Text style={styles.settingsLabel}>GROUP VISIBILITY</Text>
              <View style={styles.chipsWrap}>
                {VISIBILITY_OPTIONS.map(vo => (
                  <SelectChip
                    key={vo.type}
                    label={vo.label}
                    selected={visibility === vo.type}
                    onPress={() => setVisibility(vo.type)}
                  />
                ))}
              </View>
            </View>
          </HudCard>

          {/* Submit Button */}
          <View style={styles.submitContainer}>
            <Button
              title="+ CREATE GROUP"
              variant="gradient"
              size="lg"
              disabled={!isValid || isSubmitting}
              loading={isSubmitting}
              onPress={handleCreate}
              style={styles.createButton}
            />
            {!isValid && (
              <Text style={styles.disabledHint}>
                Enter a valid group name (2-50 characters) to continue.
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Member Selection Modal */}
      <MemberPickerModal
        visible={memberModalVisible}
        onClose={() => setMemberModalVisible(false)}
        selectedMembers={members}
        onToggleMember={toggleMember}
        ownerId={members[0]?.id}
      />

      {/* Invite Modal */}
      <InviteModal
        visible={inviteModalVisible}
        onClose={() => setInviteModalVisible(false)}
        groupName={name || 'New Group'}
      />

      {/* Currency Picker Modal */}
      <CurrencyPickerModal
        visible={currencyModalVisible}
        onClose={() => setCurrencyModalVisible(false)}
        selectedCurrency={currency}
        onSelectCurrency={setCurrency}
      />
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
    marginRight: 14,
  },
  backArrow: {
    color: Colors.cyan,
    fontSize: 24,
    fontWeight: '600',
    marginTop: -2,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.cyan,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 77, 109, 0.12)',
    borderColor: 'rgba(255, 77, 109, 0.4)',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorBannerIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: Typography.family.mono,
    fontSize: 11,
    color: Colors.danger,
    letterSpacing: 0.5,
  },
  sectionCard: {
    marginBottom: 16,
    padding: 16,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  fieldLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  requiredIndicator: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    letterSpacing: 1,
    color: Colors.cyan,
  },
  charCounter: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
  },
  inputBox: {
    backgroundColor: Colors.cardElevated,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    justifyContent: 'center',
  },
  inputBoxError: {
    borderColor: 'rgba(255, 77, 109, 0.6)',
  },
  textInput: {
    color: Colors.textPrimary,
    fontFamily: Typography.family.body,
    fontSize: 14,
    padding: 0,
  },
  multilineBox: {
    height: 80,
    paddingVertical: 8,
  },
  multilineInput: {
    height: '100%',
    textAlignVertical: 'top',
  },
  inlineError: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.danger,
    letterSpacing: 0.8,
    marginTop: 4,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  currencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardElevated,
    borderColor: 'rgba(0, 217, 255, 0.25)',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbolBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    borderColor: 'rgba(0, 217, 255, 0.3)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  currencySymbol: {
    fontFamily: Typography.family.mono,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.cyan,
  },
  currencyCode: {
    fontFamily: Typography.family.mono,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  currencyName: {
    fontFamily: Typography.family.body,
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  currencyChangeBtn: {
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderColor: 'rgba(0, 217, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  currencyChangeText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.cyan,
    fontWeight: '700',
    letterSpacing: 1,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
    backgroundColor: 'rgba(0, 217, 255, 0.15)',
    shadowColor: Colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  iconText: {
    fontSize: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.cyan,
  },
  sectionSubtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
    letterSpacing: 1,
    marginTop: 2,
  },
  membersContainer: {
    marginBottom: 12,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.06)',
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
  ownerBadge: {
    backgroundColor: 'rgba(0, 245, 160, 0.12)',
    borderColor: 'rgba(0, 245, 160, 0.3)',
    borderWidth: 0.8,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  ownerBadgeText: {
    fontFamily: Typography.family.mono,
    fontSize: 7,
    color: Colors.green,
    fontWeight: '700',
  },
  memberEmail: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
    marginTop: 1,
  },
  removeMemberBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 77, 109, 0.1)',
    borderColor: 'rgba(255, 77, 109, 0.3)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeMemberText: {
    color: Colors.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  memberActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  memberActionButton: {
    flex: 1,
  },
  settingsSubSection: {
    marginVertical: 8,
  },
  settingsLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 1.2,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  submitContainer: {
    marginTop: 8,
    marginBottom: 24,
    alignItems: 'center',
  },
  createButton: {
    width: '100%',
  },
  disabledHint: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 0.8,
    marginTop: 8,
    textAlign: 'center',
  },
});
