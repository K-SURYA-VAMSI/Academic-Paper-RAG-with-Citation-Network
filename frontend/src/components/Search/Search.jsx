import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Tabs,
  Tab,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Chat as ChatIcon,
  Article,
  Person,
  School,
  Visibility,
  Send,
  Close,
} from '@mui/icons-material';
import { useQuery, useMutation } from '@tanstack/react-query';
import axios from 'axios';

const Search = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState(0);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState(null);

  // Search mutation
  const searchMutation = useMutation({
    mutationFn: async ({ query, type }) => {
      if (type === 0) {
        return axios.post('/api/search/semantic', { query });
      } else {
        return axios.post('/api/search/hybrid', { query });
      }
    },
  });

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (message) => {
      return axios.post('/api/search/chat', {
        message,
        context: chatHistory,
      });
    },
    onSuccess: (response, variables) => {
      const { message: chatResponse, sources } = response.data.response;
      setChatHistory(prev => [
        ...prev,
        { role: 'user', content: variables },
        { role: 'assistant', content: chatResponse, sources },
      ]);
      setChatMessage('');
    },
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchMutation.mutate({
        query: searchQuery,
        type: searchType,
      });
    }
  };

  const handleChat = () => {
    if (chatMessage.trim()) {
      chatMutation.mutate(chatMessage);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (showChat) {
        handleChat();
      } else {
        handleSearch();
      }
    }
  };

  const searchResults = searchMutation.data?.data?.results || [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Search Papers
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Search through academic papers using semantic search, hybrid search, or chat with our AI assistant.
      </Typography>

      {/* Search Type Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={searchType}
          onChange={(e, newValue) => setSearchType(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Semantic Search" />
          <Tab label="Hybrid Search" />
          <Tab label="Chat Assistant" />
        </Tabs>
      </Paper>

      {/* Search Interface */}
      {searchType !== 2 ? (
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs>
              <TextField
                fullWidth
                placeholder="Search for papers, topics, authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                onClick={handleSearch}
                disabled={searchMutation.isPending || !searchQuery.trim()}
                startIcon={searchMutation.isPending ? <CircularProgress size={20} /> : <SearchIcon />}
              >
                Search
              </Button>
            </Grid>
          </Grid>
        </Box>
      ) : (
        <Box sx={{ mb: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ChatIcon />}
            onClick={() => setShowChat(!showChat)}
          >
            {showChat ? 'Close Chat' : 'Open Chat Assistant'}
          </Button>
        </Box>
      )}

      {/* Chat Interface */}
      {searchType === 2 && showChat && (
        <Card sx={{ mb: 3, height: 400, display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ flexGrow: 1, overflow: 'auto' }}>
            <Typography variant="h6" gutterBottom>
              Chat with AI Assistant
            </Typography>
            
            <Box sx={{ height: 300, overflow: 'auto', mb: 2 }}>
              {chatHistory.length === 0 ? (
                <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
                  Start a conversation with the AI assistant to get help with your research.
                </Typography>
              ) : (
                chatHistory.map((message, index) => (
                  <Box
                    key={index}
                    sx={{
                      mb: 2,
                      textAlign: message.role === 'user' ? 'right' : 'left',
                    }}
                  >
                    <Paper
                      sx={{
                        p: 2,
                        display: 'inline-block',
                        maxWidth: '70%',
                        bgcolor: message.role === 'user' ? 'primary.main' : 'grey.100',
                        color: message.role === 'user' ? 'white' : 'text.primary',
                      }}
                    >
                      <Typography variant="body2">{message.content}</Typography>
                      {message.sources && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Sources: {message.sources.length} papers
                          </Typography>
                        </Box>
                      )}
                    </Paper>
                  </Box>
                ))
              )}
            </Box>
            
            <Grid container spacing={2} alignItems="center">
              <Grid item xs>
                <TextField
                  fullWidth
                  placeholder="Ask about research topics, papers, or get recommendations..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={chatMutation.isPending}
                />
              </Grid>
              <Grid item>
                <IconButton
                  onClick={handleChat}
                  disabled={chatMutation.isPending || !chatMessage.trim()}
                  color="primary"
                >
                  {chatMutation.isPending ? <CircularProgress size={20} /> : <Send />}
                </IconButton>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Search Results */}
      {searchMutation.isSuccess && searchResults.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Search Results ({searchResults.length})
          </Typography>
          
          <Grid container spacing={3}>
            {searchResults.map((paper, index) => (
              <Grid item xs={12} key={index}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{ cursor: 'pointer', mb: 1 }}
                          onClick={() => setSelectedPaper(paper)}
                        >
                          {paper.title}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {paper.abstract}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Person sx={{ mr: 1, fontSize: 16 }} />
                          <Typography variant="body2" color="text.secondary">
                            {paper.authors?.map(a => a.name).join(', ')}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {paper.researchArea?.primary && (
                            <Chip
                              label={paper.researchArea.primary}
                              size="small"
                              icon={<School />}
                            />
                          )}
                          <Chip
                            label={`${paper.metrics?.citationCount || 0} citations`}
                            size="small"
                            icon={<Visibility />}
                            variant="outlined"
                          />
                          {paper.similarity && (
                            <Chip
                              label={`${(1 - paper.similarity).toFixed(2)} similarity`}
                              size="small"
                              color="primary"
                            />
                          )}
                        </Box>
                      </Box>
                      
                      <IconButton
                        size="small"
                        onClick={() => setSelectedPaper(paper)}
                      >
                        <Article />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Error Display */}
      {searchMutation.isError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {searchMutation.error?.response?.data?.error?.message || 'Search failed. Please try again.'}
        </Alert>
      )}

      {/* Paper Details Dialog */}
      <Dialog
        open={!!selectedPaper}
        onClose={() => setSelectedPaper(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedPaper && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{selectedPaper.title}</Typography>
                <IconButton onClick={() => setSelectedPaper(null)}>
                  <Close />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {selectedPaper.abstract}
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Authors:
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedPaper.authors?.map(a => a.name).join(', ')}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Research Area:
                </Typography>
                <Chip label={selectedPaper.researchArea?.primary || 'General'} />
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Metrics:
                </Typography>
                <Grid container spacing={1}>
                  <Grid item>
                    <Chip
                      label={`${selectedPaper.metrics?.citationCount || 0} citations`}
                      size="small"
                    />
                  </Grid>
                  <Grid item>
                    <Chip
                      label={`Impact: ${selectedPaper.metrics?.impactScore || 0}`}
                      size="small"
                      variant="outlined"
                    />
                  </Grid>
                </Grid>
              </Box>
              
              {selectedPaper.doi && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    DOI:
                  </Typography>
                  <Typography variant="body2" color="primary">
                    {selectedPaper.doi}
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedPaper(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Search; 