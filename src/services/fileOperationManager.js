import { fsService } from './fsService.js';
import { recycleBinService } from './recycleBinService.js';
import { logger } from './logger.js';

class FileOperationManager {
  constructor() {
    this.queue = [];
    this.history = [];
    this.maxHistory = 30;
    this.isProcessing = false;
    this.listeners = new Set();
  }

  getQueue() {
    return this.queue;
  }

  getHistory() {
    return this.history;
  }

  canUndo() {
    return this.history.length > 0;
  }

  async copyFile(source, destination, conflictStrategy = 'replace') {
    const op = {
      type: 'copy',
      source,
      destination,
      conflictStrategy
    };
    const queuedOp = await this.queueOperation(op);
    return new Promise((resolve, reject) => {
      const check = setInterval(() => {
        if (queuedOp.status === 'completed') {
          clearInterval(check);
          resolve({ success: true, op: queuedOp });
        } else if (queuedOp.status === 'failed') {
          clearInterval(check);
          reject(new Error(queuedOp.error || 'Copy failed'));
        }
      }, 10);
    });
  }

  async moveFile(source, destination, conflictStrategy = 'replace') {
    const op = {
      type: 'move',
      source,
      destination,
      conflictStrategy
    };
    const queuedOp = await this.queueOperation(op);
    return new Promise((resolve, reject) => {
      const check = setInterval(() => {
        if (queuedOp.status === 'completed') {
          clearInterval(check);
          resolve({ success: true, op: queuedOp });
        } else if (queuedOp.status === 'failed') {
          clearInterval(check);
          reject(new Error(queuedOp.error || 'Move failed'));
        }
      }, 10);
    });
  }

  async undoLast() {
    const undoneOp = await this.undo();
    return { success: Boolean(undoneOp), op: undoneOp };
  }

  async queueOperation(op) {
    const operation = {
      id: `op_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type: op.type, // 'copy', 'move', 'delete', 'restore'
      source: op.source,
      destination: op.destination || null,
      status: 'queued', // 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
      progress: 0,
      conflictStrategy: op.conflictStrategy || 'replace', // 'replace' | 'keep-both' | 'skip' | 'cancel'
      error: null,
      undoAction: null,
      createdAt: new Date().toISOString()
    };

    this.queue.push(operation);
    this.notify();
    this.processQueue();
    return operation;
  }

  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    while (this.queue.length > 0) {
      const op = this.queue[0];
      op.status = 'running';
      this.notify();

      try {
        await this.executeOperation(op);
        op.status = 'completed';
        op.progress = 100;

        if (op.undoAction) {
          this.history.unshift(op);
          if (this.history.length > this.maxHistory) {
            this.history.pop();
          }
        }
      } catch (err) {
        op.status = 'failed';
        op.error = err.message;
        logger.error('File operation failed', { opId: op.id, error: err.message });
      }

      this.queue.shift();
      this.notify();
    }

    this.isProcessing = false;
  }

  async executeOperation(op) {
    switch (op.type) {
      case 'delete': {
        const binItem = await recycleBinService.moveToRecycleBin(op.source);
        op.undoAction = async () => {
          await recycleBinService.restoreItem(binItem.id);
        };
        break;
      }

      case 'copy': {
        let dest = op.destination;
        const exists = await fsService.exists(dest);
        if (exists) {
          if (op.conflictStrategy === 'cancel') throw new Error('Operation cancelled due to conflict');
          if (op.conflictStrategy === 'skip') return;
          if (op.conflictStrategy === 'keep-both') {
            dest = this.generateUniquePath(dest);
          }
        }

        const content = await fsService.readFile(op.source);
        await fsService.writeFile(dest, content);
        op.undoAction = async () => {
          await fsService.delete(dest, false);
        };
        break;
      }

      case 'move': {
        let dest = op.destination;
        const exists = await fsService.exists(dest);
        if (exists) {
          if (op.conflictStrategy === 'cancel') throw new Error('Operation cancelled due to conflict');
          if (op.conflictStrategy === 'skip') return;
          if (op.conflictStrategy === 'keep-both') {
            dest = this.generateUniquePath(dest);
          }
        }

        await fsService.rename(op.source, dest);
        op.undoAction = async () => {
          await fsService.rename(dest, op.source);
        };
        break;
      }

      default:
        throw new Error(`Unsupported operation type: ${op.type}`);
    }
  }

  generateUniquePath(pathStr) {
    const parts = pathStr.split(/[/\\]/);
    const fileName = parts.pop();
    const dir = parts.join(pathStr.includes('\\') ? '\\' : '/');
    const dotIdx = fileName.lastIndexOf('.');
    const base = dotIdx !== -1 ? fileName.substring(0, dotIdx) : fileName;
    const ext = dotIdx !== -1 ? fileName.substring(dotIdx) : '';
    const sep = pathStr.includes('\\') ? '\\' : '/';

    let count = 1;
    return `${dir}${sep}${base} (${count})${ext}`;
  }

  async undo() {
    if (this.history.length === 0) return null;
    const lastOp = this.history.shift();
    if (lastOp?.undoAction) {
      try {
        await lastOp.undoAction();
        logger.info('File operation undone', { opId: lastOp.id, type: lastOp.type });
        this.notify();
        return lastOp;
      } catch (err) {
        logger.error('Failed to undo file operation', { opId: lastOp.id, error: err.message });
        throw err;
      }
    }
    return null;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(cb => {
      try { cb(); } catch (_) {}
    });
  }
}

export const fileOperationManager = new FileOperationManager();
export default fileOperationManager;
