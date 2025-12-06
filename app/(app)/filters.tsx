import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const filterCategories = [
  'History', 'Romance', 'Foodie', 'Adventure', 'Child Friendly',
  'Relaxation', 'Budget', 'Luxury', 'Culture', 'Nature',
  'City Break', 'Nightlife', 'Skiing', 'Wellness', 'Roadtrip',
  'Active sports', 'Art Focus', 'Underground', 'Voluntourism'
];

export default function FiltersScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [spotifyPreferences, setSpotifyPreferences] = useState(false);

  // Load existing filters from params
  useEffect(() => {
    if (params.filters && typeof params.filters === 'string') {
      try {
        const filters = JSON.parse(params.filters);
        setSelectedFilters(filters);
      } catch (e) {
        console.error('Failed to parse filters:', e);
      }
    }
  }, [params.filters]);

  const toggleFilter = (filter: string) => {
    const newFilters = selectedFilters.includes(filter)
      ? selectedFilters.filter(f => f !== filter)
      : [...selectedFilters, filter];
    
    setSelectedFilters(newFilters);
    
    // Navigate back to index with updated filters
    router.push({
      pathname: '/(app)/',
      params: { filters: JSON.stringify(newFilters) }
    } as any);
  };

  const resetFilters = () => {
    setSelectedFilters([]);
    setSpotifyPreferences(false);
    
    // Navigate back to index with empty filters
    router.push({
      pathname: '/(app)/',
      params: { filters: JSON.stringify([]) }
    } as any);
  };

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
          <Text style={styles.headerTitle}>Filters</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Filters Applied List */}
          {selectedFilters.length > 0 && (
            <View style={styles.appliedContainer}>
              <Text style={styles.appliedTitle}>Filters applied:</Text>
              <View style={styles.appliedFiltersRow}>
                {selectedFilters.map((filter) => (
                  <View key={filter} style={styles.appliedFilterChip}>
                    <Text style={styles.appliedFilterText}>{filter}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Filter Chips */}
          <View style={styles.filtersContainer}>
            {filterCategories.map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  selectedFilters.includes(filter) && styles.filterChipSelected
                ]}
                onPress={() => toggleFilter(filter)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedFilters.includes(filter) && styles.filterChipTextSelected
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Spotify Preferences */}
          <TouchableOpacity
            style={[
              styles.preferenceButton,
              spotifyPreferences && styles.preferenceButtonActive
            ]}
            onPress={() => setSpotifyPreferences(!spotifyPreferences)}
            activeOpacity={0.8}
          >
            <Ionicons
              name="musical-notes"
              size={20}
              color="#fff"
              style={styles.preferenceIcon}
            />
            <Text style={styles.preferenceText}>Spotify Preferences</Text>
            {spotifyPreferences && (
              <Ionicons name="checkmark-circle" size={20} color="#1DB954" />
            )}
          </TouchableOpacity>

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
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  appliedContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  appliedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  appliedFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  appliedFilterChip: {
    backgroundColor: 'rgba(168, 87, 255, 0.5)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#A857FF',
  },
  appliedFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  filtersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  filterChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterChipSelected: {
    backgroundColor: 'rgba(168, 87, 255, 0.4)',
    borderColor: '#A857FF',
    borderWidth: 2,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  filterChipTextSelected: {
    fontWeight: '700',
    color: '#fff',
  },
  preferenceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  preferenceButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  preferenceIcon: {
    marginRight: 12,
  },
  preferenceText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
