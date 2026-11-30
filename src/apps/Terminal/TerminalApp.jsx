import React, { useState, useEffect, useRef } from 'react';
import { processService } from '../../services/processService.js';
import { fsService } from '../../services/fsService.js';
import { systemService } from '../../services/systemService.js';
import { virtualProcessService } from '../../services/virtualProcessService.js';
import { virtualDiskService } from '../../services/virtualDiskService.js';
import { appStoreService } from '../../services/appStoreService.js';
import { snapshotService } from '../../services/snapshotService.js';
import { virtualNetworkService } from '../../services/virtualNetworkService.js';
import { soundThemeService } from '../../services/soundThemeService.js';
import { cronService } from '../../services/cronService.js';
import { logger } from '../../services/logger.js';
import { environmentService } from '../../services/environmentService.js';
import { shellInterpreterService } from '../../services/shellInterpreterService.js';
import { deviceManagerService } from '../../services/deviceManagerService.js';
import { archiveService } from '../../services/archiveService.js';
import { userService } from '../../services/userService.js';
import { packageManagerService } from '../../services/packageManagerService.js';
import { firewallService } from '../../services/firewallService.js';
import { containerService } from '../../services/containerService.js';
import { clipboardService } from '../../services/clipboardService.js';
import { systemdService } from '../../services/systemdService.js';
import { keychainService } from '../../services/keychainService.js';
import { workflowService } from '../../services/workflowService.js';
import { certService } from '../../services/certService.js';
import { telemetryService } from '../../services/telemetryService.js';
import { antivirusService } from '../../services/antivirusService.js';
import { agiService } from '../../services/agiService.js';
import { Terminal as TermIcon, Plus, X, CornerDownLeft } from 'lucide-react';

const INITIAL_WELCOME = [
  '╔═══════════════════════════════════════════════════════════════════╗',
  '║                  SIS OS PRODUCTION TERMINAL CORE                  ║',
  '║         Connected to Protected Kernel Execution Subsystem         ║',
  '╚═══════════════════════════════════════════════════════════════════╝',
  'Type "help" to view built-in commands or execute system binaries.',
  ''
];

