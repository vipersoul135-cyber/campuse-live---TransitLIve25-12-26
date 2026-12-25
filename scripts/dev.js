const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
require('dotenv').config({ path: path.join(projectRoot, '.env') });
const isWindows = process.platform === 'win32';
const lockPath = path.join(
  os.tmpdir(),
  `campus-bus-live-${crypto.createHash('sha1').update(projectRoot).digest('hex')}.lock`
);
const children = new Set();
let lockFd;
let shuttingDown = false;
let backendReady = false;
let expoReady = false;
let expoFailed = false;
let readyAnnounced = false;
let backendPort;
let expoPort;
let healthTimer;
let expoHealthTimer;
let expoFailureTimer;

function processIsRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code === 'EPERM') return true;
    if (error.code === 'ESRCH') return false;
    throw error;
  }
}

function acquireLock() {
  try {
    lockFd = fs.openSync(lockPath, 'wx');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;

    let existing;
    try {
      existing = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    } catch (readError) {
      if (readError.code !== 'ENOENT') {
        throw new Error(`Could not read development lock ${lockPath}: ${readError.message}`);
      }
    }

    if (existing && Number.isInteger(existing.pid) && processIsRunning(existing.pid)) {
      throw new Error(`Development services are already running (PID ${existing.pid}).`);
    }

    fs.unlinkSync(lockPath);
    return acquireLock();
  }

  fs.writeFileSync(lockFd, JSON.stringify({ pid: process.pid, projectRoot }));
}

function releaseLock() {
  if (lockFd === undefined) return;
  try {
    fs.closeSync(lockFd);
  } finally {
    lockFd = undefined;
    try {
      const current = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      if (current.pid === process.pid) fs.unlinkSync(lockPath);
    } catch (error) {
      if (error.code !== 'ENOENT' && error instanceof SyntaxError) {
        console.error(`[DEV] Could not parse development lock: ${error.message}`);
      } else if (error.code !== 'ENOENT') {
        console.error(`[DEV] Could not remove development lock: ${error.message}`);
      }
    }
  }
}

function configuredPort(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === '') return fallback;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be a valid TCP port (1-65535); received "${value}".`);
  }
  return port;
}

function portIsAvailable(port) {
  return ['127.0.0.1', '0.0.0.0'].reduce(
    (available, host) => available.then((isAvailable) => {
      if (!isAvailable) return false;
      return new Promise((resolve, reject) => {
        const server = net.createServer();
        server.once('error', (error) => {
          if (error.code === 'EADDRINUSE' || error.code === 'EACCES') {
            resolve(false);
          } else {
            reject(error);
          }
        });
        server.listen({ host, port, exclusive: true }, () => {
          server.close((error) => {
            if (error) reject(error);
            else resolve(true);
          });
        });
      });
    }),
    Promise.resolve(true)
  );
}

async function findAvailablePort(startingPort) {
  for (let port = startingPort; port <= 65535; port += 1) {
    if (await portIsAvailable(port)) return port;
  }
  throw new Error(`No available TCP port found at or above ${startingPort}.`);
}

function writePrefixedLines(name, stream) {
  let pending = '';
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    pending += chunk;
    const lines = pending.split(/\r?\n/);
    pending = lines.pop();
    for (const line of lines) {
      if (line) logServiceLine(name, line);
    }
  });
  stream.on('end', () => {
    if (pending) logServiceLine(name, pending);
  });
}

function logServiceLine(name, line) {
  console.log(`[${name}] ${line}`);
  if (name === 'EXPO' && /Failed to construct transformer|ERROR\s+EINVAL: invalid argument, readlink/i.test(line)) {
    expoFailed = true;
    if (!expoFailureTimer) {
      expoFailureTimer = setTimeout(() => {
        console.error('[EXPO] Metro failed to start; stopping both services.');
        shutdown(1);
      }, 1000);
    }
  }
  if (!expoFailed && name === 'EXPO' && /(?:Metro waiting on|Web is waiting on|Waiting on (?:exp|http):\/\/)/i.test(line)) {
    expoReady = true;
    announceReady();
  }
}

function stopChild(child) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;

  if (isWindows) {
    const killer = spawn('taskkill.exe', ['/pid', String(child.pid), '/t', '/f'], {
      stdio: 'ignore',
      windowsHide: true,
    });
    killer.on('error', () => child.kill());
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch (error) {
      if (error.code !== 'ESRCH') console.error(`[DEV] Could not stop child process: ${error.message}`);
    }
  }
}

function shutdown(exitCode) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (healthTimer) clearInterval(healthTimer);
  if (expoHealthTimer) clearInterval(expoHealthTimer);
  if (expoFailureTimer) clearTimeout(expoFailureTimer);
  for (const child of children) stopChild(child);

  const forceExitTimer = setTimeout(() => {
    for (const child of children) stopChild(child);
    releaseLock();
    process.exit(exitCode);
  }, 10000);
  forceExitTimer.unref();

  if (children.size === 0) {
    clearTimeout(forceExitTimer);
    releaseLock();
    process.exit(exitCode);
  }

  for (const child of children) {
    child.once('exit', () => {
      children.delete(child);
      if (children.size === 0) {
        clearTimeout(forceExitTimer);
        releaseLock();
        process.exit(exitCode);
      }
    });
  }
}

function announceReady() {
  if (!backendReady || !expoReady || readyAnnounced) return;
  readyAnnounced = true;
  console.log('[EXPO] Project ready.');
  console.log('Both services are running.');
}

function checkBackendHealth() {
  if (shuttingDown || backendReady) return;

  const request = http.get(`http://127.0.0.1:${backendPort}/api/health`, (response) => {
    response.resume();
    if (response.statusCode === 200) {
      backendReady = true;
      console.log(`[BACKEND] Backend server started successfully at http://localhost:${backendPort}`);
      console.log(`[BACKEND] Server listening on available port ${backendPort}`);
      announceReady();
    }
  });
  request.setTimeout(1000, () => request.destroy());
  request.on('error', () => {});
}

