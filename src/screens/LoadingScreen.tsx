import React, { useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing } from '../constants/spacing';
import { fontSize, fontWeight } from '../constants/typography';
import { transcribeAudio, TranscriptionResponse } from '../services/api';

interface LoadingScreenProps {
  audioUri: string;
  onComplete: (response: TranscriptionResponse) => void;
  onError: (error: string) => void;
}

export default function LoadingScreen({ audioUri, onComplete, onError }: LoadingScreenProps) {
  const { colors } = useTheme();
  const [status, setStatus] = useState('Procesando audio...');

  useEffect(() => {
    const processAudio = async () => {
      try {
        setStatus('Transcribiendo tu grabación');
        const response = await transcribeAudio(audioUri);

        setStatus('Procesamiento completado');
        await new Promise(resolve => setTimeout(resolve, 500));

        onComplete(response);
      } catch (error) {
        console.error('Error en API:', error);
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        onError(errorMessage);
      }
    };

    processAudio();
  }, [audioUri]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {status}
        </Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          Por favor espera un momento
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.md,
    textAlign: 'center',
  },
});