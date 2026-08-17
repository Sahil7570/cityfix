const { spawn } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const services = [
  spawn(process.execPath, ['server.js'], {
    cwd: path.join(root, 'server'),
    stdio: 'inherit'
  }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0'], {
    cwd: path.join(root, 'client'),
    stdio: 'inherit'
  })
];

const stopServices = () => services.forEach((service) => service.kill());
process.on('SIGINT', stopServices);
process.on('SIGTERM', stopServices);

services.forEach((service) => {
  service.on('exit', (code) => {
    if (code && code !== 0) process.exitCode = code;
  });
});