function checkExpoHealth() {
  if (shuttingDown || expoReady || expoFailed) return;

  const request = http.get(`http://127.0.0.1:${expoPort}/status`, (response) => {
    response.resume();
    if (response.statusCode === 200) {
      expoReady = true;
      console.log(`[EXPO] Development server is responding on port ${expoPort}.`);
      announceReady();
    }
  });
  request.setTimeout(1000, () => request.destroy());
  request.on('error', () => {});
}

function startService(name, script, args, extraEnv) {
  const npmCli = process.env.npm_execpath;
  if (!npmCli) throw new Error('Run this launcher with "npm run dev" so it can start the npm scripts.');

  const child = spawn(
    process.execPath,
    [npmCli, 'run', script, '--silent', ...(args.length ? ['--', ...args] : [])],
    {
      cwd: projectRoot,
      env: { ...process.env, ...extraEnv },
      stdio: name === 'EXPO' ? ['inherit', 'inherit', 'pipe'] : ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      detached: !isWindows,
    }
  );
  children.add(child);
  if (child.stdout) writePrefixedLines(name, child.stdout);
  writePrefixedLines(name, child.stderr);

  child.on('error', (error) => {
    console.error(`[${name}] Failed to start: ${error.message}`);
    shutdown(1);
  });
  child.on('exit', (code, signal) => {
    children.delete(child);
    if (!shuttingDown) {
      console.error(`[${name}] Exited unexpectedly (${signal || `code ${code}`}).`);
      shutdown(code || 1);
    }
  });

  return child;
}

async function start() {
  acquireLock();
  const backendBasePort = configuredPort('PORT', 4000);
  const expoBasePort = configuredPort('EXPO_PORT', 8081);

  backendPort = await findAvailablePort(backendBasePort);
  if (backendPort !== backendBasePort) {
    console.log(`[BACKEND] Port ${backendBasePort} is occupied; using ${backendPort}.`);
  }

  startService('BACKEND', 'dev:backend', [], { PORT: String(backendPort) });
  healthTimer = setInterval(checkBackendHealth, 300);
  checkBackendHealth();

  expoPort = await findAvailablePort(expoBasePort);
  if (expoPort !== expoBasePort) {
    console.log(`[EXPO] Port ${expoBasePort} is occupied; using ${expoPort}.`);
  }

  startService('EXPO', 'dev:expo', ['--port', String(expoPort), '--lan'], {
    EXPO_PUBLIC_API_PORT: String(backendPort),
  });
  expoHealthTimer = setInterval(checkExpoHealth, 500);
  checkExpoHealth();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
process.on('exit', releaseLock);

start().catch((error) => {
  console.error(`[DEV] ${error.message}`);
  shutdown(1);
});
