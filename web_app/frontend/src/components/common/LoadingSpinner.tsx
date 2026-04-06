import React from 'react';
import { Container, CircularProgress } from '@mui/material';

export const LoadingSpinner: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
      <CircularProgress size={60} thickness={4} />
    </Container>
  );
};