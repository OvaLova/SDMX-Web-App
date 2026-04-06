import React from "react";
import { Box, Fade } from "@mui/material";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileDrawer } from "./MobileDrawer";
import { usePageLoaded } from "../../hooks/usePageLoaded";
import { useAppTheme } from "../../contexts/ThemeContext";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const isLoaded = usePageLoaded();
  const { colors } = useAppTheme();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Fade in={isLoaded} timeout={0}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          bgcolor: colors.background.default,
        }}
      >
        <Header onMenuClick={handleDrawerToggle} />

        <MobileDrawer open={mobileOpen} onClose={handleDrawerToggle} />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: "100%",
          }}
        >
          {children}
        </Box>

        <Footer />
      </Box>
    </Fade>
  );
};

export default Layout;
