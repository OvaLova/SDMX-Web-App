import React from "react";
import { Box, TextField, Button, InputAdornment } from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import { useAppTheme } from "../../contexts/ThemeContext";

interface SearchBarProps {
  onSearch?: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [query, setQuery] = React.useState("");
  const { colors, getIconStyle } = useAppTheme();
  const iconStyle = getIconStyle();

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (onSearch && query.trim()) {
      onSearch(query);
    }
  };

  return (
    <Box sx={{ mb: 8, display: "flex", justifyContent: "center" }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          maxWidth: "700px",
          borderRadius: "50px",
          transition: "all 0.2s ease",
          bgcolor: colors.primary.main,
          "&:focus-within": {
            boxShadow: `0 0 12px 6px ${colors.primary.main}`,
          },
        }}
      >
        <InputAdornment position="start" sx={{ ml: 2 }}>
          <SearchIcon sx={{ ...iconStyle, color: colors.background.default }} />
        </InputAdornment>

        <TextField
          fullWidth
          placeholder="Search data flows..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />

        <Button
          type="submit"
          variant="contained"
          size="medium"
          sx={{
            mx: 2,
            "&:hover": {
              boxShadow: `0 0 6px 3px ${colors.secondary.main}`,
            },
          }}
        >
          Search
        </Button>
      </Box>
    </Box>
  );
};
