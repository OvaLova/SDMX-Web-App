// components/Layout/Header.tsx
import React from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Container,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import BarChartIcon from "@mui/icons-material/BarChart";
import MenuIcon from "@mui/icons-material/Menu";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAppTheme } from "../../contexts/ThemeContext";
import { useNavigate } from "react-router-dom";
import { useResponsive } from "../../contexts/ResponsiveContext";

interface HeaderProps {
  onMenuClick: () => void;
}

const navItems = [
  { name: "Home", path: "/", icon: HomeIcon },
  { name: "Search", path: "/search", icon: SearchIcon },
  {
    name: "Explorer",
    path: "/explore",
    icon: BarChartIcon,
  },
];

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { mode, getIconStyle, colors } = useAppTheme();
  const navigate = useNavigate();
  const { isMobile, isTablet } = useResponsive();
  const logoSrc = `/AppLogos/SDMX_logo_${mode}.png`;

  // Determine logo size based on screen size
  const getLogoSize = () => {
    if (isMobile) return "40px";
    if (isTablet) return "50px";
    return "60px";
  };

  // Get icon size based on screen size
  const getIconSize = () => {
    if (isMobile) return "1.2rem";
    if (isTablet) return "1.3rem";
    return "1.4rem";
  };

  // Get text size based on screen size
  const getTextSize = () => {
    if (isMobile) return "0.8rem";
    if (isTablet) return "0.9rem";
    return "1rem";
  };

  const iconSize = getIconSize();
  const iconStyle = getIconStyle(iconSize);

  return (
    <AppBar position="sticky" variant="outlined" sx={{ width: "100%" }}>
      <Container maxWidth={false}>
        <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
          {/* Left section: Menu icon (mobile only) + Logo */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={onMenuClick}
              >
                <MenuIcon sx={iconStyle} />
              </IconButton>
            )}

            <Box
              component="img"
              src={logoSrc}
              alt="SDMX Logo"
              onClick={() => navigate("/")}
              borderRadius="50%"
              sx={{
                maxWidth: getLogoSize(),
                height: "auto",
                cursor: "pointer",
                m: isMobile ? 0.2 : isTablet ? 0.5 : 1,
                transition: "box-shadow 1s ease-in-out",
                "&:hover": {
                  boxShadow: `0 0 16px 12px ${colors.primary.main}`,
                },
              }}
            />
          </Box>

          {/* Desktop navigation */}
          {!isMobile && (
            <Box
              sx={{
                display: "flex",
                gap: isTablet ? 1.5 : 2,
                alignItems: "center",
              }}
            >
              {navItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Button
                    variant="text"
                    key={item.name}
                    href={item.path}
                    startIcon={<IconComponent sx={iconStyle} />}
                    sx={{
                      fontSize: getTextSize(),
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0,
                      py: 1,
                      px: 1.5,
                      "& .MuiButton-startIcon": {
                        display: "inline-flex",
                        alignItems: "center",
                      },
                    }}
                  >
                    {item.name}
                  </Button>
                );
              })}
            </Box>
          )}

          {/* Right section: Theme toggle */}
          <Box
            sx={{
              p: isMobile ? 1 : isTablet ? 1.5 : 2,
              width: getLogoSize(),
              display: "flex",
              justifyContent: "center",
            }}
          >
            <ThemeToggle iconStyle={iconStyle} />
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
