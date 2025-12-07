import { RegisterData, User } from '@/schemas/auth';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface RegisterResponse {
  message: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ success: true; data: AuthResponse } | { success: false; error: string }> {
  try {
    const response = await fetch(`${API_URL}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, psswd: password }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.message || 'Login failed' };
    }

    const data: AuthResponse = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function registerUser(
  userData: Omit<RegisterData, 'confirmPassword'>
): Promise<{ success: true; data: RegisterResponse } | { success: false; error: string }> {
  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: userData.username,
        email: userData.email,
        psswd: userData.password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.message || 'Registration failed' };
    }

    const data: RegisterResponse = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function connectSpotify(
  token: string
): Promise<{ success: true; data: { authUrl: string } } | { success: false; error: string }> {
  try {
    console.log('🎵 SPOTIFY CONNECTION REQUEST');
    console.log('URL:', `${API_URL}/spotify/login`);
    console.log('Token:', token ? 'Present' : 'Missing');
    
    const response = await fetch(`${API_URL}/spotify/login`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Response status:', response.status);
    console.log('Response Content-Type:', response.headers.get('content-type'));

    // Check if response is HTML (redirect page)
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text/html')) {
      // Backend is redirecting, get the URL from response
      const redirectUrl = response.url;
      console.log('Backend returned HTML redirect to:', redirectUrl);
      return { success: true, data: { authUrl: redirectUrl } };
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Spotify connection failed:', errorData);
      return { success: false, error: errorData.message || `Spotify connection failed with status ${response.status}` };
    }

    const data = await response.json();
    console.log('Spotify connection successful:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Spotify connection error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function spotifyCallback(
  code: string,
  token: string
): Promise<{ success: true; data: any } | { success: false; error: string }> {
  try {
    console.log('🎵 SPOTIFY CALLBACK REQUEST');
    console.log('Code:', code ? 'Present' : 'Missing');
    
    const response = await fetch(`${API_URL}/spotify/callback?code=${code}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Callback response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Spotify callback failed:', errorData);
      return { success: false, error: errorData.message || 'Spotify callback failed' };
    }

    const data = await response.json();
    console.log('Spotify callback successful:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Spotify callback error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function connectPinterest(
  token: string
): Promise<{ success: true; data: { authUrl: string } } | { success: false; error: string }> {
  try {
    const response = await fetch(`${API_URL}/pinterest/login`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.message || 'Pinterest connection failed' };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  image: string;
  location?: string;
  rating?: number;
}

export async function searchPlaces(
  query: string,
  token: string
): Promise<{ success: true; data: SearchResult[] } | { success: false; error: string }> {
  try {
    console.log('🔍 SEARCH REQUEST');
    console.log('Query:', query);
    console.log('URL:', `${API_URL}/search?q=${encodeURIComponent(query)}`);
    
    const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Search failed:', errorData);
      return { success: false, error: errorData.message || `Search failed with status ${response.status}` };
    }

    const data = await response.json();
    console.log('Search successful:', data);
    return { success: true, data: data.results || [] };
  } catch (error) {
    console.error('Search error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export interface PhotoInteraction {
  id: string;
  url: string;
  reaction: 'LIKE' | 'DISLIKE';
}

export async function sendGalleryInteractions(
  photos: PhotoInteraction[],
  token: string
): Promise<{ success: true; data: any } | { success: false; error: string }> {
  try {
    console.log('📸 GALLERY INTERACTION REQUEST');
    console.log('Photos:', photos.length);
    
    const response = await fetch(`${API_URL}/gallery/sendInteraction`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ photos }),
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Gallery interaction failed:', errorData);
      return { success: false, error: errorData.message || 'Failed to send interactions' };
    }

    const data = await response.json();
    console.log('Gallery interaction successful:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Gallery interaction error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export interface Location {
  id: string;
  country: string;
  city: string;
  imageUrl: string;
  shortDescription: string | null;
  historyDescription: string | null;
  underground?: boolean;
  createdAt: string;
  updatedAt: string;
  preference?: {
    urbanScore: number;
    natureScore: number;
    cultureArtScore: number;
    adventureScore: number;
    relaxationScore: number;
    nocturnalScore: number;
    diurnalScore: number;
    soloScore: number;
    coupleScore: number;
    groupScore: number;
  } | null;
  matchScore?: number;
}

export interface RecommendFiltersRequest {
  underground: boolean;
  filters: string[];
}

export async function recommendByFilters(
  data: RecommendFiltersRequest,
  token: string
): Promise<{ success: true; data: { recommendations: Location[] } } | { success: false; error: string }> {
  try {
    console.log('🎯 RECOMMEND BY FILTERS REQUEST');
    console.log('Filters:', data.filters);
    
    const response = await fetch(`${API_URL}/filters/recommendFilters`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Recommend by filters failed:', errorData);
      return { success: false, error: errorData.message || 'Failed to get recommendations' };
    }

    const responseData = await response.json();
    console.log('Recommend by filters successful');
    return { success: true, data: { recommendations: responseData.recommendations || [] } };
  } catch (error) {
    console.error('Recommend by filters error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function recommendBySpotify(
  token: string
): Promise<{ success: true; data: { recommendations: Location[] } } | { success: false; error: string }> {
  try {
    console.log('🎵 RECOMMEND BY SPOTIFY REQUEST');
    
    const response = await fetch(`${API_URL}/filters/recommendSpotify`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Recommend by Spotify failed:', errorData);
      return { success: false, error: errorData.message || 'Failed to get recommendations' };
    }

    const responseData = await response.json();
    console.log('Recommend by Spotify successful');
    return { success: true, data: { recommendations: responseData.recommendations || [] } };
  } catch (error) {
    console.error('Recommend by Spotify error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function recommendAll(
  token: string
): Promise<{ success: true; data: { recommendations: Location[] } } | { success: false; error: string }> {
  try {
    console.log('🌟 RECOMMEND ALL REQUEST');
    
    const response = await fetch(`${API_URL}/filters/recommendAll`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Recommend all failed:', errorData);
      return { success: false, error: errorData.message || 'Failed to get recommendations' };
    }

    const responseData = await response.json();
    console.log('Recommend all successful');
    return { success: true, data: { recommendations: responseData.recommendations || [] } };
  } catch (error) {
    console.error('Recommend all error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

