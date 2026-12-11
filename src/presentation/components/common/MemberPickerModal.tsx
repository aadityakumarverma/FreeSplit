import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
} from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';
import { Contact, GroupMember } from '../../../domain/models/Group';
import { MockContactRepository } from '../../../data/repositories/MockContactRepository';
import { Button } from './Button';
import { UserAvatar } from './UserAvatar';

interface MemberPickerModalProps {
  visible: boolean;
  onClose: () => void;
  selectedMembers: Array<
    Pick<GroupMember, 'id' | 'name' | 'email' | 'avatar' | 'role'>
  >;
  onToggleMember: (contact: Contact) => void;
  ownerId?: string;
}

const contactRepo = new MockContactRepository();

export const MemberPickerModal: React.FC<MemberPickerModalProps> = ({
  visible,
  onClose,
  selectedMembers,
  onToggleMember,
  ownerId,
}) => {
  const { colors, isNewspaper, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isNewspaper, displayFont),
    [colors, isNewspaper, displayFont],
  );
  const avatarColors = useMemo(
    () => [
      colors.cyan,
      colors.purple,
      colors.green,
      colors.amber,
      colors.danger,
    ],
    [colors],
  );

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [showManualAdd, setShowManualAdd] = useState(false);

  useEffect(() => {
    if (visible) {
      contactRepo.getContacts().then(setContacts);
      setSearchQuery('');
    }
  }, [visible]);

  const selectedIds = useMemo(
    () => new Set(selectedMembers.map((m) => m.id)),
    [selectedMembers],
  );

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q),
    );
  }, [contacts, searchQuery]);

  const handleAddCustom = () => {
    const trimmed = customName.trim();
    if (trimmed.length < 2) return;

    const newContact: Contact = {
      id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      email:
        customEmail.trim() ||
        `${trimmed.toLowerCase().replace(/\s+/g, '')}@example.com`,
      avatar: trimmed.charAt(0).toUpperCase(),
    };

    onToggleMember(newContact);
    setCustomName('');
    setCustomEmail('');
    setShowManualAdd(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>SELECT MEMBERS</Text>
              <Text style={styles.subtitle}>
                {selectedMembers.length} MEMBER
                {selectedMembers.length !== 1 ? 'S' : ''} SELECTED
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Text style={styles.searchPrefix}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or email..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearText}>CLEAR</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Manual Add Toggle */}
          <TouchableOpacity
            style={styles.manualToggleRow}
            onPress={() => setShowManualAdd(!showManualAdd)}
            activeOpacity={0.7}
          >
            <Text style={styles.manualToggleText}>
              {showManualAdd
                ? '− HIDE MANUAL ENTRY'
                : '+ ADD CUSTOM MEMBER BY NAME'}
            </Text>
          </TouchableOpacity>

          {showManualAdd && (
            <View style={styles.manualAddBox}>
              <TextInput
                style={styles.manualInput}
                placeholder="Member full name (e.g. John Doe)"
                placeholderTextColor={colors.textMuted}
                value={customName}
                onChangeText={setCustomName}
              />
              <TextInput
                style={styles.manualInput}
                placeholder="Email (optional)"
                placeholderTextColor={colors.textMuted}
                value={customEmail}
                onChangeText={setCustomEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Button
                title="ADD TO GROUP"
                size="sm"
                variant="primary"
                onPress={handleAddCustom}
                disabled={customName.trim().length < 2}
              />
            </View>
          )}

          {/* Contact List */}
          <FlatList
            data={filteredContacts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No contacts matching query</Text>
              </View>
            }
            renderItem={({ item, index }) => {
              const isOwner = item.id === ownerId || item.email === ownerId;
              const isSelected = selectedIds.has(item.id) || isOwner;
              const color = avatarColors[index % avatarColors.length];

              return (
                <TouchableOpacity
                  style={[
                    styles.contactRow,
                    isSelected && styles.contactRowSelected,
                  ]}
                  onPress={() => !isOwner && onToggleMember(item)}
                  activeOpacity={isOwner ? 1 : 0.7}
                >
                  <UserAvatar
                    avatar={item.avatar}
                    name={item.name}
                    size={34}
                    color={color}
                    borderColor={`${color}60`}
                    backgroundColor={`${color}18`}
                    borderWidth={1.2}
                    fontSize={13}
                    style={styles.avatarGap}
                  />

                  <View style={styles.infoCol}>
                    <View style={styles.nameRow}>
                      <Text style={styles.contactName}>{item.name}</Text>
                      {isOwner && (
                        <View style={styles.ownerBadge}>
                          <Text style={styles.ownerBadgeText}>
                            YOU // OWNER
                          </Text>
                        </View>
                      )}
                    </View>
                    {item.email ? (
                      <Text style={styles.contactEmail}>{item.email}</Text>
                    ) : null}
                  </View>

                  <View
                    style={[
                      styles.checkbox,
                      isSelected && styles.checkboxSelected,
                      isOwner && styles.checkboxDisabled,
                    ]}
                  >
                    {isSelected && <Text style={styles.checkMark}>✓</Text>}
                  </View>
                </TouchableOpacity>
              );
            }}
          />

          {/* Confirm Button */}
          <View style={styles.footer}>
            <Button
              title="DONE // CONFIRM MEMBERS"
              variant="primary"
              size="default"
              onPress={onClose}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (
  colors: ThemeColors,
  isNewspaper: boolean,
  displayFont: string,
) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.backdrop,
      justifyContent: 'flex-end',
    },
    modalCard: {
      backgroundColor: colors.card,
      borderTopLeftRadius: isNewspaper ? 8 : 20,
      borderTopRightRadius: isNewspaper ? 8 : 20,
      borderTopWidth: 1.5,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.cyanBorder,
      maxHeight: '88%',
      paddingTop: 20,
      paddingHorizontal: 20,
      paddingBottom: 24,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontFamily: isNewspaper ? displayFont : Typography.family.mono,
      fontSize: isNewspaper ? 17 : 14,
      fontWeight: '700',
      letterSpacing: isNewspaper ? 0.5 : 1.5,
      color: colors.cyan,
    },
    subtitle: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.textMuted,
      letterSpacing: 1,
      marginTop: 2,
    },
    closeButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.cyanSurface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    closeIcon: {
      color: colors.textSecondary,
      fontSize: 14,
      fontFamily: Typography.family.mono,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.cardElevated,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      height: 42,
      marginBottom: 12,
    },
    searchPrefix: {
      color: colors.cyan,
      fontSize: 16,
      marginRight: 8,
    },
    searchInput: {
      flex: 1,
      color: colors.textPrimary,
      fontFamily: Typography.family.body,
      fontSize: 13,
      paddingVertical: 4,
    },
    clearText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1,
      color: colors.textMuted,
    },
    manualToggleRow: {
      paddingVertical: 8,
      marginBottom: 6,
    },
    manualToggleText: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      letterSpacing: 1,
      color: colors.cyan,
    },
    manualAddBox: {
      backgroundColor: colors.cardElevated,
      borderColor: colors.borderSubtle,
      borderWidth: 1,
      borderRadius: 10,
      padding: 12,
      marginBottom: 12,
    },
    manualInput: {
      backgroundColor: colors.bg,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 8,
      color: colors.textPrimary,
      fontFamily: Typography.family.body,
      fontSize: 13,
      marginBottom: 10,
    },
    listContent: {
      paddingBottom: 16,
    },
    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'transparent',
      marginBottom: 6,
      backgroundColor: colors.cardElevated,
    },
    contactRowSelected: {
      borderColor: colors.cyanBorder,
      backgroundColor: colors.cyanSurface,
    },
    avatarGap: {
      marginRight: 12,
    },
    infoCol: {
      flex: 1,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    contactName: {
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
      fontSize: 8,
      color: colors.green,
      fontWeight: '700',
    },
    contactEmail: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      color: colors.textMuted,
      marginTop: 2,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.bg,
    },
    checkboxSelected: {
      borderColor: colors.cyan,
      backgroundColor: colors.cyanSurfaceStrong,
    },
    checkboxDisabled: {
      opacity: 0.6,
    },
    checkMark: {
      color: colors.cyan,
      fontSize: 12,
      fontWeight: '700',
    },
    emptyContainer: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyText: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      color: colors.textMuted,
    },
    footer: {
      marginTop: 10,
    },
  });
