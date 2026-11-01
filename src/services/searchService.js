import { appRegistry } from './appRegistry.js';
import { recentItemsService } from './recentItemsService.js';
import { fsService } from './fsService.js';

const SETTINGS_INDEX = [
  { id: 'settings_system', name: 'System Info & Specifications', category: 'Settings', tab: 'system' },
  { id: 'settings_display', name: 'Display & Brightness', category: 'Settings', tab: 'display' },
  { id: 'settings_appearance', name: 'Themes, Dark Mode & Colors', category: 'Settings', tab: 'appearance' },
  { id: 'settings_personalization', name: 'Wallpapers & Desktop Layout', category: 'Settings', tab: 'personalization' },
  { id: 'settings_sound', name: 'Sound & Audio Synthesizer', category: 'Settings', tab: 'sound' },
  { id: 'settings_network', name: 'Network Adapters & IP Configuration', category: 'Settings', tab: 'network' },
  { id: 'settings_storage', name: 'Storage, Volumes & Factory Reset', category: 'Settings', tab: 'storage' },
  { id: 'settings_diagnostics', name: 'Service Health & Diagnostics', category: 'Settings', tab: 'diagnostics' },
  { id: 'settings_security', name: 'Privacy, Permissions & Context Isolation', category: 'Settings', tab: 'security' },
  { id: 'settings_keyboard', name: 'Keyboard Shortcuts & Hotkeys', category: 'Settings', tab: 'keyboard' },
  { id: 'settings_apps', name: 'Applications Catalog & Default Apps', category: 'Settings', tab: 'apps' },
  { id: 'settings_logs', name: 'Developer Logs & Live Telemetry', category: 'Settings', tab: 'logs' },
  { id: 'settings_kernel', name: 'Bare-Metal Microkernel Specs', category: 'Settings', tab: 'kernel' }
];

const COMMANDS_INDEX = [
  { id: 'cmd_lock', name: 'Lock Workstation', desc: 'Lock the current OS session', action: 'lock' },
  { id: 'cmd_restart', name: 'Restart SIS OS', desc: 'Reboot the OS desktop environment', action: 'restart' },
  { id: 'cmd_shutdown', name: 'Shutdown Session', desc: 'Log out and shut down', action: 'shutdown' },
  { id: 'cmd_terminal', name: 'Open Terminal', desc: 'Launch Posix shell CLI', action: 'terminal' },
  { id: 'cmd_files', name: 'Open Files Explorer', desc: 'Browse file system drives', action: 'files' },
  { id: 'cmd_monitor', name: 'Open System Monitor', desc: 'View CPU and RAM telemetry', action: 'monitor' }
];

class SearchService {
  calculateScore(query, target) {
    if (!query || !target) return 0;
    const q = query.toLowerCase().trim();
    const t = target.toLowerCase().trim();

    if (t === q) return 100;
    if (t.startsWith(q)) return 80;
    if (t.split(/[\s_-]+/).some(word => word.startsWith(q))) return 65;
    if (t.includes(q)) return 45;

    // Lightweight fuzzy match
    let qIdx = 0;
    for (let i = 0; i < t.length && qIdx < q.length; i++) {
      if (t[i] === q[qIdx]) qIdx++;
    }
    if (qIdx === q.length) return 25;

    return 0;
  }

  async search(rawQuery) {
    const query = (rawQuery || '').trim();
    if (!query) {
      const emptyArr = [];
      emptyArr.results = emptyArr;
      emptyArr.query = '';
      return emptyArr;
    }

    const results = [];

    // 1. Applications Search
    const apps = appRegistry.getAll();
    for (const app of apps) {
      const nameScore = this.calculateScore(query, app.name);
      const titleScore = this.calculateScore(query, app.title || '');
      const descScore = this.calculateScore(query, app.desc || '');
      const maxScore = Math.max(nameScore, titleScore, descScore * 0.7);

      if (maxScore > 0) {
        results.push({
          id: app.id,
          title: app.name,
          subtitle: app.desc,
          domain: 'apps',
          type: 'Application',
          target: { ...app, launchId: app.id },
          icon: app.icon,
          score: maxScore + 10 // Apps get a slight priority boost
        });
      }
    }

    // 2. Settings Search
    for (const s of SETTINGS_INDEX) {
      const score = this.calculateScore(query, s.name);
      if (score > 0) {
        results.push({
          id: s.id,
          title: s.name,
          subtitle: `Settings → ${s.category}`,
          domain: 'settings',
          type: 'Settings',
          target: { launchId: 'settings', tab: s.tab },
          score
        });
      }
    }

    // 3. System Commands Search
    for (const cmd of COMMANDS_INDEX) {
      const nameScore = this.calculateScore(query, cmd.name);
      const descScore = this.calculateScore(query, cmd.desc);
      const score = Math.max(nameScore, descScore);
      if (score > 0) {
        results.push({
          id: cmd.id,
          title: cmd.name,
          subtitle: cmd.desc,
          domain: 'commands',
          type: 'Command',
          target: { commandAction: cmd.action },
          score
        });
      }
    }

    // 4. Recent Items
    const recents = recentItemsService.getItems();
    for (const r of recents) {
      const score = this.calculateScore(query, r.name);
      if (score > 0) {
        results.push({
          id: `recent_${r.id}`,
          title: r.name,
          subtitle: r.path || 'Recent Item',
          domain: 'recents',
          type: 'Recent',
          target: r,
          score: score - 5
        });
      }
    }

    // Sort by descending score
    results.sort((a, b) => b.score - a.score);

    const finalResults = results.slice(0, 15);
    finalResults.results = finalResults;
    finalResults.query = query;
    return finalResults;
  }
}

export const searchService = new SearchService();
export default searchService;
