// src/pages/ExploreFlows.tsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Container,
  Typography,
  Box,
  Chip,
  Grid,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  fetchSingleMetadata,
  fetchDimensionDetail,
  fetchDimensionsList,
  fetchAttributeDetail,
  fetchAttributesList,
  fetchMeasureDetail,
  fetchMeasuresList,
} from "../services/api";
import {
  SingleMetadataResponse,
  DimensionDetail,
  AttributeDetail,
  MeasureDetail,
} from "../types/sdmx.responses";
import DOMPurify from "dompurify";

export const ExploreFlows: React.FC = () => {
  const { providerId, flowId } = useParams<{
    providerId: string;
    flowId: string;
  }>();

  const [summary, setSummary] = useState<SingleMetadataResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Detail states
  const [dimensions, setDimensions] = useState<DimensionDetail[]>([]);
  const [attributes, setAttributes] = useState<AttributeDetail[]>([]);
  const [measures, setMeasures] = useState<MeasureDetail[]>([]);

  // Dialog states
  const [selectedDimension, setSelectedDimension] =
    useState<DimensionDetail | null>(null);
  const [selectedAttribute, setSelectedAttribute] =
    useState<AttributeDetail | null>(null);
  const [selectedMeasure, setSelectedMeasure] = useState<MeasureDetail | null>(
    null,
  );

  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  // Load flow summary and all details
  useEffect(() => {
    if (providerId && flowId) {
      loadAllData();
    }
  }, [providerId, flowId]);

  const loadAllData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load summary
      const summaryData = await fetchSingleMetadata(providerId!, flowId!);
      setSummary(summaryData);

      // Load all dimensions, attributes, measures in parallel
      const [dims, attrs, meas] = await Promise.all([
        fetchDimensionsList(providerId!, flowId!),
        fetchAttributesList(providerId!, flowId!),
        fetchMeasuresList(providerId!, flowId!),
      ]);

      setDimensions(dims);
      setAttributes(attrs);
      setMeasures(meas);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleDimensionClick = async (dimensionId: string) => {
    setLoadingDetail(true);
    try {
      const detail = await fetchDimensionDetail(
        providerId!,
        flowId!,
        dimensionId,
      );
      setSelectedDimension(detail);
    } catch (err) {
      console.error("Failed to load dimension detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleAttributeClick = async (attributeId: string) => {
    setLoadingDetail(true);
    try {
      const detail = await fetchAttributeDetail(
        providerId!,
        flowId!,
        attributeId,
      );
      setSelectedAttribute(detail);
    } catch (err) {
      console.error("Failed to load attribute detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleMeasureClick = async (measureId: string) => {
    setLoadingDetail(true);
    try {
      const detail = await fetchMeasureDetail(providerId!, flowId!, measureId);
      setSelectedMeasure(detail);
    } catch (err) {
      console.error("Failed to load measure detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseDialog = () => {
    setSelectedDimension(null);
    setSelectedAttribute(null);
    setSelectedMeasure(null);
  };

  // Loading state
  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  // No flow selected
  if (!summary) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Explore Flows
        </Typography>
        <Typography variant="body1">
          Select a flow from search results to view its metadata
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h1" component="h1" gutterBottom>
          Flow Metadata
        </Typography>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Chip label={`Provider: ${summary.provider}`} variant="outlined" />
          <Chip label={`Flow: ${summary.flowId}`} variant="outlined" />
        </Box>
        {summary.description && (
          <Box marginY={5}>
            {/* Dimensions Section */}
            <Typography variant="h5" gutterBottom>
              Description
            </Typography>
            <div
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(summary.description, {
                  USE_PROFILES: { html: true },
                }),
              }}
            />
          </Box>
        )}
      </Box>

      {/* Dimensions Section */}
      <Typography variant="h5" gutterBottom>
        Dimensions ({dimensions.length})
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {dimensions.map((dim) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={dim.id}>
            <Paper
              sx={{
                p: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
                transition: "all 0.2s",
                alignItems: "center",
                "&:hover": {
                  boxShadow: 2,
                },
              }}
              onClick={() => handleDimensionClick(dim.id)}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                {dim.id}
              </Typography>
              {dim.codelist && (
                <Chip
                  label={
                    dim.codelist.codes.length > 0
                      ? `${dim.codelist.codes.length} values`
                      : "no values"
                  }
                  size="small"
                  variant="outlined"
                />
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Attributes Section - Same layout as dimensions */}
      <Typography variant="h5" gutterBottom>
        Attributes ({attributes.length})
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {attributes.map((attr) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={attr.id}>
            <Paper
              sx={{
                p: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
                transition: "all 0.2s",
                alignItems: "center",
                "&:hover": {
                  boxShadow: 2,
                },
              }}
              onClick={() => handleAttributeClick(attr.id)}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                {attr.id}
              </Typography>
              {attr.codelist && (
                <Chip
                  label={
                    attr.codelist && attr.codelist.codes.length > 0
                      ? `${attr.codelist.codes.length} values`
                      : "no values"
                  }
                  size="small"
                  variant="outlined"
                />
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Measures Section - Same layout as dimensions */}
      <Typography variant="h5" gutterBottom>
        Measures ({measures.length})
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {measures.map((measure) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={measure.id}>
            <Paper
              sx={{
                p: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1,
                transition: "all 0.2s",
                alignItems: "center",
                "&:hover": {
                  boxShadow: 2,
                },
              }}
              onClick={() => handleMeasureClick(measure.id)}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                {measure.id}
              </Typography>
              {measure.codelist && (
                <Chip
                  label={
                    measure.codelist && measure.codelist.codes.length > 0
                      ? `${measure.codelist.codes.length} values`
                      : "no values"
                  }
                  size="small"
                  variant="outlined"
                />
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Dimension Detail Dialog */}
      <Dialog
        open={selectedDimension !== null}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <strong>{selectedDimension?.id}</strong>
          <IconButton onClick={handleCloseDialog}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {loadingDetail ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            selectedDimension && (
              <Box>
                {selectedDimension.conceptIdentity && (
                  <Typography variant="body2">
                    <strong>Name:</strong>{" "}
                    {selectedDimension.conceptIdentity.name}
                  </Typography>
                )}
                {selectedDimension.conceptIdentity &&
                  selectedDimension.conceptIdentity.description && (
                    <Typography variant="body2">
                      <strong>Description:</strong>{" "}
                      {selectedDimension.conceptIdentity.description}
                    </Typography>
                  )}
                {selectedDimension.codelist && (
                  <>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      <strong>Available Values </strong>(
                      {selectedDimension.codelist.codes.length})
                    </Typography>
                    <Box sx={{ maxHeight: 300, overflow: "auto" }}>
                      {selectedDimension.codelist.codes.map((value) => (
                        <Box
                          key={value.id}
                          sx={{
                            py: 1,
                            borderBottom: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          <Typography variant="body2" fontWeight={500}>
                            {value.id}
                          </Typography>
                          {value.name && (
                            <Typography variant="caption">
                              {value.name}
                            </Typography>
                          )}
                        </Box>
                      ))}
                    </Box>
                  </>
                )}
              </Box>
            )
          )}
        </DialogContent>
      </Dialog>

      {/* Attribute Detail Dialog */}
      <Dialog
        open={selectedAttribute !== null}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <strong>{selectedAttribute?.id}</strong>
          <IconButton onClick={handleCloseDialog}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {loadingDetail ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            selectedAttribute && (
              <Box>
                {selectedAttribute.conceptIdentity && (
                  <Typography variant="body2">
                    <strong>Name:</strong>{" "}
                    {selectedAttribute.conceptIdentity.name}
                  </Typography>
                )}
                {selectedAttribute.conceptIdentity &&
                  selectedAttribute.conceptIdentity.description && (
                    <Typography variant="body2">
                      <strong>Description:</strong>{" "}
                      {selectedAttribute.conceptIdentity.description}
                    </Typography>
                  )}
                {selectedAttribute.codelist && (
                  <>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      <strong>Available Values</strong> (
                      {selectedAttribute.codelist.codes.length})
                    </Typography>
                    <Box sx={{ maxHeight: 300, overflow: "auto" }}>
                      {selectedAttribute.codelist.codes.map((value) => (
                        <Box
                          key={value.id}
                          sx={{
                            py: 1,
                            borderBottom: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          <Typography variant="body2" fontWeight={500}>
                            {value.id}
                          </Typography>
                          {value.name && (
                            <Typography variant="caption">
                              {value.name}
                            </Typography>
                          )}
                        </Box>
                      ))}
                    </Box>
                  </>
                )}
              </Box>
            )
          )}
        </DialogContent>
      </Dialog>

      {/* Measure Detail Dialog */}
      <Dialog
        open={selectedMeasure !== null}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <strong>{selectedMeasure?.id}</strong>
          <IconButton onClick={handleCloseDialog}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {loadingDetail ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            selectedMeasure && (
              <Box>
                {selectedMeasure.conceptIdentity && (
                  <Typography variant="body2">
                    <strong>Name:</strong>{" "}
                    {selectedMeasure.conceptIdentity.name}
                  </Typography>
                )}
                {selectedMeasure.conceptIdentity &&
                  selectedMeasure.conceptIdentity.description && (
                    <Typography variant="body2">
                      <strong>Description:</strong>{" "}
                      {selectedMeasure.conceptIdentity.description}
                    </Typography>
                  )}
              </Box>
            )
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default ExploreFlows;
