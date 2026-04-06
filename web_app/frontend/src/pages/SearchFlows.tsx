import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Container,
  Grid,
  Divider,
  Box,
  Tooltip,
  IconButton,
} from "@mui/material";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorAlert } from "../components/common/ErrorAlert";
import {
  SearchHeader,
  ProviderSection,
  NoResults,
  SearchWelcome,
} from "../components/Search";
import { useSearch } from "../hooks/useSearch";
import { useAppTheme } from "../contexts/ThemeContext";

const SearchResults: React.FC = () => {
  const { colors } = useAppTheme();
  const [searchParams] = useSearchParams();
  const findAllParam = searchParams.get("findAll") === "true";

  const keywordsParam = searchParams.get("keywords") || "";
  const providersParam = searchParams.get("providers") || "";
  const urlKeywords = keywordsParam
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const urlProviders = providersParam
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const { results, totalCount, loading, error, search, clearResults } =
    useSearch();

  // Track current provider index for navigation
  const [currentProviderIndex, setCurrentProviderIndex] = useState(0);

  // Effect: Search when URL changes
  useEffect(() => {
    console.log("📍 URL effect triggered:", {
      findAllParam,
      urlKeywords,
      urlProviders,
    });

    if (findAllParam) {
      console.log("🔍 Fetching all flows...");
      search([], { providers: urlProviders, findAll: true });
    } else if (urlKeywords.length === 0) {
      console.log("🗑️ No keywords - clearing results");
      clearResults();
      return;
    } else {
      console.log("🔍 Searching with:", urlKeywords);
      search(urlKeywords, { providers: urlProviders });
    }
  }, [searchParams]);

  const handleRetry = () => {
    search(urlKeywords, { providers: urlProviders });
  };

  // Determine what to show
  const hasUrlKeywords = urlKeywords.length > 0;
  const hasResults = Object.keys(results).length > 0;

  // Get the list of providers
  const providerList = Object.keys(results);

  // Navigation handlers
  const scrollToProvider = (provider: string) => {
    const element = document.getElementById(`provider-${provider}`);
    if (element) {
      element.scrollIntoView({ behavior: "auto", block: "center" });
    }
  };

  const handlePrevious = () => {
    if (currentProviderIndex > 0) {
      const newIndex = currentProviderIndex - 1;
      setCurrentProviderIndex(newIndex);
      scrollToProvider(providerList[newIndex]);
    }
  };

  const handleNext = () => {
    if (currentProviderIndex < providerList.length - 1) {
      const newIndex = currentProviderIndex + 1;
      setCurrentProviderIndex(newIndex);
      scrollToProvider(providerList[newIndex]);
    }
  };

  // Disable buttons when no results or at ends
  const isPreviousDisabled = !hasResults || currentProviderIndex === 0;
  const isNextDisabled =
    !hasResults || currentProviderIndex === providerList.length - 1;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Fixed navigation buttons - Bottom Right */}
      <Box
        sx={{
          position: "fixed",
          bottom: 50,
          right: 25,
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        <Tooltip title="Previous provider" placement="left" arrow>
          <IconButton
            onClick={handlePrevious}
            disabled={isPreviousDisabled}
            sx={{
              backgroundColor: colors.secondary.main,
            }}
          >
            <NavigateBeforeIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Next provider" placement="left" arrow>
          <IconButton
            onClick={handleNext}
            disabled={isNextDisabled}
            sx={{
              backgroundColor: colors.secondary.main,
            }}
          >
            <NavigateNextIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <SearchHeader
        totalCount={totalCount}
        results={results}
        loading={loading}
      />
      <Divider sx={{ my: 4 }} />

      {/* No search performed yet */}
      {!hasUrlKeywords && !findAllParam && <SearchWelcome />}

      {/* Search in progress */}
      {(hasUrlKeywords || findAllParam) && loading && <LoadingSpinner />}

      {/* Search error */}
      {(hasUrlKeywords || findAllParam) && error && (
        <ErrorAlert error={error} onRetry={handleRetry} />
      )}

      {/* Search completed with no results */}
      {(hasUrlKeywords || findAllParam) &&
        !loading &&
        !error &&
        !hasResults && <NoResults />}

      {/* Search completed with results */}
      {(hasUrlKeywords || findAllParam) && !loading && !error && hasResults && (
        <Grid container spacing={3}>
          {Object.entries(results).map(([provider, flows]) => (
            <Grid size={{ xs: 12 }} key={provider}>
              <ProviderSection
                provider={provider}
                flows={flows}
                id={`provider-${provider}`}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default SearchResults;
