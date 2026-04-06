import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import "@fontsource/permanent-marker";

// If you're using TypeScript, then you need to use module augmentation for custom colors.
declare module "@mui/material/styles" {
  // Add elevated to the existing TypeBackground
  interface TypeBackground {
    elevated: string;
  }
}

// If you want to use your custom colors on Button component
declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    background: true;
  }
}

// Light theme colors
const lightThemeColors = {
  primary: {
    main: "#0E0C0D",
  },
  secondary: {
    main: "#7CC270",
    gradient: "linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)",
  },
  background: {
    default: "#ffffff",
    paper: "#f4f0f0",
    elevated: "#f4f3f0",
  },
  text: {
    primary: "#0E0C0D",
    secondary: "#ffffff",
    disabled: "#bdc3c7",
  },
  divider: "#e0e0e0",
  success: {
    main: "#7CC270",
  },
  error: {
    main: "#ff6b6b",
  },
  warn: {
    main: "#feca57",
  },
};

// Dark theme colors
const darkThemeColors = {
  primary: {
    main: "#ffffff",
  },
  secondary: {
    main: "#2AC227",
    gradient: "linear-gradient(135deg, #ff2121 0%, #fff316 100%)",
  },
  background: {
    default: "#0E0C0D",
    paper: "#181418",
    elevated: "#1d242d",
  },
  text: {
    primary: "#ffffff",
    secondary: "#0E0C0D",
    disabled: "#6b6b6b",
  },
  divider: "#e0e0e0",
  success: {
    main: "#2AC227",
  },
  error: {
    main: "#ff2121",
  },
  warn: {
    main: "#fff316",
  },
};

type ThemeMode = "light" | "dark";

// Function to create theme based on mode
const createAppTheme = (mode: ThemeMode) => {
  const colors = mode === "light" ? lightThemeColors : darkThemeColors;

  return createTheme({
    palette: {
      mode, // This tells MUI to use dark/light mode
      primary: {
        main: colors.primary.main,
      },
      secondary: {
        main: colors.secondary.main,
      },
      background: {
        default: colors.background.default,
        paper: colors.background.paper,
        elevated: colors.background.elevated,
      },
      text: {
        primary: colors.text.primary,
        secondary: colors.text.secondary,
      },
      divider: colors.divider,
      success: colors.success,
      error: colors.error,
      warning: colors.warn,
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontFamily: '"Permanent Marker", cursive',
        fontSize: "2.5rem",
        fontWeight: 700,
        lineHeight: 1.2,
        mb: 1,
      },
      h2: {
        fontSize: "2rem",
        fontWeight: 600,
        lineHeight: 1.3,
      },
      h3: {
        fontSize: "1.75rem",
        fontWeight: 600,
        lineHeight: 1.3,
      },
      h4: {
        fontSize: "1.5rem",
        fontWeight: 500,
        lineHeight: 1.4,
      },
      h5: {
        fontSize: "1.25rem",
        fontWeight: 500,
        lineHeight: 1.4,
      },
      h6: {
        fontSize: "1rem",
        fontWeight: 500,
        lineHeight: 1.5,
        color: colors.primary.main,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      // Disable ripple for all MUI components
      MuiButtonBase: {
        defaultProps: {
          disableRipple: true,
        },
      },

      // Container component
      MuiContainer: {
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundColor: theme.palette.background.default,
          }),
        },
      },

      // Paper component (used for cards, surfaces)
      MuiPaper: {
        styleOverrides: {
          // Base styles for ALL Paper components
          root: {
            backgroundColor: colors.background.paper,
            backgroundImage: "none",
            color: colors.text.primary,
          },
        },

        // If you want to style based on variant
        variants: [
          {
            props: { variant: "outlined" },
            style: {
              borderColor: colors.background.paper,
            },
          },
          {
            props: { variant: "elevation" },
            style: {
              border: `2px solid ${colors.primary.main}`,
              "&:hover": {
                boxShadow: `0 3px 6px ${colors.primary.main}, 0 3px 6px ${colors.primary.main}`,
                cursor: "pointer",
              },
            },
          },
        ],
      },

      // Card components
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: colors.background.paper,
            color: colors.text.primary,
          },
        },
      },

      // AppBar
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: colors.background.paper,
            color: colors.text.primary,
          },
        },
      },

      // Toolbar
      MuiToolbar: {
        styleOverrides: {
          root: {
            backgroundColor: colors.background.default,
            color: colors.text.primary,
          },
        },
      },

      // Modal
      MuiModal: {
        styleOverrides: {
          root: {
            // Modal background is usually handled by backdrop
          },
        },
      },

      // Backdrop (the overlay behind modals/drawers)
      MuiBackdrop: {
        styleOverrides: {
          root: {
            backdropFilter: "blur(4px)",
          },
        },
      },

      // Divider
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: colors.divider,
          },
        },
      },

      // IconButton
      MuiIconButton: {
        styleOverrides: {
          root: {
            color: colors.text.primary,
            "&:hover": {
              backgroundColor: colors.primary.main,
              color: colors.text.secondary,
            },
          },
        },
      },

      // Button
      MuiButton: {
        styleOverrides: {
          // Base styles for ALL buttons
          root: {
            textTransform: "none",
            borderRadius: "50px",
            fontWeight: "bold",
            transition: "all 0.2s ease",
            boxShadow: "none",
            "&:focus": {
              outline: "none",
              boxShadow: "none",
            },
          },

          // Contained variant
          contained: {
            backgroundColor: colors.secondary.main,
            color: colors.text.secondary,
            "&:hover": {
              // Remove any outline on hover
              outline: "none",
              backgroundColor: colors.secondary.main,
            },
          },

          // Outlined variant
          outlined: {
            borderColor: colors.primary.main,
            borderWidth: "1px",
            color: colors.text.secondary,
            "&:hover": {
              backgroundColor: colors.secondary.main,
            },
          },

          // Text variant
          text: {
            color: colors.text.primary,
            "&:hover": {
              backgroundColor: colors.primary.main,
              color: colors.text.secondary,
            },
          },
        },
      },

      MuiTypography: {
        styleOverrides: {
          root: {
            color: colors.text.primary,
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            color: colors.primary.main,
            border: `2px solid ${colors.primary.main}`,
            fontWeight: 700,
            // Icon styles that change when chip is hovered
            "& .MuiChip-icon": {
              color: colors.text.primary,
            },
          },
        },
      },

      // Dialog
      MuiDialog: {
        styleOverrides: {
          root: {},
          paper: {
            backgroundColor: colors.background.paper,
          },
        },
      },

      // Drawer
      MuiDrawer: {
        styleOverrides: {
          root: {
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: 280,
              boxShadow: `0 0 16px 6px ${colors.primary.main}`,
            },
          },
          paper: {
            backgroundColor: colors.background.paper,
          },
        },
      },

      MuiPaginationItem: {
        styleOverrides: {
          root: {
            color: colors.text.primary,
            transition: "all 0.75s",
            "&:hover": {
              color: colors.text.secondary,
              backgroundColor: colors.primary.main,
            },
            "&.Mui-selected": {
              color: colors.text.secondary,
              backgroundColor: colors.primary.main,
              "&:hover": {
                color: colors.text.secondary,
                backgroundColor: colors.primary.main,
              },
            },
          },
        },
      },

      MuiTextField: {
        styleOverrides: {
          root: ({ theme }) => ({
            // Remove default underline for all variants
            "& .MuiInput-root:before": {
              borderBottom: "none",
            },
            "& .MuiInput-root:hover:before": {
              borderBottom: "none",
            },
            "& .MuiInput-root:after": {
              borderBottom: "none",
            },
            // Input base styles
            "& .MuiInputBase-root": {
              py: 1.8,
              px: 1,
              fontSize: "1.25rem",
              color: theme.palette.text.secondary,
            },
            // Placeholder styles
            "& .MuiInputBase-input::placeholder": {
              color: theme.palette.text.secondary, // Auto-computed light variant
              opacity: 1,
            },
          }),
        },
      },
    },
  });
};

