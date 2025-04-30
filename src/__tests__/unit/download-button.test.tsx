/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DownloadButton from '@/components/ui/download-button';

// Mock the document.createElement to track link creation and clicks
describe('DownloadButton Component', () => {
  let mockLink;
  let originalCreateElement;

  beforeEach(() => {
    // Save original createElement
    originalCreateElement = document.createElement;

    // Setup mock for document.createElement
    mockLink = {
      href: '',
      download: '',
      click: jest.fn()
    };

    // Mock document.createElement only for 'a' tags
    document.createElement = jest.fn().mockImplementation((tag) => {
      if (tag === 'a') {
        return mockLink;
      }
      // For other tags, use the original implementation
      return originalCreateElement.call(document, tag);
    });
  });

  afterEach(() => {
    // Restore original document.createElement
    document.createElement = originalCreateElement;
    jest.clearAllMocks();
  });

  it('renders correctly with download text and icon', () => {
    render(<DownloadButton />);

    // Check that the button is rendered with the correct text
    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Download');
  });

  it('initiates download when clicked', () => {
    render(<DownloadButton />);

    // Find and click the download button
    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Verify the link was created with correct properties
    expect(document.createElement).toHaveBeenCalledWith('a');
    expect(mockLink.href).toContain('https://drive.google.com/uc?export=download&id=');
    expect(mockLink.href).toContain('1umbElZrrfAOBAQDn7iehVzjGjVXjVk2y');
    expect(mockLink.download).toBe('stable-diffusion-gui.zip');
    expect(mockLink.click).toHaveBeenCalled();
  });

  it('uses the correct file ID for download', () => {
    render(<DownloadButton />);

    // Click the button to trigger download
    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Verify the correct file ID is used
    const expectedFileId = '1umbElZrrfAOBAQDn7iehVzjGjVXjVk2y';
    expect(mockLink.href).toContain(`id=${expectedFileId}`);
  });
});