import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import CardActionArea from "@mui/material/CardActionArea";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import StarIcon from "@mui/icons-material/Star";
import CompareIcon from "@mui/icons-material/Compare";
import { useNavigate } from "react-router-dom";
import type { Film } from "../../api/films";

interface FilmCardProps {
  film?: Film;
  onCompare?: (film: Film) => void;
  isInComparison?: boolean;
}

export default function FilmCard({ film, onCompare, isInComparison }: FilmCardProps) {
  const navigate = useNavigate();

  if (!film) {
    return null;
  }

  const handleClick = () => {
    console.log(film.id);
    navigate(`/film/${film.id}`);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCompare?.(film);
  };

  return (
    <Card
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        mt: "15px",
        border: isInComparison ? '2px solid' : '1px solid',
        borderColor: isInComparison ? 'primary.main' : 'divider',
        position: 'relative',
        overflow: 'hidden', 
      }}
      onClick={handleClick}
    >
      {isInComparison && (
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 1,
            bgcolor: 'primary.main',
            color: 'white',
            borderRadius: '50%',
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 'bold',
          }}
        >
          ✓
        </Box>
      )}

      <CardActionArea sx={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
        <Box sx={{ position: "relative", width: "100%", paddingTop: "150%" }}>
          <CardMedia
            component="img"
            image={film.image || "/static/images/cards/contemplative-reptile.jpg"}
            alt={film.title || "Film"}
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </Box>

        <CardContent 
          sx={{ 
            flexGrow: 1, 
            display: 'flex', 
            flexDirection: 'column',
            p: 2, 
          }}
        >
          <Typography 
            gutterBottom 
            variant="h6" 
            component="div" 
            noWrap
            sx={{ 
              textAlign: "left",
              width: "100%",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {film.title || "Untitled"}
          </Typography>
          
          <Typography 
            variant="body2" 
            sx={{ 
              color: "text.secondary",
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              mb: 1,
              textAlign: "left",
            }}
          >
            {film.year || "N/A"} • 
            <StarIcon sx={{ fontSize: "0.875rem", color: "warning.main" }} />
            {film.rating || "N/A"}
          </Typography>
          
        </CardContent>

          {onCompare && (
            <Button
              variant={isInComparison ? "contained" : "outlined"}
              startIcon={<CompareIcon />}
              onClick={handleCompare}
              fullWidth
              sx={{
                mt: 'auto',
                justifyContent: 'flex-start',
                fontSize: '0.875rem',
                padding: '6px 8px',
                minWidth: 'unset',
                textTransform: 'none',
                overflow: 'hidden', 
                
              }}
            >
              <Typography 
                noWrap 
                sx={{ 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis',
                }}
              >
                {isInComparison ? "В сравнении" : "Сравнить"}
              </Typography>
            </Button>
          )}
      </CardActionArea>
    </Card>
  );
}