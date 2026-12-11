import React, { useMemo, useState } from 'react';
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
import { ThemeColors } from '../../theme/Colors';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/Typography';
import { HudCard } from '../components/common/HudCard';
import { Button } from '../components/common/Button';
import { SelectChip } from '../components/common/SelectChip';
import { MemberPickerModal } from '../components/common/MemberPickerModal';
import { InviteModal } from '../components/common/InviteModal';
import { GroupSettingsModal } from '../components/common/GroupSettingsModal';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { GroupIcon } from '../components/common/GroupIcon';
import { AppIcon } from '../components/common/AppIcon';
import { UserAvatar } from '../components/common/UserAvatar';
import { GROUP_TYPES, CURRENCIES } from '../../domain/models/Group';
import { useCreateGroup } from '../hooks/useCreateGroup';
import { RootStackParamList } from '../../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'CreateGroup'
>;

export const CreateGroupScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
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

  const [memberModalVisible, setMemberModalVisible] = useState(false);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  const selectedCurrencyInfo = CURRENCIES[currency];

  const handleCreate = async () => {
    const created = await submitGroup();
    if (created) {
      navigation.navigate('GroupDetails', { groupId: created.id });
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
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>CREATE GROUP</Text>
          <Text style={styles.headerSubtitle}>
            SET UP YOUR SHARED EXPENSE SPACE
          </Text>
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
            { paddingBottom: Math.max(insets.bottom + 40, 60) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {submitError && (
            <View style={styles.errorBanner}>
              <View style={styles.errorBannerIcon}>
                <AppIcon name="warning" size={16} color={colors.danger} />
              </View>
              <Text style={styles.errorBannerText}>{submitError}</Text>
            </View>
          )}

          <HudCard elevated style={styles.sectionCard}>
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
                  placeholderTextColor={colors.textMuted}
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
                  placeholderTextColor={colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={150}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>

            <View style={styles.fieldGroupLast}>
              <Text style={styles.fieldLabel}>GROUP TYPE</Text>
              <View style={styles.chipsWrap}>
                {GROUP_TYPES.map((gt) => (
                  <SelectChip
                    key={gt.type}
                    label={gt.label}
                    icon={
                      <GroupIcon
                        icon={gt.icon}
                        size={16}
                        color={
                          type === gt.type ? colors.cyan : colors.textSecondary
                        }
                      />
                    }
                    selected={type === gt.type}
                    onPress={() => setType(gt.type)}
                  />
                ))}
              </View>
            </View>
          </HudCard>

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

            <View style={styles.membersContainer}>
              {members.map((member) => {
                const isOwner = member.role === 'OWNER';
                return (
                  <View key={member.id} style={styles.memberRow}>
                    <UserAvatar
                      avatar={member.avatar}
                      name={member.name}
                      size={32}
                      color={isOwner ? colors.green : colors.cyan}
                      borderColor={
                        isOwner ? colors.greenBorder : colors.borderCyan
                      }
                      backgroundColor={
                        isOwner ? colors.greenSurface : colors.cyanSurface
                      }
                      borderWidth={1.2}
                      fontSize={12}
                      style={styles.memberAvatarGap}
                    />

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

          <TouchableOpacity
            onPress={() => setSettingsModalVisible(true)}
            activeOpacity={0.75}
            style={styles.settingsTriggerButton}
          >
            <View style={styles.settingsTriggerLeft}>
              <View style={styles.settingsIconBadge}>
                <GroupIcon icon={icon} size={18} />
              </View>
              <View style={styles.settingsTriggerTextCol}>
                <Text style={styles.settingsTriggerTitle}>GROUP SETTINGS</Text>
                <Text style={styles.settingsTriggerSummary} numberOfLines={1}>
                  {`${currency} (${selectedCurrencyInfo.symbol}) • ${defaultSplitType} • ${simplifyDebts ? 'Simplify' : 'Direct'} • ${visibility === 'PRIVATE' ? 'Private' : 'Invite Only'}`}
                </Text>
              </View>
            </View>
            <View style={styles.currencyChangeBtn}>
              <Text style={styles.currencyChangeText}>MODIFY</Text>
            </View>
          </TouchableOpacity>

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

      <MemberPickerModal
        visible={memberModalVisible}
        onClose={() => setMemberModalVisible(false)}
        selectedMembers={members}
        onToggleMember={toggleMember}
        ownerId={members[0]?.id}
      />

      <InviteModal
        visible={inviteModalVisible}
        onClose={() => setInviteModalVisible(false)}
        groupName={name || 'New Group'}
      />

      <GroupSettingsModal
        visible={settingsModalVisible}
        onClose={() => setSettingsModalVisible(false)}
        currency={currency}
        onChangeCurrency={setCurrency}
        icon={icon}
        onChangeIcon={setIcon}
        defaultSplitType={defaultSplitType}
        onChangeDefaultSplitType={setDefaultSplitType}
        simplifyDebts={simplifyDebts}
        onChangeSimplifyDebts={setSimplifyDebts}
        membersCanAddExpenses={membersCanAddExpenses}
        onChangeMembersCanAddExpenses={setMembersCanAddExpenses}
        membersCanInvite={membersCanInvite}
        onChangeMembersCanInvite={setMembersCanInvite}
        visibility={visibility}
        onChangeVisibility={setVisibility}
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
    flex: {
      flex: 1,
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
      marginRight: 14,
    },
    backArrow: {
      color: colors.cyan,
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
      color: colors.textPrimary,
      letterSpacing: 1,
    },
    headerSubtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      color: colors.cyan,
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
      backgroundColor: colors.dangerSurface,
      borderColor: colors.dangerBorder,
      borderWidth: 1,
      borderRadius: 10,
      padding: 12,
      marginBottom: 16,
    },
    errorBannerIcon: {
      marginRight: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    errorBannerText: {
      flex: 1,
      fontFamily: Typography.family.mono,
      fontSize: 11,
      color: colors.danger,
      letterSpacing: 0.5,
    },
    sectionCard: {
      marginBottom: 16,
      padding: 16,
    },
    fieldGroup: {
      marginBottom: 18,
    },
    fieldGroupLast: {
      marginBottom: 4,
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
      color: colors.textMuted,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    requiredIndicator: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      letterSpacing: 1,
      color: colors.cyan,
    },
    charCounter: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.textMuted,
    },
    inputBox: {
      backgroundColor: colors.cardElevated,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      height: 46,
      justifyContent: 'center',
    },
    inputBoxError: {
      borderColor: colors.dangerBorder,
    },
    textInput: {
      color: colors.textPrimary,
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
      color: colors.danger,
      letterSpacing: 0.8,
      marginTop: 4,
    },
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 4,
    },
    currencyChangeBtn: {
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderSubtle,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    currencyChangeText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.cyan,
      fontWeight: '700',
      letterSpacing: 1,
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
      color: colors.cyan,
    },
    sectionSubtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      color: colors.textMuted,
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
      borderBottomColor: colors.subtleBorder,
    },
    memberAvatarGap: {
      marginRight: 10,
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
      color: colors.textPrimary,
    },
    ownerBadge: {
      backgroundColor: colors.greenSurface,
      borderColor: colors.greenBorder,
      borderWidth: 0.8,
      borderRadius: 4,
      paddingHorizontal: 5,
      paddingVertical: 1,
    },
    ownerBadgeText: {
      fontFamily: Typography.family.mono,
      fontSize: 7,
      color: colors.green,
      fontWeight: '700',
    },
    memberEmail: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.textMuted,
      marginTop: 1,
    },
    removeMemberBtn: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.dangerSurface,
      borderColor: colors.dangerBorder,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    removeMemberText: {
      color: colors.danger,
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
    settingsTriggerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.card,
      borderColor: colors.borderSubtle,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 16,
    },
    settingsTriggerLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 10,
    },
    settingsIconBadge: {
      width: 34,
      height: 34,
      borderRadius: 9,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    settingsTriggerTextCol: {
      flex: 1,
    },
    settingsTriggerTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.5,
      color: colors.cyan,
    },
    settingsTriggerSummary: {
      fontFamily: Typography.family.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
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
      color: colors.textMuted,
      letterSpacing: 0.8,
      marginTop: 8,
      textAlign: 'center',
    },
  });
