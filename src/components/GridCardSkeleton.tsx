import React from 'react';
import { StyleSheet, View } from 'react-native';
import Card from './Card';
import Skeleton from './Skeleton';
import { spacing, borderRadius } from '../constants/spacing';

interface GridCardSkeletonProps {
  rows?: number;
}

const GridCardSkeleton: React.FC<GridCardSkeletonProps> = ({ rows = 3 }) => {
  return (
    <Card>
      <View style={styles.header}>
        <Skeleton width={24} height={24} borderRadiusSize={borderRadius.sm} />
        <Skeleton width="60%" height={16} />
      </View>
      {[...Array(rows)].map((_, index) => (
        <View key={index} style={styles.row}>
          <Skeleton width={60} height={14} />
          <Skeleton width={40} height={20} borderRadiusSize={borderRadius.lg} />
        </View>
      ))}
      <Skeleton width="100%" height={4} />
    </Card>
  );
};

export default GridCardSkeleton;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
});