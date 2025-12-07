import Background from '@/components/Background';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const SPOTIFY_CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID || '';
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [spotifyConnected, setSpotifyConnected] = useState(false);

  // Create redirect URI for Spotify
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'myapp',
    path: 'spotify',
  });

  console.log('🔗 Profile Spotify Redirect URI:', redirectUri);

  // Setup Spotify OAuth request
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: SPOTIFY_CLIENT_ID,
      scopes: ['user-read-email', 'user-top-read', 'user-read-recently-played'],
      responseType: AuthSession.ResponseType.Code,
      usePKCE: false,
      redirectUri,
    },
    discovery
  );

  // Handle OAuth response and send to backend
  useEffect(() => {
    const sendCodeToBackend = async (code: string) => {
      try {
        const authToken = await AsyncStorage.getItem('@auth_token');
        if (!authToken) {
          Alert.alert('Error', 'Please login first');
          return;
        }

        console.log('📤 Sending Spotify code to backend from profile...');
        const response = await fetch(`${API_URL}/spotify/callback`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code, redirectUri }),
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Backend response:', data);
          setSpotifyConnected(true);
          Alert.alert('Success', 'Spotify connected successfully!');
        } else {
          const error = await response.json();
          console.error('❌ Backend error:', error);
          Alert.alert('Error', error.message || 'Failed to connect Spotify');
        }
      } catch (error) {
        console.error('❌ Network error:', error);
        Alert.alert('Error', 'Failed to send code to backend');
      }
    };

    if (response?.type === 'success') {
      const { code } = response.params;
      
      if (code) {
        console.log('✅ Spotify authorization code received in profile:', code);
        sendCodeToBackend(code);
      }
    } else if (response?.type === 'error') {
      console.error('❌ Spotify OAuth error:', response.error);
      Alert.alert('Error', 'Failed to connect Spotify');
    }
  }, [response, redirectUri]);

  const handleConnectSpotify = async () => {
    if (!request) {
      Alert.alert('Error', 'Spotify auth not ready');
      return;
    }

    try {
      await promptAsync();
    } catch (error) {
      console.error('Spotify connection error:', error);
      Alert.alert('Error', 'Failed to connect to Spotify');
    }
  };

  const handleLogout = async () => {
    await logout();
  };


  return (
    <View style={styles.container}>
      <Background />
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        
        {/* Header */}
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
          {/* Title */}
          <Text style={styles.title}>Profile</Text>

          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{user?.username?.charAt(0).toUpperCase() || 'U'}</Text>
            </View>
            <Text style={styles.userName}>{user?.username || 'Anna'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'John'}</Text>
          </View>

          {/* Menu Items */}
          <View style={styles.menuContainer}>
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconCircle}>
                <Ionicons name="person-outline" size={24} color="#fff" />
              </View>
              <Text style={styles.menuText}>Personal Details</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconCircle}>
                <Ionicons name="settings-outline" size={24} color="#fff" />
              </View>
              <Text style={styles.menuText}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.menuItem,
                spotifyConnected && styles.spotifyConnected
              ]}
              onPress={handleConnectSpotify}
              disabled={!request || spotifyConnected}
            >
              <View style={styles.menuIconCircle}>
                {!request ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <FontAwesome5 name="spotify" size={24} color="#1DB954" />
                )}
              </View>
              <Text style={styles.menuText}>
                {spotifyConnected ? 'Spotify Connected' : 'Connect Spotify'}
              </Text>
              {spotifyConnected && (
                <Ionicons name="checkmark-circle" size={24} color="#1DB954" />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => router.push('/(app)/subscription' as any)}
            >
              <View style={styles.menuIconCircle}>
                <Ionicons name="card-outline" size={24} color="#fff" />
              </View>
              <Text style={styles.menuText}>Subscription</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuIconCircle}>
                <Ionicons name="mail-outline" size={24} color="#fff" />
              </View>
              <Text style={styles.menuText}>Contact Us</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <View style={styles.menuIconCircle}>
                <Ionicons name="log-out-outline" size={24} color="#fff" />
              </View>
              <Text style={styles.menuText}>Log Out</Text>
            </TouchableOpacity>
          </View>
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
    paddingBottom: 100,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
    fontFamily: 'Montserrat-Bold',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#7A4BAE',
    fontFamily: 'Montserrat-Bold',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
    fontFamily: 'Montserrat-Bold',
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'Montserrat-Regular',
  },
  menuContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 87, 87, 0.2)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 87, 87, 0.4)',
  },
  menuIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    fontFamily: 'Montserrat-Medium',
  },
  spotifyConnected: {
    backgroundColor: 'rgba(29, 185, 84, 0.15)',
    borderColor: 'rgba(29, 185, 84, 0.3)',
  },
});
