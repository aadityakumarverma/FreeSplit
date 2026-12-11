import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
import { Typography } from '../../../theme/Typography';

interface SelectChipProps {
  label: string;
  icon?: string | React.ReactNode;
  selected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  subLabel?: string;
}

export const SelectChip: React.FC<SelectChipProps> = ({
  label,
  icon,
  selected,
  onPress,
  style,
  subLabel,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.chip,
        selected ? styles.selectedChip : styles.unselectedChip,
        style,
      ]}
    >
      {icon && (
        <View style={[styles.iconContainer, selected && styles.selectedIconContainer]}>
          {typeof icon === 'string' ? <Text style={styles.icon}>{icon}</Text> : icon}
        </View>
      )}
      <View style={styles.textContainer}>
        <Text
          style={[
            styles.label,
            selected ? styles.selectedLabel : styles.unselectedLabel,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {subLabel && (
          <Text
            style={[
              styles.subLabel,
              selected ? styles.selectedSubLabel : styles.unselectedSubLabel,
            ]}
            numberOfLines={1}
          >
            {subLabel}
          </Text>
        )}
      </View>
      {selected && <View style={styles.activeDot} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  unselectedChip: {
    backgroundColor: Colors.cardElevated,
    borderColor: Colors.border,
  },
  selectedChip: {
    backgroundColor: '#092232',
    borderColor: Colors.cyan,
    shadowColor: Colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  iconContainer: {
    marginRight: 8,
  },
  selectedIconContainer: {
    transform: [{ scale: 1.05 }],
  },
  icon: {
    fontSize: 16,
  },
  textContainer: {
    justifyContent: 'center',
  },
  label: {
    fontFamily: Typography.family.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  unselectedLabel: {
    color: Colors.textSecondary,
  },
  selectedLabel: {
    color: Colors.cyan,
  },
  subLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    marginTop: 2,
  },
  unselectedSubLabel: {
    color: Colors.textMuted,
  },
  selectedSubLabel: {
    color: 'rgba(0, 217, 255, 0.8)',
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.cyan,
    marginLeft: 8,
  },
});
