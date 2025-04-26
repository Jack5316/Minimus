/**
 * Unit Tests for File Validator Utilities
 * 
 * Tests the security and validation utilities for file uploads
 * to ensure they properly identify safe and unsafe files.
 */

import { 
  validateContentType, 
  validateFileExtension,
  validateFileSize,
  validateFile,
  sanitizeFilename
} from '../../src/utils/security/fileValidator';

import { 
  validateUpload,
  UploadFileType,
  hasValidExtension,
  hasValidMimeType,
  hasValidSize
} from '../../src/utils/validation/uploadValidator';

import { createMockFile } from '../../src/utils/testing/uploadMock';

describe('File Security Validation', () => {
  // Content Type Tests
  describe('validateContentType', () => {
    test('should approve safe content types', () => {
      expect(validateContentType('image/jpeg').isValid).toBe(true);
      expect(validateContentType('application/pdf').isValid).toBe(true);
      expect(validateContentType('text/plain').isValid).toBe(true);
    });
    
    test('should reject unsafe content types', () => {
      expect(validateContentType('application/x-msdownload').isValid).toBe(false);
      expect(validateContentType('application/x-httpd-php').isValid).toBe(false);
    });
    
    test('should treat unknown image types as safe', () => {
      expect(validateContentType('image/unknown').isValid).toBe(true);
    });
  });
  
  // File Extension Tests
  describe('validateFileExtension', () => {
    test('should approve safe extensions', () => {
      expect(validateFileExtension('image.jpg').isValid).toBe(true);
      expect(validateFileExtension('document.pdf').isValid).toBe(true);
      expect(validateFileExtension('archive.zip').isValid).toBe(true);
    });
    
    test('should reject dangerous extensions', () => {
      expect(validateFileExtension('script.exe').isValid).toBe(false);
      expect(validateFileExtension('page.php').isValid).toBe(false);
      expect(validateFileExtension('shell.bat').isValid).toBe(false);
    });
  });
  
  // File Size Tests
  describe('validateFileSize', () => {
    test('should approve files within size limits', () => {
      const smallFile = createMockFile('small.jpg', 'image/jpeg', 1024 * 1024); // 1MB
      expect(validateFileSize(smallFile).isValid).toBe(true);
    });
    
    test('should reject files exceeding size limits', () => {
      const largeImage = createMockFile('large.jpg', 'image/jpeg', 10 * 1024 * 1024); // 10MB
      expect(validateFileSize(largeImage).isValid).toBe(false);
    });
  });
  
  // Comprehensive Validation Tests
  describe('validateFile', () => {
    test('should approve valid files', () => {
      const validImageFile = createMockFile('valid.jpg', 'image/jpeg', 1024 * 1024);
      expect(validateFile(validImageFile).isValid).toBe(true);
    });
    
    test('should reject files with multiple issues', () => {
      const badFile = createMockFile('malicious.exe', 'application/x-msdownload', 1024);
      expect(validateFile(badFile).isValid).toBe(false);
    });
  });
  
  // Filename Sanitization Tests
  describe('sanitizeFilename', () => {
    test('should remove special characters', () => {
      expect(sanitizeFilename('file$with@special#chars.jpg'))
        .toBe('file_with_special_chars.jpg');
    });
    
    test('should remove path traversal attempts', () => {
      expect(sanitizeFilename('../../../etc/passwd'))
        .not.toContain('../');
    });
    
    test('should handle multiple extensions', () => {
      expect(sanitizeFilename('file.php.jpg'))
        .toBe('file.jpg');
    });
  });
});

describe('Domain-Specific Upload Validation', () => {
  // Extension Validation Tests
  describe('hasValidExtension', () => {
    test('should approve valid model file extensions', () => {
      expect(hasValidExtension('model.zip', UploadFileType.MODEL)).toBe(true);
      expect(hasValidExtension('model.7z', UploadFileType.MODEL)).toBe(true);
    });
    
    test('should approve valid image file extensions', () => {
      expect(hasValidExtension('image.jpg', UploadFileType.IMAGE)).toBe(true);
      expect(hasValidExtension('graphic.png', UploadFileType.IMAGE)).toBe(true);
    });
    
    test('should reject invalid extensions for the specified type', () => {
      expect(hasValidExtension('image.jpg', UploadFileType.MODEL)).toBe(false);
      expect(hasValidExtension('model.exe', UploadFileType.MODEL)).toBe(false);
    });
  });
  
  // MIME Type Validation Tests
  describe('hasValidMimeType', () => {
    test('should approve valid model MIME types', () => {
      expect(hasValidMimeType('application/zip', UploadFileType.MODEL)).toBe(true);
    });
    
    test('should approve valid image MIME types', () => {
      expect(hasValidMimeType('image/jpeg', UploadFileType.IMAGE)).toBe(true);
    });
    
    test('should reject invalid MIME types for the specified type', () => {
      expect(hasValidMimeType('image/jpeg', UploadFileType.MODEL)).toBe(false);
      expect(hasValidMimeType('application/javascript', UploadFileType.IMAGE)).toBe(false);
    });
  });
  
  // Size Validation Tests
  describe('hasValidSize', () => {
    test('should approve sizes within limits', () => {
      expect(hasValidSize(500 * 1024 * 1024, UploadFileType.MODEL)).toBe(true); // 500MB model
      expect(hasValidSize(2 * 1024 * 1024, UploadFileType.IMAGE)).toBe(true); // 2MB image
    });
    
    test('should reject sizes exceeding limits', () => {
      expect(hasValidSize(2 * 1024 * 1024 * 1024, UploadFileType.MODEL)).toBe(false); // 2GB model
      expect(hasValidSize(10 * 1024 * 1024, UploadFileType.IMAGE)).toBe(false); // 10MB image
    });
  });
  
  // Comprehensive Upload Validation Tests
  describe('validateUpload', () => {
    test('should approve valid model files', () => {
      const validModel = createMockFile('model.zip', 'application/zip', 100 * 1024 * 1024);
      expect(validateUpload(validModel, UploadFileType.MODEL).isValid).toBe(true);
    });
    
    test('should approve valid image files', () => {
      const validImage = createMockFile('image.png', 'image/png', 1 * 1024 * 1024);
      expect(validateUpload(validImage, UploadFileType.IMAGE).isValid).toBe(true);
    });
    
    test('should reject files with wrong MIME type for category', () => {
      const wrongTypeFile = createMockFile('image.zip', 'application/zip', 1 * 1024 * 1024);
      expect(validateUpload(wrongTypeFile, UploadFileType.IMAGE).isValid).toBe(false);
    });
    
    test('should reject oversized files', () => {
      const oversizedImage = createMockFile('big.png', 'image/png', 10 * 1024 * 1024);
      expect(validateUpload(oversizedImage, UploadFileType.IMAGE).isValid).toBe(false);
    });
    
    test('should provide detailed error information', () => {
      const badFile = createMockFile('script.exe', 'application/x-msdownload', 1024);
      const result = validateUpload(badFile, UploadFileType.MODEL);
      
      expect(result.isValid).toBe(false);
      expect(result.details?.length).toBeGreaterThan(0);
    });
  });
});