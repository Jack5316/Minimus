/**
 * Test Utilities for File Uploads
 * 
 * Provides mock File objects and helpers for testing file upload functionality.
 */

/**
 * Creates a mock File object for testing
 */
export function createMockFile(
  name: string,
  type: string,
  size: number = 1024
): File {
  // Create a Blob with the specified size
  const content = new ArrayBuffer(size);
  const blob = new Blob([content], { type });
  
  // Convert to a File object
  return new File([blob], name, { type });
}

/**
 * Generates a set of test files for comprehensive upload testing
 */
export function generateTestFiles(): Record<string, File> {
  return {
    // Valid files
    validModel: createMockFile('model.zip', 'application/zip', 1024 * 1024),
    validImage: createMockFile('image.png', 'image/png', 100 * 1024),
    validDocument: createMockFile('doc.pdf', 'application/pdf', 500 * 1024),
    
    // Invalid files
    oversizedImage: createMockFile('big-image.png', 'image/png', 10 * 1024 * 1024),
    invalidExtension: createMockFile('script.exe', 'application/octet-stream', 1024),
    invalidMimeType: createMockFile('suspicious.jpg', 'application/javascript', 1024),
  };
}

/**
 * Creates a mock FileList for testing form uploads
 */
export function createMockFileList(files: File[]): FileList {
  const list = {
    length: files.length,
    item(index: number): File | null {
      return files[index] || null;
    },
  };
  
  // Add array-like indexed access
  files.forEach((file, index) => {
    Object.defineProperty(list, index, {
      value: file,
      enumerable: true,
    });
  });
  
  return list as FileList;
}

/**
 * Simulates file upload progress events
 */
export function simulateUploadProgress(
  onProgress: (percent: number) => void,
  onComplete: () => void,
  duration: number = 2000,
  steps: number = 10
): void {
  const interval = duration / steps;
  let currentStep = 0;
  
  const timer = setInterval(() => {
    currentStep++;
    const percent = Math.round((currentStep / steps) * 100);
    
    onProgress(percent);
    
    if (currentStep >= steps) {
      clearInterval(timer);
      onComplete();
    }
  }, interval);
}

/**
 * Mocks a FileReader for testing preview generation
 */
export function mockFileReader(file: File, onDataUrl: (dataUrl: string) => void): void {
  setTimeout(() => {
    // Generate a simple data URL based on file type
    let dataUrl = 'data:text/plain;base64,dGVzdA=='; // Default base64 "test"
    
    if (file.type.startsWith('image/')) {
      // A tiny 1x1 pixel image data URL
      dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFeAKAyl0+iQAAAABJRU5ErkJggg==';
    }
    
    onDataUrl(dataUrl);
  }, 100);
}

/**
 * Mocks FormData for testing multipart form uploads
 */
export class MockFormData {
  private data: Map<string, any> = new Map();
  
  append(name: string, value: string | Blob, filename?: string): void {
    if (value instanceof Blob && filename) {
      this.data.set(name, { blob: value, filename });
    } else {
      this.data.set(name, value);
    }
  }
  
  get(name: string): any {
    return this.data.get(name);
  }
  
  getAll(name: string): any[] {
    const value = this.data.get(name);
    return value ? [value] : [];
  }
  
  has(name: string): boolean {
    return this.data.has(name);
  }
  
  delete(name: string): void {
    this.data.delete(name);
  }
  
  entries(): IterableIterator<[string, any]> {
    return this.data.entries();
  }
  
  toObject(): Record<string, any> {
    const obj: Record<string, any> = {};
    this.data.forEach((value, key) => {
      obj[key] = value;
    });
    return obj;
  }
}

/**
 * Mock fetch implementation for upload testing
 */
export function mockFetch(url: string, options: RequestInit): Promise<Response> {
  return new Promise((resolve) => {
    // Simulate network latency
    setTimeout(() => {
      let status = 200;
      let body = { success: true };
      
      // Simulate errors for specific patterns
      if (url.includes('error')) {
        status = 500;
        body = { error: 'Server error' };
      } else if (url.includes('not-found')) {
        status = 404;
        body = { error: 'Not found' };
      } else if (url.includes('invalid')) {
        status = 400;
        body = { error: 'Invalid request' };
      }
      
      resolve({
        ok: status >= 200 && status < 300,
        status,
        json: async () => body,
        text: async () => JSON.stringify(body),
        headers: new Headers({
          'Content-Type': 'application/json',
        }),
      } as Response);
    }, 500);
  });
}