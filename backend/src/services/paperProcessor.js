const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');
const { logger } = require('../utils/logger');

/**
 * Process uploaded paper file and extract text content
 * @param {string} filePath - Path to the uploaded file
 * @param {string} originalName - Original filename
 * @returns {object} - Processing result with content and metadata
 */
async function processPaperFile(filePath, originalName) {
  try {
    const fileExtension = path.extname(originalName).toLowerCase();
    let content = '';
    let sections = [];

    switch (fileExtension) {
      case '.pdf':
        const result = await processPDF(filePath);
        content = result.content;
        sections = result.sections;
        break;
      
      case '.docx':
        const docxResult = await processDOCX(filePath);
        content = docxResult.content;
        sections = docxResult.sections;
        break;
      
      case '.txt':
        const txtResult = await processTXT(filePath);
        content = txtResult.content;
        sections = txtResult.sections;
        break;
      
      default:
        throw new Error('Unsupported file format');
    }

    // Clean and normalize content
    content = cleanContent(content);
    sections = cleanSections(sections);

    // Extract title from content
    const title = extractTitle(content);

    return {
      success: true,
      content,
      title,
      sections
    };
  } catch (error) {
    logger.error('Paper processing error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Process PDF file
 * @param {string} filePath - Path to PDF file
 * @returns {object} - Extracted content and sections
 */
async function processPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    
    const content = data.text;
    const sections = extractSectionsFromPDF(data.text);
    
    return {
      content,
      sections
    };
  } catch (error) {
    throw new Error(`PDF processing failed: ${error.message}`);
  }
}

/**
 * Process DOCX file
 * @param {string} filePath - Path to DOCX file
 * @returns {object} - Extracted content and sections
 */
async function processDOCX(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    const content = result.value;
    const sections = extractSectionsFromText(content);
    
    return {
      content,
      sections
    };
  } catch (error) {
    throw new Error(`DOCX processing failed: ${error.message}`);
  }
}

/**
 * Process TXT file
 * @param {string} filePath - Path to TXT file
 * @returns {object} - Extracted content and sections
 */
async function processTXT(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const sections = extractSectionsFromText(content);
    
    return {
      content,
      sections
    };
  } catch (error) {
    throw new Error(`TXT processing failed: ${error.message}`);
  }
}

/**
 * Extract metadata from paper content
 * @param {string} content - Paper content
 * @returns {object} - Extracted metadata
 */
async function extractMetadata(content) {
  try {
    const metadata = {
      title: '',
      abstract: '',
      authors: [],
      keywords: [],
      researchArea: ''
    };

    // Extract title
    metadata.title = extractTitle(content);

    // Extract abstract
    metadata.abstract = extractAbstract(content);

    // Extract authors
    metadata.authors = extractAuthors(content);

    // Extract keywords
    metadata.keywords = extractKeywords(content);

    // Extract research area
    metadata.researchArea = extractResearchArea(content);

    return metadata;
  } catch (error) {
    logger.error('Metadata extraction error:', error);
    return {
      title: '',
      abstract: '',
      authors: [],
      keywords: [],
      researchArea: ''
    };
  }
}

/**
 * Extract title from content
 * @param {string} content - Paper content
 * @returns {string} - Extracted title
 */
function extractTitle(content) {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Look for title patterns
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i];
    
    // Skip lines that are too short or too long
    if (line.length < 10 || line.length > 200) continue;
    
    // Look for title indicators
    if (line.toUpperCase() === line && line.length > 20) {
      return line;
    }
    
    // Look for lines that start with common title patterns
    if (/^(abstract|introduction|conclusion|references)/i.test(line)) {
      continue;
    }
    
    // If this line looks like a title (reasonable length, not all caps, not a section header)
    if (line.length > 20 && line.length < 150 && !/^[0-9]+\..*/.test(line)) {
      return line;
    }
  }
  
  return '';
}

/**
 * Extract abstract from content
 * @param {string} content - Paper content
 * @returns {string} - Extracted abstract
 */
function extractAbstract(content) {
  const abstractPatterns = [
    /abstract\s*:?\s*(.*?)(?=\n\n|\nintroduction|\n1\.|$)/is,
    /abstract\s*:?\s*(.*?)(?=\n\n|\n1\.|$)/is,
    /summary\s*:?\s*(.*?)(?=\n\n|\nintroduction|\n1\.|$)/is
  ];

  for (const pattern of abstractPatterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/\s+/g, ' ');
    }
  }

  return '';
}

/**
 * Extract authors from content
 * @param {string} content - Paper content
 * @returns {Array} - Extracted authors
 */
