import React, { ReactNode, useEffect } from 'react';
import { StyleSheet, ViewStyle, Platform, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withDelay,
  withRepeat,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { spacing, borderRadius } from '../constants/spacing';
import { useTheme } from '../contexts/ThemeContext';
import Skeleton from './Skeleton';

interface CardProps {
  children?: ReactNode;
  style?: ViewStyle;
  animated?: boolean;
  index?: number;
  skeleton?: boolean;
}

const Card: React.FC<CardProps> = ({ children, style, animated = false, index = 0, skeleton = false }) => {
  const { colors, isDark } = useTheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(animated ? 0 : 1);
  const translateY = useSharedValue(animated ? 30 : 0);

  useEffect(() => {
    if (animated) {
      const delay = index * 100;
      opacity.value = withDelay(delay, withTiming(1, { duration: 500 }));
      translateY.value = withDelay(delay, withTiming(0, { duration: 500 }));
    }
  }, [animated, index]);

  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      scale.value = withSpring(0.97, {
        damping: 15,
        stiffness: 200,
      });
    })
    .onFinalize(() => {
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 200,
      });
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value },
      ],
      opacity: opacity.value,
    };
  });

  const renderSkeletonContent = () => (
    <View>
      <View style={styles.skeletonHeader}>
        <View style={styles.skeletonFlightInfo}>
          <Skeleton width={20} height={20} borderRadiusSize={borderRadius.sm} />
          <View style={styles.skeletonFlightDetails}>
            <Skeleton width={80} height={24} />
            <View style={styles.skeletonSpacer} />
            <Skeleton width={100} height={14} />
          </View>
        </View>
        <Skeleton width={70} height={40} borderRadiusSize={borderRadius.md} />
      </View>

      <View style={styles.skeletonDivider}>
        <Skeleton width="100%" height={1} />
      </View>

      <View style={styles.skeletonDetails}>
        <View style={styles.skeletonDetailRow}>
          <View style={styles.skeletonDetailLeft}>
            <Skeleton width={16} height={16} borderRadiusSize={borderRadius.sm} />
            <Skeleton width={60} height={14} />
          </View>
          <Skeleton width={120} height={14} />
        </View>

        <View style={styles.skeletonDetailRow}>
          <View style={styles.skeletonDetailLeft}>
            <Skeleton width={16} height={16} borderRadiusSize={borderRadius.sm} />
            <Skeleton width={60} height={14} />
          </View>
          <Skeleton width={30} height={14} />
        </View>

        <View style={styles.skeletonDetailRow}>
          <View style={styles.skeletonDetailLeft}>
            <Skeleton width={16} height={16} borderRadiusSize={borderRadius.sm} />
            <Skeleton width={60} height={14} />
          </View>
          <Skeleton width={80} height={24} borderRadiusSize={borderRadius.lg} />
        </View>
      </View>
    </View>
  );

  const cardContent = (
    <Animated.View
      style={[
        styles.card,
        { 
          backgroundColor: colors.surface,
          borderColor: isDark ? colors.border.light : 'transparent',
          borderWidth: isDark ? 1 : 0,
        },
        Platform.OS === 'ios' ? styles.shadowIOS : styles.shadowAndroid,
        animated && animatedStyle,
        style,
      ]}
    >
      {skeleton ? renderSkeletonContent() : children}
    </Animated.View>
  );

  if (animated && !skeleton) {
    return <GestureDetector gesture={tapGesture}>{cardContent}</GestureDetector>;
  }

  return cardContent;
};

export default Card;

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  shadowIOS: {
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  shadowAndroid: {
    elevation: 4,
  },
  skeletonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  skeletonFlightInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skeletonFlightDetails: {
    marginLeft: spacing.sm,
  },
  skeletonSpacer: {
    height: spacing.xs,
  },
  skeletonDivider: {
    marginBottom: spacing.md,
  },
  skeletonDetails: {
    gap: spacing.sm,
  },
  skeletonDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skeletonDetailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});