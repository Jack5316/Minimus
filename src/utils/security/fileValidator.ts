/**
 * File Security Validation Utilities
 * 
 * Contains tools for validating file uploads from a security perspective,
 * including checking file types, content, and potential security issues.
 */

// Define safe content types
const SAFE_CONTENT_TYPES = [
  // Images
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  
  // Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  
  // Archives
  'application/zip',
  'application/x-zip-compressed',
  'application/x-7z-compressed',
  'application/x-rar-compressed',
  
  // Code/text
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
];

// Potentially dangerous file extensions
const DANGEROUS_EXTENSIONS = [
  '.exe', '.dll', '.bat', '.cmd', '.msi', '.ps1',  // Windows executables
  '.sh', '.bash',                                  // Unix shell scripts
  '.php', '.phtml',                                // PHP
  '.jsp', '.jspx',                                 // Java Server Pages
  '.asp', '.aspx',                                 // ASP/ASP.NET
  '.cgi', '.pl',                                   // Perl/CGI
];

// Maximum allowed file sizes by type (in bytes)
const MAX_FILE_SIZES = {
  image: 5 * 1024 * 1024,        // 5MB for images
  document: 20 * 1024 * 1024,    // 20MB for documents
  archive: 1024 * 1024 * 1024,   // 1GB for archives
  code: 10 * 1024 * 1024,        // 10MB for code files
  default: 50 * 1024 * 1024      // 50MB default
};

export interface ValidationResult {
  isValid: boolean;
  reason?: string;
  riskLevel?: 'low' | 'medium' | 'high';
}

/**
 * Validates file content type
 */
export function validateContentType(contentType: string): ValidationResult {
  if (!contentType) {
    return { isValid: false, reason: 'Content type not provided', riskLevel: 'high' };
  }
  
  if (SAFE_CONTENT_TYPES.includes(contentType)) {
    return { isValid: true, riskLevel: 'low' };
  }
  
  // Check for content type categories
  if (contentType.startsWith('image/')) {
    return { isValid: true, reason: 'Unknown image format, but likely safe', riskLevel: 'low' };
  }
  
  if (contentType.startsWith('text/')) {
    return { isValid: true, reason: 'Unknown text format, but likely safe', riskLevel: 'low' };
  }
  
  if (contentType.startsWith('audio/') || contentType.startsWith('video/')) {
    return { isValid: true, reason: 'Media file format, should be safe', riskLevel: 'low' };
  }
  
  return { 
    isValid: false, 
    reason: `Content type '${contentType}' not in allowed list`, 
    riskLevel: 'medium' 
  };
}

/**
 * Validates file extension
 */
export function validateFileExtension(filename: string): ValidationResult {
  if (!filename) {
    return { isValid: false, reason: 'Filename not provided', riskLevel: 'high' };
  }
  
  const extension = filename.substring(filename.lastIndexOf('.')).toLowerCase();
  
  if (DANGEROUS_EXTENSIONS.includes(extension)) {
    return {
      isValid: false,
      reason: `File extension '${extension}' is potentially dangerous`,
      riskLevel: 'high'
    };
  }
  
  return { isValid: true, riskLevel: 'low' };
}

/**
 * Validates file size
 */
export function validateFileSize(file: File): ValidationResult {
  const contentType = file.type;
  let maxSize = MAX_FILE_SIZES.default;
  
  if (contentType.startsWith('image/')) {
    maxSize = MAX_FILE_SIZES.image;
  } else if (contentType === 'application/pdf' || contentType.includes('word')) {
    maxSize = MAX_FILE_SIZES.document;
  } else if (contentType.includes('zip') || contentType.includes('compressed')) {
    maxSize = MAX_FILE_SIZES.archive;
  } else if (contentType.startsWith('text/') || contentType === 'application/json') {
    maxSize = MAX_FILE_SIZES.code;
  }
  
  if (file.size > maxSize) {
    return {
      isValid: false,
      reason: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed (${(maxSize / 1024 / 1024).toFixed(2)}MB)`,
      riskLevel: 'medium'
    };
  }
  
  return { isValid: true, riskLevel: 'low' };
}

/**
 * Performs a comprehensive validation
 */
export function validateFile(file: File): ValidationResult {
  // Check content type
  const contentTypeResult = validateContentType(file.type);
  if (!contentTypeResult.isValid) {
    return contentTypeResult;
  }
  
  // Check extension
  const extensionResult = validateFileExtension(file.name);
  if (!extensionResult.isValid) {
    return extensionResult;
  }
  
  // Check size
  const sizeResult = validateFileSize(file);
  if (!sizeResult.isValid) {
    return sizeResult;
  }
  
  return { isValid: true, riskLevel: 'low' };
}

/**
 * Sanitizes a filename to remove potentially dangerous characters
 */
export function sanitizeFilename(filename: string): string {
  // Replace special characters with underscores
  let sanitized = filename.replace(/[^\w\s.-]/g, '_');
  
  // Remove any path traversal attempts
  sanitized = sanitized.replace(/\.\.\//g, '');
  
  // Ensure only one extension
  const parts = sanitized.split('.');
  if (parts.length > 2) {
    sanitized = parts[0] + '.' + parts[parts.length - 1];
  }
  
  return sanitized;
}

/**
 * Generates a secure random filename
 */
export function generateSecureFilename(originalFilename: string): string {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 10);
  const extension = originalFilename.substring(originalFilename.lastIndexOf('.'));
  
  return `${timestamp}-${randomString}${extension}`;
}