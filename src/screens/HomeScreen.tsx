import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, RefreshControl, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import List from '../components/List';
import Card from '../components/Card';
import Badge from '../components/Badge';
import ThemeToggle from '../components/ThemeToggle';
import GradientText from '../components/GradientText';
import TrolleyScreen from './TrolleyScreen';
import { Flight } from '../types/flight.types';
import { useTheme } from '../contexts/ThemeContext';
import { spacing } from '../constants/spacing';
import { fontSize, fontWeight } from '../constants/typography';

const MOCK_FLIGHTS: Flight[] = [
  {
    id: '1',
    flightNumber: 'AM123',
    time: '14:30',
    destination: 'Ciudad de México',
    status: 'pending',
    mealCount: 45,
    airline: 'Aeroméxico',
  },
  {
    id: '2',
    flightNumber: 'VB456',
    time: '16:15',
    destination: 'Cancún',
    status: 'in-progress',
    mealCount: 38,
    airline: 'Volaris',
  },
  {
    id: '3',
    flightNumber: 'Y4789',
    time: '18:45',
    destination: 'Guadalajara',
    status: 'pending',
    mealCount: 52,
    airline: 'Volaris',
  },
  {
    id: '4',
    flightNumber: 'AM890',
    time: '20:00',
    destination: 'Monterrey',
    status: 'delivered',
    mealCount: 41,
    airline: 'Aeroméxico',
  },
];

const STATUS_LABELS = {
  pending: 'Pendiente',
  'in-progress': 'En Proceso',
  delivered: 'Entregado',
};

export default function HomeScreen() {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);

  const STATUS_COLORS = {
    pending: colors.status.pending,
    'in-progress': colors.status.inProgress,
    delivered: colors.status.delivered,
  };

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const renderFlightCard = (flight: Flight, index: number) => (
    <TouchableOpacity 
      key={flight.id}
      activeOpacity={0.9}
      onPress={() => setSelectedFlight(flight)}
    >
      <Card animated index={index}>
        <View style={styles.header}>
          <View style={styles.flightInfo}>
            <Ionicons name="airplane" size={20} color={colors.primary} style={styles.icon} />
            <View>
              <Text style={[styles.flightNumber, { color: colors.text.primary }]}>
                {flight.flightNumber}
              </Text>
              <Text style={[styles.airline, { color: colors.text.secondary }]}>
                {flight.airline}
              </Text>
            </View>
          </View>
          <View style={[styles.timeContainer, { backgroundColor: colors.background }]}>
            <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
            <Text style={[styles.time, { color: colors.text.primary }]}>
              {flight.time}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border.light }]} />

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="location-outline" size={16} color={colors.text.secondary} />
              <Text style={[styles.detailLabel, { color: colors.text.secondary }]}>
                Destino:
              </Text>
            </View>
            <Text style={[styles.detailValue, { color: colors.text.primary }]}>
              {flight.destination}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="restaurant-outline" size={16} color={colors.text.secondary} />
              <Text style={[styles.detailLabel, { color: colors.text.secondary }]}>
                Comidas:
              </Text>
            </View>
            <Text style={[styles.detailValue, { color: colors.text.primary }]}>
              {flight.mealCount}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailLabelContainer}>
              <Ionicons name="checkmark-circle-outline" size={16} color={colors.text.secondary} />
              <Text style={[styles.detailLabel, { color: colors.text.secondary }]}>
                Estado:
              </Text>
            </View>
            <Badge 
              label={STATUS_LABELS[flight.status]} 
              color={STATUS_COLORS[flight.status]}
            />
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <>
      {selectedFlight ? (
        <TrolleyScreen 
          flight={selectedFlight} 
          onBack={() => setSelectedFlight(null)} 
        />
      ) : (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={styles.content}>
            <View style={styles.titleContainer}>
              <GradientText style={styles.title}>
                Entregas de Hoy
              </GradientText>
              <ThemeToggle />
            </View>
            {loading ? (
              <View>
                <Card skeleton />
                <View style={{ height: spacing.md }} />
                <Card skeleton />
                <View style={{ height: spacing.md }} />
                <Card skeleton />
                <View style={{ height: spacing.md }} />
                <Card skeleton />
              </View>
            ) : (
              <List
                data={MOCK_FLIGHTS}
                renderItem={(item, index) => renderFlightCard(item, index)}
                keyExtractor={(item) => item.id}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.primary}
                    colors={[colors.primary]}
                  />
                }
              />
            )}
          </View>
        </SafeAreaView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  flightInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  flightNumber: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  airline: {
    fontSize: fontSize.base,
    marginTop: 2,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  time: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.lg * 1.2,
  },
  divider: {
    height: 1,
    marginBottom: spacing.md,
  },
  details: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  detailLabel: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
  },
  detailValue: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
  },
});