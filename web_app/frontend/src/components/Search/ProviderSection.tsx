// components/SearchResults/ProviderSection.tsx
import React, { useState } from "react";
import {
  Box,
  Typography,
  Chip,
  Grid,
  Paper,
  Button,
  Pagination,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { FlowCard } from "./FlowCard";
import { FlowInfo } from "../../types/sdmx.responses";
// import { useAppTheme } from "../../contexts/ThemeContext";

interface ProviderSectionProps {
  provider: string;
  flows: FlowInfo[];
  defaultExpanded?: boolean;
  itemsPerPage?: number;
  id?: string;
}

export const ProviderSection: React.FC<ProviderSectionProps> = ({
  provider,
  flows,
  defaultExpanded = true, // meaning paginated
  itemsPerPage = 6,
  id,
}) => {
  // const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [page, setPage] = useState(1);

  // Calculate pagination for expanded view only
  const totalPages = Math.ceil(flows.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedFlows = flows.slice(startIndex, startIndex + itemsPerPage);
  const remainingItems = itemsPerPage - (paginatedFlows.length % itemsPerPage);
  const needsPlaceholders = remainingItems > 0 && remainingItems < itemsPerPage;

  const handleExpandToggle = () => {
    setExpanded(!expanded);
    // Reset to first page when expanding
    if (!expanded) setPage(1);
  };

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number,
  ) => {
    setPage(value);
  };

  return (
    <Paper sx={{ p: 3 }} variant="outlined">
      {/* Provider Header with Expand Button */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            {provider}
          </Typography>
          <Chip
            label={`${flows.length} flows`}
            size="small"
            sx={{ ml: 2 }}
            variant="outlined"
          />
        </Box>
        <Button
          onClick={handleExpandToggle}
          size="small"
          endIcon={expanded ? <ExpandMoreIcon /> : <ExpandLessIcon />}
          sx={{ textTransform: "none", px: 1 }}
        >
          {expanded ? "Show all" : "Paginate"}
        </Button>
      </Box>

      {/* Content */}
      {expanded ? (
        // Expanded view: Paginated
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {paginatedFlows.map((flow, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={flow.flowId}>
                <FlowCard
                  provider={provider}
                  flow={flow}
                  id={index === 1 ? id : undefined}
                />
              </Grid>
            ))}
            {/* Empty placeholder cards to maintain grid layout */}
            {needsPlaceholders &&
              Array(remainingItems)
                .fill(null)
                .map((_, index) => (
                  <Grid
                    size={{ xs: 12, sm: 6, md: 4 }}
                    key={`placeholder-${index}`}
                  >
                    <Paper
                      variant="elevation"
                      elevation={0}
                      sx={{
                        p: 2,
                        visibility: "hidden",
                      }}
                    ></Paper>
                  </Grid>
                ))}
          </Grid>
          <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              size="small"
              showFirstButton
              showLastButton
            />
          </Box>
        </>
      ) : (
        // Collapsed view: All flows, no pagination
        <Grid container spacing={2}>
          {flows.map((flow, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={flow.flowId}>
              <FlowCard
                provider={provider}
                flow={flow}
                id={index === 1 ? id : undefined}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Paper>
  );
};
