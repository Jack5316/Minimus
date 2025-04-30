import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Sample responsive component for testing
const ResponsiveComponent = ({ isMobile }: { isMobile: boolean }) => {
  return (
    <div data-testid="responsive-container">
      {isMobile ? (
        <div data-testid="mobile-view">Mobile View</div>
      ) : (
        <div data-testid="desktop-view">Desktop View</div>
      )}
    </div>
  );
};

// Mock window.matchMedia for responsive design testing
function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches,
      media: query,
      onchange: null,
      addListener: jest.fn(), // Deprecated
      removeListener: jest.fn(), // Deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
}

describe('Responsive Design Tests', () => {
  // Unit tests for responsive behavior in components
  describe('ResponsiveComponent', () => {
    it('should render mobile view when isMobile prop is true', () => {
      render(<ResponsiveComponent isMobile={true} />);
      expect(screen.getByTestId('mobile-view')).toBeInTheDocument();
      expect(screen.queryByTestId('desktop-view')).not.toBeInTheDocument();
    });

    it('should render desktop view when isMobile prop is false', () => {
      render(<ResponsiveComponent isMobile={false} />);
      expect(screen.getByTestId('desktop-view')).toBeInTheDocument();
      expect(screen.queryByTestId('mobile-view')).not.toBeInTheDocument();
    });
  });

  // Testing responsive rendering with window.matchMedia
  describe('Responsive Media Queries', () => {
    it('should correctly detect mobile devices', () => {
      // Mock mobile device
      mockMatchMedia(true);
      
      // Check if media query for mobile is correctly matched
      expect(window.matchMedia('(max-width: 768px)').matches).toBe(true);
    });

    it('should correctly detect desktop devices', () => {
      // Mock desktop device
      mockMatchMedia(false);
      
      // Check if media query for mobile is not matched on desktop
      expect(window.matchMedia('(max-width: 768px)').matches).toBe(false);
    });

    // Testing a component that directly uses matchMedia
    const useMediaQuery = (query: string) => {
      const [matches, setMatches] = React.useState(window.matchMedia(query).matches);
      
      React.useEffect(() => {
        const mediaQuery = window.matchMedia(query);
        setMatches(mediaQuery.matches);
        
        const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
        mediaQuery.addEventListener('change', handler);
        
        return () => mediaQuery.removeEventListener('change', handler);
      }, [query]);
      
      return matches;
    };

    const ResponsiveHookComponent = () => {
      const isMobile = useMediaQuery('(max-width: 768px)');
      return (
        <div data-testid="responsive-hook-container">
          {isMobile ? (
            <div data-testid="hook-mobile-view">Mobile View</div>
          ) : (
            <div data-testid="hook-desktop-view">Desktop View</div>
          )}
        </div>
      );
    };

    it('should render mobile view when media query matches', () => {
      // Mock mobile device
      mockMatchMedia(true);
      
      render(<ResponsiveHookComponent />);
      expect(screen.getByTestId('hook-mobile-view')).toBeInTheDocument();
      expect(screen.queryByTestId('hook-desktop-view')).not.toBeInTheDocument();
    });

    it('should render desktop view when media query does not match', () => {
      // Mock desktop device
      mockMatchMedia(false);
      
      render(<ResponsiveHookComponent />);
      expect(screen.getByTestId('hook-desktop-view')).toBeInTheDocument();
      expect(screen.queryByTestId('hook-mobile-view')).not.toBeInTheDocument();
    });
  });
}); 