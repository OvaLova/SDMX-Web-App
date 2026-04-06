// components/SearchResults/FlowCard.tsx
import React, { useState } from "react";
import {
  Paper,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Stack,
  Box,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { FlowInfo } from "../../types/sdmx.responses";
import { useNavigate } from "react-router-dom";
import { useAppTheme } from "../../contexts/ThemeContext";

interface FlowCardProps {
  provider: string;
  flow: FlowInfo;
  id?: string;
}

export const FlowCard: React.FC<FlowCardProps> = ({ provider, flow, id }) => {
  const { colors } = useAppTheme();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCardClick = () => {
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleViewDetails = () => {
    navigate(`/explore/${provider}/${flow.flowId}`);
  };

  return (
    <>
      <Paper
        id={id}
        variant="elevation"
        elevation={0}
        sx={{
          p: 2,
          height: 160,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
        onClick={handleCardClick}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 600,
            mb: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {flow.flowId}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            overflow: "scroll",
            flex: 1,
            pr: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            fontFamily: "monospace",
          }}
        >
          {flow.description || "No description available"}
        </Typography>
      </Paper>

      {/* Dialog for full content */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
          }}
        >
          <Stack spacing={1} sx={{ flex: 1, width: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 3 }}>
              <Typography
                variant="h4"
                sx={{ minWidth: 70, fontFamily: "Permanent Marker" }}
              >
                Provider:
              </Typography>
              <Typography
                variant="h4"
                fontWeight={1000}
                sx={{ fontFamily: "monospace" }}
              >
                {provider}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 3 }}>
              <Typography
                variant="h4"
                sx={{ minWidth: 70, fontFamily: "Permanent Marker" }}
              >
                Flow:
              </Typography>
              <Typography
                variant="h4"
                fontWeight={1000}
                sx={{ fontFamily: "monospace" }}
              >
                {flow.flowId}
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={handleDialogClose} size="medium">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              alignItems: "flex-start",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                minWidth: 70,
                flexShrink: 0,
                fontFamily: "Permanent Marker",
              }}
            >
              Description:
            </Typography>
            <Typography
              variant="h5"
              fontWeight={750}
              sx={{ fontFamily: "monospace" }}
            >
              {flow.description || "No description available"}
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button size="large" onClick={handleDialogClose}>
            Close
          </Button>
          <Button
            size="large"
            onClick={handleViewDetails}
            variant="contained"
            sx={{
              "&:hover": {
                boxShadow: `0 0 6px 3px ${colors.secondary.main}`,
              },
            }}
          >
            View Full Details
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
