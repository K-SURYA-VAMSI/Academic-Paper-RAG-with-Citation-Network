import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Alert,
  LinearProgress,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useAuth } from '../../contexts/AuthContext';
import { API_ENDPOINTS } from '../../config/api';

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const Upload = () => {
  const { user } = useAuth();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [researchArea, setResearchArea] = useState('');
  const [tags, setTags] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [uploadedPapers, setUploadedPapers] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking');

  const addAlert = (severity, message) => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, severity, message }]);
    setTimeout(() => {
      setAlerts(prev => prev.filter(alert => alert.id !== id));
    }, 5000);
  };

  // Check backend connectivity on component mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.PAPERS);
        // 401 means backend is running but needs auth (which is expected)
        // 200 means backend is running and accessible
        if (response.ok || response.status === 401) {
          setBackendStatus('connected');
        } else {
          setBackendStatus('error');
          addAlert('error', 'Backend server is not responding properly');
        }
      } catch (error) {
        setBackendStatus('error');
        addAlert('error', 'Cannot connect to backend server. Please make sure it\'s running on http://localhost:5000');
      }
    };

    checkBackend();
  }, []);

  const researchAreas = [
    'Computer Science',
    'Physics',
    'Mathematics',
    'Biology',
    'Chemistry',
    'Medicine',
    'Engineering',
    'Psychology',
    'Economics',
    'Other'
  ];

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const validFiles = files.filter(file => {
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!validTypes.includes(file.type)) {
        addAlert('error', `${file.name}: Invalid file type. Only PDF, DOCX, and TXT files are allowed.`);
        return false;
      }
      
      if (file.size > maxSize) {
        addAlert('error', `${file.name}: File too large. Maximum size is 10MB.`);
        return false;
      }
      
      return true;
    });

    setSelectedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('researchArea', researchArea);
    formData.append('tags', tags);

    try {
      const token = localStorage.getItem('token');
      // Use centralized API endpoint
      const response = await fetch(API_ENDPOINTS.UPLOAD_PAPER, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, data: data.data.paper };
      } else {
        return { success: false, error: data.error?.message || 'Upload failed' };
      }
    } catch (error) {
      console.error('Upload error:', error);
      
      // Check if it's a network error
      if (error.message.includes('fetch')) {
        return { success: false, error: 'Cannot connect to server. Please make sure the backend is running on http://localhost:5000' };
      }
      
      return { success: false, error: `Upload failed: ${error.message}` };
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      addAlert('warning', 'Please select at least one file to upload.');
      return;
    }

    if (!researchArea) {
      addAlert('warning', 'Please select a research area.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const results = [];
    
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const result = await uploadFile(file);
      
      if (result.success) {
        addAlert('success', `${file.name} uploaded successfully!`);
        results.push(result.data);
      } else {
        addAlert('error', `${file.name}: ${result.error}`);
      }
      
      setUploadProgress(((i + 1) / selectedFiles.length) * 100);
    }

    setUploadedPapers(prev => [...prev, ...results]);
    setSelectedFiles([]);
    setUploading(false);
    setUploadProgress(0);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom>
        Upload Papers
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Upload academic papers in PDF, DOCX, or TXT format. The system will automatically extract metadata and index the content for RAG search.
      </Typography>

      {/* Backend Status Indicator */}
      {backendStatus === 'checking' && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Checking backend connection...
        </Alert>
      )}
      {backendStatus === 'error' && (
        <Alert severity="error" sx={{ mb: 2 }}>
          ⚠️ Backend server not available. Please start the backend server with: <code>cd backend && npm start</code>
        </Alert>
      )}
      {backendStatus === 'connected' && (
        <Alert severity="success" sx={{ mb: 1 }} onClose={() => setBackendStatus('hidden')}>
          ✅ Connected to backend server
        </Alert>
      )}

      {/* Alerts */}
      {alerts.map(alert => (
        <Alert key={alert.id} severity={alert.severity} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      ))}

      <Grid container spacing={3}>
        {/* Upload Form */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Select Files
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Button
                  component="label"
                  variant="contained"
                  startIcon={<CloudUploadIcon />}
                  disabled={uploading}
                  size="large"
                  fullWidth
                  sx={{ py: 2 }}
                >
                  Choose Files (PDF, DOCX, TXT)
                  <VisuallyHiddenInput
                    type="file"
                    multiple
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileSelect}
                  />
                </Button>
              </Box>

              {/* Research Area Selection */}
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Research Area *</InputLabel>
                <Select
                  value={researchArea}
                  label="Research Area *"
                  onChange={(e) => setResearchArea(e.target.value)}
                  disabled={uploading}
                >
                  {researchAreas.map(area => (
                    <MenuItem key={area} value={area}>{area}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Tags Input */}
              <TextField
                fullWidth
                label="Tags (comma-separated)"
                placeholder="machine learning, AI, neural networks"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                disabled={uploading}
                sx={{ mb: 3 }}
                helperText="Optional: Add tags to help categorize your papers"
              />

              {/* Selected Files List */}
              {selectedFiles.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Selected Files ({selectedFiles.length})
                  </Typography>
                  <List dense>
                    {selectedFiles.map((file, index) => (
                      <ListItem
                        key={index}
                        secondaryAction={
                          <Button
                            size="small"
                            color="error"
                            onClick={() => removeFile(index)}
                            disabled={uploading}
                          >
                            <DeleteIcon />
                          </Button>
                        }
                      >
                        <ListItemIcon>
                          <DescriptionIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary={file.name}
                          secondary={formatFileSize(file.size)}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              {/* Upload Progress */}
              {uploading && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" gutterBottom>
                    Uploading... {Math.round(uploadProgress)}%
                  </Typography>
                  <LinearProgress variant="determinate" value={uploadProgress} />
                </Box>
              )}

              {/* Upload Button */}
              <Button
                variant="contained"
                color="primary"
                onClick={handleUpload}
                disabled={selectedFiles.length === 0 || uploading || !researchArea || backendStatus !== 'connected'}
                size="large"
                fullWidth
              >
                {uploading ? 'Uploading...' : `Upload ${selectedFiles.length} File(s)`}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Upload Instructions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upload Instructions
              </Typography>
              
              <Typography variant="body2" paragraph>
                <strong>Supported Formats:</strong>
              </Typography>
              <Box component="ul" sx={{ pl: 2, mb: 2 }}>
                <li>PDF documents (.pdf)</li>
                <li>Word documents (.docx)</li>
                <li>Text files (.txt)</li>
              </Box>

              <Typography variant="body2" paragraph>
                <strong>File Requirements:</strong>
              </Typography>
              <Box component="ul" sx={{ pl: 2, mb: 2 }}>
                <li>Maximum file size: 10MB</li>
                <li>Academic papers preferred</li>
                <li>Clear, readable text</li>
              </Box>

              <Typography variant="body2" paragraph>
                <strong>Processing:</strong>
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                <li>Automatic metadata extraction</li>
                <li>Text content indexing</li>
                <li>RAG search integration</li>
                <li>Citation network analysis</li>
              </Box>
            </CardContent>
          </Card>

          {/* Recently Uploaded */}
          {uploadedPapers.length > 0 && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recently Uploaded
                </Typography>
                <List dense>
                  {uploadedPapers.slice(-5).map((paper, index) => (
                    <ListItem key={paper.id || index}>
                      <ListItemIcon>
                        <CheckCircleIcon color="success" />
                      </ListItemIcon>
                      <ListItemText
                        primary={paper.title}
                        secondary={`${paper.authors?.length || 0} authors`}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default Upload; 