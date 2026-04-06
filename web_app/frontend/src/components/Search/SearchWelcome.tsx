import React from "react";
import { Paper, Typography } from "@mui/material";

export const SearchWelcome: React.FC = () => {
  return (
    <Paper sx={{ p: 4, textAlign: "center" }} variant="outlined">
      <Typography variant="h6" gutterBottom>
        Search for sdmx dataflows
      </Typography>
      <Typography variant="body2">Input comma separated keywords</Typography>
    </Paper>
  );
};
