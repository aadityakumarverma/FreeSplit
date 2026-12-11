import React, { useState, useMemo } from 'react';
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
import { useGroups } from '../../../data/groups/GroupContext';
import { useExpenses } from '../../../data/expenses/ExpenseContext';
import { AppIcon, AppIconName } from './AppIcon';

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectGroup?: (groupId: string) => void;
}

interface NotificationItem {
  id: string;
  type: 'EXPENSE' | 'SETTLEMENT' | 'SYSTEM';
  title: string;
  message: string;
  timeAgo: string;
  icon: AppIconName;
  groupId?: string;
  read: boolean;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  visible,
  onClose,
  onSelectGroup,
}) => {
  const { groups } = useGroups();
  const { getOverallMetrics } = useExpenses();
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  const notifications = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [];

    // System status notification
    list.push({
      id: 'sys-1',
      type: 'SYSTEM',
      title: 'OPTIMIZATION ENGINE ACTIVE',
      message: 'Min-Cash-Flow algorithm is active. Multi-party debts are simplified automatically.',
      timeAgo: 'SYSTEM',
      icon: 'bolt',
      read: !!readIds['sys-1'],
    });

    const metrics = getOverallMetrics(groups);

    // Convert recent activities to notifications
    metrics.recentActivities.slice(0, 10).forEach((act) => {
      const isExpense = act.type === 'EXPENSE';
      const formattedDate = new Date(act.date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });

      list.push({
        id: `act-${act.id}`,
        type: isExpense ? 'EXPENSE' : 'SETTLEMENT',
        title: isExpense ? 'EXPENSE RECORDED' : 'DEBT SETTLED',
        message: `${act.title} in "${act.groupName}" • ${act.currencySymbol}${act.amount.toFixed(2)} (${act.primaryParticipant})`,
        timeAgo: formattedDate,
        icon: isExpense ? 'receipt' : 'transfer',
        groupId: act.groupId,
        read: !!readIds[`act-${act.id}`],
      });
    });

    list.push({
      id: 'sys-security',
      type: 'SYSTEM',
      title: 'ENCRYPTED LOCAL STORAGE',
      message: 'All your expense ledgers and member shares are stored securely on-device.',
      timeAgo: 'SYSTEM',
      icon: 'shield',
      read: !!readIds['sys-security'],
    });

    return list;
  }, [groups, getOverallMetrics, readIds]);

  const markAllAsRead = () => {
    const updated: Record<string, boolean> = {};
    notifications.forEach((n) => {
      updated[n.id] = true;
    });
    setReadIds(updated);
  };

  const handlePressItem = (item: NotificationItem) => {
    setReadIds((prev) => ({ ...prev, [item.id]: true }));
    if (item.groupId && onSelectGroup) {
      onClose();
      onSelectGroup(item.groupId);
    }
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
              <Text style={styles.title}>SYSTEM ALERTS</Text>
              <Text style={styles.subtitle}>ACTIVITY // AUDIT FEED</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Bar */}
          <View style={styles.actionRow}>
            <Text style={styles.countText}>
              {notifications.length} NOTIFICATIONS
            </Text>
            <TouchableOpacity onPress={markAllAsRead} activeOpacity={0.7}>
              <Text style={styles.markReadText}>MARK ALL READ</Text>
            </TouchableOpacity>
          </View>

          {/* Notification List */}
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            {notifications.map((item) => {
              const isUnread = !item.read;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handlePressItem(item)}
                  activeOpacity={0.7}
                  style={[
                    styles.itemCard,
                    isUnread && styles.itemCardUnread,
                  ]}
                >
                  <View style={styles.iconBox}>
                    <AppIcon
                      name={item.icon}
                      size={18}
                      color={item.type === 'SYSTEM' ? Colors.purple : Colors.cyan}
                    />
                  </View>
                  <View style={styles.itemContent}>
                    <View style={styles.itemHeader}>
                      <Text
                        style={[
                          styles.itemTitle,
                          item.type === 'SYSTEM' && styles.systemTitle,
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.itemTime}>{item.timeAgo}</Text>
                    </View>
                    <Text style={styles.itemMessage} numberOfLines={2}>
                      {item.message}
                    </Text>
                  </View>
                  {isUnread && <View style={styles.unreadDot} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  modalCard: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontFamily: Typography.family.mono,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1.2,
  },
  subtitle: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.cyan,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.1)',
    marginBottom: 10,
  },
  countText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  markReadText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 0.8,
  },
  scrollView: {
    maxHeight: 460,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginBottom: 8,
  },
  itemCardUnread: {
    borderColor: 'rgba(0, 217, 255, 0.35)',
    backgroundColor: 'rgba(0, 217, 255, 0.04)',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  itemTitle: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 0.8,
  },
  systemTitle: {
    color: Colors.purple,
  },
  itemTime: {
    fontFamily: Typography.family.mono,
    fontSize: 8,
    color: Colors.textMuted,
  },
  itemMessage: {
    fontFamily: Typography.family.body,
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 15,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.cyan,
    marginLeft: 8,
  },
});
