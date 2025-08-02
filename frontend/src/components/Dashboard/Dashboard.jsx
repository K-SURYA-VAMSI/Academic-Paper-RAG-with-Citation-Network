import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Paper,
  Divider,
} from '@mui/material';
import {
  Article,
  Search,
  TrendingUp,
  CloudUpload,
  Person,
  School,
  Visibility,
  Download,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const navigate = useNavigate();

  // Fetch dashboard data
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const [statsResponse, trendingResponse] = await Promise.all([
        axios.get('/api/papers/stats'),
        axios.get('/api/search/trending?limit=5'),
      ]);
      
      return {
        stats: statsResponse.data.data,
        trending: trendingResponse.data.data.trendingTopics,
      };
    },
  });

  const stats = dashboardData?.stats || {};
  const trendingPapers = dashboardData?.trending || [];

  const quickActions = [
    {
      title: 'Search Papers',
      description: 'Find relevant academic papers',
      icon: <Search />,
      color: 'primary',
      path: '/search',
    },
    {
      title: 'Upload Papers',
      description: 'Add new papers to the system',
      icon: <CloudUpload />,
      color: 'secondary',
      path: '/upload',
    },
    {
      title: 'View Analytics',
      description: 'Explore research trends',
      icon: <TrendingUp />,
      color: 'success',
      path: '/analytics',
    },
    {
      title: 'Browse Papers',
      description: 'Browse all papers in the system',
      icon: <Article />,
      color: 'info',
      path: '/papers',
    },
  ];

  const statCards = [
    {
      title: 'Total Papers',
      value: stats.totalPapers || 0,
      icon: <Article />,
      color: 'primary.main',
    },
    {
      title: 'Total Citations',
      value: stats.totalCitations || 0,
      icon: <Visibility />,
      color: 'secondary.main',
    },
    {
      title: 'Research Areas',
      value: stats.researchAreas?.length || 0,
      icon: <School />,
      color: 'success.main',
    },
    {
      title: 'Recent Papers',
      value: stats.recentPapers || 0,
      icon: <TrendingUp />,
      color: 'info.main',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Welcome to the Academic Paper RAG System. Explore, search, and analyze academic papers with advanced AI-powered features.
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: card.color, mr: 2 }}>
                    {card.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" component="div">
                      {card.value.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {card.title}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Grid container spacing={2}>
                {quickActions.map((action, index) => (
                  <Grid item xs={6} key={index}>
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={action.icon}
                      onClick={() => navigate(action.path)}
                      sx={{
                        height: 80,
                        flexDirection: 'column',
                        textAlign: 'center',
                        '& .MuiButton-startIcon': {
                          margin: 0,
                          marginBottom: 1,
                        },
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {action.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {action.description}
                      </Typography>
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Trending Papers */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Trending Papers
              </Typography>
              {isLoading ? (
                <Typography>Loading...</Typography>
              ) : (
                <List>
                  {trendingPapers.map((paper, index) => (
                    <React.Fragment key={index}>
                      <ListItem alignItems="flex-start">
                        <ListItemAvatar>
                          <Avatar>
                            <Article />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 'bold', cursor: 'pointer' }}
                              onClick={() => navigate(`/papers/${paper.id}`)}
                            >
                              {paper.title}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                {paper.authors}
                              </Typography>
                              <Box sx={{ mt: 1 }}>
                                <Chip
                                  label={paper.researchArea}
                                  size="small"
                                  sx={{ mr: 1 }}
                                />
                                <Chip
                                  label={`${paper.citationCount} citations`}
                                  size="small"
                                  variant="outlined"
                                />
                              </Box>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < trendingPapers.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Research Areas Overview */}
      {stats.researchAreas && (
        <Grid container spacing={3} sx={{ mt: 3 }}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Research Areas
                </Typography>
                <Grid container spacing={1}>
                  {stats.researchAreas.map((area, index) => (
                    <Grid item key={index}>
                      <Chip
                        label={`${area._id} (${area.count})`}
                        variant="outlined"
                        onClick={() => navigate(`/papers?researchArea=${area._id}`)}
                        sx={{ cursor: 'pointer' }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard; 