export const TerminalApp = () => {
  const [tabs, setTabs] = useState([
    {
      id: 'tab_1',
      title: 'Terminal 1',
      cwd: '/home/user',
      history: [],
      historyIndex: -1,
      lines: [...INITIAL_WELCOME]
    }
  ]);
  const [activeTabId, setActiveTabId] = useState('tab_1');
  const [inputVal, setInputVal] = useState('');
  const [currentUser, setCurrentUser] = useState(() => userService.getCurrentUser());
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    async function loadHome() {
      const home = await fsService.getHomeDirectory();
      setTabs(prev => prev.map((t, idx) => idx === 0 ? { ...t, cwd: home } : t));
    }
    loadHome();

    const unsub = userService.subscribe((_, active) => {
      setCurrentUser(active);
    });
    return unsub;
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTab?.lines]);

  const addLinesToActiveTab = (newLines) => {
    setTabs(prev => prev.map(t => {
      if (t.id !== activeTabId) return t;
      return {
        ...t,
        lines: [...t.lines, ...(Array.isArray(newLines) ? newLines : [newLines])]
      };
    }));
  };

  const handleCommand = async (rawCmd) => {
    const rawTrimmed = rawCmd.trim();
    const uname = currentUser?.username || 'user';
    if (!rawTrimmed) {
      setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, lines: [...t.lines, `${uname}@SIS-OS:${activeTab.cwd}$ `] } : t));
      return;
    }

    const promptLine = `${uname}@SIS-OS:${activeTab.cwd}$ ${rawTrimmed}`;
    // Save to history
    setTabs(prev => prev.map(t => {
      if (t.id !== activeTabId) return t;
      return {
        ...t,
        history: [...t.history, rawTrimmed],
        historyIndex: t.history.length + 1,
        lines: [...t.lines, promptLine]
      };
    }));

    // Variable expansion
    const cmd = environmentService.expand(rawTrimmed);

    // Parse redirection and pipes
    const { command: baseCmd, redirection } = shellInterpreterService.parseRedirection(cmd);
    const pipeSegments = shellInterpreterService.parsePipes(baseCmd);
    const mainCommand = pipeSegments[0] || '';
    const pipeFilters = pipeSegments.slice(1);

    const hasPipelineOrRedir = pipeFilters.length > 0 || Boolean(redirection);
    const capturedOutput = [];

    // Shadow output appender for redirection and pipeline buffering
    const addLinesToActiveTab = (newLines) => {
      if (hasPipelineOrRedir) {
        if (Array.isArray(newLines)) capturedOutput.push(...newLines);
        else if (newLines) capturedOutput.push(String(newLines));
      } else {
        setTabs(prev => prev.map(t => {
          if (t.id !== activeTabId) return t;
          return {
            ...t,
            lines: [...t.lines, ...(Array.isArray(newLines) ? newLines : [newLines])]
          };
        }));
      }
    };

    const parts = mainCommand.split(/\s+/);
    const root = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    // Built-in Terminal Commands
    switch (root) {
      case 'clear':
      case 'cls':
        setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, lines: [] } : t));
        break;

      case 'help':
        addLinesToActiveTab([
          'Available Shell Commands:',
          '  help               Show this command directory',
          '  clear / cls        Clear the terminal screen',
          '  pwd                Print current working directory',
          '  ls / dir           List directory entries',
          '  cd <path>          Change current directory',
          '  cat <file>         Print file contents',
          '  mkdir <dir>        Create new directory',
          '  touch <file>       Create new empty document',
          '  rm <target>        Remove file or directory',
          '  ps / top           List active system and virtual processes',
          '  kill <pid>         Terminate virtual process by PID',
          '  pkg list           List store packages',
          '  pkg install <id>   Install application package',
          '  pkg remove <id>    Uninstall application package',
          '  vdisk list         List virtual disk volumes',
          '  vdisk create <l>   Create new virtual disk image',
          '  vdisk mount <id>   Attach virtual volume to filesystem',
          '  vdisk unmount <id> Dismount virtual volume',
          '  backup list        List point-in-time system snapshots',
          '  backup create [n]  Create system recovery snapshot',
          '  ping <host>        Send ICMP echo request packets to host',
          '  nslookup <host>    Query internal DNS resolver for A-record',
          '  ifconfig           Display network adapter IP and statistics',
          '  sound theme [id]   Inspect or switch synthesized audio theme',
          '  crontab <list|run> Manage background scheduled cron daemons',
          '  journalctl [count] Query structured OS journal event stream',
          '  export <KEY=VAL>   Set environment variable or print all',
          '  env / printenv     Print all active environment variables',
          '  unset <KEY>        Remove an environment variable',
          '  sh <script.sh>     Execute multi-line virtual shell script',
          '  lspci / lsusb      Enumerate PCIe and USB hardware controllers',
          '  acpi               Show battery state, thermal and power plan',
          '  tar -c|-x|-t       Archive, extract, or list files (.tar/.sfs)',
          '  zip / unzip        Create or extract virtual archive files',
          '  | (grep, wc, head) Pipe stdout stream to filter command',
          '  > / >> <file>      Redirect command output to file',
          '  neofetch / sysinfo Display system specifications banner',
          '  echo <text>        Echo text output',
          '  whoami / id        Print active user, UID, GID, and groups',
          '  su [username]      Switch virtual user account session',
          '  sudo <cmd...>      Execute shell command with root privilege',
          '  useradd / userdel  Manage user accounts (requires admin/sudo)',
          '  passwd [user]      Update user account password',
          '  spm / apt          Package manager (install, remove, update, verify)',
          '  ufw / iptables     Firewall manager (status, enable, allow, deny, test)',
          '  docker / podman    Container runtime (ps, images, pull, run, stop, exec)',
          '  pbcopy / pbpaste   Copy or paste text with OS clipboard history',
          '  systemctl          Manage systemd units (list, start, stop, status)',
          '  vault              Keychain secrets manager (list, get, set, lock, unlock)',
          '  workflow           Run or list OS automation workflows',
          '  openssl            CA & TLS certificates (list, issue, verify, revoke)',
          '  sysdiag            Aggregate health telemetry and export diagnostics',
          '  avscan             Antivirus & XProtect scanner (status, quick, full, file)',
          '  agi <prompt>       Invoke SIS AGI Core autonomous assistant',
          '  uptime             Print system uptime'
        ]);
        break;

      case 'pwd':
        addLinesToActiveTab(activeTab.cwd);
        break;

      case 'whoami': {
        const cur = userService.getCurrentUser();
        addLinesToActiveTab(cur ? cur.username : 'user');
        break;
      }

      case 'id': {
        const cur = userService.getCurrentUser();
        if (cur) {
          addLinesToActiveTab(`uid=${cur.uid}(${cur.username}) gid=${cur.gid}(${cur.username}) groups=${cur.groups.join(',')}`);
        } else {
          addLinesToActiveTab('uid=1000(user) gid=1000(user) groups=users,wheel,sudo');
        }
        break;
      }

      case 'uptime': {
        const info = await systemService.getSystemInfo();
        const mins = Math.floor((info.uptime || 120) / 60);
        addLinesToActiveTab(`Uptime: ${Math.floor(mins / 60)}h ${mins % 60}m`);
        break;
      }

      case 'cd': {
        const target = args[0] || await fsService.getHomeDirectory();
        const sep = activeTab.cwd.includes('\\') ? '\\' : '/';
        const resolved = target.startsWith('/') || target.includes(':') 
          ? target 
          : `${activeTab.cwd}${sep}${target}`;

        const res = await fsService.readDirectory(resolved);
        if (res.success) {
          setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, cwd: res.path } : t));
        } else {
          addLinesToActiveTab(`cd: no such file or directory: ${target}`);
        }
        break;
      }

      case 'ls':
      case 'dir': {
        const res = await fsService.readDirectory(activeTab.cwd);
        if (res.success) {
          const list = res.entries.map(e => 
            `${e.isDirectory ? '[DIR] ' : '      '} ${e.name.padEnd(28)} ${e.size ? `${e.size} B` : ''}`
          );
          addLinesToActiveTab(list.length > 0 ? list : ['(empty directory)']);
        } else {
          addLinesToActiveTab(`ls: error reading directory: ${res.error}`);
        }
        break;
      }

      case 'cat': {
        if (!args[0]) {
          addLinesToActiveTab('Usage: cat <filename>');
          break;
        }
        const sep = activeTab.cwd.includes('\\') ? '\\' : '/';
        const target = args[0].startsWith('/') || args[0].includes(':') ? args[0] : `${activeTab.cwd}${sep}${args[0]}`;
        try {
          const content = await fsService.readFile(target);
          addLinesToActiveTab(content.split('\n'));
        } catch (err) {
          addLinesToActiveTab(`cat: ${err.message}`);
        }
        break;
      }

      case 'mkdir': {
        if (!args[0]) {
          addLinesToActiveTab('Usage: mkdir <directory_name>');
          break;
        }
        const sep = activeTab.cwd.includes('\\') ? '\\' : '/';
        const target = `${activeTab.cwd}${sep}${args[0]}`;
        try {
          await fsService.createDirectory(target);
          addLinesToActiveTab(`Directory created: ${args[0]}`);
        } catch (err) {
          addLinesToActiveTab(`mkdir: ${err.message}`);
        }
        break;
      }

      case 'touch': {
        if (!args[0]) {
          addLinesToActiveTab('Usage: touch <filename>');
          break;
        }
        const sep = activeTab.cwd.includes('\\') ? '\\' : '/';
        const target = `${activeTab.cwd}${sep}${args[0]}`;
        try {
          await fsService.writeFile(target, '');
          addLinesToActiveTab(`File created: ${args[0]}`);
        } catch (err) {
          addLinesToActiveTab(`touch: ${err.message}`);
        }
        break;
      }

      case 'rm': {
        if (!args[0]) {
          addLinesToActiveTab('Usage: rm <target>');
          break;
        }
        const sep = activeTab.cwd.includes('\\') ? '\\' : '/';
        const target = `${activeTab.cwd}${sep}${args[0]}`;
        try {
          await fsService.delete(target, true);
          addLinesToActiveTab(`Removed: ${args[0]}`);
        } catch (err) {
          addLinesToActiveTab(`rm: ${err.message}`);
        }
        break;
      }

      case 'ps': {
        const list = await processService.list();
        const output = [
          'PID     IMAGE NAME                   MEM       CPU',
          '──────────────────────────────────────────────────────────'
        ];
        list.slice(0, 15).forEach(p => {
          output.push(`${String(p.pid).padEnd(8)}${p.name.padEnd(28)}${(p.mem || p.memory || '').padEnd(10)}${p.cpu || ''}`);
        });
        addLinesToActiveTab(output);
        break;
      }

      case 'neofetch':
      case 'sysinfo': {
        const info = await systemService.getSystemInfo();
        addLinesToActiveTab([
          '   ███████╗██╗███████╗     OS: SIS OS 2.0.0 Pro (x86_64)',
          '   ██╔════╝██║██╔════╝     Host: ' + (info.hostname || 'sis-workstation'),
          '   ███████╗██║███████╗     Kernel: SIS Microkernel Protected Mode',
          '   ╚════██║██║╚════██║     Uptime: ' + Math.floor((info.uptime || 0) / 60) + ' mins',
          '   ███████║██║███████║     Shell: SIS Interactive Posix Shell',
          '   ╚══════╝╚═╝╚══════╝     CPU: ' + (info.cpuModel || 'Multi-Core CPU'),
          '                           Memory: ' + Math.round((info.memoryTotal || 8589934592) / (1024 * 1024 * 1024)) + ' GB'
        ]);
        break;
      }

      case 'top': {
        const vProcs = virtualProcessService.listProcesses();
        const output = [
          'PID     NAME                 STATE      CPU%   MEM (MB) PRIORITY',
          '─────────────────────────────────────────────────────────────────'
        ];
        vProcs.forEach(p => {
          output.push(`${String(p.pid).padEnd(8)}${p.name.padEnd(21)}${p.state.padEnd(11)}${String(p.cpuUsage).padEnd(7)}${String(p.memoryUsed).padEnd(9)}${p.priority}`);
        });
        addLinesToActiveTab(output);
        break;
      }

      case 'kill': {
        if (!args[0]) {
          addLinesToActiveTab('Usage: kill <pid>');
          break;
        }
        try {
          virtualProcessService.kill(args[0]);
          addLinesToActiveTab(`Process ${args[0]} terminated.`);
        } catch (err) {
          addLinesToActiveTab(`kill: ${err.message}`);
        }
        break;
      }

      case 'pkg': {
        const sub = args[0];
        if (sub === 'list') {
          const pkgs = appStoreService.getCatalog();
          const lines = ['AVAILABLE OS PACKAGES:', '──────────────────────────────────────────────────────────'];
          pkgs.forEach(p => {
            lines.push(`• ${p.id.padEnd(16)} v${p.version.padEnd(8)} [${p.isInstalled ? 'INSTALLED' : 'AVAILABLE'}] - ${p.name}`);
          });
          addLinesToActiveTab(lines);
        } else if (sub === 'install' && args[1]) {
          addLinesToActiveTab(`Installing package ${args[1]}...`);
          try {
            await appStoreService.installApp(args[1]);
            addLinesToActiveTab(`Package "${args[1]}" installed successfully.`);
          } catch (err) {
            addLinesToActiveTab(`pkg: ${err.message}`);
          }
        } else if (sub === 'remove' && args[1]) {
          try {
            await appStoreService.uninstallApp(args[1]);
            addLinesToActiveTab(`Package "${args[1]}" uninstalled.`);
          } catch (err) {
            addLinesToActiveTab(`pkg: ${err.message}`);
          }
        } else {
          addLinesToActiveTab('Usage: pkg <list | install <id> | remove <id>>');
        }
        break;
      }

      case 'vdisk': {
        const sub = args[0];
        if (sub === 'list') {
          const disks = virtualDiskService.getDisks();
          const lines = ['MOUNTED VIRTUAL DISKS:', '──────────────────────────────────────────────────────────'];
          disks.forEach(d => {
            lines.push(`${d.id.padEnd(14)} ${d.mountPoint.padEnd(16)} [${d.status.toUpperCase()}] ${d.label} (${Math.round(d.capacityBytes / (1024 * 1024))}MB)`);
          });
          addLinesToActiveTab(lines);
        } else if (sub === 'create' && args[1]) {
          const size = parseInt(args[2], 10) || 50;
          try {
            const disk = await virtualDiskService.createVirtualDisk(args[1], size);
            addLinesToActiveTab(`Virtual disk created: ${disk.id} (${disk.label}) size ${size}MB`);
          } catch (err) {
            addLinesToActiveTab(`vdisk: ${err.message}`);
          }
        } else if (sub === 'mount' && args[1]) {
          try {
            const disk = await virtualDiskService.mount(args[1]);
            addLinesToActiveTab(`Volume mounted at ${disk.mountPoint}`);
          } catch (err) {
            addLinesToActiveTab(`vdisk: ${err.message}`);
          }
        } else if (sub === 'unmount' && args[1]) {
          try {
            await virtualDiskService.unmount(args[1]);
            addLinesToActiveTab(`Volume ${args[1]} unmounted.`);
          } catch (err) {
            addLinesToActiveTab(`vdisk: ${err.message}`);
          }
        } else {
          addLinesToActiveTab('Usage: vdisk <list | create <label> [sizeMB] | mount <id> | unmount <id>>');
        }
        break;
      }

      case 'backup': {
        const sub = args[0];
        if (sub === 'list') {
          const snaps = snapshotService.listSnapshots();
          const lines = ['SYSTEM RECOVERY SNAPSHOTS:', '──────────────────────────────────────────────────────────'];
          snaps.forEach(s => {
            lines.push(`${s.id.padEnd(16)} ${new Date(s.createdAt).toLocaleDateString()} - ${s.name}`);
          });
          addLinesToActiveTab(lines);
        } else if (sub === 'create') {
          const name = args.slice(1).join(' ') || 'CLI Backup';
          addLinesToActiveTab(`Archiving system snapshot "${name}"...`);
          try {
            const s = await snapshotService.createSnapshot(name, 'CLI backup trigger');
            addLinesToActiveTab(`Snapshot created: ${s.id}`);
          } catch (err) {
            addLinesToActiveTab(`backup: ${err.message}`);
          }
        } else {
          addLinesToActiveTab('Usage: backup <list | create [name]>');
        }
        break;
      }

      case 'ping': {
        const target = args[0];
        if (!target) {
          addLinesToActiveTab('Usage: ping <hostname | ip_address> [count]');
          break;
        }
        const count = parseInt(args[1], 10) || 4;
        addLinesToActiveTab(`PING ${target} (56 data bytes):`);
        try {
          const report = await virtualNetworkService.ping(target, count);
          const out = report.pings.map(p => 
            p.timeMs ? `64 bytes from ${p.ip}: icmp_seq=${p.seq} ttl=${p.ttl} time=${p.timeMs} ms` : `Request timeout for icmp_seq ${p.seq}`
          );
          out.push(`--- ${target} ping statistics ---`);
          out.push(`${report.sent} packets transmitted, ${report.received} received, ${report.packetLossPercent}% packet loss`);
          if (report.avgLatencyMs) {
            out.push(`round-trip avg = ${report.avgLatencyMs} ms`);
          }
          addLinesToActiveTab(out);
        } catch (err) {
          addLinesToActiveTab(`ping: ${err.message}`);
        }
        break;
      }

      case 'nslookup':
      case 'dig': {
        const host = args[0];
        if (!host) {
          addLinesToActiveTab('Usage: nslookup <hostname>');
          break;
        }
        const ip = virtualNetworkService.resolveDns(host);
        addLinesToActiveTab([
          `Server:   sis-dns.internal`,
          `Address:  10.0.0.1#53`,
          '',
          `Name:     ${host}`,
          `Address:  ${ip || 'Non-existent domain (NXDOMAIN)'}`
        ]);
        break;
      }

      case 'ifconfig':
      case 'ip': {
        const ifaces = virtualNetworkService.getInterfaces();
        const lines = [];
        ifaces.forEach(i => {
          lines.push(`${i.name}: flags=${i.status.toUpperCase()} mtu ${i.mtu}`);
          lines.push(`        inet ${i.ip} netmask ${i.netmask}${i.gateway ? ` broadcast ${i.gateway}` : ''}`);
          lines.push(`        ether ${i.mac} (Virtual ${i.type})`);
          lines.push(`        RX packets ${i.rxPackets} bytes ${i.rxBytes} (${(i.rxBytes / (1024 * 1024)).toFixed(1)} MB)`);
          lines.push(`        TX packets ${i.txPackets} bytes ${i.txBytes} (${(i.txBytes / (1024 * 1024)).toFixed(1)} MB)`);
          lines.push('');
        });
        addLinesToActiveTab(lines);
        break;
      }

      case 'sound': {
        const sub = args[0];
        if (sub === 'theme') {
          const targetTheme = args[1];
          if (!targetTheme) {
            const current = soundThemeService.getCurrentTheme();
            const all = soundThemeService.getAvailableThemes();
            const lines = [`Current Sound Theme: ${current.name} (${current.id})`, 'Available Themes:'];
            all.forEach(t => lines.push(`  - ${t.id.padEnd(12)}: ${t.name} [${t.waveform}]`));
            addLinesToActiveTab(lines);
          } else {
            try {
              const th = soundThemeService.setTheme(targetTheme);
              soundThemeService.playThemedSuccess();
              addLinesToActiveTab(`Sound theme switched to: ${th.name}`);
            } catch (err) {
              addLinesToActiveTab(`sound: ${err.message}`);
            }
          }
        } else {
          addLinesToActiveTab('Usage: sound theme [classic | cyberpunk | retro8bit | minimalist]');
        }
        break;
      }

      case 'crontab': {
        const sub = args[0];
        if (sub === 'list' || !sub) {
          const jobs = cronService.getJobs();
          const lines = ['VIRTUAL CRON SCHEDULED DAEMONS:', '──────────────────────────────────────────────────────────'];
          jobs.forEach(j => {
            const status = j.enabled ? '[ENABLED]' : '[PAUSED]';
            lines.push(`${j.id.padEnd(24)} ${status.padEnd(10)} every ${String(j.intervalSec).padEnd(3)}s  runs:${String(j.runCount).padEnd(4)} last:${j.lastResult}`);
          });
          addLinesToActiveTab(lines);
        } else if (sub === 'run') {
          const id = args[1];
          if (!id) {
            addLinesToActiveTab('Usage: crontab run <job_id>');
            break;
          }
          try {
            addLinesToActiveTab(`Executing task "${id}"...`);
            const res = await cronService.triggerJob(id);
            addLinesToActiveTab(`Job ${res.jobName}: ${res.status} (${res.durationMs}ms)`);
          } catch (err) {
            addLinesToActiveTab(`crontab: ${err.message}`);
          }
        } else if (sub === 'toggle') {
          const id = args[1];
          if (!id) {
            addLinesToActiveTab('Usage: crontab toggle <job_id>');
            break;
          }
          try {
            const state = cronService.toggleJob(id);
            addLinesToActiveTab(`Job ${id} is now ${state ? 'ENABLED' : 'PAUSED'}.`);
          } catch (err) {
            addLinesToActiveTab(`crontab: ${err.message}`);
          }
        } else {
          addLinesToActiveTab('Usage: crontab <list | run <id> | toggle <id>>');
        }
        break;
      }

      case 'journalctl':
      case 'dmesg': {
        const allLogs = logger.getLogs();
        const count = parseInt(args[0], 10) || 15;
        const recent = allLogs.slice(-count);
        const lines = [`-- Logs begin at boot -- showing last ${recent.length} entries`];
        recent.forEach(l => {
          lines.push(`${new Date(l.timestamp).toLocaleTimeString()} [${l.level.padEnd(5)}] ${l.message}`);
        });
        addLinesToActiveTab(lines);
        break;
      }

      case 'echo':
        addLinesToActiveTab(args.join(' '));
        break;

      case 'export': {
        if (!args[0]) {
          const all = environmentService.getAll();
          const lines = Object.entries(all).map(([k, v]) => `declare -x ${k}="${v}"`);
          addLinesToActiveTab(lines);
        } else {
          try {
            environmentService.exportFromString(args.join(' '));
          } catch (err) {
            addLinesToActiveTab(`export: ${err.message}`);
          }
        }
        break;
      }

      case 'env':
      case 'printenv': {
        const all = environmentService.getAll();
        const lines = Object.entries(all).map(([k, v]) => `${k}=${v}`);
        addLinesToActiveTab(lines);
        break;
      }

      case 'unset': {
        if (!args[0]) {
          addLinesToActiveTab('Usage: unset <VARIABLE_NAME>');
        } else {
          environmentService.delete(args[0]);
        }
        break;
      }

      case 'sh':
      case 'bash':
      case 'source': {
        const scriptFile = args[0];
        if (!scriptFile) {
          addLinesToActiveTab('Usage: sh <script.sh>');
          break;
        }
        try {
          const sep = activeTab.cwd.includes('\\') ? '\\' : '/';
          const resolved = scriptFile.startsWith('/') || scriptFile.includes(':') 
            ? scriptFile 
            : `${activeTab.cwd}${sep}${scriptFile}`;
          const scriptContent = await fsService.readFile(resolved);
          await shellInterpreterService.runScript(
            scriptContent,
            async (line) => {
              await handleCommand(line);
            },
            activeTab.cwd
          );
        } catch (err) {
          addLinesToActiveTab(`sh: ${err.message}`);
        }
        break;
      }

      case 'lspci': {
        const pciDevices = deviceManagerService.getDevices().filter(d => d.bus === 'PCIe');
        const lines = pciDevices.map((d, i) => `00:0${i}.0 ${d.category} controller: ${d.name} [${d.vendorId}:${d.productId}]`);
        addLinesToActiveTab(lines);
        break;
      }

      case 'lsusb': {
        const usbDevices = deviceManagerService.getDevices().filter(d => d.bus === 'USB' || d.category === 'USB');
        const lines = usbDevices.map((d, i) => `Bus 001 Device 00${i + 1}: ID ${d.vendorId.replace('0x', '')}:${d.productId.replace('0x', '')} ${d.name}`);
        addLinesToActiveTab(lines);
        break;
      }

      case 'acpi': {
        const plan = deviceManagerService.getPowerPlan();
        const dev = deviceManagerService.getDeviceById('power_acpi_0');
        const pct = dev?.details?.batteryPercent ?? 100;
        const state = dev?.details?.isCharging ? 'Charging' : 'Discharging';
        addLinesToActiveTab([
          `Battery 0: ${state}, ${pct}%`,
          `AC Adapter 0: on-line`,
          `Thermal 0: ok, 42.0 degrees C`,
          `Power Profile: [${plan.toUpperCase()}]`
        ]);
        break;
      }

      case 'tar': {
        if (args.length === 0) {
          addLinesToActiveTab('Usage: tar -cvf <archive> <file...> | tar -xvf <archive> [dest] | tar -tvf <archive>');
          break;
        }
        const mode = args[0];
        if (mode.includes('c')) {
          const archName = args[1];
          const files = args.slice(2);
          if (!archName || files.length === 0) {
            addLinesToActiveTab('tar: archive filename and at least one source file required');
            break;
          }
          try {
            const fullArchPath = archName.startsWith('/') ? archName : `${activeTab.cwd}/${archName}`;
            const res = await archiveService.createArchive(fullArchPath, files, activeTab.cwd);
            addLinesToActiveTab([
              `Created archive ${archName} containing ${res.fileCount} file(s)`,
              `Ratio: ${res.compressionRatio}% savings (${res.compressedSize} B / ${res.uncompressedSize} B)`
            ]);
          } catch (err) {
            addLinesToActiveTab(`tar error: ${err.message}`);
          }
        } else if (mode.includes('x')) {
          const archName = args[1];
          const dest = args[2] || activeTab.cwd;
          if (!archName) {
            addLinesToActiveTab('tar: archive filename required');
            break;
          }
          try {
            const fullArchPath = archName.startsWith('/') ? archName : `${activeTab.cwd}/${archName}`;
            const fullDest = dest.startsWith('/') ? dest : `${activeTab.cwd}/${dest}`;
            const res = await archiveService.extractArchive(fullArchPath, fullDest);
            addLinesToActiveTab([
              `Extracted ${res.fileCount} file(s) into ${fullDest}:`,
              ...res.extractedPaths.map(p => `  x ${p}`)
            ]);
          } catch (err) {
            addLinesToActiveTab(`tar error: ${err.message}`);
          }
        } else if (mode.includes('t')) {
          const archName = args[1];
          if (!archName) {
            addLinesToActiveTab('tar: archive filename required');
            break;
          }
          try {
            const fullArchPath = archName.startsWith('/') ? archName : `${activeTab.cwd}/${archName}`;
            const manifest = await archiveService.listArchive(fullArchPath);
            addLinesToActiveTab([
              `Archive: ${archName} (${manifest.fileCount} files, created ${manifest.createdAt})`,
              'SIZE     CHECKSUM  PATH',
              '------------------------------------',
              ...manifest.files.map(f => `${String(f.size).padEnd(8)} ${f.checksum}  ${f.path}`)
            ]);
          } catch (err) {
            addLinesToActiveTab(`tar error: ${err.message}`);
          }
        } else {
          addLinesToActiveTab(`tar: unknown option '${mode}'. Use -c, -x, or -t.`);
        }
        break;
      }

      case 'zip': {
        if (args.length < 2) {
          addLinesToActiveTab('Usage: zip <archive.zip> <file1> [file2...]');
          break;
        }
        const zipName = args[0];
        const files = args.slice(1);
        try {
          const fullZipPath = zipName.startsWith('/') ? zipName : `${activeTab.cwd}/${zipName}`;
          const res = await archiveService.createArchive(fullZipPath, files, activeTab.cwd);
          addLinesToActiveTab([
            `Packed ${res.fileCount} file(s) into ${zipName}`,
            `Compressed size: ${res.compressedSize} B (${res.compressionRatio}% deflated)`
          ]);
        } catch (err) {
          addLinesToActiveTab(`zip error: ${err.message}`);
        }
        break;
      }

      case 'unzip': {
        if (args.length < 1) {
          addLinesToActiveTab('Usage: unzip <archive.zip> [-d <destDir>]');
          break;
        }
        const zipName = args[0];
        let dest = activeTab.cwd;
        const dIdx = args.indexOf('-d');
        if (dIdx !== -1 && args[dIdx + 1]) {
          dest = args[dIdx + 1];
        }
        try {
          const fullZipPath = zipName.startsWith('/') ? zipName : `${activeTab.cwd}/${zipName}`;
          const fullDest = dest.startsWith('/') ? dest : `${activeTab.cwd}/${dest}`;
          const res = await archiveService.extractArchive(fullZipPath, fullDest);
          addLinesToActiveTab([
            `Archive: ${zipName}`,
            ...res.extractedPaths.map(p => `  inflating: ${p}`),
            `Total: ${res.fileCount} file(s) extracted.`
          ]);
        } catch (err) {
          addLinesToActiveTab(`unzip error: ${err.message}`);
        }
        break;
      }

      case 'useradd': {
        if (args.length === 0) {
          addLinesToActiveTab('Usage: useradd <username> [-d <displayName>] [-a (admin)]');
          break;
        }
        const cur = userService.getCurrentUser();
        if (cur.username !== 'root' && !userService.canSudo()) {
          addLinesToActiveTab('useradd: Permission denied. Root or sudo rights required.');
          break;
        }
        const username = args[0];
        let displayName = username;
        const dIdx = args.indexOf('-d');
        if (dIdx !== -1 && args[dIdx + 1]) {
          displayName = args[dIdx + 1];
        }
        const isAdmin = args.includes('-a');
        try {
          const newUser = await userService.createUser({
            username,
            displayName,
            role: isAdmin ? 'admin' : 'standard'
          });
          addLinesToActiveTab(`User account '${newUser.username}' (UID: ${newUser.uid}) created successfully.`);
        } catch (err) {
          addLinesToActiveTab(`useradd: ${err.message}`);
        }
        break;
      }

      case 'userdel': {
        if (args.length === 0) {
          addLinesToActiveTab('Usage: userdel <username>');
          break;
        }
        const cur = userService.getCurrentUser();
        if (cur.username !== 'root' && !userService.canSudo()) {
          addLinesToActiveTab('userdel: Permission denied. Root or sudo rights required.');
          break;
        }
        try {
          userService.deleteUser(args[0]);
          addLinesToActiveTab(`User account '${args[0]}' removed.`);
        } catch (err) {
          addLinesToActiveTab(`userdel: ${err.message}`);
        }
        break;
      }

      case 'passwd': {
        if (args.length === 0) {
          addLinesToActiveTab('Usage: passwd [username] <newPassword>');
          break;
        }
        const targetUser = args.length === 1 ? userService.getCurrentUser().username : args[0];
        const newPass = args.length === 1 ? args[0] : args[1];
        try {
          userService.setPassword(targetUser, newPass);
          addLinesToActiveTab(`Password updated successfully for '${targetUser}'.`);
        } catch (err) {
          addLinesToActiveTab(`passwd: ${err.message}`);
        }
        break;
      }

      case 'su': {
        const target = args[0] || 'root';
        const pass = args[1] || null;
        try {
          const user = await userService.switchUser(target, pass);
          addLinesToActiveTab(`Switched session to user '${user.username}' (${user.role}).`);
        } catch (err) {
          addLinesToActiveTab(`su: ${err.message}`);
        }
        break;
      }

      case 'sudo': {
        if (args.length === 0) {
          addLinesToActiveTab('Usage: sudo <command...>');
          break;
        }
        const cur = userService.getCurrentUser();
        if (!userService.canSudo()) {
          addLinesToActiveTab(`sis-shell: ${cur.username} is not in the sudoers file. This incident will be reported.`);
          break;
        }
        const subCommand = args.join(' ');
        addLinesToActiveTab(`[sudo: executing '${subCommand}' as root]`);
        await handleCommand(subCommand);
        break;
      }

      case 'spm':
      case 'apt': {
        const sub = args[0]?.toLowerCase();
        const subArgs = args.slice(1);
        if (!sub || sub === 'help') {
          addLinesToActiveTab([
            'SIS Package Manager (spm / apt)',
            'Usage:',
            '  spm update                Update remote repository index lists',
            '  spm install <pkg>         Install package and resolve dependencies',
            '  spm remove <pkg>          Remove installed package and files',
            '  spm search <query>        Search package database',
            '  spm list [--installed]    List packages',
            '  spm info / show <pkg>     Display detailed package metadata',
            '  spm verify <pkg>          Verify package payload files on disk'
          ]);
          break;
        }

        if (sub === 'update') {
          addLinesToActiveTab('Hit:1 https://repo.sis-os.internal/main x86_64 InRelease');
          addLinesToActiveTab('Hit:2 https://repo.sis-os.internal/universe x86_64 InRelease');
          addLinesToActiveTab('Hit:3 https://repo.sis-os.internal/security x86_64 InRelease');
          const res = await packageManagerService.updateRepositories();
          addLinesToActiveTab(`Reading package lists... Done (${res.packageCount} packages available)`);
        } else if (sub === 'search') {
          const q = subArgs.join(' ');
          const results = packageManagerService.search(q);
          if (results.length === 0) {
            addLinesToActiveTab(`No packages found matching '${q}'.`);
          } else {
            addLinesToActiveTab(results.map(p => 
              `${p.name}/${p.repo} v${p.version} [${packageManagerService.isInstalled(p.name) ? 'installed' : 'available'}] - ${p.description}`
            ));
          }
        } else if (sub === 'install') {
          const pkgName = subArgs[0];
          if (!pkgName) {
            addLinesToActiveTab('spm install: package name required');
            break;
          }
          try {
            const res = await packageManagerService.install(pkgName);
            if (res.alreadyInstalled) {
              addLinesToActiveTab(`${pkgName} is already the newest version.`);
            } else {
              addLinesToActiveTab([
                `Resolving dependencies for ${pkgName}...`,
                `The following packages will be installed: ${res.installedChain.join(' ')}`,
                `Unpacking and writing ${res.installedCount} package(s)...`,
                `Setting up ${pkgName}... Done.`
              ]);
            }
          } catch (err) {
            addLinesToActiveTab(`spm error: ${err.message}`);
          }
        } else if (sub === 'remove' || sub === 'purge') {
          const pkgName = subArgs[0];
          if (!pkgName) {
            addLinesToActiveTab('spm remove: package name required');
            break;
          }
          try {
            await packageManagerService.remove(pkgName);
            addLinesToActiveTab(`Removing ${pkgName}... Done.`);
          } catch (err) {
            addLinesToActiveTab(`spm error: ${err.message}`);
          }
        } else if (sub === 'list') {
          const onlyInstalled = subArgs.includes('--installed');
          const list = onlyInstalled ? packageManagerService.getInstalledPackages() : packageManagerService.search('');
          addLinesToActiveTab(list.map(p => 
            `${p.name} v${p.version} [${p.section}] ${packageManagerService.isInstalled(p.name) ? '(installed)' : ''}`
          ));
        } else if (sub === 'info' || sub === 'show') {
          const pkgName = subArgs[0];
          const info = packageManagerService.getPackage(pkgName);
          if (!info) {
            addLinesToActiveTab(`spm: package '${pkgName}' not found`);
          } else {
            addLinesToActiveTab([
              `Package: ${info.name}`,
              `Version: ${info.version}`,
              `Section: ${info.section}`,
              `Repository: ${info.repo}`,
              `Architecture: ${info.architecture}`,
              `Size: ${info.size} B`,
              `Dependencies: ${info.dependencies.join(', ') || 'none'}`,
              `Status: ${packageManagerService.isInstalled(info.name) ? 'installed' : 'available'}`,
              `Description: ${info.description}`
            ]);
          }
        } else if (sub === 'verify') {
          const pkgName = subArgs[0];
          try {
            const v = await packageManagerService.verify(pkgName);
            if (v.verified) {
              addLinesToActiveTab(`Integrity check: ${pkgName} is intact (${v.totalFiles} files verified).`);
            } else {
              addLinesToActiveTab(`Integrity warning: ${pkgName} missing files: ${v.missingFiles.join(', ')}`);
            }
          } catch (err) {
            addLinesToActiveTab(`spm verify error: ${err.message}`);
          }
        } else {
          addLinesToActiveTab(`spm: unknown action '${sub}'. Type 'spm help' for options.`);
        }
        break;
      }

      case 'ufw':
      case 'iptables': {
        const sub = args[0]?.toLowerCase();
        const subArgs = args.slice(1);
        if (!sub || sub === 'help') {
          addLinesToActiveTab([
            'Uncomplicated Firewall (ufw / iptables)',
            'Usage:',
            '  ufw status [verbose]          Show firewall and rule status',
            '  ufw enable                    Enable firewall packet filtering',
            '  ufw disable                   Disable firewall (bypass mode)',
            '  ufw allow <port>[/<proto>]    Add allow rule (e.g. ufw allow 80/tcp)',
            '  ufw deny <port>[/<proto>]     Add deny rule (e.g. ufw deny 23/tcp)',
            '  ufw delete <rule_id>          Remove firewall rule by ID',
            '  ufw default <allow|deny> [dir]Set default policy for in/out',
            '  ufw profile [name]            Inspect or switch firewall profile',
            '  ufw test <port> [proto] [dir] Simulate packet and evaluate verdict'
          ]);
          break;
        }

        if (sub === 'status') {
          const isEnabled = firewallService.isEnabled();
          const pol = firewallService.getDefaultPolicies();
          const rules = firewallService.getRules();
          const verbose = subArgs.includes('verbose');
          const statusLines = [
            `Status: ${isEnabled ? 'active' : 'inactive'}`,
            `Default: ${pol.incoming.toLowerCase()} (incoming), ${pol.outgoing.toLowerCase()} (outgoing)`,
            `Profile: ${pol.profile}`,
            ''
          ];

          if (rules.length === 0) {
            statusLines.push('No rules installed.');
          } else {
            statusLines.push('To                         Action      From');
            statusLines.push('--                         ------      ----');
            for (const r of rules) {
              if (!r.enabled && !verbose) continue;
              const portStr = `${r.port}/${r.protocol.toLowerCase()}`;
              const actionStr = `${r.action} ${r.direction}${!r.enabled ? ' (disabled)' : ''}`;
              statusLines.push(`${portStr.padEnd(26)} ${actionStr.padEnd(11)} ${r.source}`);
            }
          }
          addLinesToActiveTab(statusLines);
        } else if (sub === 'enable') {
          firewallService.enable();
          addLinesToActiveTab('Firewall is active and enabled on system startup');
        } else if (sub === 'disable') {
          firewallService.disable();
          addLinesToActiveTab('Firewall stopped and disabled on system startup');
        } else if (sub === 'allow' || sub === 'deny') {
          const target = subArgs[0];
          if (!target) {
            addLinesToActiveTab(`ufw ${sub}: target port required (e.g. 80 or 80/tcp)`);
            break;
          }
          let port = target;
          let proto = 'TCP';
          if (target.includes('/')) {
            const parts = target.split('/');
            port = parts[0];
            proto = parts[1].toUpperCase();
          }
          try {
            const rule = firewallService.addRule({
              name: `UFW CLI ${sub.toUpperCase()} ${target}`,
              direction: 'IN',
              protocol: proto,
              port,
              action: sub.toUpperCase()
            });
            addLinesToActiveTab(`Rule added (#${rule.id}): ${rule.name}`);
          } catch (err) {
            addLinesToActiveTab(`ufw error: ${err.message}`);
          }
        } else if (sub === 'delete') {
          const id = subArgs[0];
          if (!id) {
            addLinesToActiveTab('ufw delete: rule id required');
            break;
          }
          try {
            firewallService.removeRule(id);
            addLinesToActiveTab(`Rule ${id} deleted`);
          } catch (err) {
            addLinesToActiveTab(`ufw error: ${err.message}`);
          }
        } else if (sub === 'default') {
          const act = subArgs[0]?.toUpperCase();
          const dir = subArgs[1]?.toLowerCase() || 'incoming';
          if (!act || (act !== 'ALLOW' && act !== 'DENY')) {
            addLinesToActiveTab("Usage: ufw default <allow|deny> [incoming|outgoing]");
            break;
          }
          if (dir === 'incoming' || dir === 'in') {
            firewallService.setDefaultPolicies(act, null);
            addLinesToActiveTab(`Default incoming policy changed to '${act.toLowerCase()}'`);
          } else {
            firewallService.setDefaultPolicies(null, act);
            addLinesToActiveTab(`Default outgoing policy changed to '${act.toLowerCase()}'`);
          }
        } else if (sub === 'profile') {
          const profName = subArgs[0]?.toLowerCase();
          if (!profName) {
            const pol = firewallService.getDefaultPolicies();
            addLinesToActiveTab(`Active security profile: ${pol.profile}`);
          } else {
            try {
              const p = firewallService.applyProfile(profName);
              addLinesToActiveTab(`Switched firewall profile to '${p.name}'`);
            } catch (err) {
              addLinesToActiveTab(`ufw profile error: ${err.message}`);
            }
          }
        } else if (sub === 'test') {
          const testPort = subArgs[0] || '80';
          const testProto = subArgs[1] || 'TCP';
          const testDir = subArgs[2] || 'IN';
          const res = firewallService.evaluatePacket({
            port: testPort,
            protocol: testProto,
            direction: testDir
          });
          addLinesToActiveTab([
            `Packet [${testDir.toUpperCase()} ${testProto.toUpperCase()} :${testPort}]:`,
            `Verdict: ${res.verdict}`,
            `Reason: ${res.reason}`
          ]);
        } else {
          addLinesToActiveTab(`ufw: unknown command '${sub}'. Type 'ufw help' for usage.`);
        }
        break;
      }

      case 'docker':
      case 'podman': {
        const sub = args[0]?.toLowerCase();
        const subArgs = args.slice(1);
        if (!sub || sub === 'help') {
          addLinesToActiveTab([
            'SIS Container Runtime (docker / podman)',
            'Usage:',
            '  docker ps [-a]                List running or all containers',
            '  docker images                 List local OCI images',
            '  docker pull <image>           Pull image from virtual registry',
            '  docker run [--name n] <img>   Create and start container',
            '  docker start|stop|rm <id>     Lifecycle control',
            '  docker logs <id>              Print container stdout logs',
            '  docker exec <id> <cmd...>     Execute command inside container'
          ]);
          break;
        }

        if (sub === 'ps') {
          const all = subArgs.includes('-a');
          const list = containerService.getContainers(all);
          if (list.length === 0) {
            addLinesToActiveTab('CONTAINER ID   IMAGE              STATUS    PORTS      NAMES');
          } else {
            addLinesToActiveTab([
              'CONTAINER ID   IMAGE              STATUS    PORTS      NAMES',
              ...list.map(c => `${c.id.padEnd(14)} ${c.image.padEnd(18)} ${c.status.padEnd(9)} ${(c.ports.join(',') || '-').padEnd(10)} ${c.name}`)
            ]);
          }
        } else if (sub === 'images') {
          const imgs = containerService.getImages();
          addLinesToActiveTab([
            'REPOSITORY     TAG       IMAGE ID        SIZE',
            ...imgs.map(i => `${i.repository.padEnd(14)} ${i.tag.padEnd(9)} ${i.id.padEnd(15)} ${i.sizeMb}MB`)
          ]);
        } else if (sub === 'pull') {
          const imgRef = subArgs[0];
          try {
            const res = containerService.pullImage(imgRef);
            addLinesToActiveTab(`${res.alreadyPresent ? 'Status: Image is up to date' : 'Status: Downloaded newer image'} for ${res.image.repository}:${res.image.tag}`);
          } catch (err) {
            addLinesToActiveTab(`docker pull error: ${err.message}`);
          }
        } else if (sub === 'run') {
          let name = null;
          let imgIdx = 0;
          if (subArgs[0] === '--name' && subArgs[1]) {
            name = subArgs[1];
            imgIdx = 2;
          }
          const img = subArgs[imgIdx];
          const cmdStr = subArgs.slice(imgIdx + 1).join(' ') || '/bin/sh';
          if (!img) {
            addLinesToActiveTab('Usage: docker run [--name <name>] <image> [cmd]');
            break;
          }
          try {
            const created = containerService.createContainer({ name, image: img, command: cmdStr, autoStart: true });
            addLinesToActiveTab(`${created.id} (${created.name}) started.`);
          } catch (err) {
            addLinesToActiveTab(`docker run error: ${err.message}`);
          }
        } else if (sub === 'start' || sub === 'stop' || sub === 'rm') {
          const target = subArgs[0];
          if (!target) {
            addLinesToActiveTab(`docker ${sub}: container id or name required`);
            break;
          }
          try {
            if (sub === 'start') containerService.startContainer(target);
            else if (sub === 'stop') containerService.stopContainer(target);
            else containerService.removeContainer(target);
            addLinesToActiveTab(target);
          } catch (err) {
            addLinesToActiveTab(`docker ${sub} error: ${err.message}`);
          }
        } else if (sub === 'logs') {
          const target = subArgs[0];
          try {
            const logs = containerService.getLogs(target);
            addLinesToActiveTab(logs);
          } catch (err) {
            addLinesToActiveTab(`docker logs error: ${err.message}`);
          }
        } else if (sub === 'exec') {
          const target = subArgs[0];
          const innerCmd = subArgs.slice(1).join(' ');
          try {
            const res = containerService.execCommand(target, innerCmd);
            addLinesToActiveTab(res.stdout);
          } catch (err) {
            addLinesToActiveTab(`docker exec error: ${err.message}`);
          }
        } else {
          addLinesToActiveTab(`docker: '${sub}' is not a docker command. See 'docker help'.`);
        }
        break;
      }

      case 'pbcopy': {
        const text = args.join(' ');
        if (!text) {
          addLinesToActiveTab('Usage: pbcopy <text>');
          break;
        }
        await clipboardService.writeText(text, { sourceApp: 'Terminal' });
        addLinesToActiveTab('Copied to OS clipboard.');
        break;
      }

      case 'pbpaste': {
        const text = await clipboardService.readText();
        addLinesToActiveTab(text || '(clipboard empty)');
        break;
      }

      case 'clip': {
        const sub = args[0]?.toLowerCase();
        if (sub === 'history') {
          const items = await clipboardService.getHistory();
          if (items.length === 0) {
            addLinesToActiveTab('(clipboard history empty)');
          } else {
            addLinesToActiveTab(items.slice(0, 10).map((it, i) => `[${i}] (${it.type || 'text'}) ${it.pinned ? '*PIN* ' : ''}${it.text}`));
          }
        } else if (sub === 'clear') {
          await clipboardService.clearHistory(true);
          addLinesToActiveTab('Cleared unpinned clipboard history.');
        } else {
          const text = args.join(' ');
          if (!text) {
            addLinesToActiveTab('Usage: clip <text> | clip history | clip clear');
          } else {
            await clipboardService.writeText(text, { sourceApp: 'Terminal' });
            addLinesToActiveTab('Copied to OS clipboard.');
          }
        }
        break;
      }

      case 'systemctl': {
        const sub = args[0]?.toLowerCase() || 'list';
        const unit = args[1];
        try {
          if (sub === 'list' || sub === 'list-units') {
            const units = systemdService.listUnits();
            addLinesToActiveTab([
              'UNIT                       ACTIVE    SUB       BOOT',
              ...units.map(u => `${u.unit.padEnd(26)} ${u.activeState.padEnd(9)} ${u.subState.padEnd(9)} ${u.enabled ? 'enabled' : 'disabled'}`)
            ]);
          } else if (sub === 'status') {
            const u = systemdService.getUnit(unit);
            if (!u) addLinesToActiveTab(`Unit ${unit} could not be found.`);
            else addLinesToActiveTab([
              `● ${u.unit} - ${u.description}`,
              `   Active: ${u.activeState} (${u.subState}) | PID: ${u.pid || 'none'} | Memory: ${u.memoryMb} MB`,
              ...u.logs.slice(-3)
            ]);
          } else if (sub === 'start') {
            const u = systemdService.startUnit(unit);
            addLinesToActiveTab(`Started ${u.unit} (PID ${u.pid}).`);
          } else if (sub === 'stop') {
            const u = systemdService.stopUnit(unit);
            addLinesToActiveTab(`Stopped ${u.unit}.`);
          } else if (sub === 'restart') {
            const u = systemdService.restartUnit(unit);
            addLinesToActiveTab(`Restarted ${u.unit} (PID ${u.pid}).`);
          } else if (sub === 'enable') {
            systemdService.enableUnit(unit);
            addLinesToActiveTab(`Enabled ${unit} on boot.`);
          } else if (sub === 'disable') {
            systemdService.disableUnit(unit);
            addLinesToActiveTab(`Disabled ${unit} on boot.`);
          } else {
            addLinesToActiveTab('Usage: systemctl <list|status|start|stop|restart|enable|disable> [unit]');
          }
        } catch (err) {
          addLinesToActiveTab(`systemctl error: ${err.message}`);
        }
        break;
      }

      case 'vault': {
        const sub = args[0]?.toLowerCase() || 'list';
        try {
          if (sub === 'list') {
            const list = keychainService.listSecrets();
            addLinesToActiveTab(list.map(s => `${s.key.padEnd(20)} [${s.category}] ${s.maskedValue}`));
          } else if (sub === 'get') {
            const sec = keychainService.getSecret(args[1]);
            addLinesToActiveTab(sec ? `${sec.key}=${sec.value}` : `Secret '${args[1]}' not found.`);
          } else if (sub === 'set') {
            keychainService.setSecret(args[1], args[2], args[3] || 'CLI');
            addLinesToActiveTab(`Stored secret '${args[1]}'.`);
          } else if (sub === 'rm') {
            keychainService.deleteSecret(args[1]);
            addLinesToActiveTab(`Deleted secret '${args[1]}'.`);
          } else if (sub === 'lock') {
            keychainService.lock();
            addLinesToActiveTab('Keychain vault locked.');
          } else if (sub === 'unlock') {
            keychainService.unlock(args[1]);
            addLinesToActiveTab('Keychain vault unlocked.');
          } else {
            addLinesToActiveTab('Usage: vault <list|get|set|rm|lock|unlock> ...');
          }
        } catch (err) {
          addLinesToActiveTab(`vault error: ${err.message}`);
        }
        break;
      }

      case 'workflow': {
        const sub = args[0]?.toLowerCase() || 'list';
        try {
          if (sub === 'list') {
            const wfs = workflowService.getWorkflows();
            addLinesToActiveTab(wfs.map(w => `${w.id.padEnd(16)} [${w.enabled ? 'ON ' : 'OFF'}] ${w.name} (${w.steps.length} steps)`));
          } else if (sub === 'run') {
            const res = await workflowService.runWorkflow(args[1]);
            addLinesToActiveTab([
              `Executed '${res.workflowName}' (${res.status}):`,
              ...res.stepResults.map(r => `  ✓ ${r.outcome}`)
            ]);
          } else {
            addLinesToActiveTab('Usage: workflow <list|run <id>>');
          }
        } catch (err) {
          addLinesToActiveTab(`workflow error: ${err.message}`);
        }
        break;
      }

      case 'openssl': {
        const sub = args[0]?.toLowerCase() || 'list';
        try {
          if (sub === 'ca') {
            const ca = certService.getRootCA();
            addLinesToActiveTab(`Root CA: ${ca.commonName} | Serial: ${ca.serial} | Alg: ${ca.algorithm}`);
          } else if (sub === 'list') {
            const certs = certService.listCertificates();
            addLinesToActiveTab(certs.map(c => `${c.id}  ${c.commonName.padEnd(24)} ${c.revoked ? 'REVOKED' : 'VALID  '}  ${c.fingerprint}`));
          } else if (sub === 'issue') {
            const c = certService.issueCertificate({ commonName: args[1] });
            addLinesToActiveTab(`Issued certificate ${c.id} for ${c.commonName} (${c.fingerprint})`);
          } else if (sub === 'verify') {
            const v = certService.verifyCertificate(args[1]);
            addLinesToActiveTab(`${v.valid ? 'OK' : 'FAIL'}: ${v.reason}`);
          } else if (sub === 'revoke') {
            const c = certService.revokeCertificate(args[1]);
            addLinesToActiveTab(`Revoked certificate ${c.commonName} (${c.serial})`);
          } else {
            addLinesToActiveTab('Usage: openssl <ca|list|issue <cn>|verify <cn|id>|revoke <cn|id>>');
          }
        } catch (err) {
          addLinesToActiveTab(`openssl error: ${err.message}`);
        }
        break;
      }

      case 'sysdiag': {
        const sub = args[0]?.toLowerCase() || 'report';
        if (sub === 'export') {
          const res = await telemetryService.exportDiagnosticBundle();
          addLinesToActiveTab(`Exported diagnostic bundle to ${res.filePath} (Score: ${res.snapshot.readinessScore}/100)`);
        } else {
          const snap = telemetryService.collectSnapshot();
          addLinesToActiveTab([
            `SIS OS Telemetry Report (Readiness Score: ${snap.readinessScore}/100)`,
            `  systemd:      ${snap.subsystems.systemd.activeUnits}/${snap.subsystems.systemd.totalUnits} units active`,
            `  firewall:     ${snap.subsystems.firewall.enabled ? 'ACTIVE' : 'DISABLED'} (${snap.subsystems.firewall.profile})`,
            `  containers:   ${snap.subsystems.containers.running}/${snap.subsystems.containers.total} running`,
            `  packages:     ${snap.subsystems.packages.installedCount} installed`,
            `  certificates: ${snap.subsystems.certificates.valid}/${snap.subsystems.certificates.total} valid`
          ]);
        }
        break;
      }

      case 'avscan': {
        const sub = args[0]?.toLowerCase() || 'status';
        try {
          if (sub === 'status') {
            const st = antivirusService.getStatus();
            addLinesToActiveTab([
              `SIS Defender & XProtect Status: ${st.realTimeProtection ? 'PROTECTED' : 'PAUSED'}`,
              `  Definitions: v${st.definitionsVersion} | Exclusions: ${st.exclusionsCount} | Quarantine: ${st.quarantineCount}`
            ]);
          } else if (sub === 'quick' || sub === 'full') {
            const res = await antivirusService.runScan(sub);
            addLinesToActiveTab([
              `Antivirus ${sub.toUpperCase()} scan complete: ${res.scannedFiles} file(s) scanned.`,
              res.clean ? 'Result: 0 threats detected (System Clean).' : `Threats found: ${res.threats.map(t => `${t.path} (${t.name})`).join(', ')}`
            ]);
          } else if (sub === 'file' && args[1]) {
            const target = args[1].startsWith('/') ? args[1] : `${activeTab.cwd}/${args[1]}`;
            const res = await antivirusService.scanFile(target);
            addLinesToActiveTab(res.clean ? `CLEAN: ${target}${res.excluded ? ' (allowlisted)' : ''}` : `THREAT DETECTED: ${target} -> ${res.threat.name}`);
          } else {
            addLinesToActiveTab('Usage: avscan <status|quick|full|file <path>>');
          }
        } catch (err) {
          addLinesToActiveTab(`avscan error: ${err.message}`);
        }
        break;
      }

      case 'agi': {
        const query = args.join(' ').trim() || 'diagnose system health';
        try {
          const reply = await agiService.processPrompt(query);
          if (reply.traces.length > 0) {
            addLinesToActiveTab(`[AGI Traces: ${reply.traces.map(t => t.tool).join(' -> ')}]`);
          }
          addLinesToActiveTab(reply.text.split('\n'));
        } catch (err) {
          addLinesToActiveTab(`agi error: ${err.message}`);
        }
        break;
      }

      default:
        addLinesToActiveTab(`sis-shell: command not found: ${root}. Type "help" for available commands.`);
    }

    // Flush pipeline filters and output redirection
    if (hasPipelineOrRedir) {
      let finalLines = capturedOutput;
      for (const filter of pipeFilters) {
        finalLines = shellInterpreterService.applyPipeFilter(finalLines, filter);
      }
      if (redirection) {
        try {
          await shellInterpreterService.handleOutputRedirection(finalLines, redirection, activeTab.cwd);
          setTabs(prev => prev.map(t => {
            if (t.id !== activeTabId) return t;
            return {
              ...t,
              lines: [...t.lines, `[Output redirected to ${redirection.targetPath}]`]
            };
          }));
        } catch (err) {
          setTabs(prev => prev.map(t => {
            if (t.id !== activeTabId) return t;
            return {
              ...t,
              lines: [...t.lines, `Redirect Error: ${err.message}`]
            };
          }));
        }
      } else if (finalLines.length > 0) {
        setTabs(prev => prev.map(t => {
          if (t.id !== activeTabId) return t;
          return {
            ...t,
            lines: [...t.lines, ...finalLines]
          };
        }));
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCommand(inputVal);
      setInputVal('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeTab.history.length === 0) return;
      const nextIdx = Math.max(0, (activeTab.historyIndex ?? activeTab.history.length) - 1);
      setInputVal(activeTab.history[nextIdx] || '');
      setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, historyIndex: nextIdx } : t));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activeTab.history.length === 0) return;
      const nextIdx = Math.min(activeTab.history.length, (activeTab.historyIndex ?? 0) + 1);
      setInputVal(activeTab.history[nextIdx] || '');
      setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, historyIndex: nextIdx } : t));
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, lines: [] } : t));
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      addLinesToActiveTab(`${currentUser?.username || 'user'}@SIS-OS:${activeTab.cwd}$ ^C`);
      setInputVal('');
    }
  };

  const handleNewTab = () => {
    const newId = `tab_${Date.now()}`;
    const newTab = {
      id: newId,
      title: `Terminal ${tabs.length + 1}`,
      cwd: activeTab.cwd,
      history: [],
      historyIndex: -1,
      lines: [...INITIAL_WELCOME]
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newId);
  };

  const handleCloseTab = (id, e) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const remaining = tabs.filter(t => t.id !== id);
    setTabs(remaining);
    if (activeTabId === id) {
      setActiveTabId(remaining[0].id);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const filePath = e.dataTransfer.getData('text/plain');
    if (filePath && !filePath.includes('..')) {
      const sanitized = filePath.includes(' ') ? `"${filePath}"` : filePath;
      setInputVal(prev => prev + (prev && !prev.endsWith(' ') ? ' ' : '') + sanitized);
      inputRef.current?.focus();
    }
  };

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#05070d', color: '#f0fdf4', fontFamily: 'var(--font-mono, monospace)' }}
      onClick={() => inputRef.current?.focus()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {/* Tabs Header */}
      <div
        style={{
          height: '38px',
          background: 'rgba(15, 23, 42, 0.95)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          gap: '4px'
        }}
      >
        {tabs.map(tab => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                background: isActive ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                borderBottom: isActive ? '2px solid var(--accent-color)' : '2px solid transparent',
                color: isActive ? 'var(--accent-color)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              <TermIcon size={13} />
              <span>{tab.title}</span>
              {tabs.length > 1 && (
                <button
                  onClick={(e) => handleCloseTab(tab.id, e)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
        })}

        <button
          onClick={handleNewTab}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
          title="New Terminal Session"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Terminal Output Log */}
      <div
        style={{
          flex: 1,
          padding: '14px',
          overflowY: 'auto',
          fontSize: '13px',
          lineHeight: '1.45',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px'
        }}
      >
        {activeTab?.lines.map((line, idx) => (
          <div key={idx} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
            {line}
          </div>
        ))}

        {/* Input Prompt Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
          <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>
            {currentUser?.username || 'user'}@SIS-OS:{activeTab?.cwd}$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#fff',
              fontFamily: 'inherit',
              fontSize: 'inherit'
            }}
            autoFocus
          />
        </div>

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
