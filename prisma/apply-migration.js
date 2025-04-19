const { execSync } = require('child_process');

// Run the migration
try {
  console.log('Applying migration...');
  execSync('npx prisma migrate dev --name add_model_file', { stdio: 'inherit' });
  console.log('Migration applied successfully!');
} catch (error) {
  console.error('Error applying migration:', error);
  process.exit(1);
}
