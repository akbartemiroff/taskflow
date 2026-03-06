import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  ViewStyle,
} from 'react-native';
import { COLORS } from '@/utils/constants';
import { SIZES, FONTS, SPACING } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface SelectOption {
  label: string;
  value: string;
  color?: string;
}

interface SelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

export function Select({
  label,
  placeholder = 'Select...',
  options,
  value,
  onChange,
  error,
  disabled,
  containerStyle,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedOption = options.find(opt => opt.value === value);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TouchableOpacity
        style={[
          styles.trigger,
          error && styles.triggerError,
          disabled && styles.triggerDisabled,
        ]}
        onPress={() => !disabled && setIsOpen(true)}
        activeOpacity={0.7}
      >
        <View style={styles.triggerContent}>
          {selectedOption?.color && (
            <View style={[styles.colorDot, { backgroundColor: selectedOption.color }]} />
          )}
          <Text
            style={[
              styles.triggerText,
              !selectedOption && styles.placeholderText,
            ]}
          >
            {selectedOption?.label || placeholder}
          </Text>
        </View>
        <Text style={styles.chevron}>▼</Text>
      </TouchableOpacity>
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select'}</Text>
              <TouchableOpacity 
                onPress={() => setIsOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.option,
                    item.value === value && styles.optionSelected,
                  ]}
                  onPress={() => handleSelect(item.value)}
                >
                  {item.color && (
                    <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                  )}
                  <Text
                    style={[
                      styles.optionText,
                      item.value === value && styles.optionTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.value === value && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONTS.label,
    fontWeight: '500',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background.primary,
    borderWidth: 1,
    borderColor: COLORS.border.default,
    borderRadius: SIZES.input.borderRadius,
    paddingHorizontal: SIZES.input.paddingHorizontal,
    paddingVertical: SIZES.input.paddingVertical,
    minHeight: SIZES.input.height,
  },
  triggerError: {
    borderColor: COLORS.urgent,
  },
  triggerDisabled: {
    backgroundColor: COLORS.background.secondary,
    opacity: 0.6,
  },
  triggerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorDot: {
    width: s(10),
    height: s(10),
    borderRadius: s(5),
    marginRight: SPACING.sm,
  },
  triggerText: {
    fontSize: FONTS.body,
    color: COLORS.text.primary,
  },
  placeholderText: {
    color: COLORS.text.light,
  },
  chevron: {
    fontSize: s(10),
    color: COLORS.text.secondary,
  },
  errorText: {
    fontSize: FONTS.caption,
    color: COLORS.urgent,
    marginTop: SPACING.xs,
  },
  
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  modalContent: {
    backgroundColor: COLORS.background.primary,
    borderRadius: SIZES.card.borderRadius,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  modalTitle: {
    fontSize: FONTS.h4,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  modalClose: {
    fontSize: FONTS.h3,
    color: COLORS.text.secondary,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
    minHeight: SIZES.touchTarget,
  },
  optionSelected: {
    backgroundColor: `${COLORS.primary}10`,
  },
  optionText: {
    flex: 1,
    fontSize: FONTS.body,
    color: COLORS.text.primary,
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  checkmark: {
    fontSize: FONTS.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
