import { Container, Box, Typography, Chip, Divider, Button, CircularProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TheatersIcon from '@mui/icons-material/Theaters';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/Header/Header';
import { useEffect, useState } from 'react';
import { useFavorites } from '../../hooks/useFavorites';
import ConfirmModal from '../../components/confirmModal/confirmModal';
import { fetchFilmById } from '../../api/films';
import type { FilmDetailed } from '../../api/films';

export default function FilmPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  
  const [film, setFilm] = useState<FilmDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favoritesModal, setFavoritesModal] = useState(false);
  const [isFilmFavorite, setIsFilmFavorite] = useState(false);

  useEffect(() => {
    if (!id) {
      setError('ID фильма не найден');
      setLoading(false);
      return;
    }

    const loadFilm = async () => {
      try {
        setLoading(true);
        const filmData = await fetchFilmById(id);
        console.log(filmData)
        setFilm(filmData);
        setIsFilmFavorite(isFavorite(filmData.id));
        setError(null);
      } catch (err) {
        console.error('Failed to load film:', err);
        setError('Не удалось загрузить информацию о фильме');
      } finally {
        setLoading(false);
      }
    };

    loadFilm();
  }, [id, isFavorite]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !film) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="error">
          {error || 'Фильм не найден'}
        </Typography>
        <Button
          variant='outlined'
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mt: 2 }}
        >
          На главную
        </Button>
      </Box>
    );
  }

  const handleAddToFavorites = (): void => {
    setFavoritesModal(true);
  };

  const handleConfirmAdd = (): void => {
    addFavorite(film);
    setIsFilmFavorite(true);
    setFavoritesModal(false);
  };

  const handleRemoveFromFavorites = (): void => {
    removeFavorite(film.id);
    setIsFilmFavorite(false);
  };

  return (
    <>
      <Header />
      <Container maxWidth='md' sx={{ py: 4 }}>
        <Button
          variant='outlined'
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mb: 3 }}
        >
          На главную
        </Button>

        <Box
          component='img'
          src={film.image}
          alt={film.title}
          sx={{
            width: '100%',
            maxHeight: 500,
            objectFit: 'cover',
            borderRadius: 2,
            mb: 3,
          }}
        />

        <Typography variant='h3' component='h1' fontWeight='bold' gutterBottom>
          {film.title}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2, alignItems: 'center' }}>
          <Chip
            icon={<StarIcon sx={{ color: 'warning.main' }} />}
            label={film.rating}
            color='primary'
            variant='outlined'
          />
          <Chip
            icon={<CalendarTodayIcon />}
            label={film.year}
            variant='outlined'
          />
     
          
          {film.genres && film.genres.length > 0 && (
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {film.genres.map((genre, index) => (
                <Chip
                  key={index}
                  icon={<TheatersIcon />}
                  label={genre}
                  variant='outlined'
                  size='small'
                />
              ))}
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant='h6' gutterBottom>
          О фильме
        </Typography>
        <Typography variant='body1' paragraph color='text.secondary'>
          {film.description}
        </Typography>

        <Box sx={{ mt: 4 }}>
          {film.director && film.director !== 'Unknown' && (
            <Typography variant='body1'>
              <strong>Режиссёр:</strong> {film.director}
            </Typography>
          )}
          {film.cast && film.cast !== 'Unknown' && (
            <Typography variant='body1'>
              <strong>В ролях:</strong> {film.cast}
            </Typography>
          )}
          {film.ageLimit && (
            <Typography variant='body1'>
              <strong>Возрастное ограничение:</strong> {film.ageLimit}
            </Typography>
          )}
          {film.hasAwards && (
            <Typography variant='body1'>
              <strong>⭐ Фильм имеет награды</strong>
            </Typography>
          )}
        </Box>

        {isFilmFavorite ? (
          <Button
            variant='outlined'
            startIcon={<StarIcon color="error" />}
            onClick={handleRemoveFromFavorites}
            sx={{ mb: 3, mt: 2 }}
            color="error"
          >
            Удалить из избранного
          </Button>
        ) : (
          <Button
            variant='outlined'
            startIcon={<StarIcon />}
            onClick={handleAddToFavorites}
            sx={{ mb: 3, mt: 2 }}
          >
            Добавить в избранное
          </Button>
        )}

        {favoritesModal && (
          <ConfirmModal
            open={favoritesModal}
            onConfirm={handleConfirmAdd}
            onCancel={() => setFavoritesModal(false)}
            filmTitle={film.title}
          />
        )}
      </Container>
    </>
  );
}