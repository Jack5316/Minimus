import { defineConfig } from 'cypress';

export default defineConfig({
  projectId: "be8onf",
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
      
      // Set environment variables
      config.env = {
        ...config.env,
        CYPRESS_SKIP_API_WAIT: 'true'
      };
      
      return config;
    },
    baseUrl: 'http://localhost:3000',
    video: true,
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 6000,
    requestTimeout: 6000
  },
  component: {
    devServer: {
      framework: 'next',
      bundler: 'webpack',
    },
    viewportWidth: 1280,
    viewportHeight: 720,
  },
  // Enable responsive testing with different viewports
  viewportConfigs: [
    { width: 375, height: 667, preset: 'mobile' }, // iPhone SE
    { width: 768, height: 1024, preset: 'tablet' }, // iPad
    { width: 1280, height: 800, preset: 'laptop' },
    { width: 1920, height: 1080, preset: 'desktop' },
  ]
}); 