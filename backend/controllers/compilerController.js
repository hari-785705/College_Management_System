const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, spawnSync } = require('child_process');
const JSCPP = require('JSCPP');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

const MAX_CODE_BYTES = 64 * 1024;
const MAX_OUTPUT_BYTES = 100 * 1024;
const EXEC_TIMEOUT_MS = 5000;
const COMPILE_TIMEOUT_MS = 10000;

// Build a clean child environment so server secrets (JWT_SECRET, MONGO_URI, etc.) are NEVER exposed to user code
const getSafeEnv = (tmpDir) => ({
  PATH: process.env.PATH || '',
  SystemRoot: process.env.SystemRoot || 'C:\\Windows',
  TEMP: tmpDir,
  TMP: tmpDir,
  HOME: tmpDir,
});

const commandExists = (cmd, args = ['--version']) => {
  try {
    const res = spawnSync(cmd, args, { timeout: 2500, encoding: 'utf8' });
    if (res.error) return { available: false };
    const out = `${res.stdout || ''}\n${res.stderr || ''}`.trim().split('\n')[0];
    return { available: res.status === 0 || Boolean(out), version: out.slice(0, 80) };
  } catch {
    return { available: false };
  }
};

const resolvePythonCmd = () => {
  for (const cmd of ['python', 'py', 'python3']) {
    const info = commandExists(cmd, ['--version']);
    if (info.available && /Python \d/i.test(info.version || '')) {
      return { cmd, version: info.version };
    }
  }
  return null;
};

const runProcess = (cmd, args, { cwd, stdin = '', timeoutMs = EXEC_TIMEOUT_MS }) =>
  new Promise((resolve) => {
    const started = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    let child;
    try {
      child = spawn(cmd, args, {
        cwd,
        env: getSafeEnv(cwd),
        windowsHide: true,
      });
    } catch (err) {
      settled = true;
      resolve({
        exitCode: 1,
        spawnErrorCode: err.code || err.message,
        stdout: '',
        stderr: err.message,
        timedOut: false,
        durationMs: Date.now() - started,
      });
      return;
    }

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGKILL');
      } catch {
        // ignore kill error
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += chunk.toString('utf8');
      }
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += chunk.toString('utf8');
      }
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        exitCode: 1,
        spawnErrorCode: err.code || err.message,
        stdout,
        stderr: err.message,
        timedOut: false,
        durationMs: Date.now() - started,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (timedOut) {
        stderr += `\n[Execution timed out after ${timeoutMs / 1000}s]`;
      }
      resolve({
        exitCode: timedOut ? 124 : code ?? 0,
        stdout: stdout.slice(0, MAX_OUTPUT_BYTES),
        stderr: stderr.slice(0, MAX_OUTPUT_BYTES),
        timedOut,
        durationMs: Date.now() - started,
      });
    });

    if (stdin) {
      child.stdin.write(String(stdin));
    }
    child.stdin.end();
  });

const getCompilerStatus = asyncHandler(async (req, res) => {
  const cInfo = commandExists('gcc', ['--version']);
  const javaInfo = commandExists('javac', ['-version']);
  const pyInfo = resolvePythonCmd();

  res.json({
    success: true,
    offlineAvailable: {
      c: cInfo,
      java: javaInfo,
      python: pyInfo ? { available: true, version: pyInfo.version } : { available: false },
      sql: { available: true, version: 'SQLite WebAssembly (in-browser)' },
    },
  });
});

