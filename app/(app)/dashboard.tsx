import Background from '@/components/Background';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

interface UserCharacter {
  id: string;
  name: string;
  stat1: number;
  stat2: number;
  stat3: number;
  stat4: number;
  description: string;
}

interface Matches {
  state1: number;
  state2: number;
  state3: number;
  state4: number;
  name1: string;
  name2: string;
  name3: string;
  name4: string;
}

interface CharacterResponse {
  userCharacter: UserCharacter;
  matches: Matches;
}

export default function DashboardScreen() {
  const router = useRouter();
  const { authToken } = useAuth();

  // Fetch character data
  const { data: characterData, isLoading, error } = useQuery({
    queryKey: ['userCharacter'],
    queryFn: async () => {
      if (!authToken) throw new Error('No auth token');
      
      const response = await fetch(`${API_URL}/character/processCharacters`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch character data');
      }

      const data: CharacterResponse = await response.json();
      console.log('📊 Character API Response:', JSON.stringify(data, null, 2));
      return data;
    },
    enabled: !!authToken,
  });

  const character = characterData?.userCharacter;
  const matches = characterData?.matches;
  
  console.log('🎭 Character Data:', character);
  console.log('🎯 Matches Data:', matches);

  return (
    <View style={styles.container}>
      <Background />
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        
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
          <Text style={styles.title}>Dashboard</Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#A857FF" />
              <Text style={styles.loadingText}>Loading your personality...</Text>
            </View>
          ) : error || !character ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="analytics-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
              <Text style={styles.emptyTitle}>No Character Data</Text>
              <Text style={styles.emptyText}>
                Complete your Spotify connection and preferences to see your travel personality.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.percentagesContainer}>
                <View style={styles.percentageRow}>
                  <Text style={styles.percentageLabel}>{matches?.state1 || 0}%</Text>
                  <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, { width: `${matches?.state1 || 0}%` }]} />
                  </View>
                  <Text style={styles.personalityName}>{matches?.name1}</Text>
                </View>
                <View style={styles.percentageRow}>
                  <Text style={styles.percentageLabel}>{matches?.state2 || 0}%</Text>
                  <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, { width: `${matches?.state2 || 0}%` }]} />
                  </View>
                  <Text style={styles.personalityName}>{matches?.name2}</Text>
                </View>
                <View style={styles.percentageRow}>
                  <Text style={styles.percentageLabel}>{matches?.state3 || 0}%</Text>
                  <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, { width: `${matches?.state3 || 0}%` }]} />
                  </View>
                  <Text style={styles.personalityName}>{matches?.name3}</Text>
                </View>
                <View style={styles.percentageRow}>
                  <Text style={styles.percentageLabel}>{matches?.state4 || 0}%</Text>
                  <View style={styles.progressBarContainer}>
                    <View style={[styles.progressBar, { width: `${matches?.state4 || 0}%` }]} />
                  </View>
                  <Text style={styles.personalityName}>{matches?.name4}</Text>
                </View>
              </View>

              <View style={styles.personalityCard}>
                <Text style={styles.cardHeader}>You are a/an...</Text>
                <Text style={styles.personalityTitle}>{character.name}</Text>
                <Text style={styles.descriptionText}>{character.description}</Text>
              </View>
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
    paddingBottom: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    paddingHorizontal: 20,
    marginBottom: 30,
    fontFamily: 'Montserrat-Bold',
  },
  percentagesContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
    gap: 16,
  },
  percentageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  percentageLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    width: 40,
    fontFamily: 'Montserrat-Bold',
  },
  progressBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  personalityName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
    width: 150,
    textAlign: 'right',
    fontFamily: 'Montserrat-Medium',
  },
  personalityCard: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cardHeader: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
    fontFamily: 'Montserrat-Bold',
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  illustrationPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: 'rgba(168, 87, 255, 0.3)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#A857FF',
  },
  personalityTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'Montserrat-Bold',
  },
  personalityTagline: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 16,
    fontFamily: 'Montserrat-SemiBold',
  },
  descriptionText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Montserrat-Regular',
  },
  influenceSection: {
    marginTop: 8,
  },
  influenceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
    fontFamily: 'Montserrat-Bold',
  },
  influenceText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 20,
    fontFamily: 'Montserrat-Regular',
  },
  loadingContainer: {
    paddingVertical: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 16,
    fontFamily: 'Montserrat-Regular',
  },
  emptyContainer: {
    paddingVertical: 80,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
    fontFamily: 'Montserrat-Bold',
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Montserrat-Regular',
  },
});
