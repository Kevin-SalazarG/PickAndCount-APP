import React, { useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Text, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import RecordingIndicator from '../components/RecordingIndicator';
import LoadingScreen from './LoadingScreen';
import ReviewScreen from './ReviewScreen';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius } from '../constants/spacing';
import { fontSize, fontWeight } from '../constants/typography';
import { TranscriptionResponse, TranscriptionItem } from '../services/api';
import { Flight } from '../types/flight.types';
import { getApiUrl } from '../config/api';

interface Product {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface ProductDetailScreenProps {
  product: Product;
  flight: Flight;
  onBack: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ProductDetailScreen({
  product,
  flight,
  onBack,
  onConfirm,
  onCancel,
}: ProductDetailScreenProps) {
  const { colors } = useTheme();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generatedImageUri, setGeneratedImageUri] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [fillPercentage, setFillPercentage] = useState(50);
  const [recordingEnabled, setRecordingEnabled] = useState(false);

  // Generar porcentaje aleatorio (entre 20 y 100 en pasos de 10)
  const generateRandomPercentage = (): number => {
    const percentages = [20, 30, 40, 50, 60, 70, 80, 90, 100];
    return percentages[Math.floor(Math.random() * percentages.length)];
  };

  // Generar imagen cuando el componente se monta
  useEffect(() => {
    const randomPercentage = generateRandomPercentage();
    setFillPercentage(randomPercentage);
    generateImage(randomPercentage);
  }, []);

  // Iniciar grabación solo cuando la imagen esté lista
  useEffect(() => {
    if (recordingEnabled && !recording) {
      startRecording();
    }
  }, [recordingEnabled]);

  const generateImage = async (percentage: number = fillPercentage) => {
    setLoadingImage(true);
    setImageError(null);

    try {
      const apiUrl = getApiUrl('GENERATE_IMAGE');
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          products: [product.name],
          percentage: percentage,
        }),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const blob = await response.blob();
      const uri = URL.createObjectURL(blob);
      setGeneratedImageUri(uri);
      setRecordingEnabled(true);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error desconocido';
      console.error('Error al generar imagen:', errorMsg);
      setImageError(`No se pudo generar la imagen: ${errorMsg}`);
      Alert.alert('Error', `No se pudo generar la imagen: ${errorMsg}`);
    } finally {
      setLoadingImage(false);
    }
  };

  const startRecording = async () => {
    if (!recordingEnabled) {
      Alert.alert('Espera', 'Primero debe cargar la imagen del cajón');
      return;
    }

    try {
      const permission = await Audio.requestPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert('Permiso denegado', 'Se necesita permiso para grabar audio');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(recording);
    } catch (err) {
      console.error('Error al iniciar grabación:', err);
    }
  };

  const stopRecording = async (shouldSave: boolean) => {
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });

      const uri = recording.getURI();

      if (shouldSave && uri) {
        setAudioUri(uri);
        console.log('Audio guardado en:', uri);
      } else {
        console.log('Audio descartado');
      }

      setRecording(null);
    } catch (err) {
      console.error('Error al detener grabación:', err);
    }
  };

  const handleBack = () => {
    stopRecording(false);
    onBack();
  };

  const handleCancel = () => {
    stopRecording(false);
    onCancel();
  };

  const handleConfirm = async () => {
    await stopRecording(true);
    setIsProcessing(true);
  };

  const handleProcessingComplete = (response: TranscriptionResponse) => {
    setIsProcessing(false);
    setTranscriptionResult(response);
  };

  const handleProcessingError = (error: string) => {
    setIsProcessing(false);
    setErrorMessage(error);
    Alert.alert('Error', error, [
      { text: 'OK', onPress: () => setErrorMessage(null) }
    ]);
  };

  const handleReviewSave = (items: TranscriptionItem[]) => {
    console.log('Productos guardados:', items);
    onConfirm();
  };

  const handleReviewCancel = () => {
    setTranscriptionResult(null);
  };

  if (isProcessing && audioUri) {
    return (
      <LoadingScreen
        audioUri={audioUri}
        onComplete={handleProcessingComplete}
        onError={handleProcessingError}
      />
    );
  }

  if (transcriptionResult) {
    return (
      <ReviewScreen
        items={transcriptionResult.items}
        transcribedText={transcriptionResult.text}
        onSave={handleReviewSave}
        onCancel={handleReviewCancel}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={[styles.productName, { color: colors.text.primary }]}>
            {product.name}
          </Text>
          <Text style={[styles.productSubtitle, { color: colors.text.secondary }]}>
            Llenado: {fillPercentage}%
          </Text>
        </View>

        <RecordingIndicator />
      </View>

      {recordingEnabled ? (
        <View style={[styles.recordingWarning, { backgroundColor: '#FF4444' }]}>
          <Ionicons name="radio-button-on" size={16} color="#FFFFFF" />
          <Text style={styles.recordingWarningText}>
            Siendo grabado
          </Text>
        </View>
      ) : (
        <View style={[styles.recordingWarning, { backgroundColor: '#FFA500' }]}>
          <Ionicons name="hourglass" size={16} color="#FFFFFF" />
          <Text style={styles.recordingWarningText}>
            Cargando imagen...
          </Text>
        </View>
      )}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.imageContainer, { backgroundColor: colors.surface }]}>
          {loadingImage ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
                Generando imagen...
              </Text>
            </View>
          ) : imageError ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={48} color="#FF6B6B" />
              <Text style={[styles.errorText, { color: '#FF6B6B' }]}>
                {imageError}
              </Text>
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: colors.primary }]}
                onPress={() => generateImage(fillPercentage)}
              >
                <Text style={styles.retryButtonText}>Reintentar</Text>
              </TouchableOpacity>
            </View>
          ) : generatedImageUri ? (
            <Image
              source={{ uri: generatedImageUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : null}
        </View>

        {generatedImageUri && (
          <TouchableOpacity
            style={styles.cameraButton}
            activeOpacity={0.8}
            onPress={() => {
              const newPercentage = generateRandomPercentage();
              setFillPercentage(newPercentage);
              generateImage(newPercentage);
            }}
          >
            <Ionicons name="refresh" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border.light }]}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton, { backgroundColor: colors.border.medium }]}
          onPress={handleCancel}
          activeOpacity={0.7}
        >
          <Text style={[styles.buttonText, { color: colors.text.primary }]}>
            Cancelar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            styles.confirmButton,
            { backgroundColor: recordingEnabled ? '#4CAF50' : '#CCCCCC' },
          ]}
          onPress={handleConfirm}
          activeOpacity={0.7}
          disabled={!recordingEnabled}
        >
          <Ionicons name="checkmark" size={20} color="#FFFFFF" style={styles.buttonIcon} />
          <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>
            Confirmar
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerInfo: {
    flex: 1,
  },
  productName: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  productSubtitle: {
    fontSize: fontSize.base,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  imageContainer: {
    width: '100%',
    height: '80%',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: fontSize.base,
    marginTop: spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  errorText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  cameraButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 144, 226, 0.9)',
    marginTop: spacing.lg,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  cancelButton: {},
  confirmButton: {},
  buttonIcon: {
    marginRight: spacing.xs,
  },
  buttonText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  recordingWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  recordingWarningText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: '#FFFFFF',
  },
});
