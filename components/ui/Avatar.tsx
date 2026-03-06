import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import { getInitials, getAvatarColor } from '@/utils/helpers';
import { SIZES } from '@/constants/layout';
import { s } from '@/utils/responsive';

interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle;
  showStatus?: boolean;
  isOnline?: boolean;
}

export function Avatar({
  name,
  imageUrl,
  size = 'md',
  style,
  showStatus,
  isOnline,
}: AvatarProps) {
  const initials = getInitials(name);
  const backgroundColor = getAvatarColor(name);
  
  const getSizeValue = (): number => {
    switch (size) {
      case 'sm':
        return SIZES.avatar.sm;
      case 'lg':
        return SIZES.avatar.lg;
      case 'xl':
        return SIZES.avatar.xl;
      default:
        return SIZES.avatar.md;
    }
  };

  const sizeValue = getSizeValue();
  const fontSize = sizeValue * 0.4;
  const statusSize = sizeValue * 0.3;

  return (
    <View style={[styles.container, { width: sizeValue, height: sizeValue }, style]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={[
            styles.image, 
            { 
              width: sizeValue, 
              height: sizeValue, 
              borderRadius: sizeValue / 2 
            }
          ]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width: sizeValue,
              height: sizeValue,
              borderRadius: sizeValue / 2,
              backgroundColor,
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize }]}>
            {initials}
          </Text>
        </View>
      )}
      
      {showStatus && (
        <View
          style={[
            styles.statusDot,
            isOnline ? styles.statusOnline : styles.statusOffline,
            { 
              width: statusSize, 
              height: statusSize,
              borderRadius: statusSize / 2,
              borderWidth: s(2),
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderColor: '#FFFFFF',
  },
  statusOnline: {
    backgroundColor: '#10B981',
  },
  statusOffline: {
    backgroundColor: '#9CA3AF',
  },
});
