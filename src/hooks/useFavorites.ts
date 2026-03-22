// hooks/useFavorites.ts
import { useState, useEffect, useCallback } from 'react';
import type { Film } from '../api/films';

const FAVORITES_KEY = 'kinopoisk_favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Film[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setFavorites(parsed);
      } catch (err) {
        console.error('Failed to parse favorites:', err);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }
  }, [favorites, isLoaded]);

  const addFavorite = useCallback((film: Film) => {
    setFavorites(prev => {
      const filmId = String(film.id);
      const exists = prev.some(f => String(f.id) === filmId);
      if (exists) return prev;
      return [...prev, film];
    });
  }, []);

  const removeFavorite = useCallback((filmId: string) => {
    setFavorites(prev => prev.filter(f => String(f.id) !== filmId));
  }, []);

  const isFavorite = useCallback(
    (filmId: string) => {
      return favorites.some(f => String(f.id) === filmId);
    },
    [favorites]
  );

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    isLoaded,
  };
}