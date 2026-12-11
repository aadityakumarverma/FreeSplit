import React, { useMemo, useState } from 'react';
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
import { ToggleRow } from '../components/common/ToggleRow';
import { AuthSyncBanner } from '../components/common/AuthSyncBanner';
import { GroupIcon } from '../components/common/GroupIcon';
import { useLocalDialog } from '../components/common/DialogContext';
import { useGroups } from '../../data/groups/GroupContext';
import { RootStackParamList } from '../../navigation/AppNavigator';
import {
  GroupType,
  GROUP_TYPES,
  SplitType,
} from '../../domain/models/Group';

type RouteProps = RouteProp<RootStackParamList, 'GroupSettings'>;
type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'GroupSettings'
>;

export const GroupSettingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { showDialog, dialogElement } = useLocalDialog();
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { groupId } = route.params;

  const { getGroupById, updateGroup, deleteGroup } = useGroups();
  const group = getGroupById(groupId);

  const [name, setName] = useState(group?.name || '');
  const [description, setDescription] = useState(group?.description || '');
  const [type, setType] = useState<GroupType>(group?.type || 'FRIENDS');
  const [icon, setIcon] = useState(group?.icon || 'friends');
  const [defaultSplitType, setDefaultSplitType] = useState<SplitType>(
    group?.settings?.defaultSplitType || 'EQUAL',
  );
  const [simplifyDebts, setSimplifyDebts] = useState<boolean>(
    group?.settings?.simplifyDebts !== false,
  );
  const [membersCanAddExpenses, setMembersCanAddExpenses] = useState<boolean>(
    group?.settings?.membersCanAddExpenses !== false,
  );
  const [membersCanInvite, setMembersCanInvite] = useState<boolean>(
    group?.settings?.membersCanInvite !== false,
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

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

  const handleSave = async () => {
    if (!name.trim()) {
      showDialog({
        title: 'VALIDATION ERROR',
        subtitle: 'GROUP // INPUT REQUIRED',
        message: 'Group name cannot be empty.',
        tone: 'warning',
      });
      return;
    }

    try {
      setIsSaving(true);
      await updateGroup(group.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        type,
        icon,
        settings: {
          ...group.settings,
          defaultSplitType,
          simplifyDebts,
          membersCanAddExpenses,
          membersCanInvite,
        },
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to update settings';
      showDialog({
        title: 'UPDATE FAILED',
        subtitle: 'SETTINGS // ERROR',
        message: msg,
        tone: 'danger',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteGroup = () => {
    showDialog({
      title: 'DELETE GROUP',
      subtitle: 'DANGER ZONE // PERMANENT ACTION',
      message: `Are you sure you want to delete "${group.name}"? This action cannot be undone.`,
      tone: 'danger',
      actions: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteGroup(group.id);
              navigation.navigate('Home');
            } catch {
              showDialog({
                title: 'DELETE FAILED',
                subtitle: 'GROUP // ERROR',
                message: 'Failed to delete group. Please try again.',
                tone: 'danger',
              });
            }
          },
        },
      ],
    });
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
          <Text style={styles.headerTitle}>GROUP SETTINGS</Text>
          <Text style={styles.headerSubtitle}>
            {`${group.name.toUpperCase()} // PREFERENCES`}
          </Text>
        </View>

        <View style={styles.headerBadge}>
          <GroupIcon icon={icon} size={20} />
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
            { paddingBottom: Math.max(insets.bottom + 80, 100) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {saveSuccess && (
            <View style={styles.toast}>
              <Text style={styles.toastText}>
                ✓ Settings saved successfully!
              </Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>GROUP IDENTITY</Text>
            <HudCard elevated style={styles.card}>
              <Text style={styles.fieldLabel}>GROUP NAME</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Group Name"
                placeholderTextColor={colors.textMuted}
              />

              <View style={styles.divider} />

              <Text style={styles.fieldLabel}>DESCRIPTION (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="What is this group for?"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={2}
              />
            </HudCard>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>CATEGORY & ICON</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {GROUP_TYPES.map((t) => {
                const isSelected = type === t.type;
                return (
                  <TouchableOpacity
                    key={t.type}
                    onPress={() => {
                      setType(t.type);
                      setIcon(t.icon);
                    }}
                    style={[
                      styles.categoryChip,
                      isSelected && styles.categoryChipSelected,
                    ]}
                    activeOpacity={0.75}
                  >
                    <View style={styles.categoryIcon}>
                      <GroupIcon
                        icon={t.icon}
                        size={18}
                        color={isSelected ? colors.cyan : colors.textSecondary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.categoryLabel,
                        isSelected && styles.categoryLabelSelected,
                      ]}
                    >
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DEBT ENGINE PREFERENCES</Text>
            <HudCard elevated style={styles.card}>
              <ToggleRow
                title="DEBT OPTIMIZATION (MIN-CASH-FLOW)"
                subtitle="Calculates the absolute minimum number of payments required to settle all debts in the group."
                value={simplifyDebts}
                onValueChange={setSimplifyDebts}
              />

              <View style={styles.divider} />

              <Text style={styles.fieldLabel}>DEFAULT SPLIT MODE</Text>
              <View style={styles.splitTabs}>
                {(['EQUAL', 'EXACT', 'PERCENTAGE', 'SHARES'] as SplitType[]).map(
                  (m) => {
                    const isSelected = defaultSplitType === m;
                    return (
                      <TouchableOpacity
                        key={m}
                        onPress={() => setDefaultSplitType(m)}
                        style={[
                          styles.splitTab,
                          isSelected && styles.splitTabSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.splitTabText,
                            isSelected && styles.splitTabTextSelected,
                          ]}
                        >
                          {m === 'PERCENTAGE' ? '%' : m}
                        </Text>
                      </TouchableOpacity>
                    );
                  },
                )}
              </View>
            </HudCard>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>MEMBER PERMISSIONS</Text>
            <HudCard elevated style={styles.card}>
              <ToggleRow
                title="MEMBERS CAN ADD EXPENSES"
                subtitle="Allow any member to record new shared expenses."
                value={membersCanAddExpenses}
                onValueChange={setMembersCanAddExpenses}
              />

              <View style={styles.divider} />

              <ToggleRow
                title="MEMBERS CAN INVITE OTHERS"
                subtitle="Allow members to share the group invite code."
                value={membersCanInvite}
                onValueChange={setMembersCanInvite}
              />
            </HudCard>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.danger }]}>
              DANGER ZONE
            </Text>
            <HudCard elevated style={styles.dangerCard}>
              <Text style={styles.dangerTitle}>DELETE GROUP</Text>
              <Text style={styles.dangerSubtitle}>
                Permanently deletes this group, its settings, and all associated
                member links.
              </Text>
              <Button
                title="DELETE GROUP"
                variant="danger"
                size="default"
                onPress={handleDeleteGroup}
                style={styles.deleteBtn}
              />
            </HudCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Button
          title={isSaving ? 'SAVING...' : 'SAVE SETTINGS'}
          variant="gradient"
          size="lg"
          disabled={isSaving}
          onPress={handleSave}
          style={styles.saveBtn}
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
    toast: {
      backgroundColor: colors.greenSurface,
      borderColor: colors.green,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginBottom: 16,
    },
    toastText: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      fontWeight: '700',
      color: colors.green,
    },
    section: {
      marginBottom: 18,
    },
    sectionTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1.5,
      marginBottom: 8,
    },
    card: {
      padding: 14,
    },
    fieldLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1.2,
      marginBottom: 6,
    },
    input: {
      fontFamily: Typography.family.body,
      fontSize: 14,
      color: colors.textPrimary,
      backgroundColor: colors.subtleSurface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    divider: {
      height: 1,
      backgroundColor: colors.subtleBorder,
      marginVertical: 14,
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
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 6,
    },
    categoryLabel: {
      fontFamily: Typography.family.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    categoryLabelSelected: {
      color: colors.textPrimary,
      fontWeight: '700',
    },
    splitTabs: {
      flexDirection: 'row',
      backgroundColor: colors.subtleSurface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 3,
      marginTop: 6,
    },
    splitTab: {
      flex: 1,
      paddingVertical: 7,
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
    },
    splitTabTextSelected: {
      color: colors.cyan,
    },
    dangerCard: {
      padding: 16,
      borderColor: colors.dangerBorder,
    },
    dangerTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 12,
      fontWeight: '700',
      color: colors.danger,
      letterSpacing: 1.2,
      marginBottom: 4,
    },
    dangerSubtitle: {
      fontFamily: Typography.family.body,
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 18,
      marginBottom: 14,
    },
    deleteBtn: {
      width: '100%',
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
    },
    saveBtn: {
      width: '100%',
    },
  });
