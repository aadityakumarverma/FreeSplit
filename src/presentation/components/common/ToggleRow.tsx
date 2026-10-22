import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
import { Typography } from '../../../theme/Typography';

interface ToggleRowProps {
  title: string;
  description?: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}

export const ToggleRow: React.FC<ToggleRowProps> = ({
  title,
  description,
  subtitle,
  value,
  onValueChange,
  style,
  disabled = false,
}) => {
  const desc = description || subtitle;
  return (
    <View style={[styles.container, style]}>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        {desc && <Text style={styles.description}>{desc}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{
          false: '#102231',
          true: 'rgba(0, 217, 255, 0.4)',
        }}
        thumbColor={value ? Colors.cyan : Colors.textMuted}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.08)',
  },
  textContainer: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontFamily: Typography.family.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.textPrimary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  description: {
    fontFamily: Typography.family.body,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
});
