import React, { useState, useRef, useEffect } from 'react';
import { useOS } from '../context/OSContext';

export const TerminalApp = () => {
  const { vfs, setTheme, openWindow } = useOS();
  const [currentDir, setCurrentDir] = useState('/home/user');
  const [history, setHistory] = useState([
    { text: 'SIS OS Shell v1.0.0 (x86_64-web-runtime)', type: 'system' },
    { text: 'Type "help" for available system commands or "neofetch" for specs.', type: 'info' },
    { text: '', type: 'space' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isMatrixMode, setIsMatrixMode] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (e) => {
    if (e.key !== 'Enter') return;

    const trimmed = inputVal.trim();
    if (!trimmed) return;

    // Push prompt line to history
    const promptLine = `user@sis-os:${currentDir}$ ${trimmed}`;
    setHistory(prev => [...prev, { text: promptLine, type: 'prompt' }]);
    setInputVal('');

    const parts = trimmed.split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (cmd) {
      case 'help':
        setHistory(prev => [
          ...prev,
          { text: 'Available SIS Shell Commands:', type: 'system' },
          { text: '  neofetch      - Display OS system information and logo', type: 'text' },
          { text: '  ls [path]     - List directory contents', type: 'text' },
          { text: '  cd <path>     - Change working directory', type: 'text' },
          { text: '  pwd           - Print current working directory', type: 'text' },
          { text: '  cat <file>    - Display file contents', type: 'text' },
          { text: '  touch <file>  - Create a new empty text file', type: 'text' },
          { text: '  mkdir <dir>   - Create a new directory', type: 'text' },
          { text: '  rm <path>     - Remove file or directory', type: 'text' },
          { text: '  echo <text>   - Print text output', type: 'text' },
          { text: '  js <expr>     - Evaluate JavaScript expression', type: 'text' },
          { text: '  matrix        - Toggle Matrix hacker green rain', type: 'text' },
          { text: '  open <app>    - Launch app (editor, calc, paint, snake)', type: 'text' },
          { text: '  clear         - Clear terminal screen', type: 'text' }
        ]);
        break;

      case 'clear':
        setHistory([]);
        break;

      case 'neofetch':
        setHistory(prev => [
          ...prev,
          { text: `
   .----------------.    OS: SIS OS v1.0.0 Web Edition
  | .--------------. |   Kernel: SIS VFS Core 1.0
  | |    _______   | |   Uptime: 100% Stable Browser Session
  | |   /  ___  |  | |   Shell: SIS Shell v1.0
  | |  |  (__\\_|  | |   Resolution: ${window.innerWidth}x${window.innerHeight}
  | |   \\____  \\   | |   Theme: Cyber Glassmorphism
  | |   |\\____) |  | |   CPU: Virtual 8-Core JS Runtime
  | |   \\______.'  | |   Memory: VFS LocalStorage Engine
  | '--------------' |   
   '----------------'    
`, type: 'neofetch' }
        ]);
        break;

      case 'pwd':
        setHistory(prev => [...prev, { text: currentDir, type: 'text' }]);
        break;

      case 'ls': {
        const targetPath = args[0] ? (args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`) : currentDir;
        const list = vfs.readDir(targetPath);
        if (list.length === 0) {
          setHistory(prev => [...prev, { text: '(empty directory)', type: 'muted' }]);
        } else {
          const formatted = list.map(item => item.type === 'dir' ? `📁 ${item.name}/` : `📄 ${item.name}`).join('   ');
          setHistory(prev => [...prev, { text: formatted, type: 'text' }]);
        }
        break;
      }

      case 'cd': {
        if (!args[0] || args[0] === '~') {
          setCurrentDir('/home/user');
        } else if (args[0] === '..') {
          const item = vfs.getItem(currentDir);
          if (item && item.parent) setCurrentDir(item.parent);
        } else {
          const target = args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`;
          const item = vfs.getItem(target);
          if (item && item.type === 'dir') {
            setCurrentDir(target);
          } else {
            setHistory(prev => [...prev, { text: `cd: no such file or directory: ${args[0]}`, type: 'error' }]);
          }
        }
        break;
      }

      case 'cat': {
        if (!args[0]) {
          setHistory(prev => [...prev, { text: 'cat: missing filename', type: 'error' }]);
          break;
        }
        const target = args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`;
        const content = vfs.readFile(target);
        if (content !== null) {
          setHistory(prev => [...prev, { text: content, type: 'text' }]);
        } else {
          setHistory(prev => [...prev, { text: `cat: ${args[0]}: No such file`, type: 'error' }]);
        }
        break;
      }

      case 'touch': {
        if (!args[0]) {
          setHistory(prev => [...prev, { text: 'touch: missing file name', type: 'error' }]);
          break;
        }
        const target = args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`;
        vfs.writeFile(target, '');
        setHistory(prev => [...prev, { text: `Created file ${args[0]}`, type: 'muted' }]);
        break;
      }

      case 'mkdir': {
        if (!args[0]) {
          setHistory(prev => [...prev, { text: 'mkdir: missing directory name', type: 'error' }]);
          break;
        }
        const target = args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`;
        vfs.mkdir(target);
        setHistory(prev => [...prev, { text: `Created directory ${args[0]}`, type: 'muted' }]);
        break;
      }

      case 'rm': {
        if (!args[0]) {
          setHistory(prev => [...prev, { text: 'rm: missing target', type: 'error' }]);
          break;
        }
        const target = args[0].startsWith('/') ? args[0] : `${currentDir}/${args[0]}`;
        const success = vfs.rm(target);
        if (success) {
          setHistory(prev => [...prev, { text: `Removed ${args[0]}`, type: 'muted' }]);
        } else {
          setHistory(prev => [...prev, { text: `rm: cannot remove ${args[0]}`, type: 'error' }]);
        }
        break;
      }

      case 'echo':
        setHistory(prev => [...prev, { text: args.join(' '), type: 'text' }]);
        break;

      case 'js': {
        try {
          const evalResult = String(eval(args.join(' ')));
          setHistory(prev => [...prev, { text: `=> ${evalResult}`, type: 'system' }]);
        } catch (err) {
          setHistory(prev => [...prev, { text: `JS Error: ${err.message}`, type: 'error' }]);
        }
        break;
      }

      case 'matrix':
        setIsMatrixMode(prev => !prev);
        setHistory(prev => [...prev, { text: 'Toggled Matrix rain overlay.', type: 'system' }]);
        break;

      case 'open':
        if (args[0]) {
          openWindow(args[0]);
        } else {
          setHistory(prev => [...prev, { text: 'Usage: open <app_name> (e.g. open calculator)', type: 'error' }]);
        }
        break;

      default:
        setHistory(prev => [...prev, { text: `command not found: ${cmd}. Type "help" for list of commands.`, type: 'error' }]);
        break;
    }
  };

  return (
    <div className="terminal-container" style={{ background: isMatrixMode ? '#020d06' : '#090d16' }}>
      <div className="terminal-output">
        {history.map((item, idx) => {
          let color = '#00ffcc';
          if (item.type === 'prompt') color = '#00f2fe';
          if (item.type === 'error') color = '#ff5f56';
          if (item.type === 'system') color = '#3b82f6';
          if (item.type === 'neofetch') color = '#10b981';
          if (item.type === 'muted') color = '#64748b';

          return (
            <div key={idx} className="terminal-line" style={{ color }}>
              {item.text}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="terminal-prompt">
        <span className="prompt-symbol">user@sis-os:{currentDir}$</span>
        <input
          type="text"
          className="terminal-input"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleCommand}
          autoFocus
        />
      </div>
    </div>
  );
};
