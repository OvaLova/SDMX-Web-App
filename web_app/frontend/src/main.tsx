import React from "react";
import ReactDOM from "react-dom/client";
import { AppThemeProvider } from "./contexts/ThemeContext";
import { ResponsiveProvider } from "./contexts/ResponsiveContext";
import App from "./App.tsx";
import { CssBaseline } from "@mui/material";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppThemeProvider>
      <CssBaseline />
      <ResponsiveProvider>
        <App />
      </ResponsiveProvider>
    </AppThemeProvider>
  </React.StrictMode>,
);
