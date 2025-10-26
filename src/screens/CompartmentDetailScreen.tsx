import React, { useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Text, TouchableOpacity, Image, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import RecordingIndicator from '../components/RecordingIndicator';
import LoadingScreen from './LoadingScreen';
import ReviewScreen from './ReviewScreen';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius } from '../constants/spacing';
import { fontSize, fontWeight } from '../constants/typography';
import { Compartment } from '../types/trolley.types';
import { TranscriptionResponse, TranscriptionItem } from '../services/api';

interface CompartmentDetailScreenProps {
  compartment: Compartment;
  onBack: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

const IMAGES_MAP: { [key: number]: any } = {
  0: require('../../assets/images/compartments/foto_0.jpg'),
  10: require('../../assets/images/compartments/foto_10.jpg'),
  20: require('../../assets/images/compartments/foto_20.jpg'),
  30: require('../../assets/images/compartments/foto_30.jpg'),
  40: require('../../assets/images/compartments/foto_40.jpg'),
  50: require('../../assets/images/compartments/foto_50.jpg'),
  60: require('../../assets/images/compartments/foto_60.jpg'),
  70: require('../../assets/images/compartments/foto_70.jpg'),
  80: require('../../assets/images/compartments/foto_80.jpg'),
  90: require('../../assets/images/compartments/foto_90.jpg'),
  100: require('../../assets/images/compartments/foto_100.jpg'),
};

export default function CompartmentDetailScreen({
  compartment,
  onBack,
  onConfirm,
  onCancel,
}: CompartmentDetailScreenProps) {
  const { colors } = useTheme();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getRoundedPercentage = (percentage: number): number => {
    return Math.round(percentage / 10) * 10;
  };

  const getCompartmentImage = () => {
    const roundedPercentage = getRoundedPercentage(compartment.fillPercentage);
    return IMAGES_MAP[roundedPercentage] || IMAGES_MAP[50];
  };

  const startRecording = async () => {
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

  useEffect(() => {
    startRecording();

    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
    };
  }, []);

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
          <Text style={[styles.compartmentName, { color: colors.text.primary }]}>
            {compartment.name}
          </Text>
          <Text style={[styles.compartmentSubtitle, { color: colors.text.secondary }]}>
            {compartment.itemCount} items - {compartment.fillPercentage}% lleno
          </Text>
        </View>

        <RecordingIndicator />
      </View>

      <View style={[styles.recordingWarning, { backgroundColor: '#FF4444' }]}>
        <Ionicons name="radio-button-on" size={16} color="#FFFFFF" />
        <Text style={styles.recordingWarningText}>
          Siendo grabado
        </Text>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.imageContainer, { backgroundColor: colors.surface }]}>
          <Image
            source={getCompartmentImage()}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        <TouchableOpacity 
          style={styles.cameraButton}
          activeOpacity={0.8}
        >
          <Ionicons name="camera" size={24} color="#FFFFFF" />
        </TouchableOpacity>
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
          style={[styles.button, styles.confirmButton, { backgroundColor: '#4CAF50' }]}
          onPress={handleConfirm}
          activeOpacity={0.7}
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
  compartmentName: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  compartmentSubtitle: {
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
  cameraButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 144, 226, 0.9)',
    marginTop: spacing.md,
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