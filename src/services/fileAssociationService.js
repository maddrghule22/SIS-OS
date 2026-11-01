import { appRegistry } from './appRegistry.js';
import { settingsService } from './settingsService.js';
import { logger } from './logger.js';

const DEFAULT_EXT_MAPPINGS = {
  txt: 'textEditor',
  md: 'textEditor',
  json: 'textEditor',
  js: 'textEditor',
  jsx: 'textEditor',
  html: 'textEditor',
  css: 'textEditor',
  log: 'textEditor',
  ini: 'textEditor',
  c: 'textEditor',
  h: 'textEditor',
  asm: 'textEditor',
  mp3: 'mediaPlayer',
  wav: 'mediaPlayer',
  ogg: 'mediaPlayer',
  png: 'paint',
  jpg: 'paint',
  jpeg: 'paint',
  svg: 'paint',
  sh: 'terminal',
  bat: 'terminal'
};

const COMPATIBLE_APPS_MAP = {
  txt: ['textEditor'],
  md: ['textEditor'],
  json: ['textEditor'],
  js: ['textEditor', 'terminal'],
  jsx: ['textEditor'],
  html: ['textEditor', 'browser'],
  css: ['textEditor'],
  log: ['textEditor', 'terminal'],
  ini: ['textEditor'],
  c: ['textEditor'],
  h: ['textEditor'],
  asm: ['textEditor'],
  mp3: ['mediaPlayer'],
  wav: ['mediaPlayer'],
  ogg: ['mediaPlayer'],
  png: ['paint'],
  jpg: ['paint'],
  jpeg: ['paint'],
  svg: ['paint', 'textEditor'],
  sh: ['terminal', 'textEditor'],
  bat: ['terminal', 'textEditor']
};

class FileAssociationService {
  constructor() {
    this.customMappings = {};
    this.init();
  }

  async init() {
    try {
      const stored = await settingsService.get('file_associations');
      if (stored && typeof stored === 'object') {
        this.customMappings = stored;
      }
    } catch (_) {}
  }

  getExtension(filePath) {
    if (!filePath || typeof filePath !== 'string') return '';
    const parts = filePath.split(/[/\\]/).pop().split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  }

  getDefaultAppForExt(ext) {
    const cleanExt = (ext || '').replace(/^\./, '').toLowerCase();
    if (this.customMappings[cleanExt]) {
      return this.customMappings[cleanExt];
    }
    return DEFAULT_EXT_MAPPINGS[cleanExt] || 'textEditor';
  }

  async setDefaultAppForExt(ext, appId) {
    const cleanExt = (ext || '').replace(/^\./, '').toLowerCase();
    // Validate appId exists
    if (!appRegistry.getById(appId)) {
      throw new Error(`Cannot associate unknown application ID: ${appId}`);
    }
    this.customMappings[cleanExt] = appId;
    await settingsService.set('file_associations', this.customMappings);
    logger.info('FileAssociation updated', { ext: cleanExt, appId });
    return true;
  }

  getCompatibleApps(filePathOrExt) {
    const ext = filePathOrExt.includes('.') || filePathOrExt.includes('/') || filePathOrExt.includes('\\')
      ? this.getExtension(filePathOrExt)
      : filePathOrExt.toLowerCase();

    const appIds = COMPATIBLE_APPS_MAP[ext] || ['textEditor'];
    return appIds
      .map(id => appRegistry.getById(id))
      .filter(Boolean);
  }

  async openFile(filePath, openWindowFn) {
    if (!filePath) return false;
    const ext = this.getExtension(filePath);
    const appId = this.getDefaultAppForExt(ext);
    
    logger.info('FileAssociation.openFile', { filePath, ext, resolvedApp: appId });
    if (typeof openWindowFn === 'function') {
      openWindowFn(appId, { filePath });
      return true;
    }
    return false;
  }

  getAppForFile(filePath) {
    const ext = this.getExtension(filePath);
    return this.getDefaultAppForExt(ext);
  }

  getAllAssociations() {
    const allExts = Array.from(new Set([...Object.keys(DEFAULT_EXT_MAPPINGS), ...Object.keys(this.customMappings)]));
    const map = {};
    for (const ext of allExts) {
      map[ext] = this.getDefaultAppForExt(ext);
    }
    return map;
  }

  getAllAssociationsList() {
    const map = this.getAllAssociations();
    return Object.entries(map).map(([ext, appId]) => ({
      extension: `.${ext}`,
      appId,
      appName: appRegistry.getById(appId)?.name || appId
    }));
  }
}

export const fileAssociationService = new FileAssociationService();
export default fileAssociationService;