function extractAuthors(content) {
  const authors = [];
  
  // Look for author patterns
  const authorPatterns = [
    /by\s+([^,\n]+(?:,\s*[^,\n]+)*)/i,
    /authors?\s*:?\s*([^,\n]+(?:,\s*[^,\n]+)*)/i,
    /([A-Z][a-z]+\s+[A-Z][a-z]+(?:\s*,\s*[A-Z][a-z]+\s+[A-Z][a-z]+)*)/g
  ];

  for (const pattern of authorPatterns) {
    const matches = content.match(pattern);
    if (matches) {
      for (const match of matches) {
        if (match && match.length > 5) {
          const authorList = match.split(',').map(author => author.trim());
          authors.push(...authorList);
        }
      }
    }
  }

  // Remove duplicates and clean up
  return [...new Set(authors)].filter(author => author.length > 3);
}

/**
 * Extract keywords from content
 * @param {string} content - Paper content
 * @returns {Array} - Extracted keywords
 */
function extractKeywords(content) {
  const keywords = [];
  
  // Look for keyword patterns
  const keywordPatterns = [
    /keywords?\s*:?\s*([^,\n]+(?:,\s*[^,\n]+)*)/i,
    /key\s+words?\s*:?\s*([^,\n]+(?:,\s*[^,\n]+)*)/i
  ];

  for (const pattern of keywordPatterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      const keywordList = match[1].split(',').map(keyword => keyword.trim());
      keywords.push(...keywordList);
    }
  }

  return keywords.filter(keyword => keyword.length > 2);
}

/**
 * Extract research area from content
 * @param {string} content - Paper content
 * @returns {string} - Extracted research area
 */
function extractResearchArea(content) {
  const researchAreas = [
    'Computer Science', 'Machine Learning', 'Artificial Intelligence', 'Data Science',
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Medicine', 'Engineering',
    'Economics', 'Psychology', 'Sociology', 'Philosophy', 'Literature', 'History',
    'Computer Vision', 'Natural Language Processing', 'Robotics', 'Cybersecurity'
  ];

  const contentLower = content.toLowerCase();
  
  for (const area of researchAreas) {
    if (contentLower.includes(area.toLowerCase())) {
      return area;
    }
  }

  return 'General';
}

/**
 * Extract sections from PDF content
 * @param {string} content - PDF content
 * @returns {Array} - Extracted sections
 */
function extractSectionsFromPDF(content) {
  const sections = [];
  const lines = content.split('\n');
  
  let currentSection = null;
  let currentContent = '';

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Look for section headers
    if (/^[0-9]+\..*/.test(trimmedLine) || 
        /^(abstract|introduction|conclusion|references|bibliography)/i.test(trimmedLine)) {
      
      // Save previous section
      if (currentSection) {
        sections.push({
          title: currentSection,
          content: currentContent.trim()
        });
      }
      
      currentSection = trimmedLine;
      currentContent = '';
    } else if (currentSection) {
      currentContent += line + '\n';
    }
  }

  // Add last section
  if (currentSection) {
    sections.push({
      title: currentSection,
      content: currentContent.trim()
    });
  }

  return sections;
}

/**
 * Extract sections from text content
 * @param {string} content - Text content
 * @returns {Array} - Extracted sections
 */
function extractSectionsFromText(content) {
  const sections = [];
  const lines = content.split('\n');
  
  let currentSection = null;
  let currentContent = '';

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Look for section headers
    if (/^[0-9]+\..*/.test(trimmedLine) || 
        /^(abstract|introduction|conclusion|references|bibliography)/i.test(trimmedLine)) {
      
      // Save previous section
      if (currentSection) {
        sections.push({
          title: currentSection,
          content: currentContent.trim()
        });
      }
      
      currentSection = trimmedLine;
      currentContent = '';
    } else if (currentSection) {
      currentContent += line + '\n';
    }
  }

  // Add last section
  if (currentSection) {
    sections.push({
      title: currentSection,
      content: currentContent.trim()
    });
  }

  return sections;
}

/**
 * Clean and normalize content
 * @param {string} content - Raw content
 * @returns {string} - Cleaned content
 */
function cleanContent(content) {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Clean sections
 * @param {Array} sections - Raw sections
 * @returns {Array} - Cleaned sections
 */
function cleanSections(sections) {
  return sections
    .filter(section => section.title && section.content)
    .map(section => ({
      title: section.title.trim(),
      content: cleanContent(section.content)
    }));
}

module.exports = {
  processPaperFile,
  extractMetadata
}; 