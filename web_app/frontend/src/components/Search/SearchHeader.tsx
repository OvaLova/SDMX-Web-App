// components/SearchResults/SearchHeader.tsx
import React, { useState, useRef, useEffect } from "react";
import { FlowInfo } from "../../types/sdmx.responses";
import {
  Box,
  Typography,
  Chip,
  Stack,
  TextField,
  LinearProgress,
} from "@mui/material";
import { SearchBar } from "./SearchBar";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useProviders } from "../../hooks/useProviders";
import { useAppTheme } from "../../contexts/ThemeContext";
import AddIcon from "@mui/icons-material/Add";

interface SearchHeaderProps {
  totalCount: number;
  results: Record<string, FlowInfo[]>;
  loading: boolean;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  totalCount,
  results,
  loading,
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isAddingKeyword, setIsAddingKeyword] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { activeProviders = [] } = useProviders();
  const { colors, getIconStyle } = useAppTheme();
  const iconStyle = getIconStyle();

  // Get active filters from URL
  const findAllParam = searchParams.get("findAll") === "true";
  const urlKeywords =
    searchParams
      .get("keywords")
      ?.split(",")
      .map((k) => k.trim())
      .filter(Boolean) || [];
  const urlProviders =
    searchParams
      .get("providers")
      ?.split(",")
      .map((p) => p.trim())
      .filter(Boolean) || [];

  const handleKeywordClick = (keyword: string) => {
    const newKeywords = urlKeywords.includes(keyword)
      ? urlKeywords.filter((k) => k !== keyword)
      : [...urlKeywords, keyword];

    // Build URL params
    const newSearchParams = new URLSearchParams();
    if (newKeywords.length > 0) {
      newSearchParams.set("keywords", newKeywords.join(","));
    }
    if (urlProviders.length) {
      newSearchParams.set("providers", urlProviders.join(","));
    }
    // Build the final URL
    let url = `/search?${newSearchParams.toString()}`;

    // If no params at all, just go to /search
    if (newSearchParams.toString() === "") {
      url = "/search";
    }

    // Navigate ONLY - let the URL change trigger the search
    navigate(url);
  };

  const handleProviderClick = (provider: string) => {
    const newProviders = urlProviders.includes(provider)
      ? urlProviders.filter((p) => p !== provider)
      : [...urlProviders, provider];

    // Build URL params
    const newSearchParams = new URLSearchParams();

    if (findAllParam) {
      newSearchParams.set("findAll", "true");
    } else {
      // Only add keywords if there are any
      if (urlKeywords.length > 0) {
        newSearchParams.set("keywords", urlKeywords.join(","));
      }
    }

    if (newProviders.length) {
      newSearchParams.set("providers", newProviders.join(","));
    }

    // Build the final URL
    let url = `/search?${newSearchParams.toString()}`;

    // If no params at all, just go to /search
    if (newSearchParams.toString() === "") {
      url = "/search";
    }

    // Navigate ONLY - let the URL change trigger the search
    navigate(url);
  };

  useEffect(() => {
    if (isAddingKeyword && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAddingKeyword]);

  const handleAddKeyword = () => {
    if (!newKeyword.trim()) {
      setIsAddingKeyword(false);
      setNewKeyword("");
      return;
    }
    const updatedKeywords = [...urlKeywords, newKeyword.trim()];
    const searchParams = new URLSearchParams();
    searchParams.set("keywords", updatedKeywords.join(","));
    if (urlProviders.length) {
      searchParams.set("providers", urlProviders.join(","));
    }
    navigate(`/search?${searchParams.toString()}`);
    setNewKeyword("");
    setIsAddingKeyword(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddKeyword();
    } else if (e.key === "Escape") {
      setIsAddingKeyword(false);
      setNewKeyword("");
    }
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Stack direction={"column"} gap={4} sx={{ mb: 6 }}>
        <SearchBar
          onSearch={(q) => {
            // Parse keywords from input
            const keywords = q
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean);

            // The URL change will trigger the fetch in SearchResults
            const params = new URLSearchParams();
            if (urlProviders.length) {
              params.set("providers", urlProviders.join(","));
            }
            params.set("keywords", keywords.join(","));
            navigate(`/search?${params.toString()}`);
          }}
          onFindAll={() => {
            const params = new URLSearchParams();
            if (urlProviders.length) {
              params.set("providers", urlProviders.join(","));
            }
            params.set("findAll", "true");
            navigate(`/search?${params.toString()}`);
          }}
          showFindAll={!findAllParam}
        />

        {/* Filter by Provider Section */}
        <Stack direction={"column"} gap={2}>
          <Box>
            <Typography variant="h4" gutterBottom fontWeight={800}>
              Filter by Provider
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                maxWidth: "70%",
              }}
            >
              {activeProviders.map((provider) => {
                const providerResults = results[provider];
                const resultCount = providerResults?.length || 0;
                return (
                  <Chip
                    key={provider}
                    label={`${provider}${resultCount > 0 && !loading ? ` (${resultCount})` : ""}`}
                    size="medium"
                    onClick={() => handleProviderClick(provider)}
                    sx={{
                      cursor: "pointer",
                      backgroundColor: urlProviders.includes(provider)
                        ? colors.primary.main
                        : "transparent",
                      color: urlProviders.includes(provider)
                        ? colors.text.secondary
                        : colors.text.primary,
                      transition: "all 0.5s",
                      "&:hover": {
                        borderColor: urlProviders.includes(provider)
                          ? colors.error.main
                          : colors.success.main,
                        color: colors.text.secondary,
                        backgroundColor: urlProviders.includes(provider)
                          ? colors.error.main
                          : colors.success.main,
                      },
                    }}
                  />
                );
              })}
            </Box>
          </Box>
          <Box>
            <Typography variant="h4" gutterBottom fontWeight={800}>
              Filter by Keyword
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {urlKeywords.map((keyword) => (
                <Chip
                  key={keyword}
                  label={keyword}
                  size="medium"
                  onClick={() => handleKeywordClick(keyword)}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: urlKeywords.includes(keyword)
                      ? colors.primary.main
                      : "transparent",
                    color: urlKeywords.includes(keyword)
                      ? colors.text.secondary
                      : colors.text.primary,
                    transition: "all 0.5s",
                    "&:hover": {
                      borderColor: urlKeywords.includes(keyword)
                        ? colors.error.main
                        : colors.success.main,
                      backgroundColor: urlKeywords.includes(keyword)
                        ? colors.error.main
                        : colors.success.main,
                    },
                  }}
                />
              ))}
              {!isAddingKeyword ? (
                <Chip
                  icon={<AddIcon sx={iconStyle} />}
                  label="Add keyword"
                  size="medium"
                  onClick={() => setIsAddingKeyword(true)}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: "transparent",
                    color: colors.text.primary,
                    transition: "all 0.5s",
                    "&:hover": {
                      borderColor: "transparent",
                      color: colors.text.secondary,
                      backgroundColor: colors.success.main,
                    },
                    // Icon styles that change when chip is hovered
                    "& .MuiChip-icon": {
                      transition: "color 0.5s",
                    },
                    "&:hover .MuiChip-icon": {
                      color: colors.text.secondary,
                    },
                  }}
                />
              ) : (
                <></>
              )}
            </Box>
            {isAddingKeyword ? (
              <Box sx={{ mt: 2 }}>
                <TextField
                  inputRef={inputRef}
                  placeholder="Enter keyword..."
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onBlur={handleAddKeyword}
                  onKeyDown={handleKeyPress}
                  autoComplete="off"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "20px",
                      display: "flex",
                      alignItems: "center",
                    },
                    // Input base styles
                    "& .MuiInputBase-root": {
                      fontWeight: 700,
                      color: colors.text.primary,
                    },
                  }}
                />
              </Box>
            ) : (
              <></>
            )}
          </Box>
        </Stack>
      </Stack>

      <Typography
        variant="h1"
        component="h1"
        gutterBottom
        sx={{ fontFamily: "Permanent Marker" }}
      >
        {findAllParam ? "All Data Flows" : "Search Results"}{" "}
      </Typography>

      {loading && (
        <LinearProgress
          sx={{
            backgroundColor: colors.primary.main,
            "& .MuiLinearProgress-bar": {
              backgroundColor: colors.success.main,
            },
          }}
        />
      )}

      {totalCount > 0 && !loading && (
        <Chip
          label={`${totalCount} total flows`}
          size="medium"
          variant="outlined"
        />
      )}
    </Box>
  );
};
