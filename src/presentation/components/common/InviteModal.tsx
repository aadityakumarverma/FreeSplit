import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';
import { Button } from './Button';
import { InviteService } from '../../../data/services/InviteService';

interface InviteModalProps {
  visible: boolean;
  onClose: () => void;
  groupName: string;
  groupId?: string;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  visible,
  onClose,
  groupName,
  groupId = 'temp_preview',
}) => {
  const { colors, isNewspaper, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isNewspaper, displayFont),
    [colors, isNewspaper, displayFont],
  );
  const [copied, setCopied] = useState(false);
  const inviteCode = InviteService.generateInviteCode(groupId);
  const inviteLink = InviteService.getInviteLink(groupId);

  const handleShare = async () => {
    await InviteService.shareInvite(groupName || 'New Group', groupId);
  };

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>INVITE MEMBERS</Text>
              <Text style={styles.subtitle}>
                SHAREABLE LINK // {groupName.toUpperCase() || 'NEW GROUP'}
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

          {/* Code display card */}
          <View style={styles.codeBox}>
            <Text style={styles.codeLabel}>GROUP INVITE CODE</Text>
            <Text style={styles.codeValue}>{inviteCode}</Text>
          </View>

          {/* Link display */}
          <View style={styles.linkBox}>
            <Text style={styles.linkLabel}>INVITE URL</Text>
            <Text style={styles.linkValue} numberOfLines={1}>
              {inviteLink}
            </Text>
            <TouchableOpacity
              onPress={handleCopy}
              style={styles.copyButton}
              activeOpacity={0.7}
            >
              <Text style={styles.copyText}>
                {copied ? '✓ COPIED' : 'COPY'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.infoNote}>
            Anyone with this invite link or code can join this group once it is created.
          </Text>

          {/* Action buttons */}
          <View style={styles.actionsRow}>
            <Button
              title="SHARE VIA SYSTEM..."
              variant="gradient"
              size="default"
              onPress={handleShare}
              style={styles.shareButton}
            />
            <Button
              title="CLOSE"
              variant="ghost"
              size="default"
              onPress={onClose}
              style={styles.cancelButton}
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
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalCard: {
      backgroundColor: colors.card,
      borderRadius: isNewspaper ? 6 : 16,
      borderWidth: isNewspaper ? 1.5 : 1,
      borderColor: colors.cyanBorder,
      width: '100%',
      padding: 20,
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
    codeBox: {
      backgroundColor: colors.cardElevated,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      borderRadius: 10,
      padding: 16,
      alignItems: 'center',
      marginBottom: 12,
    },
    codeLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      color: colors.textMuted,
      letterSpacing: 1.5,
      marginBottom: 6,
    },
    codeValue: {
      fontFamily: Typography.family.mono,
      fontSize: 24,
      fontWeight: '700',
      letterSpacing: 3,
      color: colors.cyan,
    },
    linkBox: {
      backgroundColor: colors.bg,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      marginBottom: 14,
    },
    linkLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      color: colors.textMuted,
      letterSpacing: 1,
      marginBottom: 4,
    },
    linkValue: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    copyButton: {
      alignSelf: 'flex-start',
      backgroundColor: colors.cyanSurface,
      borderColor: colors.cyanBorder,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    copyText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1,
    },
    infoNote: {
      fontFamily: Typography.family.body,
      fontSize: 11,
      color: colors.textMuted,
      lineHeight: 16,
      marginBottom: 18,
    },
    actionsRow: {
      gap: 10,
    },
    shareButton: {
      width: '100%',
    },
    cancelButton: {
      width: '100%',
    },
  });
