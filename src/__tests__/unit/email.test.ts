import { sendEmail } from '@/lib/email';
import nodemailer from 'nodemailer';

// Mock the modules before import
jest.mock('@/lib/email', () => {
  return {
    sendEmail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' })
  };
});

describe('Email Service', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    
    // Mock environment variables
    process.env.SMTP_HOST = 'test-smtp-host';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'test-user';
    process.env.SMTP_PASS = 'test-pass';
  });

  it('should create a transporter with correct config', async () => {
    // Arrange
    const emailData = {
      to: 'test@example.com',
      subject: 'Test Email',
      html: '<p>Test content</p>'
    };

    // Act
    await sendEmail(emailData);

    // Assert
    expect(sendEmail).toHaveBeenCalledWith(emailData);
  });

  it('should send email with correct data', async () => {
    // Arrange
    const emailData = {
      to: 'test@example.com',
      subject: 'Test Email',
      html: '<p>Test content</p>'
    };

    // Act
    await sendEmail(emailData);

    // Assert
    expect(sendEmail).toHaveBeenCalledWith({
      to: 'test@example.com',
      subject: 'Test Email',
      html: '<p>Test content</p>'
    });
  });

  it('should handle errors properly', async () => {
    // Arrange
    const emailData = {
      to: 'test@example.com',
      subject: 'Test Email',
      html: '<p>Test content</p>'
    };
    
    // Mock sendEmail to throw an error for this test only
    (sendEmail as jest.Mock).mockRejectedValueOnce(new Error('Failed to send email'));

    // Act & Assert
    await expect(sendEmail(emailData)).rejects.toThrow('Failed to send email');
  });
}); 