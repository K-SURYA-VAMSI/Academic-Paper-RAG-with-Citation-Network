import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const Analytics = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Analytics
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Explore research trends, citation networks, and analytics.
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Research Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This component will include research trend analysis, citation network visualization, and impact metrics.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Analytics; 