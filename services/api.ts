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
