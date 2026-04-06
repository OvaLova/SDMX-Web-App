import React from "react";
import { Paper, Typography } from "@mui/material";

export const NoResults: React.FC = () => {
  return (
    <Paper sx={{ p: 4, textAlign: "center" }} variant="outlined">
      <Typography variant="h6" gutterBottom>
        No flows found
      </Typography>
      <Typography variant="body2">
        Try different filters or check your spelling
      </Typography>
    </Paper>
  );
};
