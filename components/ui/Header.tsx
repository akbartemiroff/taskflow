import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore, useNotificationsStore, useTasksStore, useProjectsStore } from '@/store';
import { Avatar } from './Avatar';
import { NotificationsDropdown } from '@/components/notifications';
import { COLORS } from '@/utils/constants';
import { FONTS, SPACING, SCREEN_PADDING, SIZES } from '@/constants/layout';
import { s, fs } from '@/utils/responsive';

interface HeaderProps {
  title: string;
  subtitle?: string;
  rightContent?: React.ReactNode;
  showLogout?: boolean;
  showAvatar?: boolean;
  showNotifications?: boolean;
  variant?: 'default' | 'gradient' | 'transparent';
  leftIcon?: React.ReactNode;
  onBackPress?: () => void;
}

export function Header({ 
  title, 
  subtitle, 
  rightContent,
  showLogout = true,
  showAvatar = true,
  showNotifications = true,
  variant = 'default',
  leftIcon,
  onBackPress,
}: HeaderProps) {
  const { user, logout } = useAuthStore();
  const { generateNotificationsFromTasks, getUnreadCount } = useNotificationsStore();
  const { tasks } = useTasksStore();
  const { projects } = useProjectsStore();
  const insets = useSafeAreaInsets();
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Generate notifications from tasks when data changes
  useEffect(() => {
    if (showNotifications && user?.id && user?.role && tasks.length > 0) {
      const projectsList = projects.map(p => ({ id: p.id, name: p.name }));
      generateNotificationsFromTasks(tasks, user.id, user.role, projectsList);
    }
  }, [showNotifications, user?.id, user?.role, tasks, projects]);

  const unreadCount = getUnreadCount();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/(auth)/login');
          }
        },
      ]
    );
  };

  const isGradient = variant === 'gradient';
  const textColor = isGradient ? COLORS.text.inverse : COLORS.text.primary;
  const subtitleColor = isGradient ? 'rgba(255,255,255,0.8)' : COLORS.text.secondary;

  // Добавляем padding сверху для gradient варианта чтобы status bar был на градиенте
  const topPadding = isGradient ? insets.top : 0;

  const HeaderContent = () => (
    <View style={[styles.content, { paddingTop: isGradient ? SPACING.md : SPACING.md }]}>
      {/* Left Section */}
      <View style={styles.leftSection}>
        {onBackPress && (
          <TouchableOpacity 
            onPress={onBackPress}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.backIcon, { color: textColor }]}>←</Text>
          </TouchableOpacity>
        )}
        
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {leftIcon}
          </View>
        )}

        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: subtitleColor }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      
      {/* Right Section */}
      <View style={styles.rightSection}>
        {rightContent}
        
        {/* Notification Bell */}
        {showNotifications && (
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => setShowNotificationsDropdown(true)}
          >
            <Ionicons 
              name="notifications-outline" 
              size={s(22)} 
              color={isGradient ? COLORS.text.inverse : COLORS.text.primary} 
            />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        
        {showLogout && showAvatar && user && (
          <TouchableOpacity 
            style={[
              styles.profileButton,
              isGradient && styles.profileButtonGradient
            ]}
            onPress={handleLogout}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Avatar 
              name={user.name} 
              size="sm"
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (isGradient) {
    return (
      <>
        <LinearGradient
          colors={['#8B5CF6', '#7C3AED', '#6D28D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerGradient, { paddingTop: topPadding }]}
        >
          <HeaderContent />
        </LinearGradient>
        
        <NotificationsDropdown
          visible={showNotificationsDropdown}
          onClose={() => setShowNotificationsDropdown(false)}
        />
      </>
    );
  }

  return (
    <>
      <View style={[
        styles.header,
        variant === 'transparent' && styles.headerTransparent
      ]}>
        <HeaderContent />
      </View>
      
      <NotificationsDropdown
        visible={showNotificationsDropdown}
        onClose={() => setShowNotificationsDropdown(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
    minHeight: SIZES.header.height,
  },
  headerGradient: {
    minHeight: SIZES.header.height,
    borderBottomLeftRadius: s(20),
    borderBottomRightRadius: s(20),
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTransparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: SPACING.md,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: s(36),
    height: s(36),
    borderRadius: s(18),
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  backIcon: {
    fontSize: fs(20),
    fontWeight: '600',
  },
  leftIconContainer: {
    marginRight: SPACING.sm,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: FONTS.h2,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FONTS.caption,
    marginTop: s(2),
    letterSpacing: 0.2,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  profileButton: {
    padding: s(2),
    borderRadius: s(20),
    borderWidth: 2,
    borderColor: COLORS.border.light,
  },
  profileButtonGradient: {
    borderColor: 'rgba(255,255,255,0.4)',
  },
  notificationButton: {
    position: 'relative',
    padding: SPACING.xs,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.urgent,
    borderRadius: s(10),
    minWidth: s(18),
    height: s(18),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: s(4),
  },
  notificationBadgeText: {
    fontSize: s(10),
    fontWeight: '700',
    color: COLORS.text.inverse,
  },
});
