import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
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

// Mock data - replace with actual favorites from backend
const favoritePlaces = [
  {
    id: 1,
    title: 'Paris',
    description: 'The City of Light with iconic landmarks and romantic atmosphere.',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600',
    location: 'France',
  },
  {
    id: 2,
    title: 'Athens',
    description: 'Ancient history meets modern culture in this vibrant city.',
    image: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=600',
    location: 'Greece',
  },
];

export default function FavoritesScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#511182', '#5941A9', '#A857FF', '#B081ED']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Favorites</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {favoritePlaces.length === 0 ? (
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
                <TouchableOpacity key={place.id} style={styles.card} activeOpacity={0.9}>
                  <ImageBackground
                    source={{ uri: place.image }}
                    style={styles.cardImage}
                    imageStyle={styles.cardImageStyle}
                  >
                    <LinearGradient
                      colors={['transparent', 'rgba(0, 0, 0, 0.7)']}
                      style={styles.cardGradient}
                    >
                      <TouchableOpacity style={styles.favoriteButton}>
                        <Ionicons name="heart" size={24} color="#FF1493" />
                      </TouchableOpacity>
                      <View style={styles.cardContent}>
                        <Text style={styles.cardTitle}>{place.title}</Text>
                        <View style={styles.locationRow}>
                          <Ionicons name="location" size={14} color="#fff" />
                          <Text style={styles.cardLocation}>{place.location}</Text>
                        </View>
                        <Text style={styles.cardDescription} numberOfLines={2}>
                          {place.description}
                        </Text>
                      </View>
                    </LinearGradient>
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  headerSpacer: {
    width: 40,
    height: 40,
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
    borderRadius: 16,
    overflow: 'hidden',
    height: 200,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImageStyle: {
    borderRadius: 16,
  },
  cardGradient: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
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
  },
  cardDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
  },
});
