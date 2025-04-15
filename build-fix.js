// build-fix.js
const { execSync } = require('child_process');

// Disable tracing by setting environment variable
process.env.NEXT_TELEMETRY_DISABLED = "1";

// Run the build command
try {
  console.log('Running prisma generate...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  console.log('Running next build with tracing disabled...');
  const buildOptions = {
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1"
    }
  };
  execSync('npx next build', buildOptions);
  
  console.log('Build completed successfully!');
} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}