import React from "react";
import { Box, colors, Container, Typography } from "@mui/material";

export const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: "auto",
        borderTop: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography variant="body2">
            © {new Date().getFullYear()} SdmxView
          </Typography>

          <Typography variant="body2">Powered by FastAPI + React</Typography>

          <Box sx={{ display: "flex", gap: 3 }}>
            {["About", "Privacy", "Contact"].map((item) => (
              <Typography key={item} variant="body2" component="a" href="#">
                {item}
              </Typography>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};
