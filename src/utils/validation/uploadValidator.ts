/**
 * Upload Validation Utilities
 * 
 * Provides functions for validating different types of file uploads
 * specific to the application's domain model requirements.
 */

import * as z from "zod";
import { validateFile, ValidationResult } from "../security/fileValidator";

// File types used in the application
export enum UploadFileType {
  MODEL = "model",
  CREATION = "creation",
  IMAGE = "image",
  DOCUMENT = "document",
}

// Extension groupings by file type
const VALID_EXTENSIONS = {
  [UploadFileType.MODEL]: [".zip", ".rar", ".7z", ".tar.gz"],
  [UploadFileType.CREATION]: [".zip", ".rar", ".7z", ".tar.gz"],
  [UploadFileType.IMAGE]: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"],
  [UploadFileType.DOCUMENT]: [".pdf", ".doc", ".docx", ".txt", ".md"],
};

// MIME type groupings by file type
const VALID_MIME_TYPES = {
  [UploadFileType.MODEL]: [
    "application/zip",
    "application/x-zip-compressed",
    "application/x-rar-compressed",
    "application/x-7z-compressed",
    "application/gzip",
  ],
  [UploadFileType.CREATION]: [
    "application/zip",
    "application/x-zip-compressed",
    "application/x-rar-compressed",
    "application/x-7z-compressed",
    "application/gzip",
  ],
  [UploadFileType.IMAGE]: [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
  ],
  [UploadFileType.DOCUMENT]: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/markdown",
  ],
};

// Size limits by type in bytes
const SIZE_LIMITS = {
  [UploadFileType.MODEL]: 1024 * 1024 * 1024, // 1GB
  [UploadFileType.CREATION]: 1024 * 1024 * 1024, // 1GB
  [UploadFileType.IMAGE]: 5 * 1024 * 1024, // 5MB
  [UploadFileType.DOCUMENT]: 20 * 1024 * 1024, // 20MB
};

/**
 * Validates file extension
 */
export function hasValidExtension(filename: string, type: UploadFileType): boolean {
  if (!filename) return false;
  
  const validExtensions = VALID_EXTENSIONS[type];
  return validExtensions.some(ext => filename.toLowerCase().endsWith(ext));
}

/**
 * Validates MIME type
 */
export function hasValidMimeType(mimeType: string, type: UploadFileType): boolean {
  if (!mimeType) return false;
  
  const validMimeTypes = VALID_MIME_TYPES[type];
  return validMimeTypes.includes(mimeType);
}

/**
 * Validates file size
 */
export function hasValidSize(size: number, type: UploadFileType): boolean {
  return size > 0 && size <= SIZE_LIMITS[type];
}

/**
 * Performs comprehensive validation for uploads
 */
export function validateUpload(
  file: File,
  type: UploadFileType
): ValidationResult & { details?: string[] } {
  const result: ValidationResult & { details?: string[] } = {
    isValid: true,
    details: [],
  };
  
  // Check basic security issues
  const securityCheck = validateFile(file);
  if (!securityCheck.isValid) {
    return {
      ...securityCheck,
      details: [securityCheck.reason || "Security validation failed"],
    };
  }
  
  // Check extension
  if (!hasValidExtension(file.name, type)) {
    result.isValid = false;
    result.details?.push(
      `Invalid file extension. Allowed extensions for ${type}: ${VALID_EXTENSIONS[type].join(", ")}`
    );
  }
  
  // Check MIME type
  if (!hasValidMimeType(file.type, type)) {
    result.isValid = false;
    result.details?.push(
      `Invalid MIME type: ${file.type}. Allowed types for ${type}: ${VALID_MIME_TYPES[type].join(", ")}`
    );
  }
  
  // Check size
  if (!hasValidSize(file.size, type)) {
    result.isValid = false;
    result.details?.push(
      `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds limit of ${(SIZE_LIMITS[type] / 1024 / 1024).toFixed(2)}MB for ${type} files`
    );
  }
  
  // Set risk level based on validation results
  if (!result.isValid) {
    result.riskLevel = "medium";
  } else {
    result.riskLevel = "low";
  }
  
  return result;
}

// Zod schema for model file upload
export const modelFileSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => hasValidExtension(file.name, UploadFileType.MODEL),
    { message: `Invalid file extension. Allowed: ${VALID_EXTENSIONS[UploadFileType.MODEL].join(", ")}` }
  ).refine(
    (file) => hasValidMimeType(file.type, UploadFileType.MODEL),
    { message: `Invalid MIME type. Allowed: ${VALID_MIME_TYPES[UploadFileType.MODEL].join(", ")}` }
  ).refine(
    (file) => hasValidSize(file.size, UploadFileType.MODEL),
    { message: `File size exceeds limit of ${(SIZE_LIMITS[UploadFileType.MODEL] / 1024 / 1024).toFixed(2)}MB` }
  ),
});

// Zod schema for creation file upload
export const creationFileSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => hasValidExtension(file.name, UploadFileType.CREATION),
    { message: `Invalid file extension. Allowed: ${VALID_EXTENSIONS[UploadFileType.CREATION].join(", ")}` }
  ).refine(
    (file) => hasValidMimeType(file.type, UploadFileType.CREATION),
    { message: `Invalid MIME type. Allowed: ${VALID_MIME_TYPES[UploadFileType.CREATION].join(", ")}` }
  ).refine(
    (file) => hasValidSize(file.size, UploadFileType.CREATION),
    { message: `File size exceeds limit of ${(SIZE_LIMITS[UploadFileType.CREATION] / 1024 / 1024).toFixed(2)}MB` }
  ),
});

// Zod schema for image upload
export const imageFileSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => hasValidExtension(file.name, UploadFileType.IMAGE),
    { message: `Invalid file extension. Allowed: ${VALID_EXTENSIONS[UploadFileType.IMAGE].join(", ")}` }
  ).refine(
    (file) => hasValidMimeType(file.type, UploadFileType.IMAGE),
    { message: `Invalid MIME type. Allowed: ${VALID_MIME_TYPES[UploadFileType.IMAGE].join(", ")}` }
  ).refine(
    (file) => hasValidSize(file.size, UploadFileType.IMAGE),
    { message: `File size exceeds limit of ${(SIZE_LIMITS[UploadFileType.IMAGE] / 1024 / 1024).toFixed(2)}MB` }
  ),
});