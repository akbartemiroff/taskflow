import React, { useState, useEffect } from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
  Pressable,
  Keyboard,
} from 'react-native';
import { COLORS } from '@/utils/constants';
import { SIZES, FONTS, SPACING } from '@/constants/layout';
import { s, hp, isTablet } from '@/utils/responsive';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  showCloseButton?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'full';
}

export function Modal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  showCloseButton = true,
  size = 'md',
}: ModalProps) {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const getMaxHeight = () => {
    switch (size) {
      case 'sm':
        return hp(40);
      case 'md':
        return hp(60);
      case 'lg':
        return hp(75);
      case 'full':
        return hp(90);
      default:
        return hp(60);
    }
  };

  return (
    <RNModal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <View style={[
          isTablet ? styles.centeredContent : styles.content, 
          { maxHeight: getMaxHeight() }
        ]}>
          {(title || showCloseButton) && (
            <View style={styles.header}>
              <View style={styles.headerText}>
                {title && <Text style={styles.title}>{title}</Text>}
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
              </View>
              
              {showCloseButton && (
                <TouchableOpacity 
                  onPress={onClose} 
                  style={styles.closeButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          
          <ScrollView 
            style={styles.body}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.bodyContent,
              keyboardHeight > 0 && { paddingBottom: keyboardHeight }
            ]}
            bounces={true}
          >
            {children}
            
            {footer && <View style={styles.footerInScroll}>{footer}</View>}
          </ScrollView>
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    backgroundColor: COLORS.background.primary,
    borderTopLeftRadius: SIZES.modal.borderRadius,
    borderTopRightRadius: SIZES.modal.borderRadius,
    overflow: 'hidden',
  },
  centeredContent: {
    backgroundColor: COLORS.background.primary,
    borderRadius: SIZES.modal.borderRadius,
    overflow: 'hidden',
    width: '80%',
    maxWidth: 500,
    alignSelf: 'center',
    marginBottom: hp(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.modal.headerPadding,
    paddingTop: SIZES.modal.headerPadding,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: FONTS.h3,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  subtitle: {
    fontSize: FONTS.caption,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  closeButton: {
    width: SIZES.touchTarget * 0.75,
    height: SIZES.touchTarget * 0.75,
    borderRadius: SIZES.touchTarget * 0.375,
    backgroundColor: COLORS.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.md,
  },
  closeButtonText: {
    fontSize: FONTS.body,
    color: COLORS.text.secondary,
  },
  body: {
    paddingHorizontal: SIZES.modal.padding,
  },
  bodyContent: {
    paddingVertical: SPACING.lg,
  },
  footer: {
    paddingHorizontal: SIZES.modal.padding,
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
    backgroundColor: COLORS.background.primary,
  },
  footerInScroll: {
    paddingTop: SPACING.lg,
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
});
