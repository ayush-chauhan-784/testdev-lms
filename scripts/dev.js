import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const clientDir = path.join(projectDir, 'client');
const serverDir = path.join(projectDir, 'server');
const clientRequire = createRequire(path.join(clientDir, 'package.json'));

let viteFile;
try {
  viteFile = path.join(path.dirname(clientRequire.resolve('vite/package.json')), 'bin', 'vite.js');
} catch {
  console.error('Dependencies are missing. Run npm install from the project folder.');
  process.exit(1);
}

const tasks = [
  spawn(process.execPath, ['--watch', 'src/index.js'], { cwd: serverDir, stdio: 'inherit' }),
  spawn(process.execPath, [viteFile, '--host', '127.0.0.1'], { cwd: clientDir, stdio: 'inherit' }),
];

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const task of tasks) {
    if (task.exitCode === null && !task.killed) task.kill();
  }
  process.exitCode = code;
}

for (const task of tasks) {
  task.on('error', (error) => {
    console.error(error.message);
    stop(1);
  });
  task.on('exit', (code) => {
    if (!stopping) stop(code || 1);
  });
}

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
