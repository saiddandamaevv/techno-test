import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import Header from "../../components/Header/Header";
import FilmCard from "../../components/FilmCard/FilmCard";
import FiltersPanel from "../../components/FiltersPanel/FiltersPanel";
import ComparisonTable from "../../components/ComparisonTable/ComparisonTable";
import {
  Container,
  Grid,
  Typography,
  Box,
  CircularProgress,
  IconButton,
} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { fetchFilms, type Film, type FilmFilters } from "../../api/films";

const FILMS_PER_PAGE = 50;

function MainPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const isFavoritesPage = location.pathname === "/favorites";

  const [films, setFilms] = useState<Film[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const [searchQuery, setSearchQuery] = useState<string>(
    searchParams.get("search") || ""
  );

  const [filters, setFilters] = useState<FilmFilters>({
    keyword: searchParams.get("search") || undefined,
    genres: searchParams.get("genres") ? JSON.parse(searchParams.get("genres")!) : undefined,
    ratingFrom: searchParams.get("ratingFrom") ? Number(searchParams.get("ratingFrom")) : undefined,
    ratingTo: searchParams.get("ratingTo") ? Number(searchParams.get("ratingTo")) : undefined,
    yearFrom: searchParams.get("yearFrom") ? Number(searchParams.get("yearFrom")) : undefined,
    yearTo: searchParams.get("yearTo") ? Number(searchParams.get("yearTo")) : undefined,
  });

  const [comparisonFilms, setComparisonFilms] = useState<Film[]>([]);

  const isInitialMount = useRef(true);
  const observerTarget = useRef<HTMLDivElement>(null);
  const currentPageRef = useRef(1);
  const loadedPagesRef = useRef(new Set<number>());
  const isLoadingRef = useRef(false);

  const loadFilms = useCallback(
    async (pageNum: number, append: boolean = false) => {
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        const { films: newFilms, hasMore: more } = await fetchFilms(
          pageNum,
          FILMS_PER_PAGE,
          filters,
        );

        setFilms(prev => {
          const safeNewFilms = Array.isArray(newFilms) ? newFilms : [];
          const safePrev = Array.isArray(prev) ? prev : [];
          return append ? [...safePrev, ...safeNewFilms] : safeNewFilms;
        });
        setHasMore(more);
        setError(null);
      } catch (err) {
        setError("Не удалось загрузить фильмы");
        console.error(err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filters],
  );

  const loadFavorites = useCallback(
    async (pageNum: number, append: boolean = false) => {
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        const stored = localStorage.getItem('kinopoisk_favorites');
        const favoriteFilms: Film[] = stored ? JSON.parse(stored) : [];

        const start = (pageNum - 1) * FILMS_PER_PAGE;
        const end = start + FILMS_PER_PAGE;
        const newFilms = favoriteFilms.slice(start, end);

        setFilms(prev => {
          const safeNewFilms = Array.isArray(newFilms) ? newFilms : [];
          const safePrev = Array.isArray(prev) ? prev : [];
          return append ? [...safePrev, ...safeNewFilms] : safeNewFilms;
        });
        setHasMore(end < favoriteFilms.length);
        setError(null);
      } catch (err) {
        setError("Не удалось загрузить избранное");
        console.error(err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  const performSearch = useCallback((query: string) => {
    currentPageRef.current = 1;
    loadedPagesRef.current.clear();
    isLoadingRef.current = false;
    
    const newParams = new URLSearchParams(searchParams);
    
    if (query.trim()) {
      newParams.set("search", query.trim());
    } else {
      newParams.delete("search");
    }
    
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const handleFiltersChange = useCallback((newFilters: FilmFilters) => {
    setFilters(newFilters);
    
    currentPageRef.current = 1;
    loadedPagesRef.current.clear();
    isLoadingRef.current = false;
    
    const newParams = new URLSearchParams(searchParams);
    
    // Обновляем URL параметры
    if (newFilters.keyword) {
      newParams.set("search", newFilters.keyword);
    } else {
      newParams.delete("search");
    }
    
    if (newFilters.genres && newFilters.genres.length > 0) {
      newParams.set("genres", JSON.stringify(newFilters.genres));
    } else {
      newParams.delete("genres");
    }
    
    if (newFilters.ratingFrom !== undefined) {
      newParams.set("ratingFrom", String(newFilters.ratingFrom));
    } else {
      newParams.delete("ratingFrom");
    }
    
    if (newFilters.ratingTo !== undefined) {
      newParams.set("ratingTo", String(newFilters.ratingTo));
    } else {
      newParams.delete("ratingTo");
    }
    
    if (newFilters.yearFrom !== undefined) {
      newParams.set("yearFrom", String(newFilters.yearFrom));
    } else {
      newParams.delete("yearFrom");
    }
    
    if (newFilters.yearTo !== undefined) {
      newParams.set("yearTo", String(newFilters.yearTo));
    } else {
      newParams.delete("yearTo");
    }
    
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const handleClearFilters = useCallback(() => {
    setFilters({});
    
    currentPageRef.current = 1;
    loadedPagesRef.current.clear();
    isLoadingRef.current = false;
    
    const newParams = new URLSearchParams();
    setSearchParams(newParams);
  }, [setSearchParams]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    currentPageRef.current = 1;
    loadedPagesRef.current.clear();
    isLoadingRef.current = false;
    
    if (isFavoritesPage) {
      loadFavorites(1, false);
    } else {
      loadFilms(1, false);
    }
  }, [isFavoritesPage, loadFilms, loadFavorites]);

  useEffect(() => {
    const newFilters: FilmFilters = {
      keyword: searchParams.get("search") || undefined,
      genres: searchParams.get("genres") ? JSON.parse(searchParams.get("genres")!) : undefined,
      ratingFrom: searchParams.get("ratingFrom") ? Number(searchParams.get("ratingFrom")) : undefined,
      ratingTo: searchParams.get("ratingTo") ? Number(searchParams.get("ratingTo")) : undefined,
      yearFrom: searchParams.get("yearFrom") ? Number(searchParams.get("yearFrom")) : undefined,
      yearTo: searchParams.get("yearTo") ? Number(searchParams.get("yearTo")) : undefined,
    };
    
    setFilters(newFilters);
    setSearchQuery(newFilters.keyword || "");
  }, [searchParams]);

  useEffect(() => {
    if (isInitialMount.current) return;
    if (isLoadingRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        if (isLoadingRef.current) return;
        if (!hasMore) return;
        
        const nextPage = currentPageRef.current + 1;
        if (loadedPagesRef.current.has(nextPage)) return;
        
        loadedPagesRef.current.add(nextPage);
        isLoadingRef.current = true;
        currentPageRef.current = nextPage;
        
        if (isFavoritesPage) {
          loadFavorites(nextPage, true).finally(() => {
            isLoadingRef.current = false;
          });
        } else {
          loadFilms(nextPage, true).finally(() => {
            isLoadingRef.current = false;
          });
        }
      },
      { threshold: 0.3 },
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [isFavoritesPage, hasMore, loadFilms, loadFavorites, filters.keyword]);

  const searchFilm = (query: string): void => {
    performSearch(query);
  };

  const clearSearch = (): void => {
    performSearch("");
  };

  const handleAddToComparison = useCallback((film: Film): void => {
    setComparisonFilms((prev) => {
      const isAlreadySelected = prev.some(f => f.id === film.id);
      
      if (isAlreadySelected) {
        return prev.filter(f => f.id !== film.id);
      }
      
      if (prev.length >= 2) {
        return [prev[1], film];
      }
      
      return [...prev, film];
    });
  }, []);

  const handleRemoveFromComparison = useCallback((filmId: string): void => {
    setComparisonFilms((prev) => prev.filter(f => f.id !== filmId));
  }, []);

  return (
    <>
      <Header onSearch={searchFilm} searchValue={searchParams.get("search") || ""} />

      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Typography variant="h5" component="h1" fontWeight="bold">
            {isFavoritesPage 
              ? "Избранные фильмы" 
              : searchQuery 
                ? `Результаты поиска: "${searchQuery}"`
                : "Популярные фильмы"
            }
          </Typography>
          {searchQuery && (
            <IconButton size="small" onClick={clearSearch} sx={{ color: "text.secondary" }}>
              <ClearIcon fontSize="small" />
            </IconButton>
          )}
        </Box>

        {!isFavoritesPage && (
          <Box sx={{ mt: 3 }}>
            <FiltersPanel
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClear={handleClearFilters}
            />
          </Box>
        )}
      </Container>

      {comparisonFilms.length > 0 && (
        <Container maxWidth="lg" sx={{ my: 2 }}>
          <ComparisonTable
            films={comparisonFilms}
            onRemove={handleRemoveFromComparison}
          />
        </Container>
      )}

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="error">
            {error}
          </Typography>
        </Box>
      )}

      {!loading && !error && films?.length > 0 && (
        <Container maxWidth="lg">
          <Grid container spacing={3} sx={{ py: 2 }}>
            {films?.map((film) => (
              <Grid key={film?.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <FilmCard 
                  film={film}
                  onCompare={!isFavoritesPage ? handleAddToComparison : undefined}
                  isInComparison={comparisonFilms.some(f => f.id === film?.id)}
                />
              </Grid>
            ))}
          </Grid>
        </Container>
      )}

      {!filters.keyword && (
        <>
          <Box ref={observerTarget} sx={{ py: 2 }} />
          {loadingMore && (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          )}
          {!hasMore && films?.length > 0 && (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography variant="body2" color="text.secondary">
              </Typography>
            </Box>
          )}
        </>
      )}

      {!loading && !error && films?.length === 0 && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            {searchQuery 
              ? `Ничего не найдено по запросу "${searchQuery}"`
              : isFavoritesPage 
                ? "Избранное пусто" 
                : "Фильмы не найдены"
            }
          </Typography>
        </Box>
      )}
    </>
  );
}

export default MainPage;