import server from "./server";
import type { AxiosResponse } from "axios";

interface KinopoiskFilm {
  kinopoiskId: number;
  imdbId?: string;
  nameRu: string;
  nameEn?: string;
  nameOriginal?: string;
  countries: Array<{ country: string }>;
  genres: Array<{ genre: string }>;
  ratingKinopoisk: number;
  ratingImdb?: number;
  year: number;
  type: string;
  posterUrl: string;
  posterUrlPreview: string;
  description?: string;
}

interface KinopoiskFilmDetailed extends KinopoiskFilm {
  filmLength?: number;
  shortDescription?: string;
  ratedAgeLimits?: string;
  hasAwards?: boolean;
  persons?: Array<{
    name: string;
    enName?: string;
    description: string;
  }>;
}

interface KinopoiskResponse {
  total: number;
  totalPages: number;
  items: KinopoiskFilm[];
}

export interface Film {
  id: string;
  title: string;
  description: string;
  image: string;
  rating: number;
  year: number;
  genre: string; 
  genres: string[];
  country?: string;
}

export interface FilmDetailed extends Film {
  duration?: number;
  ageLimit?: string;
  director?: string;
  cast?: string;
  hasAwards?: boolean;
}

function transformKinopoiskFilm(kFilm: KinopoiskFilm): Film {
  const genresList = kFilm.genres?.map(g => g.genre) || [];
  return {
    id: String(kFilm.kinopoiskId),
    title: kFilm.nameRu || kFilm.nameEn || kFilm.nameOriginal || "Unknown",
    description: kFilm.description || "",
    image: kFilm.posterUrl || kFilm.posterUrlPreview || "",
    rating: kFilm.ratingKinopoisk || 0,
    year: kFilm.year,
    genre: genresList?.[0] || "Unknown",
    genres: genresList.length > 0 ? genresList : ["Unknown"],
    country: kFilm.countries?.[0]?.country,
  };
}

function transformKinopoiskFilmDetailed(kFilm: KinopoiskFilmDetailed): FilmDetailed {
  const baseFilm = transformKinopoiskFilm(kFilm);
  
  let director = "";
  let cast = "";
  if (kFilm.persons && Array.isArray(kFilm.persons)) {
    const directors = kFilm.persons.filter(p => p.description === "director");
    const actors = kFilm.persons.filter(p => p.description === "actor").slice(0, 5);
    
    director = directors.map(p => p.name).join(", ");
    cast = actors.map(p => p.name).join(", ");
  }

  return {
    ...baseFilm,
    duration: kFilm.filmLength,
    ageLimit: kFilm.ratedAgeLimits,                                                                                 
    director: director || "Unknown",
    cast: cast || "Unknown",
    hasAwards: kFilm.hasAwards || false,
  };
}

export interface Genre {
  id: number;
  genre: string;
}

export interface FilmFilters {
  keyword?: string;
  genres?: number[];
  ratingFrom?: number;
  ratingTo?: number;
  yearFrom?: number;
  yearTo?: number;
}

export async function fetchFilms(
  page: number = 1,
  limit: number = 50,
  filters?: FilmFilters,
): Promise<{
  films: Film[];
  hasMore: boolean;
  total: number;
}> {
  try {
    const params: Record<string, any> = { page, limit };
    
    if (filters) {
      if (filters.keyword && filters.keyword.trim()) {
        params.keyword = filters.keyword.trim();
      }
      if (filters.genres && filters.genres.length > 0) {
        params.genres = filters.genres;
      }
      if (filters.ratingFrom !== undefined) {
        params.ratingFrom = filters.ratingFrom;
      }
      if (filters.ratingTo !== undefined) {
        params.ratingTo = filters.ratingTo;
      }
      if (filters.yearFrom !== undefined) {
        params.yearFrom = filters.yearFrom;
      }
      if (filters.yearTo !== undefined) {
        params.yearTo = filters.yearTo;
      }
    }

    const response: AxiosResponse<KinopoiskResponse> = await server.get("/films", {
      params,
    });

    const { items, total, totalPages } = response.data;
    const films = items.map(transformKinopoiskFilm);

    const hasMore = page < totalPages;

    return {
      films,
      hasMore,
      total,
    };
  } catch (err) {
    console.error("Failed to fetch films:", err);
    throw err;
  }
}

export async function getFilters(): Promise<{ genres: Genre[] }> {
  try {
    const response: AxiosResponse<{ genres: Genre[] }> = await server.get("/films/filters");
    return response.data;
  } catch (err) {
    console.error("Failed to fetch filters:", err);
    throw err;
  }
}

export async function fetchFilmById(filmId: string): Promise<FilmDetailed> {
  try {
    const response: AxiosResponse<KinopoiskFilmDetailed> = await server.get(
      `/films/${filmId}`,
    );

    return transformKinopoiskFilmDetailed(response.data);
  } catch (err) {
    console.error(`Failed to fetch film ${filmId}:`, err);
    throw err;
  }
}