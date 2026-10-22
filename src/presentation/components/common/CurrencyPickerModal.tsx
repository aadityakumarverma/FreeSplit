import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 11, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.4)',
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
    fontFamily: Typography.family.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.cyan,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: Colors.textSecondary,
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
    borderColor: Colors.border,
    backgroundColor: Colors.cardElevated,
  },
  currencyRowSelected: {
    borderColor: Colors.cyan,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
  },
  symbolBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderColor: 'rgba(0, 217, 255, 0.25)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  symbolText: {
    fontFamily: Typography.family.mono,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.cyan,
  },
  infoCol: {
    flex: 1,
  },
  codeText: {
    fontFamily: Typography.family.mono,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  codeTextSelected: {
    color: Colors.cyan,
  },
  nameText: {
    fontFamily: Typography.family.body,
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  checkText: {
    color: Colors.cyan,
    fontSize: 16,
    fontWeight: '700',
  },
});
