/**
 * Upload Performance Benchmarks
 * 
 * These tests measure the performance characteristics of various file upload operations
 * to help optimize the application's handling of large files and concurrent uploads.
 */

import { benchmark } from '../../src/utils/performance/benchmarks';
import { createMockFile, simulateUploadProgress } from '../../src/utils/testing/uploadMock';
import { validateUpload, UploadFileType } from '../../src/utils/validation/uploadValidator';

async function runUploadBenchmarks() {
  console.log('Starting upload benchmarks...');
  
  // Benchmark file validation
  await benchmark('Validate small file', () => {
    const file = createMockFile('test.zip', 'application/zip', 100 * 1024);
    return validateUpload(file, UploadFileType.MODEL);
  }, { iterations: 100, warmup: 5 });
  
  // Benchmark large file validation
  await benchmark('Validate large file', () => {
    const file = createMockFile('large.zip', 'application/zip', 100 * 1024 * 1024);
    return validateUpload(file, UploadFileType.MODEL);
  }, { iterations: 20, warmup: 2 });
  
  // Benchmark concurrent validations
  await benchmark('Validate multiple files', async () => {
    const files = [
      createMockFile('model1.zip', 'application/zip', 10 * 1024 * 1024),
      createMockFile('model2.zip', 'application/zip', 20 * 1024 * 1024),
      createMockFile('image1.png', 'image/png', 2 * 1024 * 1024),
      createMockFile('image2.jpg', 'image/jpeg', 3 * 1024 * 1024),
      createMockFile('doc.pdf', 'application/pdf', 5 * 1024 * 1024),
    ];
    
    // Validate all files concurrently
    await Promise.all(files.map(file => {
      const type = file.type.startsWith('image/') 
        ? UploadFileType.IMAGE 
        : file.type === 'application/pdf' 
          ? UploadFileType.DOCUMENT 
          : UploadFileType.MODEL;
          
      return validateUpload(file, type);
    }));
  }, { iterations: 10 });
  
  // Benchmark upload progress tracking
  await benchmark('Track upload progress', () => {
    return new Promise<void>((resolve) => {
      let lastPercent = 0;
      
      simulateUploadProgress(
        (percent) => {
          lastPercent = percent;
        },
        () => {
          resolve();
        },
        500, // Faster duration for benchmarking
        20   // More granular updates
      );
    });
  }, { iterations: 5 });
  
  console.log('Upload benchmarks completed.');
}

// Mock implementation of chunk-based file upload
async function simulateChunkedUpload(
  file: File, 
  chunkSize: number = 1024 * 1024, // 1MB chunks
  onProgress?: (percent: number) => void
): Promise<boolean> {
  const totalChunks = Math.ceil(file.size / chunkSize);
  
  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(file.size, start + chunkSize);
    const chunk = file.slice(start, end);
    
    // Simulate processing time for each chunk
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Report progress
    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalChunks) * 100));
    }
  }
  
  return true;
}

// Benchmark different chunk sizes to find the optimal value
async function optimizeChunkSize() {
  console.log('Optimizing chunk size...');
  
  const testFile = createMockFile('large_test.zip', 'application/zip', 50 * 1024 * 1024); // 50MB test file
  const chunkSizes = [
    256 * 1024,     // 256KB
    512 * 1024,     // 512KB
    1024 * 1024,    // 1MB
    2 * 1024 * 1024, // 2MB
    4 * 1024 * 1024, // 4MB
  ];
  
  const results = [];
  
  for (const chunkSize of chunkSizes) {
    const result = await benchmark(
      `Upload with ${chunkSize / 1024}KB chunks`, 
      () => simulateChunkedUpload(testFile, chunkSize),
      { iterations: 3, calculateMemory: true }
    );
    
    results.push({
      chunkSize: chunkSize / 1024, // KB
      avgDuration: result.duration,
      memoryUsage: result.memoryUsage,
    });
  }
  
  console.log('Chunk size optimization results:');
  console.table(results);
  
  // Find optimal chunk size (lowest duration)
  const optimal = results.reduce((prev, current) => 
    prev.avgDuration < current.avgDuration ? prev : current
  );
  
  console.log(`Optimal chunk size: ${optimal.chunkSize}KB`);
}

// Entry point for running the benchmarks
async function main() {
  await runUploadBenchmarks();
  await optimizeChunkSize();
}

// Run benchmarks if this module is executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { runUploadBenchmarks, optimizeChunkSize };