// Context type
interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  resetToSystem: () => void;
  isUsingSystem: boolean;
  colors: typeof lightThemeColors | typeof darkThemeColors;
  getIconSize: (baseSize?: string) => string;
  getIconStyle: (baseSize?: string) => {
    fontSize: string;
    width: string;
    height: string;
  };
}

// Create context
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme provider component
export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemPrefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const [mode, setMode] = useState<ThemeMode>("light");
  const [isUsingSystem, setIsUsingSystem] = useState(
    !localStorage.getItem("themeMode"),
  );

  // Initialize theme from localStorage or system
  useEffect(() => {
    const savedMode = localStorage.getItem("themeMode") as ThemeMode;
    if (savedMode) {
      setMode(savedMode);
      setIsUsingSystem(false);
    } else {
      setMode(systemPrefersDark ? "dark" : "light");
      setIsUsingSystem(true);
    }
  }, []); // Run once on mount

  // Listen to system changes when in system mode
  useEffect(() => {
    if (isUsingSystem) {
      setMode(systemPrefersDark ? "dark" : "light");
    }
  }, [systemPrefersDark, isUsingSystem]);

  const toggleTheme = () => {
    setMode((prev) => {
      const newMode = prev === "light" ? "dark" : "light";
      localStorage.setItem("themeMode", newMode);
      setIsUsingSystem(false); // User manually toggled, so not using system anymore
      return newMode;
    });
  };

  const resetToSystem = () => {
    localStorage.removeItem("themeMode");
    setIsUsingSystem(true);
    setMode(systemPrefersDark ? "dark" : "light");
  };

  // Get current colors
  const colors = mode === "light" ? lightThemeColors : darkThemeColors;

  // Create theme based on current mode
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  // Icon size utilities
  const getIconSize = useCallback((baseSize: string = "1.2rem") => {
    // You can add responsive logic here if needed
    return baseSize;
  }, []);

  const getIconStyle = useCallback(
    (baseSize: string = "1.2rem") => {
      const size = getIconSize(baseSize);

      return {
        fontSize: size,
        width: size,
        height: size,
      };
    },
    [getIconSize],
  );

  const value = {
    mode,
    toggleTheme,
    resetToSystem,
    isUsingSystem,
    colors,
    getIconSize,
    getIconStyle,
  };

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme context
export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return context;
};
