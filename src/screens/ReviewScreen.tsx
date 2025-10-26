import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius } from '../constants/spacing';
import { typography } from '../constants/typography';
import { TranscriptionItem, textToSpeech } from '../services/api';
import ProductCard from '../components/ProductCard';

interface ReviewScreenProps {
  items: TranscriptionItem[];
  transcribedText: string;
  onSave: (items: TranscriptionItem[]) => void;
  onCancel: () => void;
}

const ReviewScreen: React.FC<ReviewScreenProps> = ({ items, transcribedText, onSave, onCancel }) => {
  const { colors } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [editedItems, setEditedItems] = useState<TranscriptionItem[]>(items);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  useEffect(() => {
    playAudio();
  }, []);

  const playAudio = async () => {
    try {
      setIsLoadingAudio(true);
      const response = await textToSpeech(transcribedText);

      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mpeg;base64,${response.audio_base64}` },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (status.isLoaded) {
          if (status.didJustFinish) {
            setIsPlaying(false);
          }
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      Alert.alert('Error', 'No se pudo reproducir el audio');
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const handlePauseResume = async () => {
    if (!sound) return;

    try {
      const status = await sound.getStatusAsync();
      if (status.isLoaded) {
        if (status.isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
        } else {
          await sound.playAsync();
          setIsPlaying(true);
        }
      }
    } catch (error) {
      console.error('Error pausing/resuming audio:', error);
    }
  };


  const handleItemUpdate = (index: number, productName: string, amount: number) => {
    const newItems = [...editedItems];
    newItems[index] = { product_name: productName, amount };
    setEditedItems(newItems);
  };

  const handleSave = () => {
    onSave(editedItems);
  };

  const toggleEdit = () => {
    if (isEditing) {
      setEditedItems(items);
    }
    setIsEditing(!isEditing);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          Revisa que todo esté en orden
        </Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          Audio transcrito: "{transcribedText}"
        </Text>
      </View>

      <View style={[styles.audioControlsContainer, { backgroundColor: colors.surface, borderColor: colors.border.light }]}>
        {isLoadingAudio ? (
          <View style={styles.audioLoadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
              Generando audio...
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.audioButton, { backgroundColor: colors.primary }]}
            onPress={handlePauseResume}
            disabled={!sound}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.audioButtonText}>
              {isPlaying ? 'Pausar' : 'Reproducir'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.divider} />

      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
        Articulos recuperados:
      </Text>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {editedItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="warning-outline" size={48} color={colors.text.secondary} />
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
              No se encontraron productos en el audio
            </Text>
          </View>
        ) : (
          editedItems.map((item, index) => (
            <ProductCard
              key={index}
              item={item}
              isEditing={isEditing}
              onUpdate={(name, amount) => handleItemUpdate(index, name, amount)}
            />
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton, { borderColor: colors.primary }]}
          onPress={toggleEdit}
        >
          <Ionicons
            name={isEditing ? "close-outline" : "create-outline"}
            size={20}
            color={colors.primary}
          />
          <Text style={[styles.buttonText, { color: colors.primary }]}>
            {isEditing ? 'Cancelar' : 'Editar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <Ionicons name="checkmark-outline" size={20} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            Guardar
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ReviewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  secondaryButton: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  primaryButton: {
    borderWidth: 0,
  },
  buttonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  primaryButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  audioControlsContainer: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  audioLoadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.sm,
  },
  audioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  audioButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
});
