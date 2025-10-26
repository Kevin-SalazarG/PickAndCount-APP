import React, { useEffect } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { spacing } from '../constants/spacing';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const ThemeToggle: React.FC = () => {
  const { toggleTheme, isDark, colors } = useTheme();
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    rotation.value = withSpring(isDark ? 360 : 0, {
      damping: 15,
      stiffness: 100,
    });
  }, [isDark]);

  const handlePress = () => {
    scale.value = withSpring(0.8, {}, () => {
      scale.value = withSpring(1);
    });
    toggleTheme();
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotate: `${rotation.value}deg` },
        { scale: scale.value },
      ],
    };
  });

  return (
    <AnimatedTouchable 
      style={[
        styles.button, 
        { backgroundColor: colors.surface },
        animatedStyle,
      ]} 
      onPress={handlePress}
    >
      <Ionicons 
        name={isDark ? 'sunny' : 'moon'} 
        size={24} 
        color={colors.text.primary} 
      />
    </AnimatedTouchable>
  );
};

export default ThemeToggle;

const styles = StyleSheet.create({
  button: {
    padding: spacing.md,
    borderRadius: 50,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});