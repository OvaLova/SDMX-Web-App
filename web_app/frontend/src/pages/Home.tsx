import React from "react";
import { Box, Container } from "@mui/material";

import { useProviders } from "../hooks/useProviders";
import {
  HeroHeader,
  SearchBar,
  ProviderMarquee,
  ShowcaseChips,
} from "../components/Home";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorAlert } from "../components/common/ErrorAlert";
import { useNavigate } from "react-router-dom";

const Home: React.FC = () => {
  const {
    allProviders,
    activeProviders,
    providersWithLogo,
    loading,
    error,
    refetch,
  } = useProviders();
  const navigate = useNavigate();

  // Loading state
  if (loading) {
    return <LoadingSpinner />;
  }

  // Error state
  if (error) {
    return <ErrorAlert error={error} onRetry={refetch} />;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <HeroHeader />
      <Box sx={{ mb: 4, mt: 2, display: "flex", justifyContent: "center" }}>
        <ShowcaseChips
          allProviders={allProviders}
          activeProviders={activeProviders}
        />
      </Box>
      <SearchBar
        onSearch={(q) => {
          // Parse keywords from input
          const keywords = q
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean);

          // Don't navigate if no keywords
          if (keywords.length === 0) {
            return;
          }

          // The URL change will trigger the fetch in SearchResults
          const params = new URLSearchParams();
          params.set("keywords", keywords.join(","));
          navigate(`/search?${params.toString()}`);
        }}
      />{" "}
      <ProviderMarquee providers={providersWithLogo} />
    </Container>
  );
};

export default Home;
