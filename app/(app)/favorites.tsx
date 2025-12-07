import Background from '@/components/Background';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { getFavorites, removeFavorite } from '@/services/favorites';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function FavoritesScreen() {
  const router = useRouter();
  const { authToken } = useAuth();
  const queryClient = useQueryClient();

  const { data: favoritesData, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: async () => {
      if (!authToken) return { success: false, error: 'No auth token' };
      return await getFavorites(authToken);
    },
    enabled: !!authToken,
  });

  const handleRemoveFavorite = async (locationId: string) => {
    if (!authToken) return;

    const result = await removeFavorite(locationId, authToken);
    
    if (result.success) {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      Alert.alert('Success', 'Removed from favorites');
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const favoritePlaces = favoritesData?.success ? favoritesData.data.locations : [];

  return (
    <View style={styles.container}>
      <Background />
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Logo width={140} height={60} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color="#A857FF" />
            </View>
          ) : favoritePlaces.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="heart-outline" size={80} color="rgba(255, 255, 255, 0.5)" />
              <Text style={styles.emptyTitle}>No favorites yet</Text>
              <Text style={styles.emptyText}>
                Start adding places to your favorites to see them here
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.countText}>
                {favoritePlaces.length} {favoritePlaces.length === 1 ? 'place' : 'places'} saved
              </Text>

              {favoritePlaces.map((place) => (
                <TouchableOpacity 
                  key={place.id} 
                  style={styles.card}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/(app)/location/${place.id}` as any)}
                >
                  <View style={styles.cardImageContainer}>
                    <ImageBackground
                      source={{ uri: place.imageUrl }}
                      style={styles.cardImage}
                      imageStyle={styles.cardImageStyle}
                    >
                      <TouchableOpacity 
                        style={styles.favoriteButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleRemoveFavorite(place.id);
                        }}
                      >
                        <Ionicons name="heart" size={24} color="#FF5757" />
                      </TouchableOpacity>
                    </ImageBackground>
                  </View>
                  <View style={styles.glassContainer}>
                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>{place.city}</Text>
                      <View style={styles.locationRow}>
                        <Ionicons name="location" size={14} color="#fff" />
                        <Text style={styles.cardLocation}>{place.country}</Text>
                      </View>
                      {place.shortDescription && (
                        <Text style={styles.cardDescription} numberOfLines={2}>
                          {place.shortDescription}
                        </Text>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingBottom: 20,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
  },
  countText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardImageContainer: {
    width: '100%',
    height: 200,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImageStyle: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  glassContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    backdropFilter: 'blur(10px)',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'Montserrat-Bold',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  cardLocation: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    fontFamily: 'Montserrat-Regular',
  },
  cardDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
    fontFamily: 'Montserrat-Regular',
  },
});
