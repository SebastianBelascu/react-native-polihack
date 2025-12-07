import Background from '@/components/Background';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const { width, height } = Dimensions.get('window');

const SPOTIFY_CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID || '';

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { user, completeOnboarding } = useAuth();
  const [spotifyConnected, setSpotifyConnected] = useState(false);

  // Create redirect URI for Spotify
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'myapp',
    path: 'spotify',
  });

  console.log('🔗 Spotify Redirect URI:', redirectUri);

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

        console.log('📤 Sending Spotify code to backend...');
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
        console.log('✅ Spotify authorization code received:', code);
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

  const handleContinue = async () => {
    // Validate that Spotify is connected
    if (!spotifyConnected) {
      Alert.alert(
        'Spotify Required',
        'Please connect your Spotify account to continue. This helps us personalize your travel recommendations based on your music taste.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Complete onboarding first
    await completeOnboarding();
    // Then navigate to gallery preferences
    router.push('/gallery-preferences' as any);
  };

  return (
    <View style={styles.container}>
      <Background />
      <StatusBar barStyle="light-content" />
      
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={28} color="#fff" />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Logo width={180} height={50} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Connect Your Spotify</Text>
        <Text style={styles.subtitle}>
          We use your music preferences to recommend destinations that match your vibe.
        </Text>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[
              styles.connectButton,
              spotifyConnected && styles.connectedButton,
              !request && styles.disabledButton,
            ]}
            onPress={handleConnectSpotify}
            disabled={!request || spotifyConnected}
          >
            <FontAwesome5 name="spotify" size={24} color="#fff" />
            <Text style={styles.connectButtonText}>
              {spotifyConnected ? 'Spotify Connected' : 'Connect Spotify'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.continueButton,
              !spotifyConnected && styles.continueButtonDisabled
            ]}
            onPress={handleContinue}
            disabled={!spotifyConnected}
          >
            <Text style={[
              styles.continueButtonText,
              !spotifyConnected && styles.continueButtonTextDisabled
            ]}>
              {spotifyConnected ? 'Continue' : 'Connect Spotify to Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: 'Montserrat-Bold',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
    lineHeight: 20,
    fontFamily: 'Montserrat-Regular',
  },
  buttonsContainer: {
    marginTop: 30,
    gap: 12,
  },
  serviceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 12,
    position: 'relative',
  },
  serviceButtonConnected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  serviceIcon: {
    marginRight: 0,
  },
  serviceButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    fontFamily: 'Montserrat-SemiBold',
  },
  continueButton: {
    backgroundColor: '#A857FF',
    paddingVertical: 18,
    borderRadius: 30,
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    opacity: 0.5,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Montserrat-SemiBold',
  },
  continueButtonTextDisabled: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1DB954',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 30,
    gap: 12,
  },
  connectedButton: {
    backgroundColor: 'rgba(29, 185, 84, 0.7)',
  },
  disabledButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    opacity: 0.5,
  },
  connectButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'Montserrat-SemiBold',
  },
});
