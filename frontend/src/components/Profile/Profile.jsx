import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const Profile = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Profile
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage your profile and account settings.
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            User Profile
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This component will include profile editing, password changes, and account settings.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Profile; 