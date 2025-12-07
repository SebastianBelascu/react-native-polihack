import Background from '@/components/Background';
import { useAuth } from '@/contexts/AuthContext';
import { PhotoInteraction, sendGalleryInteractions } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ImageBackground,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Sample photos for preferences
const SAMPLE_PHOTOS = [
  {
    id: 'beach_01',
    url: 'https://images.unsplash.com/photo-1476900543704-4312b78632f8?q=80&w=1287&auto=format&fit=crop',
    title: 'Beach Paradise',
  },
  {
    id: 'mountain_01',
    url: 'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?q=80&w=2340&auto=format&fit=crop',
    title: 'Mountain Peak',
  },
  {
    id: 'city_01',
    url: 'https://images.unsplash.com/photo-1528543606781-2f6e6857f318?q=80&w=1365&auto=format&fit=crop',
    title: 'City Lights',
  },
  {
    id: 'nature_01',
    url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2560&auto=format&fit=crop',
    title: 'Forest Trail',
  },
  {
    id: 'architecture_01',
    url: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?q=80&w=1287&auto=format&fit=crop',
    title: 'Modern Architecture',
  },
];

export default function GalleryPreferencesScreen() {
  const router = useRouter();
  const { authToken, completeGallery } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [interactions, setInteractions] = useState<PhotoInteraction[]>([]);

  const sendInteractionsMutation = useMutation({
    mutationFn: async (photos: PhotoInteraction[]) => {
      if (!authToken) throw new Error('No auth token');
      return await sendGalleryInteractions(photos, authToken);
    },
  });

  const currentPhoto = SAMPLE_PHOTOS[currentIndex];
  const progress = ((currentIndex + 1) / SAMPLE_PHOTOS.length) * 100;

  const handleReaction = (reaction: 'LIKE' | 'DISLIKE') => {
    const newInteraction: PhotoInteraction = {
      id: currentPhoto.id,
      url: currentPhoto.url,
      reaction,
    };

    const updatedInteractions = [...interactions, newInteraction];
    setInteractions(updatedInteractions);

    // Move to next photo or finish
    if (currentIndex < SAMPLE_PHOTOS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // All photos rated, send to backend
      handleFinish(updatedInteractions);
    }
  };

  const handleFinish = async (finalInteractions: PhotoInteraction[]) => {
    try {
      // Send interactions
      const sendResult = await sendInteractionsMutation.mutateAsync(finalInteractions);
      
      if (!sendResult.success) {
        Alert.alert('Error', sendResult.error || 'Failed to save preferences');
        return;
      }

      // Mark gallery as completed
      await completeGallery();
      
      // Navigate to home
      router.replace('/(app)/' as any);
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error('Gallery preferences error:', error);
    }
  };

  const isLoading = sendInteractionsMutation.isPending;

  return (
    <View style={styles.container}>
      <Background />
      <StatusBar barStyle="light-content" />

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {currentIndex + 1} / {SAMPLE_PHOTOS.length}
        </Text>
      </View>

      {/* Title */}
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Choose Your Preferences</Text>
        <Text style={styles.subtitle}>Like or dislike these photos to personalize your experience</Text>
      </View>

      {/* Photo Display */}
      <View style={styles.photoContainer}>
        <ImageBackground
          source={{ uri: currentPhoto.url }}
          style={styles.photoImage}
          imageStyle={styles.photoImageStyle}
        >
          <View style={styles.photoGradient}>
            <Text style={styles.photoTitle}>{currentPhoto.title}</Text>
          </View>
        </ImageBackground>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.dislikeButton}
          onPress={() => handleReaction('DISLIKE')}
          disabled={isLoading}
        >
          <Ionicons name="close" size={48} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.likeButton}
          onPress={() => handleReaction('LIKE')}
          disabled={isLoading}
        >
          <Ionicons name="heart" size={48} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Loading Overlay */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Saving your preferences...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    fontFamily: 'Montserrat-SemiBold',
  },
  headerContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'Montserrat-Bold',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontFamily: 'Montserrat-Regular',
  },
  photoContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  photoImage: {
    width: '100%',
    height: height * 0.5,
    borderRadius: 20,
    overflow: 'hidden',
  },
  photoImageStyle: {
    borderRadius: 20,
  },
  photoGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  photoTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'Montserrat-Bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  dislikeButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 87, 87, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(255, 87, 87, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  likeButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(76, 175, 80, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#fff',
    fontFamily: 'Montserrat-Regular',
  },
});
