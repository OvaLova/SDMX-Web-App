import React from "react";
import { Box, Typography } from "@mui/material";
import Marquee from "react-fast-marquee";
import { useResponsive } from "../../contexts/ResponsiveContext";
import { ProviderWithLogo } from "../../hooks/useProviders";
import { useAppTheme } from "../../contexts/ThemeContext";

interface ProviderMarqueeProps {
  providers: ProviderWithLogo[];
}

export const ProviderMarquee: React.FC<ProviderMarqueeProps> = ({
  providers,
}) => {
  const { isMobile, isTablet } = useResponsive();
  const { colors, mode } = useAppTheme();

  return (
    <Box sx={{ mb: 6 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1,
        }}
      >
        <Typography variant="h2" component="h2" sx={{ fontWeight: 700, m: 3 }}>
          Trusted Data Providers
        </Typography>
      </Box>

      <Marquee
        gradient={true}
        gradientColor={colors.background.default}
        speed={isMobile ? 50 : isTablet ? 65 : 80}
        pauseOnClick={true}
        direction="right"
      >
        {providers.map((provider) => (
          <Box
            key={`${provider.id}`}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: isMobile ? 2 : isTablet ? 4 : 6,
              height: isMobile ? 50 : isTablet ? 70 : 100,
              filter:
                mode === "light"
                  ? "contrast(100%) brightness(100%)"
                  : "invert(100%) contrast(100%) brightness(100%)",
              transition: "filter 0.2s",
              "&:hover": {
                filter:
                  mode === "light"
                    ? "contrast(150%) brightness(120%)"
                    : "contrast(150%) brightness(120%) invert(100%)",
              },
            }}
          >
            <img
              src={provider.logo}
              alt={provider.name}
              style={{
                height: "60px",
                width: "auto",
                maxWidth: isMobile ? "60px" : isTablet ? "80" : "100px",
                objectFit: "contain",
              }}
            />
          </Box>
        ))}
      </Marquee>
    </Box>
  );
};
