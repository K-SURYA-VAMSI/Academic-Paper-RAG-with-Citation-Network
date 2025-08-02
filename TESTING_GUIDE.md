# Academic Paper RAG - Complete Testing Guide

## 🎯 Testing Overview

This guide will help you test all functionalities of your Academic Paper RAG application systematically.

## 📋 Prerequisites

1. **Environment Setup**
   - Node.js v22.15.0+ installed
   - MongoDB running locally
   - OpenAI API key configured in `.env`
   - All dependencies installed (`npm install` in both frontend and backend)

2. **Services Running**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm start
   
   # Terminal 2 - Frontend  
   cd frontend && npm start
   
   # Terminal 3 - MongoDB (if not running as service)
   mongod
   ```

## 🔐 1. Authentication Testing

### Register New User
1. Go to http://localhost:3000
2. Click "Register" or navigate to `/register`
3. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
4. **Expected**: Successful registration, redirect to dashboard

### Login Testing
1. Go to `/login`
2. Use credentials from registration
3. **Expected**: JWT token stored, redirect to dashboard

### Token Persistence
1. Refresh the page after login
2. **Expected**: Stay logged in (token in localStorage)

## 📊 2. Dashboard Testing

### Statistics Display
1. Navigate to `/dashboard`
2. **Expected to see**:
   - Total Papers count
   - Total Citations count
   - Research Areas chart
   - Recent Papers count
3. **API Call**: GET `/api/papers/stats`

### Empty State Testing
1. With empty database
2. **Expected**: All stats show 0, no errors

## 📄 3. Paper Management Testing

### View Papers List
1. Navigate to `/papers`
2. **Expected**: Papers list with pagination
3. **API Call**: GET `/api/papers`

### Add New Paper
1. Click "Add Paper" or navigate to `/upload`
2. Fill required fields:
   ```json
   {
     "title": "Test Paper Title",
     "abstract": "This is a test abstract for the paper...",
     "authors": [{"name": "John Doe", "affiliation": "Test University"}],
     "content": {"fullText": "Full paper content here..."},
     "keywords": ["AI", "Machine Learning"],
     "researchArea": {"primary": "Computer Science"}
   }
   ```
3. **Expected**: Paper created, indexed in vector DB
4. **API Call**: POST `/api/papers`

### View Paper Details
1. Click on any paper from the list
2. **Expected**: Full paper details, citations, metadata
3. **API Call**: GET `/api/papers/:id`

### Edit Paper
1. Click "Edit" on a paper you own
2. Modify any field
3. **Expected**: Paper updated, re-indexed if content changed
4. **API Call**: PUT `/api/papers/:id`

### Delete Paper
1. Click "Delete" on a paper you own
2. Confirm deletion
3. **Expected**: Paper removed from database
4. **API Call**: DELETE `/api/papers/:id`

## 🔍 4. Search Functionality Testing

### Basic Text Search
1. Navigate to `/search`
2. Enter search query: "machine learning"
3. **Expected**: Relevant papers returned
4. **API Call**: GET `/api/search?q=machine learning`

### Semantic Search (RAG)
1. Enter complex query: "What are the latest advancements in neural networks?"
2. **Expected**: 
   - Semantic search results
   - AI-generated response
   - Citation links
3. **API Call**: POST `/api/search/semantic`

### Filter Testing
1. Use filters:
   - Research Area: "Computer Science"
   - Author: "John Doe"
   - Date range
2. **Expected**: Filtered results
3. **API Call**: GET `/api/papers` with query params

## 📤 5. Upload Functionality Testing

### File Upload Interface
1. Navigate to `/upload`
2. **Expected to see**:
   - File selection button
   - Research area dropdown
   - Tags input field
   - Upload instructions panel
   - Recently uploaded papers list

### Single File Upload
1. Click "Choose Files (PDF, DOCX, TXT)"
2. Select a PDF file
3. Choose research area (e.g., "Computer Science")
4. Add tags (e.g., "machine learning, AI")
5. Click "Upload 1 File(s)"
6. **Expected**: 
   - Progress bar shows upload progress
   - Success message appears
   - File appears in "Recently Uploaded" section
   - Paper is automatically processed and indexed
4. **API Call**: POST `/api/upload/paper`

### Multiple File Upload
1. Select multiple files at once
2. **Expected**: 
   - All files listed in "Selected Files" section
   - Each file shows name and size
   - Can remove individual files before upload
   - All files processed sequentially

### File Validation
1. Try uploading invalid file types (e.g., .jpg, .exe)
2. **Expected**: Error message, file rejected
3. Try uploading files larger than 10MB
4. **Expected**: File size error, file rejected

### Upload Progress Tracking
1. Upload a large file or multiple files
2. **Expected**:
   - Progress bar shows current progress
   - File-by-file processing status
   - Success/error messages for each file

### Bulk Upload
1. Select multiple files (5-10 files)
2. **Expected**: All files processed sequentially

### Error Handling
1. Upload invalid file (not PDF)
2. **Expected**: Error message, no crash

## 🔗 6. Citation Network Testing

### View Citations
1. Open paper with citations
2. **Expected**: Citation graph/network visualization
3. **API Call**: GET `/api/citations/:paperId`

### Add Citation
1. Edit paper
2. Add citation reference
3. **Expected**: Citation link created
4. **API Call**: POST `/api/citations`

## 📈 7. Analytics Testing

### Research Trends
1. Navigate to `/analytics`
2. **Expected**: 
   - Citation trends over time
   - Popular research areas
   - Author collaboration networks
3. **API Call**: GET `/api/analytics`

### Export Data
1. Click export buttons
2. **Expected**: CSV/JSON download

## 👤 8. Profile Management Testing

### View Profile
1. Navigate to `/profile`
2. **Expected**: User info, uploaded papers list

### Update Profile
1. Edit profile information
2. **Expected**: Profile updated
3. **API Call**: PUT `/api/auth/profile`

### Change Password
1. Use change password form
2. **Expected**: Password updated, re-login required

## 🧪 9. API Testing with Swagger

### Access Swagger UI
1. Go to http://localhost:5000/api-docs
2. **Expected**: Interactive API documentation

### Test Endpoints
1. Click "Try it out" on any endpoint
2. Fill parameters
3. Execute request
4. **Expected**: Proper response format

## 🐛 10. Error Handling Testing

### Network Errors
1. Stop backend server
2. Try any frontend action
3. **Expected**: User-friendly error messages

### Invalid Data
1. Submit forms with invalid data
2. **Expected**: Validation errors displayed

### Unauthorized Access
1. Logout and try to access protected pages
2. **Expected**: Redirect to login

## 📝 11. Performance Testing

### Large Dataset
1. Upload 50+ papers
2. Test search performance
3. **Expected**: Reasonable response times

### Concurrent Users
1. Open multiple browser tabs
2. Perform actions simultaneously
3. **Expected**: No conflicts or errors

## 🔧 12. Development Testing

### Hot Reload
1. Modify frontend code
2. **Expected**: Auto-refresh without losing state

### API Changes
1. Modify backend endpoints
2. Restart server
3. **Expected**: Frontend adapts to changes

## 📊 Testing Checklist

- [ ] User registration/login works
- [ ] Dashboard displays statistics
- [ ] Papers CRUD operations work
- [ ] Search returns relevant results
- [ ] File upload processes correctly
- [ ] Citation network displays
- [ ] Analytics show data visualization
- [ ] Profile management works
- [ ] Error handling is graceful
- [ ] Performance is acceptable
- [ ] API documentation is accessible
- [ ] Authentication persists across refreshes

## 🔍 Common Issues & Solutions

### 1. CORS Errors
- **Issue**: Cross-origin requests blocked
- **Solution**: Check CORS configuration in backend

### 2. Authentication Issues
- **Issue**: 401 Unauthorized errors
- **Solution**: Check JWT token in localStorage

### 3. Database Connection
- **Issue**: MongoDB connection failed
- **Solution**: Ensure MongoDB is running

### 4. OpenAI API Issues
- **Issue**: RAG functionality not working
- **Solution**: Check API key and rate limits

### 5. File Upload Issues
- **Issue**: Large files fail to upload
- **Solution**: Check file size limits and timeout settings

## 🎯 Test Data Examples

### Sample Paper Data
```json
{
  "title": "Deep Learning in Natural Language Processing",
  "abstract": "This paper explores the applications of deep learning techniques in natural language processing tasks...",
  "authors": [
    {"name": "Dr. Jane Smith", "affiliation": "MIT"},
    {"name": "Prof. John Doe", "affiliation": "Stanford"}
  ],
  "content": {
    "fullText": "Introduction\nNatural language processing has evolved...",
    "sections": ["Introduction", "Methodology", "Results", "Conclusion"]
  },
  "keywords": ["deep learning", "NLP", "neural networks"],
  "researchArea": {"primary": "Computer Science", "secondary": "AI"},
  "doi": "10.1000/test.doi",
  "publicationDate": "2024-01-15"
}
```

### Search Queries to Test
- "machine learning algorithms"
- "What is the impact of AI on healthcare?"
- "neural network architectures"
- "deep learning optimization techniques"

## 📈 Success Metrics

- All API endpoints return expected responses
- Frontend handles all user interactions gracefully
- Search returns relevant results within 2-3 seconds
- File upload completes within 30 seconds for typical papers
- No JavaScript errors in browser console
- Responsive design works on different screen sizes