const runCode = asyncHandler(async (req, res) => {
  const { language, code, stdin = '' } = req.body;
  const lang = String(language || '').toLowerCase();

  if (!['c', 'java', 'python'].includes(lang)) {
    throw new AppError('Local backend compiler supports C, Java, and Python (SQL runs directly in browser SQLite WASM).', 400);
  }
  if (!code || typeof code !== 'string') {
    throw new AppError('Source code is required.', 400);
  }
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    throw new AppError('Source code exceeds 64 KB limit.', 400);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nitm-code-'));
  try {
    if (lang === 'c') {
      const gcc = commandExists('gcc', ['--version']);
      if (!gcc.available) {
        throw new AppError('Local GCC compiler is not installed on this server. Switch to Online Cloud Engine.', 503);
      }
      const srcPath = path.join(tmpDir, 'main.c');
      const outPath = path.join(tmpDir, process.platform === 'win32' ? 'main.exe' : 'main.out');
      fs.writeFileSync(srcPath, code, 'utf8');

      const comp = await runProcess('gcc', [srcPath, '-O2', '-lm', '-o', outPath], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      if (comp.exitCode !== 0) {
        return res.json({
          success: false,
          engine: 'Local GCC (Offline)',
          stage: 'compile',
          stdout: '',
          stderr: comp.stderr || 'Compilation failed.',
          exitCode: comp.exitCode,
          durationMs: comp.durationMs,
        });
      }
      const execRes = await runProcess(outPath, [], { cwd: tmpDir, stdin });
      if (execRes.spawnErrorCode) {
        // Windows Smart App Control may block freshly compiled unsigned .exe files;
        // GCC compile verification already passed above, so execute via JSCPP offline interpreter.
        const jStarted = Date.now();
        let jOut = '';
        try {
          const jExit = JSCPP.run(code, stdin || '', {
            stdio: { write: (s) => { jOut += s; } },
            maxTimeout: EXEC_TIMEOUT_MS,
          });
          return res.json({
            success: jExit === 0,
            engine: 'Local GCC Check + JSCPP Offline Engine',
            stage: 'run',
            stdout: jOut,
            stderr: comp.stderr || '',
            exitCode: jExit,
            durationMs: Date.now() - jStarted,
          });
        } catch (jErr) {
          return res.json({
            success: false,
            engine: 'Local GCC Check + JSCPP Offline Engine',
            stage: 'run',
            stdout: jOut,
            stderr: String(jErr.message || jErr),
            exitCode: 1,
            durationMs: Date.now() - jStarted,
          });
        }
      }
      return res.json({
        success: execRes.exitCode === 0,
        engine: 'Local GCC (Offline)',
        stage: 'run',
        ...execRes,
      });
    }

    if (lang === 'java') {
      const javac = commandExists('javac', ['-version']);
      if (!javac.available) {
        throw new AppError('Local JDK (javac) is not installed on this server. Switch to Online Cloud Engine.', 503);
      }
      const classMatch = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const fallbackMatch = code.match(/class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const className = classMatch ? classMatch[1] : fallbackMatch ? fallbackMatch[1] : 'Main';
      const srcPath = path.join(tmpDir, `${className}.java`);
      fs.writeFileSync(srcPath, code, 'utf8');

      const comp = await runProcess('javac', [srcPath], { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS });
      if (comp.exitCode !== 0) {
        return res.json({
          success: false,
          engine: 'Local OpenJDK (Offline)',
          stage: 'compile',
          stdout: '',
          stderr: comp.stderr || 'Java compilation failed.',
          exitCode: comp.exitCode,
          durationMs: comp.durationMs,
        });
      }
      const execRes = await runProcess('java', ['-Xmx128m', '-cp', tmpDir, className], { cwd: tmpDir, stdin });
      return res.json({
        success: execRes.exitCode === 0,
        engine: 'Local OpenJDK (Offline)',
        stage: 'run',
        ...execRes,
      });
    }

    if (lang === 'python') {
      const py = resolvePythonCmd();
      if (!py) {
        throw new AppError('Local Python runtime is not installed on this server. Switch to Browser WASM or Online Engine.', 503);
      }
      const srcPath = path.join(tmpDir, 'main.py');
      fs.writeFileSync(srcPath, code, 'utf8');
      const execRes = await runProcess(py.cmd, ['-I', srcPath], { cwd: tmpDir, stdin });
      return res.json({
        success: execRes.exitCode === 0,
        engine: `Local ${py.version} (Offline)`,
        stage: 'run',
        ...execRes,
      });
    }
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup failure
    }
  }
});

module.exports = { getCompilerStatus, runCode };
