import React from "react";
import { Box, TextField, Button, InputAdornment } from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import { useAppTheme } from "../../contexts/ThemeContext";

interface SearchBarProps {
  onSearch?: (query: string) => void;
  onFindAll?: () => void;
  showFindAll?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onFindAll,
  showFindAll = false,
}) => {
  const [query, setQuery] = React.useState("");
  const { colors, getIconStyle } = useAppTheme();
  const iconStyle = getIconStyle();

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (onSearch && query.trim()) {
      onSearch(query);
      setQuery("");
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "start" }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          alignItems: "center",
          width: "75%",
          borderRadius: "20px",
          bgcolor: colors.primary.main,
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
      {showFindAll && onFindAll && (
        <Button
          onClick={onFindAll}
          sx={{
            mx: 2,
            borderRadius: "20px",
            color: colors.text.secondary,
            backgroundColor: colors.primary.main,
            "&:hover": {
              boxShadow: `0 0 6px 3px ${colors.primary.main}`,
            },
          }}
        >
          Find all
        </Button>
      )}
    </Box>
  );
};
