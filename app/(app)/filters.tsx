import Background from '@/components/Background';
import { FILTER_CATEGORIES, getFilterLabel, getFiltersByCategory } from '@/constants/filters';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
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


export default function FiltersScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [spotifyPreferences, setSpotifyPreferences] = useState(false);
  const [underground, setUnderground] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (params.filters && typeof params.filters === 'string') {
        try {
          const filters = JSON.parse(params.filters);
          setSelectedFilters(filters);
        } catch (e) {
          console.error('Failed to parse filters:', e);
        }
      } else {
        setSelectedFilters([]);
      }
    }, [params.filters])
  );

  const toggleFilter = (filter: string) => {
    const newFilters = selectedFilters.includes(filter)
      ? selectedFilters.filter(f => f !== filter)
      : [...selectedFilters, filter];
    
    setSelectedFilters(newFilters);
    
    router.push({
      pathname: '/(app)/',
      params: { filters: JSON.stringify(newFilters), underground: underground.toString() }
    } as any);
  };

  const resetFilters = () => {
    setSelectedFilters([]);
    setSpotifyPreferences(false);
    setUnderground(false);
    
    router.push({
      pathname: '/(app)/',
      params: { filters: JSON.stringify([]), underground: 'false' }
    } as any);
  };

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
          <Text style={styles.headerTitle}>Filters</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {selectedFilters.length > 0 && (
            <View style={styles.appliedContainer}>
              <Text style={styles.appliedTitle}>Filters applied:</Text>
              <View style={styles.appliedFiltersRow}>
                {selectedFilters.map((filter) => (
                  <View key={filter} style={styles.appliedFilterChip}>
                    <Text style={styles.appliedFilterText}>{getFilterLabel(filter)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {FILTER_CATEGORIES.map((category) => {
            const categoryFilters = getFiltersByCategory(category.id);
            return (
              <View key={category.id} style={styles.categorySection}>
                <View style={styles.categoryHeader}>
                  <Ionicons name={category.icon as any} size={20} color="#fff" />
                  <Text style={styles.categoryTitle}>{category.label}</Text>
                </View>
                <View style={styles.filtersContainer}>
                  {categoryFilters.map((filter) => (
                    <TouchableOpacity
                      key={filter.id}
                      style={[
                        styles.filterChip,
                        selectedFilters.includes(filter.id) && styles.filterChipSelected
                      ]}
                      onPress={() => toggleFilter(filter.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons 
                        name={filter.icon as any} 
                        size={16} 
                        color={selectedFilters.includes(filter.id) ? '#fff' : 'rgba(255, 255, 255, 0.7)'} 
                        style={styles.filterIcon}
                      />
                      <Text
                        style={[
                          styles.filterChipText,
                          selectedFilters.includes(filter.id) && styles.filterChipTextSelected
                        ]}
                      >
                        {filter.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          })}

          <TouchableOpacity
            style={[
              styles.preferenceButton,
              underground && styles.preferenceButtonActive
            ]}
            onPress={() => {
              const newUnderground = !underground;
              setUnderground(newUnderground);
              router.push({
                pathname: '/(app)/',
                params: { filters: JSON.stringify(selectedFilters), underground: newUnderground.toString() }
              } as any);
            }}
            activeOpacity={0.8}
          >
            <Ionicons
              name="eye-off"
              size={28}
              color="#fff"
              style={styles.preferenceIcon}
            />
            <Text style={styles.preferenceText}>Underground Spots</Text>
            {underground && (
              <Ionicons name="checkmark-circle" size={20} color="#A857FF" style={styles.checkmark} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.preferenceButton,
              spotifyPreferences && styles.preferenceButtonActive
            ]}
            onPress={() => setSpotifyPreferences(!spotifyPreferences)}
            activeOpacity={0.8}
          >
            <FontAwesome5
              name="spotify"
              size={32}
              color="#fff"
              style={styles.preferenceIcon}
            />
            <Text style={styles.preferenceText}>Spotify Preferences</Text>
            {spotifyPreferences && (
              <Ionicons name="checkmark-circle" size={20} color="#1DB954" style={styles.checkmark} />
            )}
          </TouchableOpacity>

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
    fontFamily: 'Montserrat-SemiBold',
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
    paddingTop: 20,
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
    fontFamily: 'Montserrat-Bold',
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
    fontFamily: 'Montserrat-SemiBold',
  },
  categorySection: {
    marginBottom: 28,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'Montserrat-Bold',
  },
  filtersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 6,
  },
  filterIcon: {
    marginRight: 0,
  },
  filterChipSelected: {
    backgroundColor: 'rgba(168, 87, 255, 0.4)',
    borderColor: '#A857FF',
    borderWidth: 2,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Montserrat-Regular',
  },
  filterChipTextSelected: {
    fontWeight: '700',
    color: '#fff',
  },
  preferenceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 30,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 12,
  },
  preferenceButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  preferenceIcon: {
    marginRight: 0,
  },
  preferenceText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    fontFamily: 'Montserrat-SemiBold',
  },
  checkmark: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
});
