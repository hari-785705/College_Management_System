import React, { useEffect, useState, useRef } from 'react';
import {
  FiPlay, FiRotateCcw, FiCopy, FiDownload, FiTerminal, FiCpu,
  FiCloud, FiWifiOff, FiDatabase, FiCode, FiCheckCircle, FiAlertCircle,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { CODE_PRESETS, LANGUAGES, SQL_TABLES_INFO } from '../../data/compilerPresets';
import { executeCode, fetchLocalCompilerStatus } from '../../services/compilerEngine';
import PageTransition from '../../components/PageTransition';

const STORAGE_KEY = 'nitm_coding_lab_drafts_v1';

export default function CodingLabPage({ embedded = false }) {
  const [language, setLanguage] = useState('c');
  const [mode, setMode] = useState('auto'); // 'auto' | 'offline' | 'online'
  const [localStatus, setLocalStatus] = useState(null);
  const [drafts, setDrafts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        c: saved.c ?? CODE_PRESETS.c[0].code,
        java: saved.java ?? CODE_PRESETS.java[0].code,
        python: saved.python ?? CODE_PRESETS.python[0].code,
        sql: saved.sql ?? CODE_PRESETS.sql[0].code,
      };
    } catch {
      return {
        c: CODE_PRESETS.c[0].code,
        java: CODE_PRESETS.java[0].code,
        python: CODE_PRESETS.python[0].code,
        sql: CODE_PRESETS.sql[0].code,
      };
    }
  });
  const [stdin, setStdin] = useState(CODE_PRESETS.c[0].stdin || '');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [outputTab, setOutputTab] = useState('output'); // 'output' | 'errors' | 'schema'
  const [fontSize, setFontSize] = useState(14);
  const editorRef = useRef(null);

  useEffect(() => {
    fetchLocalCompilerStatus().then((st) => setLocalStatus(st));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // ignore storage quota
    }
  }, [drafts]);

  const code = drafts[language] || '';
  const langMeta = LANGUAGES.find((l) => l.id === language);
  const presets = CODE_PRESETS[language] || [];
  const lineCount = code.split('\n').length;

  const setCode = (next) => {
    setDrafts((prev) => ({ ...prev, [language]: next }));
  };

  const handleSelectLanguage = (id) => {
    setLanguage(id);
    setResult(null);
    setOutputTab(id === 'sql' ? 'output' : 'output');
    setStdin(CODE_PRESETS[id]?.[0]?.stdin || '');
  };

  const handleSelectPreset = (preset) => {
    setCode(preset.code);
    setStdin(preset.stdin || '');
    setResult(null);
    toast.info(`Loaded preset: ${preset.title}`);
  };

  const handleReset = () => {
    const def = presets[0];
    if (def) {
      setCode(def.code);
      setStdin(def.stdin || '');
      setResult(null);
      toast.info('Reset to starter template.');
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard!');
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = language === 'java' ? 'Main.java' : `program.${langMeta.ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRun = async () => {
    if (!code.trim()) return toast.error('Please write some code first.');
    setRunning(true);
    setResult(null);
    try {
      const res = await executeCode({ language, code, stdin, mode, localStatus });
      setResult(res);
      if (!res.success && res.stderr) {
        setOutputTab(res.stdout ? 'output' : 'errors');
      } else {
        setOutputTab('output');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Execution failed.';
      setResult({ success: false, engine: 'Error', stdout: '', stderr: msg, durationMs: 0 });
      setOutputTab('errors');
      toast.error(msg);
    } finally {
      setRunning(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = editorRef.current;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.substring(0, start) + '    ' + code.substring(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4;
      });
    }
  };

  const isLocalReady = Boolean(localStatus?.[language]?.available) || language === 'sql';

  return (
    <PageTransition>
      {!embedded && (
        <section className="bg-brand-gradient text-white py-12 px-4">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-300">
                <FiCode /> Free Multi-Language Compiler & SQL Sandbox
              </span>
              <h1 className="mt-2 text-3xl sm:text-4xl font-display font-extrabold">
                Nexora Smart Coding Lab
              </h1>
              <p className="mt-1.5 text-sm text-sky-100/85 max-w-2xl">
                Write, compile, and run <strong>C</strong>, <strong>Java</strong>, <strong>Python</strong>, and <strong>SQL</strong> for free — using local/WASM offline compilers or free cloud sandboxes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 backdrop-blur">
                SQL: 100% Offline SQLite WASM
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 backdrop-blur">
                {localStatus ? 'Local Compilers Detected' : 'Cloud Sandbox + WASM Active'}
              </span>
            </div>
          </div>
        </section>
      )}

      <div className={`${embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'} space-y-5`}>
        {/* Top Controls Bar */}
        <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-3">
          {/* Language Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                onClick={() => handleSelectLanguage(l.id)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
                  language === l.id
                    ? 'btn-primary shadow-md'
                    : 'bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                }`}
              >
                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-black/15 dark:bg-white/15">{l.badge}</span>
                {l.label}
              </button>
            ))}
          </div>

          {/* Engine Mode + Run Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-navy-800 text-xs font-semibold">
              {[
                ['auto', 'Auto', FiCpu],
                ['offline', 'Offline', FiWifiOff],
                ['online', 'Online Free', FiCloud],
              ].map(([id, lbl, Icon]) => (
                <button
                  key={id}
                  onClick={() => setMode(id)}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition ${
                    mode === id
                      ? 'bg-white dark:bg-navy-950 text-brand-purple dark:text-sky-300 shadow'
                      : 'text-slate-500 hover:text-navy-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {lbl}
                </button>
              ))}
            </div>

            <button onClick={handleRun} disabled={running} className="btn-primary px-6 py-2.5">
              <FiPlay className="w-4 h-4" />
              {running ? 'Running...' : 'Run Code (Ctrl+Enter)'}
            </button>
          </div>
        </div>

        {/* Presets & Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Examples:</span>
            {presets.map((p) => (
              <button
                key={p.title}
                onClick={() => handleSelectPreset(p)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-navy-900 border border-slate-200 dark:border-white/10 hover:border-brand-purple transition"
              >
                {p.title}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className={`badge ${isLocalReady ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'}`}>
              {language === 'sql'
                ? 'Offline SQLite WASM Ready'
                : localStatus?.[language]?.available
                  ? `Offline Ready: ${localStatus[language].version}`
                  : 'Online Cloud (Free) Ready'}
            </span>
            <button onClick={() => setFontSize((f) => (f >= 18 ? 12 : f + 2))} className="btn-secondary py-1.5 px-2.5 text-xs">{fontSize}px</button>
            <button onClick={handleCopy} title="Copy code" className="btn-secondary py-1.5 px-2.5 text-xs"><FiCopy /></button>
            <button onClick={handleDownload} title="Download source" className="btn-secondary py-1.5 px-2.5 text-xs"><FiDownload /></button>
            <button onClick={handleReset} title="Reset starter template" className="btn-secondary py-1.5 px-2.5 text-xs"><FiRotateCcw /></button>
          </div>
        </div>

        {/* Main IDE Split Grid */}
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Code Editor */}
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-800 bg-[#0B1221] text-slate-100 shadow-2xl flex flex-col">
            <div className="px-4 py-2.5 bg-[#111A2E] border-b border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono font-semibold text-sky-300">
                {language === 'java' ? 'Main.java' : `main.${langMeta.ext}`} • {langMeta.compilerLabel}
              </span>
              <span>{lineCount} lines • Auto-saved locally</span>
            </div>

            <div className="flex flex-1 min-h-[420px] max-h-[560px] overflow-auto">
              <div className="py-4 px-3 text-right select-none font-mono text-slate-600 bg-[#080E1A] border-r border-white/5" style={{ fontSize }}>
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i} className="leading-6">{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={editorRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                className="flex-1 p-4 bg-transparent text-slate-100 font-mono leading-6 resize-none focus:outline-none whitespace-pre overflow-x-auto"
                style={{ fontSize }}
              />
            </div>

            {language !== 'sql' && (
              <div className="border-t border-white/10 bg-[#0F172A] p-3">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Standard Input (stdin)
                </label>
                <textarea
                  rows={2}
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Enter program inputs separated by spaces or new lines..."
                  className="w-full rounded-xl bg-[#070B14] border border-white/10 px-3 py-2 text-xs font-mono text-sky-200 focus:outline-none focus:border-brand-purple"
                />
              </div>
            )}
          </div>

          {/* Output & Schema Console */}
          <div className="lg:col-span-5 glass-card flex flex-col overflow-hidden min-h-[480px]">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-navy-800/60">
              <div className="flex gap-1.5">
                <button onClick={() => setOutputTab('output')} className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${outputTab === 'output' ? 'bg-navy-900 text-white dark:bg-brand-purple' : 'text-slate-500'}`}>
                  <FiTerminal /> Output
                </button>
                <button onClick={() => setOutputTab('errors')} className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${outputTab === 'errors' ? 'bg-rose-600 text-white' : 'text-slate-500'}`}>
                  <FiAlertCircle /> Errors {result?.stderr ? '(1)' : ''}
                </button>
                {language === 'sql' && (
                  <button onClick={() => setOutputTab('schema')} className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${outputTab === 'schema' ? 'bg-brand-blue text-white' : 'text-slate-500'}`}>
                    <FiDatabase /> Practice Schema
                  </button>
                )}
              </div>

              {result && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span className={`badge ${result.success ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'}`}>
                    {result.success ? <FiCheckCircle /> : <FiAlertCircle />} {result.success ? 'Success' : 'Error'}
                  </span>
                  <span className="text-slate-500 font-mono">{result.durationMs}ms</span>
                </div>
              )}
            </div>

            {result?.engine && (
              <div className="px-4 py-1.5 text-[11px] bg-slate-100/80 dark:bg-navy-950/60 border-b border-slate-200 dark:border-white/5 text-slate-500 flex justify-between">
                <span>Engine: <strong className="text-navy-900 dark:text-sky-300">{result.engine}</strong></span>
                {result.exitCode !== undefined && <span>Exit Code: {result.exitCode}</span>}
              </div>
            )}

            <div className="flex-1 p-4 overflow-auto">
              {outputTab === 'schema' && language === 'sql' ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">Pre-seeded offline SQLite tables reset cleanly on every query run:</p>
                  {SQL_TABLES_INFO.map((t) => (
                    <div key={t.name} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/80 border border-slate-200 dark:border-white/10">
                      <p className="font-mono text-xs font-bold text-brand-purple dark:text-sky-300">{t.name}</p>
                      <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300 mt-1">{t.cols}</p>
                    </div>
                  ))}
                </div>
              ) : running ? (
                <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400">
                  <div className="w-8 h-8 rounded-full border-4 border-brand-purple border-t-transparent animate-spin" />
                  <p className="text-xs font-semibold">Compiling & executing {langMeta.label}...</p>
                </div>
              ) : !result ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6">
                  <FiTerminal className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">Ready to Execute</p>
                  <p className="text-xs mt-1 max-w-xs">Click <strong>Run Code</strong> or press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-800">Ctrl+Enter</kbd> to see real compiled output.</p>
                </div>
              ) : outputTab === 'errors' ? (
                <div className="space-y-3">
                  <pre className="font-mono text-xs text-rose-600 dark:text-rose-300 whitespace-pre-wrap break-words">
                    {result.stderr || 'No errors or warnings.'}
                  </pre>
                  {!result.success && mode === 'offline' && (language === 'c' || language === 'java') && (
                    <button
                      onClick={() => { setMode('online'); toast.info('Switched to Online Free Cloud Engine. Click Run Code!'); }}
                      className="btn-primary text-xs py-2"
                    >
                      <FiCloud /> Switch to Online Free Cloud Compiler
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {result.sqlTables?.length > 0 && result.sqlTables.map((tbl, ti) => (
                    <div key={ti} className="table-shell">
                      <table className="erp-table text-xs">
                        <thead>
                          <tr>{tbl.columns.map((c) => <th key={c}>{c}</th>)}</tr>
                        </thead>
                        <tbody>
                          {tbl.values.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((val, ci) => <td key={ci} className="font-mono">{val === null ? 'NULL' : String(val)}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                  {result.stdout && (
                    <pre className="font-mono text-xs sm:text-sm text-navy-900 dark:text-emerald-300 whitespace-pre-wrap break-words leading-relaxed">
                      {result.stdout}
                    </pre>
                  )}
                  {!result.stdout && (!result.sqlTables || result.sqlTables.length === 0) && !result.stderr && (
                    <p className="text-xs text-slate-400 italic">(Program exited with no standard output)</p>
                  )}
                  {result.stderr && (
                    <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20">
                      <p className="text-[11px] font-bold text-rose-600 dark:text-rose-300 mb-1">stderr / Compiler Output</p>
                      <pre className="font-mono text-xs text-rose-700 dark:text-rose-200 whitespace-pre-wrap">{result.stderr}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
