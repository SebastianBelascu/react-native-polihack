import Background from '@/components/Background';
import { getFilterLabel } from '@/constants/filters';
import { useAuth } from '@/contexts/AuthContext';
import { Location as ApiLocation, recommendAll, recommendByFilters, SearchResult } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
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


export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { authToken } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [underground, setUnderground] = useState(false);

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
      
      if (params.underground && typeof params.underground === 'string') {
        setUnderground(params.underground === 'true');
      }
    }, [params.filters, params.underground])
  );

  // Debounce search query
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // TanStack Query for recommendations (switches between filtered and general)
  const { data: recommendationsData, isLoading: isLoadingRecommendations, error: recommendationsError } = useQuery({
    queryKey: ['recommendations', activeFilters, underground],
    queryFn: async () => {
      if (!authToken) return { success: true, data: { recommendations: [] } };
      
      // If filters are selected, use recommendFilters endpoint
      if (activeFilters.length > 0) {
        return await recommendByFilters(
          { filters: activeFilters, underground },
          authToken
        );
      }
      
      // Otherwise use general recommendations
      return await recommendAll(authToken);
    },
    enabled: !!authToken,
    retry: false, // Don't retry if user hasn't completed gallery preferences
  });

  // Frontend search - filter recommendations locally
  const searchResults = React.useMemo(() => {
    if (!debouncedQuery || !recommendationsData?.success) return [];
    
    const query = debouncedQuery.toLowerCase().trim();
    const recommendations = recommendationsData.data.recommendations || [];
    
    return recommendations.filter((location: ApiLocation) => {
      // Search in city
      if (location.city?.toLowerCase().includes(query)) return true;
      
      // Search in country
      if (location.country?.toLowerCase().includes(query)) return true;
      
      // Search in short description
      if (location.shortDescription?.toLowerCase().includes(query)) return true;
      
      // Search in history description
      if (location.historyDescription?.toLowerCase().includes(query)) return true;
      
      return false;
    });
  }, [debouncedQuery, recommendationsData]);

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

  const recommendations: ApiLocation[] = recommendationsData?.success ? recommendationsData.data.recommendations : [];
  const showResults = debouncedQuery.length > 0;
  const displayItems: ApiLocation[] = showResults ? searchResults : recommendations;
  const isLoading = isLoadingRecommendations;

  return (
    <View style={styles.container}>
      <Background />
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
                  <Text style={styles.appliedFilterText}>{getFilterLabel(filter)}</Text>
                  <Ionicons name="close" size={14} color="#fff" style={styles.chipCloseIcon} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#A857FF" />
            <Text style={styles.loadingText}>{showResults ? 'Searching...' : 'Loading recommendations...'}</Text>
          </View>
        ) : !showResults && recommendationsError ? (
          <View style={styles.emptyStateContainer}>
            <Ionicons name="images-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyStateTitle}>Complete Your Gallery Preferences</Text>
            <Text style={styles.emptyStateText}>
              We need to know your preferences to recommend the perfect destinations for you.
            </Text>
            <TouchableOpacity 
              style={styles.emptyStateButton}
              onPress={() => router.push('/gallery-preferences' as any)}
            >
              <Text style={styles.emptyStateButtonText}>Complete Gallery</Text>
            </TouchableOpacity>
          </View>
        ) : displayItems.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Ionicons name="search-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyStateTitle}>No Results Found</Text>
            <Text style={styles.emptyStateText}>
              {showResults ? 'Try adjusting your search or filters' : 'No recommendations available yet'}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>
              {showResults ? `${searchResults.length} results found` : 'Recommended For You'}
            </Text>

            {displayItems.map((item: SearchResult | ApiLocation) => {
              const isLocation = 'city' in item;
              const title = isLocation ? (item as ApiLocation).city : (item as SearchResult).title;
              const image = isLocation ? (item as ApiLocation).imageUrl : (item as SearchResult).image;
              const location = isLocation ? (item as ApiLocation).country : ('location' in item ? (item as SearchResult).location : undefined);
              const description = isLocation 
                ? (item as ApiLocation).shortDescription || `Explore ${(item as ApiLocation).city}, ${(item as ApiLocation).country}` 
                : (item as SearchResult).description;

              return (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.card}
                  activeOpacity={0.9}
                  onPress={() => router.push({
                    pathname: '/(app)/location/[id]',
                    params: { 
                      id: item.id,
                      locationData: JSON.stringify(item)
                    }
                  } as any)}
                >
                  <View style={styles.cardImageContainer}>
                    <ImageBackground
                      source={{ uri: image }}
                      style={styles.cardImage}
                      imageStyle={styles.cardImageStyle}
                    />
                  </View>
                  <View style={styles.glassContainer}>
                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>{title}</Text>
                      {location && (
                        <View style={styles.locationRow}>
                          <Ionicons name="location" size={14} color="#fff" />
                          <Text style={styles.cardLocation}>{location}</Text>
                        </View>
                      )}
                      <Text style={styles.cardDescription} numberOfLines={2}>
                        {description}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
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
    fontFamily: 'Montserrat-Regular',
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
    fontFamily: 'Montserrat-Regular',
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
    fontFamily: 'Montserrat-Regular',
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
    fontFamily: 'Montserrat-Bold',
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
    fontFamily: 'Montserrat-SemiBold',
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
    fontFamily: 'Montserrat-SemiBold',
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
    paddingBottom: 16,
    fontFamily: 'Montserrat-SemiBold',
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardImageContainer: {
    width: '100%',
    height: 200,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImageStyle: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  glassContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    backdropFilter: 'blur(10px)',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'Montserrat-Bold',
  },
  cardDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
    fontFamily: 'Montserrat-Regular',
  },
  emptyStateContainer: {
    paddingVertical: 80,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
    fontFamily: 'Montserrat-Bold',
  },
  emptyStateText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    fontFamily: 'Montserrat-Regular',
  },
  emptyStateButton: {
    backgroundColor: '#A857FF',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginTop: 8,
  },
  emptyStateButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'Montserrat-SemiBold',
  },
});
