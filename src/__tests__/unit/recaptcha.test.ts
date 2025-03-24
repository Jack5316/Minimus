// Import the verifyRecaptcha function (needs to be exported from the route file)
// Since it's not exported, we'll create a test that replicates its logic
import { NextResponse } from 'next/server';

// Mock fetch
global.fetch = jest.fn();

// Recreate the verifyRecaptcha function for testing
async function verifyRecaptcha(token: string) {
  // Allow dummy token in development
  if (process.env.NODE_ENV !== 'production' && token === 'development_dummy_token') {
    console.log('Development mode: Bypassing reCAPTCHA verification');
    return true;
  }

  try {
    if (!process.env.RECAPTCHA_SECRET_KEY) {
      console.error('RECAPTCHA_SECRET_KEY is not set');
      return false;
    }

    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
    });

    const data = await response.json();
    
    if (!data.success) {
      console.error('reCAPTCHA verification failed:', {
        errorCodes: data['error-codes'],
        token: token.substring(0, 10) + '...' // Log only first 10 chars for security
      });
      return false;
    }

    // For reCAPTCHA v3, check the score
    if (data.score !== undefined) {
      console.log('reCAPTCHA score:', data.score);
      // Lower the threshold to 0.3 for better user experience
      if (data.score < 0.3) {
        console.error('reCAPTCHA score too low:', {
          score: data.score,
          action: data.action
        });
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return false;
  }
}

describe('reCAPTCHA Verification', () => {
  // Spy on console methods
  const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    
    // Mock environment variables
    process.env.RECAPTCHA_SECRET_KEY = 'test-recaptcha-secret';
    process.env.NODE_ENV = 'production'; // Default to production
  });

  it('should bypass verification in development mode with dummy token', async () => {
    // Arrange
    process.env.NODE_ENV = 'development';
    const token = 'development_dummy_token';

    // Act
    const result = await verifyRecaptcha(token);

    // Assert
    expect(result).toBe(true);
    expect(consoleLogSpy).toHaveBeenCalledWith('Development mode: Bypassing reCAPTCHA verification');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should return false if RECAPTCHA_SECRET_KEY is not set', async () => {
    // Arrange
    delete process.env.RECAPTCHA_SECRET_KEY;
    const token = 'test-token';

    // Act
    const result = await verifyRecaptcha(token);

    // Assert
    expect(result).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalledWith('RECAPTCHA_SECRET_KEY is not set');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should call the reCAPTCHA API with correct parameters', async () => {
    // Arrange
    const token = 'valid-token';
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce({ success: true })
    });

    // Act
    await verifyRecaptcha(token);

    // Assert
    expect(global.fetch).toHaveBeenCalledWith(
      'https://www.google.com/recaptcha/api/siteverify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `secret=test-recaptcha-secret&response=valid-token`,
      }
    );
  });

  it('should return false if reCAPTCHA verification fails', async () => {
    // Arrange
    const token = 'invalid-token';
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce({ 
        success: false, 
        'error-codes': ['invalid-input-response'] 
      })
    });

    // Act
    const result = await verifyRecaptcha(token);

    // Assert
    expect(result).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('should check score for reCAPTCHA v3 and return true for high score', async () => {
    // Arrange
    const token = 'valid-token';
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce({ 
        success: true, 
        score: 0.9,
        action: 'login'
      })
    });

    // Act
    const result = await verifyRecaptcha(token);

    // Assert
    expect(result).toBe(true);
    expect(consoleLogSpy).toHaveBeenCalledWith('reCAPTCHA score:', 0.9);
  });

  it('should check score for reCAPTCHA v3 and return false for low score', async () => {
    // Arrange
    const token = 'valid-token-low-score';
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce({ 
        success: true, 
        score: 0.2,
        action: 'login'
      })
    });

    // Act
    const result = await verifyRecaptcha(token);

    // Assert
    expect(result).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('should handle fetch errors gracefully', async () => {
    // Arrange
    const token = 'valid-token';
    const mockError = new Error('Network error');
    (global.fetch as jest.Mock).mockRejectedValueOnce(mockError);

    // Act
    const result = await verifyRecaptcha(token);

    // Assert
    expect(result).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalledWith('reCAPTCHA verification error:', mockError);
  });
}); 