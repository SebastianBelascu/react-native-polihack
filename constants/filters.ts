export interface FilterOption {
  id: string;
  label: string;
  icon: string;
  category: 'urban' | 'nature' | 'adventure' | 'relaxation';
}

export const TRAVEL_FILTERS: FilterOption[] = [
  // Urban & Culture
  { id: 'city-life', label: 'City Life', icon: 'business', category: 'urban' },
  { id: 'modern-architecture', label: 'Modern Architecture', icon: 'business-outline', category: 'urban' },
  { id: 'museums', label: 'Museums', icon: 'color-palette', category: 'urban' },
  { id: 'history', label: 'History', icon: 'book', category: 'urban' },
  { id: 'foodie', label: 'Foodie', icon: 'restaurant', category: 'urban' },
  { id: 'street-art', label: 'Street Art', icon: 'brush', category: 'urban' },
  { id: 'markets', label: 'Markets', icon: 'storefront', category: 'urban' },
  { id: 'shopping', label: 'Shopping', icon: 'cart', category: 'urban' },
  { id: 'landmarks', label: 'Landmarks', icon: 'flag', category: 'urban' },
  { id: 'coffee-culture', label: 'Coffee Culture', icon: 'cafe', category: 'urban' },
  
  // Nature
  { id: 'mountains', label: 'Mountains', icon: 'triangle', category: 'nature' },
  { id: 'beaches', label: 'Beaches', icon: 'water', category: 'nature' },
  { id: 'lakes', label: 'Lakes', icon: 'water-outline', category: 'nature' },
  { id: 'forests', label: 'Forests', icon: 'leaf', category: 'nature' },
  { id: 'wildlife', label: 'Wildlife', icon: 'paw', category: 'nature' },
  { id: 'national-parks', label: 'National Parks', icon: 'earth', category: 'nature' },
  { id: 'scenic-views', label: 'Scenic Views', icon: 'eye', category: 'nature' },
  { id: 'desert', label: 'Desert', icon: 'sunny', category: 'nature' },
  { id: 'caves', label: 'Caves', icon: 'moon', category: 'nature' },
  { id: 'islands', label: 'Islands', icon: 'boat', category: 'nature' },
  
  // Adventure
  { id: 'hiking', label: 'Hiking', icon: 'walk', category: 'adventure' },
  { id: 'skiing', label: 'Skiing', icon: 'snow', category: 'adventure' },
  { id: 'surfing', label: 'Surfing', icon: 'fitness', category: 'adventure' },
  { id: 'extreme-sports', label: 'Extreme Sports', icon: 'bicycle', category: 'adventure' },
  { id: 'diving', label: 'Diving', icon: 'fish', category: 'adventure' },
  { id: 'road-trip', label: 'Road Trip', icon: 'car', category: 'adventure' },
  
  // Relaxation
  { id: 'spa-wellness', label: 'Spa & Wellness', icon: 'flower', category: 'relaxation' },
  { id: 'sunset-spots', label: 'Sunset Spots', icon: 'partly-sunny', category: 'relaxation' },
  { id: 'quiet-towns', label: 'Quiet Towns', icon: 'home', category: 'relaxation' },
  { id: 'beach-chill', label: 'Beach Chill', icon: 'umbrella', category: 'relaxation' },
];

export const FILTER_CATEGORIES = [
  { id: 'urban', label: 'Urban & Culture', icon: 'business' },
  { id: 'nature', label: 'Nature', icon: 'leaf' },
  { id: 'adventure', label: 'Adventure', icon: 'bicycle' },
  { id: 'relaxation', label: 'Relaxation', icon: 'flower' },
] as const;

export function getFiltersByCategory(category: string): FilterOption[] {
  return TRAVEL_FILTERS.filter(filter => filter.category === category);
}

export function getFilterLabel(filterId: string): string {
  const filter = TRAVEL_FILTERS.find(f => f.id === filterId);
  return filter ? filter.label : filterId;
}
