import { APPLICATION_REGISTRY, appRegistry } from '../services/appRegistry.js';

// Application Components
import { FileManagerApp } from './Files/FileManagerApp.jsx';
import { TerminalApp } from './Terminal/TerminalApp.jsx';
import { TaskManagerApp } from './SystemMonitor/TaskManagerApp.jsx';
import { SettingsApp } from './Settings/SettingsApp.jsx';
import { TextEditorApp } from './TextEditor/TextEditorApp.jsx';
import { CalculatorApp } from './Calculator/CalculatorApp.jsx';
import { AboutApp } from './About/AboutApp.jsx';
import { PaintApp } from './PaintApp.jsx';
import { SnakeApp } from './SnakeApp.jsx';
import { BrowserApp } from './BrowserApp.jsx';
import { MediaPlayerApp } from './MediaPlayer/MediaPlayerApp.jsx';
import { NetworkInspectorApp } from './NetworkInspector/NetworkInspectorApp.jsx';
import { AppStoreApp } from './AppStore/AppStoreApp.jsx';
import { DiskManagerApp } from './DiskManager/DiskManagerApp.jsx';
import { BenchmarkApp } from './Benchmark/BenchmarkApp.jsx';
import { LogViewerApp } from './LogViewer/LogViewerApp.jsx';
import { DeviceManagerApp } from './DeviceManager/DeviceManagerApp.jsx';
import { ArchiveManagerApp } from './ArchiveManager/ArchiveManagerApp.jsx';
import { UsersApp } from './Users/UsersApp.jsx';
import { PackageManagerApp } from './PackageManager/PackageManagerApp.jsx';
import { FirewallApp } from './Firewall/FirewallApp.jsx';
import { ContainerManagerApp } from './ContainerManager/ContainerManagerApp.jsx';
import { ClipboardManagerApp } from './ClipboardManager/ClipboardManagerApp.jsx';
import { ServiceManagerApp } from './ServiceManager/ServiceManagerApp.jsx';
import { KeychainApp } from './Keychain/KeychainApp.jsx';
import { AutomationStudioApp } from './AutomationStudio/AutomationStudioApp.jsx';
import { CertManagerApp } from './CertManager/CertManagerApp.jsx';
import { DiagnosticsHubApp } from './DiagnosticsHub/DiagnosticsHubApp.jsx';
import { DoomApp } from './Doom/DoomApp.jsx';
import { AntivirusApp } from './Antivirus/AntivirusApp.jsx';
import { AgiApp } from './AGI/AgiApp.jsx';
import { MarkdownNotesApp, HexViewerApp, CodePlaygroundApp } from './StoreApps/StoreExtraApps.jsx';

export const APP_COMPONENTS = {
  fileManager: FileManagerApp,
  terminal: TerminalApp,
  systemMonitor: TaskManagerApp,
  settings: SettingsApp,
  textEditor: TextEditorApp,
  calculator: CalculatorApp,
  about: AboutApp,
  paint: PaintApp,
  snake: SnakeApp,
  browser: BrowserApp,
  mediaPlayer: MediaPlayerApp,
  networkInspector: NetworkInspectorApp,
  appStore: AppStoreApp,
  diskManager: DiskManagerApp,
  benchmark: BenchmarkApp,
  logViewer: LogViewerApp,
  deviceManager: DeviceManagerApp,
  archiveManager: ArchiveManagerApp,
  usersManager: UsersApp,
  packageManager: PackageManagerApp,
  firewall: FirewallApp,
  containerManager: ContainerManagerApp,
  clipboardManager: ClipboardManagerApp,
  serviceManager: ServiceManagerApp,
  keychain: KeychainApp,
  automationStudio: AutomationStudioApp,
  certManager: CertManagerApp,
  diagnosticsHub: DiagnosticsHubApp,
  doom: DoomApp,
  antivirus: AntivirusApp,
  agiCore: AgiApp,
  markdownNotes: MarkdownNotesApp,
  hexViewer: HexViewerApp,
  codePlayground: CodePlaygroundApp
};

export const getAppComponent = (id) => APP_COMPONENTS[id] || null;

export { APPLICATION_REGISTRY, appRegistry };
export default appRegistry;
