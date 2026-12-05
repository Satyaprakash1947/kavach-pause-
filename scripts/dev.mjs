import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const api = spawn(npmCmd, ['run', 'dev:api'], { stdio: 'inherit', shell: isWin });
const web = spawn(npmCmd, ['run', 'dev:web'], { stdio: 'inherit', shell: isWin });

const shutdown = () => {
  api.kill();
  web.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
