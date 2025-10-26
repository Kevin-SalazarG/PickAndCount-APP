import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { borderRadius } from '../constants/spacing';

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  style?: ViewStyle;
  borderRadiusSize?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({ 
  width = '100%', 
  height = 20, 
  style,
  borderRadiusSize = borderRadius.md 
}) => {
  const { colors, isDark } = useTheme();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  const backgroundColor = isDark ? colors.border.light : '#E0E0E0';

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          backgroundColor,
          borderRadius: borderRadiusSize,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};

export default Skeleton;