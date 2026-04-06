// components/common/ThemeToggle.tsx
import React from "react";
import { IconButton, Box, Tooltip } from "@mui/material";
import { LightMode, DarkMode, Contrast } from "@mui/icons-material";
import { useAppTheme } from "../../contexts/ThemeContext";

interface ThemeToggleProps {
  iconStyle?: { fontSize: string; width: string; height: string };
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  iconStyle: providedIconStyle,
}) => {
  const { mode, toggleTheme, resetToSystem, isUsingSystem, getIconStyle } =
    useAppTheme();

  // Use provided iconStyle or get default from theme
  const iconStyle = providedIconStyle || getIconStyle();

  return (
    <Box sx={{ display: "flex", gap: 0.5 }}>
      <Tooltip
        title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
        arrow
        placement="bottom"
      >
        <IconButton onClick={toggleTheme}>
          {mode === "light" ? (
            <DarkMode sx={iconStyle} />
          ) : (
            <LightMode sx={iconStyle} />
          )}
        </IconButton>
      </Tooltip>

      {!isUsingSystem && (
        <Tooltip title="Use system theme" arrow placement="bottom">
          <IconButton onClick={resetToSystem}>
            <Contrast sx={iconStyle} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};
