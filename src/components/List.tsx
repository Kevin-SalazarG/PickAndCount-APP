import React, { ReactElement } from 'react';
import { StyleSheet, FlatList, FlatListProps, ViewStyle } from 'react-native';
import { spacing } from '../constants/spacing';

interface ListProps<T> extends Omit<FlatListProps<T>, 'renderItem'> {
  data: T[];
  renderItem: (item: T, index: number) => ReactElement;
  keyExtractor: (item: T, index: number) => string;
  contentContainerStyle?: ViewStyle;
}

function List<T>({ 
  data, 
  renderItem, 
  keyExtractor, 
  contentContainerStyle,
  ...props 
}: ListProps<T>) {
  return (
    <FlatList
      data={data}
      keyExtractor={keyExtractor}
      renderItem={({ item, index }) => renderItem(item, index)}
      contentContainerStyle={[styles.listContent, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
}

export default List;

const styles = StyleSheet.create({
  listContent: {
    gap: spacing.md,
  },
});