/**
 * src/core/services/cardService.ts
 *
 * Fetch wrappers for the card API endpoints.
 * All requests include the JWT token in the Authorization header.
 */

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Card {
  _id: string;
  title: string;
  description: string;
  datetime: string | null;   // ISO date string from MongoDB
  category: string;
  color: 'blue' | 'pink' | 'sky' | 'gray' | 'yellow' | 'lavender';
  icon: string;
  done: boolean;
  owner: string;
  university: string;
  createdAt: string;
}

export interface CreateCardInput {
  title: string;
  description?: string;
  datetime?: string | null;
  category?: string;
  color?: Card['color'];
  icon?: string;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      // This is how we send the JWT — the protect middleware reads this header
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message ?? 'Something went wrong');
  }

  return data as T;
}

// ─── Card endpoints ───────────────────────────────────────────────────────────

export const cardService = {
  getCards: (token: string) =>
    request<{ cards: Card[] }>('/api/cards', token),

  createCard: (token: string, input: CreateCardInput) =>
    request<{ card: Card }>('/api/cards', token, {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateCard: (token: string, id: string, updates: Partial<CreateCardInput & { done: boolean }>) =>
    request<{ card: Card }>(`/api/cards/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  deleteCard: (token: string, id: string) =>
    request<{ message: string }>(`/api/cards/${id}`, token, {
      method: 'DELETE',
    }),
};
