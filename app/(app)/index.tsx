import { useAuth } from '@/contexts/AuthContext';
import { searchPlaces, SearchResult } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const suggestions = [
  {
    id: 1,
    title: 'Paris',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600',
  },
  {
    id: 2,
    title: 'Athens',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.',
    image: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=600',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { authToken } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // Update filters when returning from filters screen
  useFocusEffect(
    useCallback(() => {
      if (params.filters && typeof params.filters === 'string') {
        try {
          const filters = JSON.parse(params.filters);
          setActiveFilters(filters);
        } catch (e) {
          console.error('Failed to parse filters:', e);
        }
      }
    }, [params.filters])
  );

  // Debounce search query
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // TanStack Query for live search with filters
  const { data, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery, activeFilters],
    queryFn: async () => {
      if (!authToken || !debouncedQuery) return { success: true, data: [] };
      // TODO: Pass activeFilters to backend when ready
      // For now, just pass the search query
      return await searchPlaces(debouncedQuery, authToken);
    },
    enabled: debouncedQuery.length > 0,
  });

  const removeFilter = (filter: string) => {
    const newFilters = activeFilters.filter(f => f !== filter);
    setActiveFilters(newFilters);
    // Update route params so filters page stays in sync
    router.setParams({ filters: JSON.stringify(newFilters) });
  };

  const resetFilters = () => {
    setActiveFilters([]);
    // Force update by replacing the route with empty filters
    router.replace({
      pathname: '/(app)/',
      params: { filters: JSON.stringify([]) }
    } as any);
  };

  const searchResults = data?.success ? data.data : [];
  const showResults = debouncedQuery.length > 0;
  const displayItems = showResults ? searchResults : suggestions;

  return (
    <LinearGradient
      colors={['#511182', '#5941A9', '#A857FF', '#B081ED']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search places..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => router.push('/(app)/favorites' as any)}
          >
            <Ionicons name="heart-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => router.push({
              pathname: '/(app)/filters',
              params: { filters: JSON.stringify(activeFilters) }
            } as any)}
          >
            <Ionicons name="options-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <View style={styles.filtersAppliedContainer}>
            <View style={styles.filtersAppliedHeader}>
              <Text style={styles.filtersAppliedTitle}>Filters applied:</Text>
              <TouchableOpacity onPress={resetFilters} style={styles.resetButton}>
                <Ionicons name="close-circle" size={20} color="#fff" />
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.filtersAppliedRow}>
              {activeFilters.map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={styles.appliedFilterChip}
                  onPress={() => removeFilter(filter)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.appliedFilterText}>{filter}</Text>
                  <Ionicons name="close" size={14} color="#fff" style={styles.chipCloseIcon} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>
              {showResults ? `${searchResults.length} results found` : 'Our Suggestions'}
            </Text>

            {displayItems.map((item: SearchResult | typeof suggestions[0]) => (
          <TouchableOpacity key={item.id} style={styles.card} activeOpacity={0.9}>
            <ImageBackground
              source={{ uri: item.image }}
              style={styles.cardImage}
              imageStyle={styles.cardImageStyle}
            >
              <LinearGradient
                colors={['transparent', 'rgba(0, 0, 0, 0.7)']}
                style={styles.cardGradient}
              >
                <TouchableOpacity 
                  style={styles.favoriteButton}
                  onPress={() => {
                    // TODO: Toggle favorite status
                    console.log('Toggle favorite for:', item.title);
                  }}
                >
                  <Ionicons name="heart-outline" size={24} color="#fff" />
                </TouchableOpacity>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  {'location' in item && item.location && (
                    <View style={styles.locationRow}>
                      <Ionicons name="location" size={14} color="#fff" />
                      <Text style={styles.cardLocation}>{item.location}</Text>
                    </View>
                  )}
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {item.description}
                  </Text>
                </View>
              </LinearGradient>
            </ImageBackground>
          </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 20,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  iconButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#fff',
    marginTop: 16,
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
  filtersAppliedContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  filtersAppliedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  filtersAppliedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  filtersAppliedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  appliedFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(168, 87, 255, 0.5)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#A857FF',
    gap: 6,
  },
  appliedFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  chipCloseIcon: {
    marginLeft: 2,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  card: {
    marginHorizontal: 16,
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
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
  },
});
