import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius } from '../constants/spacing';
import { typography } from '../constants/typography';
import { TranscriptionItem } from '../services/api';

interface ProductCardProps {
  item: TranscriptionItem;
  isEditing: boolean;
  onUpdate: (productName: string, amount: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ item, isEditing, onUpdate }) => {
  const { colors } = useTheme();
  const [productName, setProductName] = useState(item.product_name);
  const [amount, setAmount] = useState(item.amount.toString());

  const handleNameChange = (text: string) => {
    setProductName(text);
    onUpdate(text, parseInt(amount) || 0);
  };

  const handleAmountChange = (text: string) => {
    const numericText = text.replace(/[^0-9]/g, '');
    setAmount(numericText);
    onUpdate(productName, parseInt(numericText) || 0);
  };

  const incrementAmount = () => {
    const newAmount = (parseInt(amount) || 0) + 1;
    setAmount(newAmount.toString());
    onUpdate(productName, newAmount);
  };

  const decrementAmount = () => {
    const currentAmount = parseInt(amount) || 0;
    if (currentAmount > 0) {
      const newAmount = currentAmount - 1;
      setAmount(newAmount.toString());
      onUpdate(productName, newAmount);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border.light }]}>
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <Ionicons name="cube-outline" size={24} color={colors.primary} />
          <View style={styles.info}>
            {isEditing ? (
              <TextInput
                style={[styles.nameInput, { color: colors.text.primary, borderColor: colors.border.light }]}
                value={productName}
                onChangeText={handleNameChange}
                placeholder="Nombre del producto"
                placeholderTextColor={colors.text.secondary}
              />
            ) : (
              <Text style={[styles.productName, { color: colors.text.primary }]}>
                {item.product_name}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.rightSection}>
          {isEditing ? (
            <View style={styles.amountControls}>
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: colors.background }]}
                onPress={decrementAmount}
              >
                <Ionicons name="remove" size={20} color={colors.primary} />
              </TouchableOpacity>

              <TextInput
                style={[styles.amountInput, { color: colors.text.primary, borderColor: colors.border.light }]}
                value={amount}
                onChangeText={handleAmountChange}
                keyboardType="number-pad"
                maxLength={4}
              />

              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: colors.background }]}
                onPress={incrementAmount}
              >
                <Ionicons name="add" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.amountBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.amountText, { color: colors.primary }]}>
                {item.amount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default ProductCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
  productName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  nameInput: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
  },
  rightSection: {
    marginLeft: spacing.md,
  },
  amountBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    minWidth: 50,
    alignItems: 'center',
  },
  amountText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  amountControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountInput: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    width: 60,
    textAlign: 'center',
  },
});
