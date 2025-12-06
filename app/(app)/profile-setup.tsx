import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { connectSpotify } from '@/services/api';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const preferences = [
  'History', 'Romance', 'Foodie', 'Adventure', 'Child Friendly',
  'Relaxation', 'Budget', 'Luxury', 'Culture', 'Nature',
  'City Break', 'Nightlife', 'Skiing', 'Wellness', 'Roadtrip',
  'Active sports', 'Art Focus', 'Underground', 'Voluntourism'
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { user, completeOnboarding, authToken } = useAuth();
  const [step, setStep] = useState(1); // 1 = Connect accounts, 2 = Choose preferences
  const [isConnectingSpotify, setIsConnectingSpotify] = useState(false);
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

  const handleConnectSpotify = async () => {
    if (!authToken) {
      Alert.alert('Error', 'Please login first');
      return;
    }

    setIsConnectingSpotify(true);
    const result = await connectSpotify(authToken);
    
    if (result.success) {
      // Open Spotify OAuth URL
      await Linking.openURL(result.data.authUrl);
      setSpotifyConnected(true);
    } else {
      Alert.alert('Error', result.error);
    }
    
    setIsConnectingSpotify(false);
  };


  const handleContinue = () => {
    if (step === 1) {
      setStep(2); // Go to preferences screen
    } else {
      // Complete onboarding
      completeOnboarding();
      router.replace('/(app)/' as any);
    }
  };

  const togglePreference = (pref: string) => {
    setSelectedPreferences(prev => 
      prev.includes(pref) 
        ? prev.filter(p => p !== pref)
        : [...prev, pref]
    );
  };

  return (
    <LinearGradient
      colors={['#511182', '#5941A9', '#A857FF', '#B081ED']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      
      {step === 1 && (
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <View style={styles.progressBar}>
        <View style={[styles.progressDot, step >= 1 && styles.progressDotActive]} />
        <View style={[styles.progressDot, step >= 2 && styles.progressDotActive]} />
      </View>

      <View style={styles.logoContainer}>
        <Logo width={180} height={50} />
      </View>

      {step === 1 ? (
        <View style={styles.content}>
          <Text style={styles.title}>Connect with</Text>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[
                styles.serviceButton,
                spotifyConnected && styles.serviceButtonConnected
              ]}
              onPress={handleConnectSpotify}
              disabled={isConnectingSpotify}
            >
              {isConnectingSpotify ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <FontAwesome5 name="spotify" size={24} color="#fff" style={styles.serviceIcon} />
                  <Text style={styles.serviceButtonText}>Spotify</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.title}>Choose your preferences</Text>

          <View style={styles.preferencesContainer}>
            {preferences.map((pref) => (
              <TouchableOpacity
                key={pref}
                style={[
                  styles.preferenceChip,
                  selectedPreferences.includes(pref) && styles.preferenceChipSelected
                ]}
                onPress={() => togglePreference(pref)}
              >
                <Text style={[
                  styles.preferenceChipText,
                  selectedPreferences.includes(pref) && styles.preferenceChipTextSelected
                ]}>
                  {pref}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      )}
    </LinearGradient>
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
  progressBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
    gap: 8,
  },
  progressDot: {
    width: 60,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  progressDotActive: {
    backgroundColor: '#fff',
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
    fontSize: 20,
    fontWeight: '400',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
  },
  buttonsContainer: {
    marginTop: 30,
    gap: 12,
  },
  serviceButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 18,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  serviceButtonConnected: {
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  serviceIcon: {
    marginRight: 12,
  },
  serviceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  continueButton: {
    backgroundColor: '#000',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  preferencesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 20,
    marginBottom: 30,
  },
  preferenceChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  preferenceChipSelected: {
    backgroundColor: 'rgba(168, 87, 255, 0.3)',
    borderColor: '#A857FF',
    borderWidth: 2,
  },
  preferenceChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  preferenceChipTextSelected: {
    fontWeight: '700',
    color: '#fff',
  },
});
