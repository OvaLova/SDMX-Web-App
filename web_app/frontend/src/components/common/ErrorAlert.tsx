// src/components/common/ErrorAlert.tsx
import React from "react";
import { Container, Alert, Button } from "@mui/material";

interface ErrorAlertProps {
  error: string;
  onRetry: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ error, onRetry }) => {
  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    </Container>
  );
};
