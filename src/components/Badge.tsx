import React from 'react';
import { StyleSheet, View, Text, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, borderRadius } from '../constants/spacing';
import { fontSize, fontWeight } from '../constants/typography';
import { useTheme } from '../contexts/ThemeContext';

interface BadgeProps {
  label: string;
  color?: string;
  style?: ViewStyle;
  gradient?: boolean;
}

const Badge: React.FC<BadgeProps> = ({ label, color, style, gradient = true }) => {
  const { colors } = useTheme();
  const backgroundColor = color || colors.primary;

  const lightenColor = (hex: string, percent: number): string => {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1);
  };

  if (gradient) {
    return (
      <LinearGradient
        colors={[backgroundColor, lightenColor(backgroundColor, 20)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.badge, style]}
      >
        <Text style={styles.text}>{label}</Text>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.badge, { backgroundColor }, style]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

export default Badge;

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
  },
  text: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
});