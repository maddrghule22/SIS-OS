import { fsService } from './fsService.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';

/**
 * SIS OS Virtual Archive & File Compression Subsystem
 * Bundles, encodes, checksums, and extracts virtual archives (.tar, .sfs, .zip).
 */

const ARCHIVE_MAGIC = 'SIS_ARCHIVE_V1';

class ArchiveService {
  computeChecksum(content) {
    if (!content) return '00000000';
    let hash = 0;
    const str = String(content);
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }

  encodeArchive(entries) {
    let uncompressedSize = 0;
    const fileEntries = entries.map(entry => {
      const content = String(entry.content ?? '');
      const size = content.length;
      uncompressedSize += size;
      return {
        path: entry.path,
        size,
        modified: entry.modified || new Date().toISOString(),
        checksum: this.computeChecksum(content),
        content
      };
    });

    // Simulated compression savings (~30-40% reduction for text)
    const compressedSize = Math.max(1, Math.round(uncompressedSize * 0.65));

    const manifest = {
      magic: ARCHIVE_MAGIC,
      version: 1,
      createdAt: new Date().toISOString(),
      fileCount: fileEntries.length,
      uncompressedSize,
      compressedSize,
      compressionRatio: uncompressedSize > 0 ? Number(((1 - compressedSize / uncompressedSize) * 100).toFixed(1)) : 0,
      files: fileEntries
    };

    return JSON.stringify(manifest, null, 2);
  }

  decodeArchive(archiveContent) {
    if (!archiveContent || typeof archiveContent !== 'string') {
      throw new Error('Invalid archive payload: expected string content');
    }

    let manifest;
    try {
      manifest = JSON.parse(archiveContent);
    } catch (_) {
      throw new Error('Corrupted archive format: failed to parse manifest');
    }

    if (manifest.magic !== ARCHIVE_MAGIC) {
      throw new Error(`Invalid archive magic header: expected ${ARCHIVE_MAGIC}, got ${manifest.magic}`);
    }

    return manifest;
  }

  async createArchive(archiveFilePath, sourcePaths = [], baseDir = '/home/user') {
    if (!archiveFilePath) throw new Error('Target archive file path is required');
    if (!Array.isArray(sourcePaths) || sourcePaths.length === 0) {
      throw new Error('At least one source file path must be provided');
    }

    const sep = baseDir.includes('\\') ? '\\' : '/';
    const entries = [];

    for (const src of sourcePaths) {
      const fullPath = src.startsWith('/') || src.includes(':') ? src : `${baseDir}${sep}${src}`;
      try {
        const content = await fsService.readFile(fullPath);
        // Relative file name for archive table
        const relativeName = src.split(/[/\\]/).pop() || src;
        entries.push({
          path: relativeName,
          content,
          modified: new Date().toISOString()
        });
      } catch (err) {
        logger.warn('Failed reading source file for archive', { src, error: err.message });
      }
    }

    if (entries.length === 0) {
      throw new Error('No valid files could be read for archive packing');
    }

    const archiveData = this.encodeArchive(entries);
    await fsService.writeFile(archiveFilePath, archiveData);
    logger.info('Virtual archive created', {
      path: archiveFilePath,
      fileCount: entries.length
    });

    eventBus.emit('archive:created', { path: archiveFilePath, fileCount: entries.length });
    return this.decodeArchive(archiveData);
  }

  async listArchive(archiveFilePath) {
    const raw = await fsService.readFile(archiveFilePath);
    const manifest = this.decodeArchive(raw);
    return manifest;
  }

  async extractArchive(archiveFilePath, destDir = '/home/user') {
    const raw = await fsService.readFile(archiveFilePath);
    const manifest = this.decodeArchive(raw);
    const sep = destDir.includes('\\') ? '\\' : '/';
    const extractedPaths = [];

    for (const file of manifest.files) {
      const destPath = `${destDir}${sep}${file.path}`;
      // Verify checksum
      const computedHash = this.computeChecksum(file.content);
      if (computedHash !== file.checksum) {
        throw new Error(`Checksum mismatch for file ${file.path}: expected ${file.checksum}, calculated ${computedHash}`);
      }
      await fsService.writeFile(destPath, file.content);
      extractedPaths.push(destPath);
    }

    logger.info('Virtual archive extracted', {
      path: archiveFilePath,
      extractedCount: extractedPaths.length,
      destination: destDir
    });

    eventBus.emit('archive:extracted', {
      archive: archiveFilePath,
      files: extractedPaths
    });

    return {
      success: true,
      fileCount: extractedPaths.length,
      extractedPaths
    };
  }
}

export const archiveService = new ArchiveService();
export default archiveService;
