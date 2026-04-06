import React from "react";
import { Box, Typography } from "@mui/material";
import { useResponsive } from "../../contexts/ResponsiveContext";

export const HeroHeader: React.FC = () => {
  const { isMobile, isTablet } = useResponsive();

  // Determine title size based on screen size
  const getTitleSize = () => {
    if (isMobile) return "50px";
    if (isTablet) return "55px";
    return "60px"; // desktop
  };

  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography
        variant="h1"
        component="h2"
        sx={{
          fontSize: getTitleSize(),
          mb: 1,
        }}
      >
        SdmxView
      </Typography>
      <Typography variant="h3" component="p">
        The interface for sdmx statistics
      </Typography>
    </Box>
  );
};
