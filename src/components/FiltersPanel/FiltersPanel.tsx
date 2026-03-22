import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Typography,
  Button,
  Stack,
  Paper,
} from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import { useEffect, useState, useRef } from 'react';
import { getFilters, type Genre, type FilmFilters } from '../../api/films';

interface FiltersPanelProps {
  filters: FilmFilters;
  onFiltersChange: (filters: FilmFilters) => void;
  onClear: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 1990;

export default function FiltersPanel({
  filters,
  onFiltersChange,
  onClear,
}: FiltersPanelProps) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  const [localGenres, setLocalGenres] = useState<number[] | undefined>(filters.genres);
  const [localRatingRange, setLocalRatingRange] = useState<[number, number]>([
    filters.ratingFrom ?? 0,
    filters.ratingTo ?? 10,
  ]);
  const [localYearRange, setLocalYearRange] = useState<[number, number]>([
    filters.yearFrom ?? MIN_YEAR,
    filters.yearTo ?? CURRENT_YEAR,
  ]);

  const ratingDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const yearDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loadGenres = async () => {
      try {
        const data = await getFilters();
        setGenres(data.genres.filter(g => g.genre)); 
        setLoading(false);
      } catch (err) {
        console.error('Failed to load genres:', err);
        setLoading(false);
      }
    };

    loadGenres();
  }, []);

  useEffect(() => {
    setLocalGenres(filters.genres);
    setLocalRatingRange([filters.ratingFrom ?? 0, filters.ratingTo ?? 10]);
    setLocalYearRange([filters.yearFrom ?? MIN_YEAR, filters.yearTo ?? CURRENT_YEAR]);
  }, [filters]);

  useEffect(() => {
    return () => {
      if (ratingDebounceRef.current) clearTimeout(ratingDebounceRef.current);
      if (yearDebounceRef.current) clearTimeout(yearDebounceRef.current);
    };
  }, []);

  const handleGenreChange = (genreId: number | undefined) => {
    const newGenres = genreId ? [genreId] : undefined;
    setLocalGenres(newGenres);
    onFiltersChange({
      ...filters,
      genres: newGenres,
    });
  };

  const handleRatingChange = (_event: Event, newValue: number | number[]) => {
    const [from, to] = newValue as [number, number];
    setLocalRatingRange([from, to]);
    
    if (ratingDebounceRef.current) {
      clearTimeout(ratingDebounceRef.current);
    }
    
    ratingDebounceRef.current = setTimeout(() => {
      onFiltersChange({
        ...filters,
        ratingFrom: from,
        ratingTo: to,
      });
    }, 500);
  };

  const handleYearChange = (_event: Event, newValue: number | number[]) => {
    const [from, to] = newValue as [number, number];
    setLocalYearRange([from, to]);
    
    if (yearDebounceRef.current) {
      clearTimeout(yearDebounceRef.current);
    }
    
    yearDebounceRef.current = setTimeout(() => {
      onFiltersChange({
        ...filters,
        yearFrom: from,
        yearTo: to,
      });
    }, 500);
  };

  const hasActiveFilters = (localGenres && localGenres.length > 0) || 
    localRatingRange[0] > 0 || 
    localRatingRange[1] < 10 ||
    localYearRange[0] > MIN_YEAR ||
    localYearRange[1] < CURRENT_YEAR;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 3,
        bgcolor: 'background.default',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
        Фильтры
      </Typography>

      <Stack spacing={3}>
        <FormControl fullWidth disabled={loading}>
          <InputLabel>Жанр</InputLabel>
          <Select
            value={(localGenres && localGenres.length > 0) ? localGenres[0] : ''}
            label="Жанр"
            onChange={(e) => handleGenreChange(e.target.value ? Number(e.target.value) : undefined)}
          >
            <MenuItem value="">Все жанры</MenuItem>
            {genres.map((genre) => (
              <MenuItem key={genre.id} value={genre.id}>
                {genre.genre.charAt(0).toUpperCase() + genre.genre.slice(1)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Рейтинг: {localRatingRange[0].toFixed(1)} - {localRatingRange[1].toFixed(1)}
          </Typography>
          <Slider
            value={localRatingRange}
            onChange={handleRatingChange}
            valueLabelDisplay="auto"
            step={0.1}
            marks={[
              { value: 0, label: '0' },
              { value: 10, label: '10' },
            ]}
            min={0}
            max={10}
            sx={{ width: '100%' }}
          />
        </Box>

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Год: {localYearRange[0]} - {localYearRange[1]}
          </Typography>
          <Slider
            value={localYearRange}
            onChange={handleYearChange}
            valueLabelDisplay="auto"
            step={1}
            marks={[
              { value: MIN_YEAR, label: String(MIN_YEAR) },
              { value: CURRENT_YEAR, label: String(CURRENT_YEAR) },
            ]}
            min={MIN_YEAR}
            max={CURRENT_YEAR}
            sx={{ width: '100%' }}
          />
        </Box>

        {hasActiveFilters && (
          <Button
            variant="outlined"
            startIcon={<ClearIcon />}
            onClick={onClear}
            fullWidth
          >
            Очистить фильтры
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
