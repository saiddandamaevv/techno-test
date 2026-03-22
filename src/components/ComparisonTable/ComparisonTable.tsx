import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  Stack,
  Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Film } from '../../api/films';

interface ComparisonTableProps {
  films: Film[];
  onRemove: (filmId: string) => void;
}

export default function ComparisonTable({ films, onRemove }: ComparisonTableProps) {
  if (films.length === 0) {
    return null;
  }

  const rowData = [
    {
      label: 'Год выпуска',
      getValue: (film: Film) => film.year,
    },
    {
      label: 'Рейтинг',
      getValue: (film: Film) => film.rating.toFixed(1),
    },
    {
      label: 'Жанры',
      getValue: (film: Film) => film.genres.join(', '),
    },
    {
      label: 'Длительность',
      getValue: () => 'Не указано',
    },
  ];

  return (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        mb: 4,
        bgcolor: 'background.paper',
        borderRadius: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" fontWeight="bold">
          Сравнение фильмов
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Выбрано: {films.length} из 2
        </Typography>
      </Box>

      <TableContainer>
        <Table
          sx={{
            '& th': {
              fontWeight: 'bold',
              bgcolor: 'action.hover',
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: '20%' }}>Параметр</TableCell>
              {films.map((film) => (
                <TableCell key={film.id} sx={{ width: '40%', position: 'relative' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {film.title}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => onRemove(film.id)}
                      sx={{
                        minWidth: 'auto',
                        p: 0.5,
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </Button>
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {rowData.map((row, index) => (
              <TableRow key={index}>
                <TableCell sx={{ fontWeight: 500, bgcolor: 'action.hover' }}>
                  {row.label}
                </TableCell>
                {films.map((film) => (
                  <TableCell key={film.id}>
                    {row.label === 'Жанры' ? (
                      <Stack direction="row" spacing={0.5} flexWrap="wrap">
                        {(film.genres || []).map((genre, idx) => (
                          <Chip
                            key={idx}
                            label={genre}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2">
                        {row.getValue(film)}
                      </Typography>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
