import initSqlJs from 'sql.js';
import JSCPP from 'JSCPP';
import api, { IS_GITHUB_PAGES_NO_API } from './api';
import { SQL_SEED_SCRIPT } from '../data/compilerPresets';

let sqlModulePromise = null;
let pyodidePromise = null;

async function getSqlModule() {
  if (!sqlModulePromise) {
    sqlModulePromise = initSqlJs({
      locateFile: () => `${import.meta.env.BASE_URL}sql-wasm.wasm`,
    });
  }
  return sqlModulePromise;
}

export async function runSqlOffline(code) {
  const started = performance.now();
  const SQL = await getSqlModule();
  const db = new SQL.Database();
  try {
    db.run(SQL_SEED_SCRIPT);
    const results = db.exec(code);
    const durationMs = Math.round(performance.now() - started);
    if (results.length === 0) {
      return {
        success: true,
        engine: 'Browser SQLite WASM (100% Offline)',
        durationMs,
        sqlTables: [],
        stdout: 'Query executed successfully (0 result sets returned).',
        stderr: '',
      };
    }
    return {
      success: true,
      engine: 'Browser SQLite WASM (100% Offline)',
      durationMs,
      sqlTables: results,
      stdout: `${results.reduce((sum, r) => sum + r.values.length, 0)} row(s) returned across ${results.length} result set(s).`,
      stderr: '',
    };
  } catch (err) {
    return {
      success: false,
      engine: 'Browser SQLite WASM (100% Offline)',
      durationMs: Math.round(performance.now() - started),
      sqlTables: [],
      stdout: '',
      stderr: err.message || 'SQL execution error.',
    };
  } finally {
    db.close();
  }
}

async function getPyodideRuntime() {
  if (!pyodidePromise) {
    pyodidePromise = new Promise((resolve, reject) => {
      const resolveAfterScript = async () => {
        try {
          const pyodide = await window.loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
          });
          resolve(pyodide);
        } catch (err) {
          pyodidePromise = null;
          reject(err);
        }
      };

      if (window.loadPyodide) {
        resolveAfterScript();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
      script.async = true;
      script.onload = resolveAfterScript;
      script.onerror = () => {
        pyodidePromise = null;
        reject(new Error('Failed to load Pyodide WebAssembly Python runtime.'));
      };
      document.head.appendChild(script);
    });
  }
  return pyodidePromise;
}

export async function runPythonWasm(code, stdin = '') {
  const started = performance.now();
  const pyodide = await getPyodideRuntime();
  pyodide.globals.set('__user_code', code);
  pyodide.globals.set('__user_stdin', stdin || '');

  const runner = `
import sys, io, traceback
sys.stdin = io.StringIO(__user_stdin)
__out = io.StringIO()
__err = io.StringIO()
__old_out, __old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = __out, __err
__ok = True
try:
    exec(compile(__user_code, "<main.py>", "exec"), {"__name__": "__main__"})
except Exception:
    __ok = False
    traceback.print_exc(file=__err)
finally:
    sys.stdout, sys.stderr = __old_out, __old_err
(__ok, __out.getvalue(), __err.getvalue())
`;
  const res = await pyodide.runPythonAsync(runner);
  const [ok, stdout, stderr] = res.toJs();
  res.destroy();
  return {
    success: Boolean(ok),
    engine: 'Pyodide CPython WASM (Browser Offline)',
    durationMs: Math.round(performance.now() - started),
    stdout: stdout || '',
    stderr: stderr || '',
  };
}

const GODBOLT_IDS = {
  c: 'cg141',
  java: 'java2100',
  python: 'python312',
};

const CODAPI_SANDBOXES = {
  c: 'gcc',
  java: 'java',
  python: 'python',
  sql: 'sqlite',
};

