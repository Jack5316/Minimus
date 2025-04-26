/**
 * Performance Benchmarking Utilities
 * 
 * This module provides tools for measuring and analyzing the performance
 * of various operations in the application, particularly file uploads,
 * database operations, and rendering performance.
 */

import { performance } from 'perf_hooks';

interface BenchmarkResult {
  operationName: string;
  duration: number;  // in milliseconds
  memoryUsage?: number;
  timestamp: string;
  metadata?: Record<string, any>;
}

interface BenchmarkOptions {
  iterations?: number;
  warmup?: number;
  metadata?: Record<string, any>;
  logResults?: boolean;
  calculateMemory?: boolean;
}

/**
 * Runs a benchmark on the provided function
 */
export async function benchmark<T>(
  operationName: string,
  fn: () => Promise<T> | T,
  options: BenchmarkOptions = {}
): Promise<BenchmarkResult> {
  const {
    iterations = 1,
    warmup = 0,
    metadata = {},
    logResults = true,
    calculateMemory = false,
  } = options;

  // Optional warmup runs
  for (let i = 0; i < warmup; i++) {
    await fn();
  }

  let totalDuration = 0;
  let memoryBefore = 0;
  let memoryAfter = 0;

  if (calculateMemory) {
    // This only works in Node.js environment, not in browser
    if (typeof process !== 'undefined' && process.memoryUsage) {
      memoryBefore = process.memoryUsage().heapUsed;
    }
  }

  const start = performance.now();

  // Run the function multiple times
  for (let i = 0; i < iterations; i++) {
    await fn();
  }

  const end = performance.now();
  totalDuration = end - start;

  if (calculateMemory) {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      memoryAfter = process.memoryUsage().heapUsed;
    }
  }

  const result: BenchmarkResult = {
    operationName,
    duration: totalDuration / iterations, // Average time per iteration
    timestamp: new Date().toISOString(),
    metadata,
  };

  if (calculateMemory) {
    result.memoryUsage = (memoryAfter - memoryBefore) / iterations;
  }

  if (logResults) {
    console.log(`[Benchmark] ${operationName}: ${result.duration.toFixed(2)}ms per operation`);
    if (calculateMemory) {
      console.log(`[Benchmark] Memory usage: ${(result.memoryUsage! / 1024 / 1024).toFixed(2)}MB`);
    }
  }

  return result;
}

/**
 * Tracks performance metrics for file uploads
 */
export function measureFileUpload(fileSize: number, uploadTime: number): { speed: number, efficiency: string } {
  const uploadSpeedMbps = (fileSize / 1024 / 1024) / (uploadTime / 1000);
  
  // Evaluate efficiency
  let efficiency = 'excellent';
  if (uploadSpeedMbps < 0.5) efficiency = 'poor';
  else if (uploadSpeedMbps < 1) efficiency = 'fair';
  else if (uploadSpeedMbps < 5) efficiency = 'good';
  
  return {
    speed: uploadSpeedMbps,
    efficiency
  };
}

/**
 * Performance measurement class for database operations
 */
export class DatabasePerformance {
  private queryTimes: Map<string, number[]> = new Map();
  
  startQueryTimer(queryName: string): () => void {
    const startTime = performance.now();
    
    return () => {
      const duration = performance.now() - startTime;
      if (!this.queryTimes.has(queryName)) {
        this.queryTimes.set(queryName, []);
      }
      this.queryTimes.get(queryName)!.push(duration);
    };
  }
  
  getQueryStats(queryName: string): { avg: number, min: number, max: number, count: number } | null {
    if (!this.queryTimes.has(queryName)) return null;
    
    const times = this.queryTimes.get(queryName)!;
    const sum = times.reduce((acc, time) => acc + time, 0);
    
    return {
      avg: sum / times.length,
      min: Math.min(...times),
      max: Math.max(...times),
      count: times.length
    };
  }
  
  getAllStats(): Record<string, { avg: number, min: number, max: number, count: number }> {
    const result: Record<string, { avg: number, min: number, max: number, count: number }> = {};
    
    this.queryTimes.forEach((times, queryName) => {
      const sum = times.reduce((acc, time) => acc + time, 0);
      
      result[queryName] = {
        avg: sum / times.length,
        min: Math.min(...times),
        max: Math.max(...times),
        count: times.length
      };
    });
    
    return result;
  }
  
  clearStats(): void {
    this.queryTimes.clear();
  }
}

// Singleton database performance tracker
export const dbPerformance = new DatabasePerformance();

/**
 * Component rendering performance tracking
 */
export function trackRenderPerformance(componentName: string): { start: () => void, end: () => number } {
  let startTime = 0;
  
  return {
    start: () => {
      startTime = performance.now();
    },
    end: () => {
      const duration = performance.now() - startTime;
      console.log(`[Render] ${componentName}: ${duration.toFixed(2)}ms`);
      return duration;
    }
  };
}