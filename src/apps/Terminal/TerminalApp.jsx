import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useOS } from '../../context/OSContext';
import { processService } from '../../services/processService';
import { fsService } from '../../services/fsService';
import { systemService } from '../../services/systemService';
import { Terminal as TerminalIcon, RotateCcw, Play } from 'lucide-react';

export const TerminalApp = () => {
  const { openWindow, setTheme } = useOS();
  const [history, setHistory] = useState([
    { text: 'SIS OS Terminal Shell v2.0.0 [x86_64 Host Runtime]', type: 'system' },
    { text: 'Type "help" for built-in commands or "neofetch" for system diagnostics.', type: 'info' },
    { text: '', type: 'space' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [currentDir, setCurrentDir] = useState('/home/user');
  const [isMatrixMode, setIsMatrixMode] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyPointer, setHistoryPointer] = useState(-1);
  const [activeSessionId, setActiveSessionId] = useState(null);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize Working Directory & Electron Shell Session
  useEffect(() => {
    async function initShell() {
      const home = await fsService.getUserHome();
      setCurrentDir(home);

      if (processService.isNative) {
        const res = await processService.startShell({ cwd: home });
        if (res.success) {
          setActiveSessionId(res.sessionId);
          setHistory(prev => [
            ...prev,
            { text: `[Native Terminal Session Connected: ${res.shell}]`, type: 'system' }
          ]);
        }
      }
    }
    initShell();

    // Listen for native shell output
    const unsubData = processService.onShellData((sessionId, data) => {
      setHistory(prev => [...prev, { text: data, type: 'native' }]);
    });

    const unsubExit = processService.onShellExit((sessionId, code) => {
      setHistory(prev => [
        ...prev,
        { text: `\r\n[Process exited with code ${code}]\r\n`, type: 'system' }
      ]);
    });

    return () => {
      unsubData();
      unsubExit();
      if (activeSessionId) {
        processService.killShell(activeSessionId);
      }
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = async (e) => {
    if (e.key === 'Enter') {
      const trimmed = inputVal.trim();
      const rawInput = inputVal;
      setInputVal('');
      setHistoryPointer(-1);

      if (!trimmed) {
        setHistory(prev => [...prev, { text: `user@sis-os:${currentDir}$ `, type: 'prompt' }]);
        return;
      }

      setCommandHistory(prev => [...prev, trimmed]);
      setHistory(prev => [...prev, { text: `user@sis-os:${currentDir}$ ${trimmed}`, type: 'prompt' }]);

      // If native shell is running, write input to shell process
      if (activeSessionId && processService.isNative) {
        await processService.sendShellInput(activeSessionId, rawInput + '\n');
        return;
      }

      // Internal command interpreter fallback
      const parts = trimmed.split(' ');
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);

      switch (cmd) {
        case 'help':
          setHistory(prev => [
            ...prev,
            { text: 'SIS OS Built-in Shell Commands:', type: 'system' },
            { text: '  neofetch       - Display OS logo and system hardware specs', type: 'text' },
            { text: '  sysinfo        - Display detailed host and memory diagnostics', type: 'text' },
            { text: '  ls [path]      - List directory entries', type: 'text' },
            { text: '  cd <path>      - Change current working directory', type: 'text' },
            { text: '  pwd            - Print current directory path', type: 'text' },
            { text: '  cat <file>     - Print file contents to terminal', type: 'text' },
            { text: '  touch <file>   - Create an empty text file', type: 'text' },
            { text: '  mkdir <dir>    - Create a new directory', type: 'text' },
            { text: '  rm <path>      - Remove file or directory', type: 'text' },
            { text: '  ps             - List active system processes', type: 'text' },
            { text: '  kill <pid>     - Terminate process by PID', type: 'text' },
            { text: '  matrix         - Toggle matrix green digital rain overlay', type: 'text' },
            { text: '  open <app>     - Launch app (files, settings, monitor, editor)', type: 'text' },
            { text: '  clear          - Clear terminal screen', type: 'text' }
          ]);
          break;

        case 'clear':
          setHistory([]);
          break;

        case 'pwd':
          setHistory(prev => [...prev, { text: currentDir, type: 'text' }]);
          break;

        case 'neofetch': {
          const sys = await systemService.getSystemInfo();
          setHistory(prev => [
            ...prev,
            { text: `
       .----------------.    OS: ${sys.osName} (${sys.hostPlatform})
      | .--------------. |   Kernel: SIS Core v2.0 (Ring 0)
      | |    _______   | |   Arch: ${sys.hostArch}
      | |   /  ___  |  | |   Uptime: ${Math.round(sys.uptimeSeconds / 60)} minutes
      | |  |  (__\\_|  | |   CPU: ${sys.cpuModel}
      | |   \\____  \\   | |   Cores: ${sys.cpuCores} active cores
      | |   |\\____) |  | |   Memory: ${Math.round(sys.totalMemoryBytes / (1024*1024*1024))} GB Total
      | |   \\______.'  | |   Host: ${sys.hostname}
      | '--------------' |   Shell: ${processService.isNative ? 'Native Host Shell' : 'SIS Virtual Shell'}
       '----------------'    
`, type: 'neofetch' }
          ]);
          break;
        }

        case 'sysinfo': {
          const sys = await systemService.getSystemInfo();
          const mem = await systemService.getMemoryInfo();
          setHistory(prev => [
            ...prev,
            { text: `Host Architecture: ${sys.hostArch}`, type: 'text' },
            { text: `CPU: ${sys.cpuModel} (${sys.cpuCores} Cores)`, type: 'text' },
            { text: `Memory: ${Math.round(mem.usedBytes / (1024*1024))} MB Used / ${Math.round(mem.totalBytes / (1024*1024))} MB Total (${mem.usagePercent}%)`, type: 'text' }
          ]);
          break;
        }

        case 'ls': {
          const target = args[0] ? (args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`) : currentDir;
          const res = await fsService.readDir(target);
          if (res.success && res.entries.length > 0) {
            const formatted = res.entries.map(e => e.isDirectory ? `📁 \x1b[34m${e.name}/\x1b[0m` : `📄 ${e.name}`).join('   ');
            setHistory(prev => [...prev, { text: formatted, type: 'text' }]);
          } else {
            setHistory(prev => [...prev, { text: res.error || '(empty directory)', type: 'muted' }]);
          }
          break;
        }

        case 'cd': {
          if (!args[0] || args[0] === '~') {
            const home = await fsService.getUserHome();
            setCurrentDir(home);
          } else if (args[0] === '..') {
            const parts = currentDir.split(/[/\\]/).filter(Boolean);
            if (parts.length > 1) {
              parts.pop();
              setCurrentDir('/' + parts.join('/'));
            }
          } else {
            const sep = currentDir.includes('\\') ? '\\' : '/';
            const next = args[0].startsWith('/') || args[0].includes(':') ? args[0] : `${currentDir}${sep}${args[0]}`;
            const res = await fsService.readDir(next);
            if (res.success) {
              setCurrentDir(next);
            } else {
              setHistory(prev => [...prev, { text: `cd: no such file or directory: ${args[0]}`, type: 'error' }]);
            }
          }
          break;
        }

        case 'cat': {
          if (!args[0]) {
            setHistory(prev => [...prev, { text: 'cat: missing filename argument', type: 'error' }]);
            break;
          }
          const sep = currentDir.includes('\\') ? '\\' : '/';
          const target = args[0].startsWith('/') || args[0].includes(':') ? args[0] : `${currentDir}${sep}${args[0]}`;
          try {
            const content = await fsService.readFile(target);
            setHistory(prev => [...prev, { text: content, type: 'text' }]);
          } catch (err) {
            setHistory(prev => [...prev, { text: `cat: ${args[0]}: ${err.message}`, type: 'error' }]);
          }
          break;
        }

        case 'ps': {
          const procList = await processService.getProcessList();
          const rows = procList.slice(0, 15).map(p => `PID: ${p.pid}\tCPU: ${p.cpu}\tMEM: ${p.mem}\tNAME: ${p.name}`).join('\n');
          setHistory(prev => [...prev, { text: rows, type: 'text' }]);
          break;
        }

        case 'kill': {
          if (!args[0]) {
            setHistory(prev => [...prev, { text: 'kill: missing PID argument', type: 'error' }]);
            break;
          }
          const pid = parseInt(args[0], 10);
          const res = await processService.killProcess(pid);
          if (res.success) {
            setHistory(prev => [...prev, { text: `Terminated process PID ${pid}`, type: 'system' }]);
          } else {
            setHistory(prev => [...prev, { text: `kill: failed to terminate PID ${pid}: ${res.error}`, type: 'error' }]);
          }
          break;
        }

        case 'matrix':
          setIsMatrixMode(prev => !prev);
          setHistory(prev => [...prev, { text: 'Toggled Matrix green digital rain mode.', type: 'system' }]);
          break;

        case 'open':
          if (args[0]) {
            openWindow(args[0]);
          } else {
            setHistory(prev => [...prev, { text: 'Usage: open <app_name> (e.g. open fileManager, settings, systemMonitor)', type: 'error' }]);
          }
          break;

        default:
          setHistory(prev => [...prev, { text: `command not found: ${cmd}. Type "help" for available commands.`, type: 'error' }]);
          break;
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx = historyPointer === -1 ? commandHistory.length - 1 : Math.max(0, historyPointer - 1);
        setHistoryPointer(nextIdx);
        setInputVal(commandHistory[nextIdx] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyPointer !== -1) {
        const nextIdx = historyPointer + 1;
        if (nextIdx < commandHistory.length) {
          setHistoryPointer(nextIdx);
          setInputVal(commandHistory[nextIdx]);
        } else {
          setHistoryPointer(-1);
          setInputVal('');
        }
      }
    } else if (e.ctrlKey && e.key === 'c') {
      setHistory(prev => [...prev, { text: `^C`, type: 'muted' }]);
      setInputVal('');
    }
  };

  return (
    <div
      className="terminal-container"
      style={{
        background: isMatrixMode ? '#020d06' : '#070a12',
        color: isMatrixMode ? '#00ff66' : '#00ffcc',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        fontFamily: 'var(--font-mono)'
      }}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="terminal-output" style={{ flex: 1, overflowY: 'auto', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
        {history.map((item, idx) => {
          let color = '#00ffcc';
          if (item.type === 'prompt') color = '#00f2fe';
          if (item.type === 'error') color = '#ff5f56';
          if (item.type === 'system') color = '#3b82f6';
          if (item.type === 'neofetch') color = '#10b981';
          if (item.type === 'muted') color = '#64748b';
          if (item.type === 'native') color = '#e2e8f0';

          return (
            <div key={idx} className="terminal-line" style={{ color }}>
              {item.text}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="terminal-prompt" style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <span className="prompt-symbol" style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>
          user@sis-os:{currentDir}$
        </span>
        <input
          ref={inputRef}
          type="text"
          className="terminal-input"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleCommand}
          autoFocus
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#fff',
            fontFamily: 'var(--font-mono)',
            fontSize: '13px'
          }}
        />
      </div>
    </div>
  );
};