async function runOnGodbolt(language, code, stdin = '') {
  const compilerId = GODBOLT_IDS[language];
  if (!compilerId) throw new Error('Godbolt unsupported for this language');

  const started = performance.now();
  const resp = await fetch(`https://godbolt.org/api/compiler/${compilerId}/compile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      source: code,
      options: {
        executeParameters: { args: '', stdin: stdin || '' },
        compilerOptions: { executorRequest: true },
      },
    }),
  });
  if (!resp.ok) throw new Error(`Godbolt returned HTTP ${resp.status}`);
  const data = await resp.json();

  const joinLines = (arr) => (Array.isArray(arr) ? arr.map((x) => x.text).join('\n') : '');
  const buildErr = joinLines(data.buildResult?.stderr);
  const runErr = joinLines(data.stderr);
  const stdout = joinLines(data.stdout);
  const exitCode = data.code ?? data.buildResult?.code ?? 0;

  return {
    success: exitCode === 0 && !data.timedOut,
    engine: `Godbolt Cloud (${language.toUpperCase()} Free Sandbox)`,
    durationMs: data.execTime || Math.round(performance.now() - started),
    stdout,
    stderr: [buildErr, runErr].filter(Boolean).join('\n'),
    exitCode,
  };
}

async function runOnCodapi(language, code) {
  const sandbox = CODAPI_SANDBOXES[language];
  const resp = await fetch('https://api.codapi.org/v1/exec', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sandbox,
      command: 'run',
      files: { '': code },
    }),
  });
  if (!resp.ok) throw new Error(`Codapi returned HTTP ${resp.status}`);
  const data = await resp.json();
  return {
    success: Boolean(data.ok),
    engine: `Codapi Cloud (${sandbox.toUpperCase()} Free Sandbox)`,
    durationMs: data.duration || 0,
    stdout: data.stdout || '',
    stderr: data.stderr || '',
  };
}

export async function runOnlineFree(language, code, stdin = '') {
  if (language === 'sql') {
    return runSqlOffline(code);
  }
  try {
    return await runOnGodbolt(language, code, stdin);
  } catch {
    return await runOnCodapi(language, code);
  }
}

export async function fetchLocalCompilerStatus() {
  if (IS_GITHUB_PAGES_NO_API) return null;
  try {
    const { data } = await api.get('/compiler/status', { timeout: 2500 });
    return data.offlineAvailable || null;
  } catch {
    return null;
  }
}

export async function runCOfflineBrowser(code, stdin = '') {
  const started = performance.now();
  let stdout = '';
  try {
    const exitCode = JSCPP.run(code, stdin || '', {
      stdio: {
        write: (s) => {
          stdout += s;
        },
      },
      maxTimeout: 4000,
    });
    return {
      success: exitCode === 0,
      engine: 'Browser Offline C Interpreter (JSCPP)',
      durationMs: Math.round(performance.now() - started),
      stdout,
      stderr: '',
      exitCode,
    };
  } catch (err) {
    return {
      success: false,
      engine: 'Browser Offline C Interpreter (JSCPP)',
      durationMs: Math.round(performance.now() - started),
      stdout,
      stderr: String(err?.message || err || 'C execution error.'),
      exitCode: 1,
    };
  }
}

export async function executeCode({ language, code, stdin = '', mode = 'auto', localStatus = null }) {
  // SQL runs offline directly inside browser WASM (instant, zero network!)
  if (language === 'sql') {
    if (mode === 'online') {
      try {
        return await runOnCodapi('sql', code);
      } catch {
        return runSqlOffline(code);
      }
    }
    return runSqlOffline(code);
  }

  const canRunLocalBackend = Boolean(localStatus?.[language]?.available) && !IS_GITHUB_PAGES_NO_API;

  if (mode === 'offline') {
    if (canRunLocalBackend) {
      const { data } = await api.post('/compiler/run', { language, code, stdin });
      return data;
    }
    if (language === 'c') {
      return runCOfflineBrowser(code, stdin);
    }
    if (language === 'python') {
      return runPythonWasm(code, stdin);
    }
    throw new Error(
      `Local Java JDK is not reachable on this static host. Switch Execution Mode to "Auto" or "Online Free" to compile via free OpenJDK cloud sandbox.`
    );
  }

  if (mode === 'online') {
    return runOnlineFree(language, code, stdin);
  }

  // Smart Auto Mode: prefer local backend compilers when available -> fallback to free cloud (Godbolt/Codapi) or Pyodide
  if (canRunLocalBackend) {
    try {
      const { data } = await api.post('/compiler/run', { language, code, stdin });
      return data;
    } catch {
      // fall through to online free sandbox
    }
  }
  return runOnlineFree(language, code, stdin);
}
