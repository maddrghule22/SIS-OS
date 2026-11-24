import { environmentService } from './environmentService.js';
import { fsService } from './fsService.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Shell Script & Pipeline Execution Engine
 * Handles POSIX pipe filters, file redirections (> and >>), and batch script interpretations.
 */

class ShellInterpreterService {
  parseRedirection(rawCommandLine) {
    if (!rawCommandLine) return { command: '', redirection: null };

    // Check for append (>>)
    const appendMatch = rawCommandLine.match(/^(.*?)\s*>>\s*([^>|]+)$/);
    if (appendMatch) {
      return {
        command: appendMatch[1].trim(),
        redirection: {
          type: 'append',
          targetPath: appendMatch[2].trim()
        }
      };
    }

    // Check for overwrite (>)
    const overwriteMatch = rawCommandLine.match(/^(.*?)\s*>\s*([^>|]+)$/);
    if (overwriteMatch) {
      return {
        command: overwriteMatch[1].trim(),
        redirection: {
          type: 'overwrite',
          targetPath: overwriteMatch[2].trim()
        }
      };
    }

    return { command: rawCommandLine.trim(), redirection: null };
  }

  parsePipes(rawCommandLine) {
    if (!rawCommandLine) return [];
    return rawCommandLine.split('|').map(c => c.trim()).filter(Boolean);
  }

  applyPipeFilter(inputLines, filterCommand) {
    if (!filterCommand) return inputLines;
    const parts = filterCommand.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    if (cmd === 'grep') {
      const invert = args.includes('-v');
      const filteredArgs = args.filter(a => a !== '-v');
      const pattern = filteredArgs[0] || '';
      const cleanPattern = pattern.replace(/^['"]|['"]$/g, '');
      return inputLines.filter(line => {
        const matches = line.toLowerCase().includes(cleanPattern.toLowerCase());
        return invert ? !matches : matches;
      });
    }

    if (cmd === 'wc') {
      if (args.includes('-l')) {
        return [String(inputLines.length)];
      }
      return [`${inputLines.length} lines`];
    }

    if (cmd === 'head') {
      const count = parseInt(args[1] || args[0] || '10', 10);
      return inputLines.slice(0, Math.max(1, count));
    }

    if (cmd === 'tail') {
      const count = parseInt(args[1] || args[0] || '10', 10);
      return inputLines.slice(-Math.max(1, count));
    }

    if (cmd === 'sort') {
      const copy = [...inputLines];
      copy.sort();
      if (args.includes('-r')) copy.reverse();
      return copy;
    }

    return inputLines;
  }

  async handleOutputRedirection(outputLines, redirection, cwd) {
    if (!redirection || !redirection.targetPath) return false;

    let target = redirection.targetPath;
    const sep = cwd.includes('\\') ? '\\' : '/';
    if (!target.startsWith('/') && !target.includes(':')) {
      target = `${cwd}${sep}${target}`;
    }

    const content = outputLines.join('\n') + '\n';

    try {
      if (redirection.type === 'append') {
        let existing = '';
        try {
          existing = await fsService.readFile(target);
        } catch (_) {}
        await fsService.writeFile(target, existing + content);
      } else {
        await fsService.writeFile(target, content);
      }
      return true;
    } catch (err) {
      logger.error('Shell output redirection failed', { target, error: err.message });
      throw err;
    }
  }

  async runScript(scriptText, executeCommandFn, cwd = '/home/user') {
    if (!scriptText || typeof scriptText !== 'string') {
      return { success: false, linesExecuted: 0, output: ['Empty script'] };
    }

    const lines = scriptText.split(/\r?\n/);
    const outputLog = [];
    let executedCount = 0;

    for (let rawLine of lines) {
      const line = rawLine.trim();
      // Skip empty lines and comment lines
      if (!line || line.startsWith('#') || line.startsWith('//') || line.toUpperCase().startsWith('REM ')) {
        continue;
      }

      // Variable expansion
      const expandedLine = environmentService.expand(line);

      try {
        executedCount++;
        const res = await executeCommandFn(expandedLine, cwd);
        if (Array.isArray(res)) {
          outputLog.push(...res);
        } else if (res) {
          outputLog.push(String(res));
        }
      } catch (err) {
        outputLog.push(`Script Error at line ${executedCount}: ${err.message}`);
        environmentService.setLastExitCode(1);
        return { success: false, linesExecuted: executedCount, output: outputLog, error: err.message };
      }
    }

    environmentService.setLastExitCode(0);
    return { success: true, linesExecuted: executedCount, output: outputLog };
  }
}

export const shellInterpreterService = new ShellInterpreterService();
export default shellInterpreterService;
