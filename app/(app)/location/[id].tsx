import { useAuth } from '@/contexts/AuthContext';
import { Location as ApiLocation } from '@/services/api';
import { addFavorite, removeFavorite } from '@/services/favorites';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function LocationDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { authToken } = useAuth();
  const queryClient = useQueryClient();
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview');

  const handleToggleFavorite = async () => {
    if (!authToken || !locationData) return;

    const newFavoriteState = !isFavorite;
    setIsFavorite(newFavoriteState);

    if (newFavoriteState) {
      const result = await addFavorite(locationData.id, authToken);
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ['favorites'] });
        Alert.alert('Success', 'Added to favorites');
      } else {
        setIsFavorite(false);
        Alert.alert('Error', result.error);
      }
    } else {
      const result = await removeFavorite(locationData.id, authToken);
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ['favorites'] });
        Alert.alert('Success', 'Removed from favorites');
      } else {
        setIsFavorite(true);
        Alert.alert('Error', result.error);
      }
    }
  };

  // Parse location data from params
  const locationData = params.locationData ? JSON.parse(params.locationData as string) as ApiLocation : null;
  
  if (!locationData) {
    return (
      <View style={styles.container}>
        <Text style={{ color: '#fff', textAlign: 'center', marginTop: 100 }}>Location not found</Text>
      </View>
    );
  }

  const title = `${locationData.city}, ${locationData.country}`;
  const image = locationData.imageUrl;
  const description = locationData.shortDescription || `Explore ${locationData.city}, ${locationData.country}`;
  const historyText = locationData.historyDescription || 'History information coming soon...';
  const matchScore = locationData.matchScore;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Hero Image with Gradient */}
      <ImageBackground
        source={{ uri: image }}
        style={styles.heroImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.3)', 'rgba(81,17,130,0.9)']}
          locations={[0, 0.6, 1]}
          style={styles.heroGradient}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.favoriteButton}
              onPress={handleToggleFavorite}
            >
              <Ionicons 
                name={isFavorite ? "heart" : "heart-outline"} 
                size={24} 
                color={isFavorite ? "#FF5757" : "#fff"} 
              />
            </TouchableOpacity>
          </View>

          {/* Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.locationTitle}>{title}</Text>
          </View>
        </LinearGradient>
      </ImageBackground>

      {/* Content Section */}
      <LinearGradient
        colors={['#511182', '#5941A9']}
        style={styles.contentContainer}
      >
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'history' && styles.activeTab]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
              History
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'overview' ? (
            <View style={styles.overviewContent}>
              {/* Description */}
              <Text style={styles.contentTitle}>About {locationData.city}</Text>
              <Text style={styles.description}>{description}</Text>
              
              {locationData.underground && (
                <View style={styles.undergroundBadge}>
                  <Ionicons name="eye-off" size={16} color="#A857FF" />
                  <Text style={styles.undergroundText}>Underground Spot</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.historyContent}>
              <Text style={styles.contentTitle}>History</Text>
              <Text style={styles.historyText}>{historyText}</Text>
            </View>
          )}
        </ScrollView>
      </LinearGradient>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => router.push('/(app)/home')}>
          <Ionicons name="home" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Ionicons name="compass-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Ionicons name="cart-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Ionicons name="notifications-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Ionicons name="person-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#511182',
  },
  heroImage: {
    width: width,
    height: height * 0.45,
  },
  heroGradient: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  locationTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
    fontFamily: 'Montserrat-Bold',
  },
  matchScore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1DB954',
    marginTop: 8,
    fontFamily: 'Montserrat-SemiBold',
  },
  contentContainer: {
    flex: 1,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 16,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#fff',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  activeTabText: {
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 100,
  },
  overviewContent: {
    gap: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tag: {
    backgroundColor: 'rgba(168, 87, 255, 0.4)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tagText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  contentTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
    letterSpacing: 0.3,
  },
  description: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  historyContent: {
    paddingBottom: 20,
  },
  historyText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 24,
    letterSpacing: 0.2,
    fontFamily: 'Montserrat-Regular',
  },
  undergroundBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(168, 87, 255, 0.2)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A857FF',
    alignSelf: 'flex-start',
    marginTop: 16,
  },
  undergroundText: {
    color: '#A857FF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Montserrat-SemiBold',
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'rgba(89, 65, 169, 0.95)',
    paddingVertical: 20,
    paddingBottom: 28,
    paddingHorizontal: 20,
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
});
