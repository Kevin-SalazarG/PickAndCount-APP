import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import GridCardSkeleton from '../components/GridCardSkeleton';
import ProductDetailScreen from './ProductDetailScreen';
import { useTheme } from '../contexts/ThemeContext';
import { spacing } from '../constants/spacing';
import { fontSize, fontWeight } from '../constants/typography';
import { Flight } from '../types/flight.types';

interface TrolleyScreenProps {
  flight: Flight;
  onBack: () => void;
}

interface Product {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Vino',
    icon: 'wine-outline',
    color: '#8B0000',
  },
  {
    id: '2',
    name: 'Papas',
    icon: 'fast-food-outline',
    color: '#D4A574',
  },
  {
    id: '3',
    name: 'Coca Cola',
    icon: 'water-outline',
    color: '#8B0000',
  },
  {
    id: '4',
    name: 'Sandwich',
    icon: 'fast-food-outline',
    color: '#CD853F',
  },
  {
    id: '5',
    name: 'Vaso',
    icon: 'water-outline',
    color: '#87CEEB',
  },
  {
    id: '6',
    name: 'Galletas',
    icon: 'pizza-outline',
    color: '#D2B48C',
  },
  {
    id: '7',
    name: 'Jugo',
    icon: 'water-outline',
    color: '#FF6B6B',
  },
  {
    id: '8',
    name: 'Agua',
    icon: 'water-outline',
    color: '#4DA6FF',
  },
];


export default function TrolleyScreen({ flight, onBack }: TrolleyScreenProps) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  }, []);

  const renderProductCard = (product: Product, index: number) => (
    <View key={product.id} style={styles.productWrapper}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setSelectedProduct(product)}
      >
        <Card animated index={index}>
          <View style={styles.productIconContainer}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: product.color },
              ]}
            >
              <Ionicons
                name={product.icon as any}
                size={32}
                color="#FFFFFF"
              />
            </View>
          </View>

          <Text style={[styles.productName, { color: colors.text.primary }]}>
            {product.name}
          </Text>

          <View style={styles.productAction}>
            <Ionicons name="camera" size={18} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.primary }]}>
              Generar imagen
            </Text>
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );

  return (
    <>
      {selectedProduct ? (
        <ProductDetailScreen
          product={selectedProduct}
          flight={flight}
          onBack={() => setSelectedProduct(null)}
          onConfirm={() => {
            setSelectedProduct(null);
          }}
          onCancel={() => setSelectedProduct(null)}
        />
      ) : (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>

            <View style={styles.flightInfo}>
              <Text style={[styles.flightNumber, { color: colors.text.primary }]}>
                {flight.flightNumber}
              </Text>
              <Text style={[styles.flightDestination, { color: colors.text.secondary }]}>
                {flight.destination} - {flight.time}
              </Text>
            </View>
          </View>

          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.title, { color: colors.text.primary }]}>
              Productos del Trolley
            </Text>

            {loading ? (
              <View style={styles.grid}>
                {[...Array(8)].map((_, index) => (
                  <View key={`skeleton-${index}`} style={styles.productWrapper}>
                    <GridCardSkeleton rows={2} />
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.grid}>
                {MOCK_PRODUCTS.map((product, index) =>
                  renderProductCard(product, index)
                )}
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
  },
  flightInfo: {
    flex: 1,
  },
  flightNumber: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  flightDestination: {
    fontSize: fontSize.base,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  productWrapper: {
    width: `48%`,
  },
  productIconContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  productAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  actionText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
});