import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const Papers = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Papers
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Browse and manage academic papers in the system.
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Papers Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This component will include paper browsing, filtering, and management features.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Papers; 