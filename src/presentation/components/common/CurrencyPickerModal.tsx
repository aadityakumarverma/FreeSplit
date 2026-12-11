import React, { useMemo } from 'react';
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
import {
  CurrencyCode,
  CURRENCIES,
} from '../../../domain/models/Group';

interface CurrencyPickerModalProps {
  visible: boolean;
  onClose: () => void;
  selectedCurrency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
}

const CURRENCY_LIST = Object.values(CURRENCIES);

export const CurrencyPickerModal: React.FC<CurrencyPickerModalProps> = ({
  visible,
  onClose,
  selectedCurrency,
  onSelectCurrency,
}) => {
  const { colors, isNewspaper, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isNewspaper, displayFont),
    [colors, isNewspaper, displayFont],
  );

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
            <Text style={styles.title}>SELECT CURRENCY</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listContainer}>
            {CURRENCY_LIST.map((c) => {
              const isSelected = c.code === selectedCurrency;
              return (
                <TouchableOpacity
                  key={c.code}
                  style={[
                    styles.currencyRow,
                    isSelected && styles.currencyRowSelected,
                  ]}
                  onPress={() => {
                    onSelectCurrency(c.code);
                    onClose();
                  }}
                  activeOpacity={0.75}
                >
                  <View style={styles.symbolBox}>
                    <Text style={styles.symbolText}>{c.symbol}</Text>
                  </View>
                  <View style={styles.infoCol}>
                    <Text
                      style={[
                        styles.codeText,
                        isSelected && styles.codeTextSelected,
                      ]}
                    >
                      {c.code}
                    </Text>
                    <Text style={styles.nameText}>{c.name}</Text>
                  </View>
                  {isSelected && <Text style={styles.checkText}>✓</Text>}
                </TouchableOpacity>
              );
            })}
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
    card: {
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
      fontSize: isNewspaper ? 16 : 13,
      fontWeight: '700',
      letterSpacing: isNewspaper ? 0.5 : 1.5,
      color: colors.cyan,
    },
    closeBtn: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.cyanSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeText: {
      color: colors.textSecondary,
      fontSize: 12,
    },
    listContainer: {
      gap: 8,
    },
    currencyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardElevated,
    },
    currencyRowSelected: {
      borderColor: colors.cyan,
      backgroundColor: colors.cyanSurface,
    },
    symbolBox: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    symbolText: {
      fontFamily: Typography.family.mono,
      fontSize: 18,
      fontWeight: '700',
      color: colors.cyan,
    },
    infoCol: {
      flex: 1,
    },
    codeText: {
      fontFamily: Typography.family.mono,
      fontSize: 13,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    codeTextSelected: {
      color: colors.cyan,
    },
    nameText: {
      fontFamily: Typography.family.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    checkText: {
      fontSize: 16,
      color: colors.cyan,
      fontWeight: '700',
    },
  });
