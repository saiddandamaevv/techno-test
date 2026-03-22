import { styled, alpha } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import InputBase from "@mui/material/InputBase";
import SearchIcon from "@mui/icons-material/Search";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    marginLeft: theme.spacing(1),
    width: "auto",
  },
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  width: "100%",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create("width"),
    [theme.breakpoints.up("sm")]: {
      width: "50ch",
    },
  },
}));

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchValue?: string;
}

export default function Header({ onSearch, searchValue }: HeaderProps) {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState(searchValue || "");

  useEffect(() => {
    setInputValue(searchValue || "");
  }, [searchValue]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onSearch?.(newValue);
  };

  return (
    <Box sx={{ width: "100%" }}>
      <AppBar position="static">
        <Toolbar sx={{ position: "relative" }}>
          
          <Typography
            variant="h6"
            noWrap
            component="div"
            onClick={() => navigate('/')}
            sx={{
              display: { xs: "none", sm: "block" },
              fontWeight: "bold",
              letterSpacing: "0.5px",
              cursor: "pointer"
            }}
          >
            KINOPOISK
          </Typography>

          <Search
            sx={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              width: { xs: "100%", sm: "auto" },
              minWidth: { sm: "300px" },
            }}
          >
            <SearchIconWrapper>
              <SearchIcon />
            </SearchIconWrapper>
            <StyledInputBase
              placeholder="Search…"
              inputProps={{ "aria-label": "search" }}
              onChange={handleSearchChange}
              value={inputValue}
            />
          </Search>

          <Typography
            variant="h6"
            noWrap
            component="div"
            onClick={() => navigate("/favorites")}
            sx={{
              display: { xs: "none", sm: "block" },
              marginLeft: "auto", 
              cursor: "pointer",
              transition: "color 0.2s ease",
              "&:hover": {
                color: "rgba(255, 255, 255, 0.7)",
              },
            }}
          >
            Избранное
          </Typography>

        </Toolbar>
      </AppBar>
    </Box>
  );
}