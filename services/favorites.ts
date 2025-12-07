const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export interface Favorite {
  id: string;
  userId: string;
  locationId: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface FavoritesResponse {
  userId: string;
  count: number;
  locations: Array<{
    id: string;
    country: string;
    city: string;
    imageUrl: string;
    bookingLink: string | null;
    shortDescription: string | null;
    historyDescription: string | null;
    underground: boolean;
    createdAt: string;
    updatedAt: string;
  }>;
}

export async function addFavorite(
  locationId: string,
  token: string
): Promise<{ success: true; data: { message: string; favorite: Favorite } } | { success: false; error: string }> {
  try {
    const response = await fetch(`${API_URL}/location/addFauvorite`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ locationId }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.message || 'Failed to add favorite' };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function removeFavorite(
  locationId: string,
  token: string
): Promise<{ success: true; data: { message: string } } | { success: false; error: string }> {
  try {
    const response = await fetch(`${API_URL}/location/removeFauvorite`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ locationId }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.message || 'Failed to remove favorite' };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function getFavorites(
  token: string
): Promise<{ success: true; data: FavoritesResponse } | { success: false; error: string }> {
  try {
    const response = await fetch(`${API_URL}/location/getFauvorite`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.message || 'Failed to get favorites' };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}
