const { spawn } = require('child_process');
const path = require('path');

console.log('🌱 Starting CropSense Live Project...');

// 1. Start Flask Backend
const backendProcess = spawn('python', ['backend/app.py'], {
  stdio: 'inherit',
  shell: true
});

backendProcess.on('error', (err) => {
  console.error('❌ Failed to start Flask backend:', err);
});

// 2. Start React Frontend
const frontendProcess = spawn('npm', ['run', 'dev', '--prefix', 'frontend'], {
  stdio: 'inherit',
  shell: true
});

frontendProcess.on('error', (err) => {
  console.error('❌ Failed to start React frontend:', err);
});

// Handle graceful shutdown
const cleanup = () => {
  console.log('\nStopping servers...');
  backendProcess.kill();
  frontendProcess.kill();
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
