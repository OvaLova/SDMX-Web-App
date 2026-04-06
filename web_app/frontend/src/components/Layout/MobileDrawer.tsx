import React from "react";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Divider,
  colors,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useAppTheme } from "../../contexts/ThemeContext";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { name: "Home", path: "/", icon: HomeIcon },
  { name: "Search", path: "/search", icon: SearchIcon },
  { name: "Explore", path: "/explore", icon: BarChartIcon },
];

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  open,
  onClose,
}) => {
  const { colors, getIconStyle } = useAppTheme();
  const iconStyle = getIconStyle();

  const drawer = (
    <Box onClick={onClose} sx={{ textAlign: "center", height: "100%" }}>
      <Typography variant="h3" sx={{ my: 2, fontFamily: "Permanent Marker" }}>
        SdmxView
      </Typography>
      <Divider sx={{ borderColor: colors.primary.main }} />
      <List>
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <ListItem key={item.name} disablePadding>
              <ListItemButton
                component="a"
                href={item.path}
                sx={{
                  textAlign: "center",
                  mx: 2,
                  my: 0.5,
                  borderRadius: "12px",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  "&:hover": {
                    backgroundColor: colors.primary.main,
                    color: colors.text.secondary,
                    boxShadow: `0 0 16px 6px ${colors.primary.main}`,
                    transform: "scale(1.05)",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                  }}
                >
                  <IconComponent sx={{ ...iconStyle, color: "inherit" }} />
                  <ListItemText
                    primary={item.name}
                    slotProps={{
                      primary: {
                        color: "inherit",
                        fontWeight: 700,
                      },
                    }}
                  />
                </Box>
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true, // Better mobile performance
      }}
      sx={{
        display: { xs: "block", md: "none" },
      }}
    >
      {drawer}
    </Drawer>
  );
};
