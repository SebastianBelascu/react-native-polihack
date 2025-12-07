import Background from '@/components/Background';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Mock data
const locationData: Record<string, any> = {
  '1': {
    id: 1,
    title: 'Napoli, Italy',
    image: 'https://images.unsplash.com/photo-1543429258-8c6ab3e9f0e0?w=800&q=80',
  },
  '2': {
    id: 2,
    title: 'Paris, France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80',
  },
};

export default function LocationSwipeScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  const location = locationData['1'];

  const handleDislike = () => {
    console.log('Disliked:', location.title);
    // Move to next location
  };

  const handleLike = () => {
    setIsFavorite(!isFavorite);
    console.log('Liked:', location.title);
  };

  return (
    <View style={styles.container}>
      <Background />
      <StatusBar barStyle="light-content" />

      {/* Hero Image - Full Screen */}
      <ImageBackground
        source={{ uri: location.image }}
        style={styles.heroImage}
        resizeMode="cover"
      >
        {/* Gradient Overlay */}
        <View style={styles.heroGradient}>
          {/* Title at Bottom */}
          <View style={styles.titleContainer}>
            <Text style={styles.locationTitle}>{location.title}</Text>
          </View>
        </View>
      </ImageBackground>

      {/* Like/Dislike Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.dislikeButton}
          onPress={handleDislike}
        >
          <Ionicons name="close-circle-outline" size={40} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.likeButton}
          onPress={handleLike}
        >
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={40}
            color={isFavorite ? "#FF6B9D" : "#fff"}
          />
        </TouchableOpacity>
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => router.push('/(app)/index' as any)}>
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
  },
  heroImage: {
    width: width,
    height: height * 0.75,
  },
  heroGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 20,
  },
  titleContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  locationTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
    fontFamily: 'Montserrat-Bold',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  dislikeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  likeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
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
