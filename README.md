# 🌌 SIS OS Pro — Production Desktop Operating System

[![Build & Test](https://img.shields.io/badge/tests-100%20passed%20(100%25)-10b981.svg)]()
[![Platform](https://img.shields.io/badge/platform-Electron%20%7C%20React%20%7C%20Vite-00f2fe.svg)]()
[![Kernel](https://img.shields.io/badge/baremetal_kernel-x86__64%20Protected%20Mode%20(Experimental)-f59e0b.svg)]()

**SIS OS** is a production-grade desktop operating-system environment and internal window manager running on a robust Electron architecture with real hardware telemetry, filesystem management, process monitoring, capability-based security permissions, and native application suites.

---

## 🏛️ System Architecture

```text
┌──────────────────────────────────────────────────────────┐
│                       SIS OS SHELL                       │
│  Desktop Canvas • Taskbar • Start • Global Search (Ctrl+K)│
│       8-Quadrant Magnetic Docking Window Manager         │
├──────────────────────────────────────────────────────────┤
│                   SYSTEM APPLICATIONS                    │
│ Files • Terminal • Settings • System Monitor • Editor    │
│ Calculator • About • Media Player • Network Inspector    │
├──────────────────────────────────────────────────────────┤
│                       OS SERVICES                        │
│ ServiceManager • SessionService • StorageService         │
│ NetworkService • PowerService • SecurityService          │
│ ResourceSampler • SystemEventBus • ApplicationManager    │
├──────────────────────────────────────────────────────────┤
│                    ELECTRON PLATFORM                     │
│ Context Isolation • Validated Typed IPC • Preload Bridge │
├──────────────────────────────────────────────────────────┤
│             EXPERIMENTAL BARE-METAL KERNEL               │
│ Multiboot2 • Frame Allocator • Round-Robin Task Switcher │
└──────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- npm

### 1. Installation
```bash
npm install
```

### 2. Development Mode
Launches Vite development server alongside Electron with hot module reloading:
```bash
npm run electron:dev
```

### 3. Production Build & Execution
Compiles production frontend bundle and launches directly from `dist/`:
```bash
# Build optimized bundle
npm run build

# Launch production desktop without dev server
npm run electron:start
```

### 4. Running Unit Tests
Executes the full automated test suite (100 unit tests across all 24 OS stages, subsystems, services and registries):
```bash
npm test
```

---

## ✨ Features & Subsystems

### 1. Desktop Shell & Window Manager
- **Z-Index Compositor**: Deterministic monotonic counter bringing active windows forward without collisions.
- **8-Directional Resizing**: Handles for `N`, `S`, `E`, `W`, `NE`, `NW`, `SE`, `SW` enforcing application geometry constraints.
- **8-Quadrant Magnetic Docking**: Real-time edge detection and frosted-glass `SnapPreview` overlay (Left, Right, Top, Bottom halves, and 4 corner quadrants).
- **Geometry Memory**: Restoring maximized or snapped windows accurately returns them to their previous coordinates (`prevGeometry`).
- **Desktop Icons**: Single-click select, double-click launch, drag repositioning with `localStorage` persistence.
- **Global Hotkeys**:
  - `Ctrl + K`: Global Search overlay across apps, files, settings, and commands
  - `Alt + Tab`: Visual application switcher carousel
  - `Win + D`: Show Desktop strip toggle
  - `Win + E`: Files Explorer
  - `Win + R`: Terminal Shell
  - `Win + L`: Lock Workstation Screen
  - `Ctrl + Alt + Del`: System Monitor & Task Manager
  - `Escape`: Close open dialogs, menus, and overlays

### 2. Core OS Services & Security
- **`ServiceManager`**: Coordinates lifecycle (`initializeAll`, `startAll`, `stopAll`, `getDiagnostics`) for all 10 registered OS services.
- **`SecurityService`**: Capability-based permission engine (`filesystem.read`, `filesystem.write`, `filesystem.delete`, `terminal.execute`, `system.power`, `process.read`, `process.control`, `network.read`).
- **`SessionService` & Lock Screen**: Session persistence across locks, digital clock, user profile identification, and power operations.
- **`ResourceSampler`**: Periodic non-blocking hardware sampling (CPU load, memory breakdown, network interfaces) eliminating duplicate polling loops.
- **`SystemEventBus`**: High-performance internal event bus (`system:ready`, `system:sleep`, `system:wake`, `network:online`, `application:crashed`).
- **`ApplicationManager`**: Application lifecycle, crash isolation recovery, and startup application execution.

---

## 📦 Native Application Suite

| Application | Description | Features |
| :--- | :--- | :--- |
| **Files** | Production File Explorer | Dynamic paths, navigation history (`Back`/`Forward`/`Up`), breadcrumbs, drive volumes, custom OS confirmation modals, properties dialog. |
| **Terminal** | Posix Shell Interpreter | Multi-tab session manager, posix commands (`ls`, `cd`, `cat`, `mkdir`, `rm`, `ps`, `neofetch`, `uptime`), command history (`↑`/`↓`), `Ctrl+L`, `Ctrl+C`. |
| **Settings** | Complete OS Configuration | 13 categories: System, Display, Appearance, Personalization, Sound, Network, Storage, Diagnostics, Security, Keyboard, Applications, Developer Logs, Kernel. |
| **System Monitor** | Task Manager & Telemetry | Bounded 60-sample SVG CPU graph, memory progress meters, sortable process table, system uptime. |
| **Code Editor** | Text & Code Editor | Multi-document tabs, dirty state tracking, line numbers, `Ctrl+N`/`Ctrl+O`/`Ctrl+S`, unsaved changes warning modal. |
| **Calculator** | Mathematical Engine | Safe Shunting-yard RPN parser without `eval()`, parentheses support, keyboard handler, calculation history drawer. |
| **About SIS OS** | System Specifications | Hardware info, Electron/Node versions, honest bare-metal kernel status. |
| **App Store** | Package Management Hub | Discover, install, and uninstall applications with dependency resolution and category filtering. |
| **Disk Manager** | Storage & Volume Architect | Create, mount, format, and inspect virtual disks and storage allocation. |
| **Control Center** | Quick Settings & Toggles | Fast access to Wi-Fi, Bluetooth, Night Light, Volume, Brightness, and DND controls. |
| **Benchmark** | Real-time System Stress Test | Multi-threaded CPU, memory bandwidth, and storage throughput stress tests with scoring. |
| **Log Viewer** | System Journal & Cron Diagnostics | Query structured OS event stream, mask sensitive tokens, and monitor background cron daemons. |
| **Device Manager** | Hardware & Peripheral Controller | Inspect PCIe, USB, UART and ACPI virtual hardware, hot-plug flash drives, and configure power plans. |
| **Archive Manager** | Virtual Archive & Compression Studio | Inspect, pack, test integrity, and extract virtual archives (.sfs, .tar, .zip) with CRC32 checksum verification. |
| **User Accounts** | Multi-User & RBAC Subsystem | Manage virtual accounts, credentials, group memberships, fast user switching, and sudoers privileges. |
| **Package Manager** | Software Repository & Package Subsystem | Query repositories, install packages and libraries with recursive dependency resolution, remove packages, and verify file integrity. |
| **Firewall** | Network Security & Packet Filtering | Stateful packet inspection, UFW rule chains, security profiles (Desktop, Strict, Server, Permissive), and live packet simulator. |
| **Containers** | Container & MicroVM Runtime Studio | Pull OCI images, launch isolated containers, inspect live logs, and exec commands in namespaces (docker/podman). |
| **Clipboard Hub** | Clipboard History & IPC Data Hub | Multi-entry clipboard ring buffer, type detection, snippet pinning, search filtering, and pbcopy/pbpaste CLI integration. |
| **Services** | Systemd Daemon Controller | Start, stop, restart, enable/disable background units and inspect journal output (systemctl). |
| **Keychain Vault** | Secrets & Credentials Manager | PIN-locked secrets vault for API tokens and SSH keys with masked previews (ault). |
| **Automation** | Workflow & Task Studio | Multi-step automation pipelines across power, firewall, systemd, and snapshots (workflow). |
| **Certificates** | Virtual CA & TLS Trust Store | Issue, verify, and revoke X.509-style TLS certificates under SIS-OS Root CA (openssl). |
| **Diagnostics Hub** | Telemetry & Support Bundles | Cross-subsystem readiness scoring and diagnostic JSON bundle export (sysdiag). |
| **SIS Defender** | Antivirus & Endpoint Protection | Real-time shield, EICAR/heuristic scanning (vscan), quarantine vault, and WASM/AV compatibility exclusions. |
| **SIS AGI Core** | Autonomous Intelligence & LLM Bridge | Natural-language OS control, autonomous self-healing (utoHeal), Spotlight AI (Ctrl+K), and Gemini/OpenAI API bridge. |
| **DOOM (1993)** | Real x86 DOSBox WASM & GPU Tester | Real Shareware DOOM.EXE + DOOM1.WAD running via js-dos WebAssembly with live WebGL 2.0 GPU driver telemetry. |
| **Media Player** | Audio Player & Synth | Web Audio API visualizer with playback controls. |
| **Network Inspector** | Interface Diagnostics | Real adapter discovery, IPv4/MAC address tables, ping latency diagnostics. |
| **Canvas Paint** | Drawing & Graphics Tool | Freehand sketching canvas with brush controls and image exporter. |
| **Retro Snake** | Arcade Entertainment | Classic arcade game with high score tracking. |

---

## ⚡ Bare-Metal Microkernel (`baremetal_kernel/`)

The repository includes an experimental low-level x86_64 protected mode microkernel written in NASM assembly and C:
- **Multiboot2 Compliant Header**
- **Physical Frame Bitmap Allocator**
- **Cooperative Round-Robin Task Switcher**
- **Interrupt Descriptor Table (IDT) & 8259 PIC Remapper**
- **VGA 80x25 Text Mode & 16550 UART Serial Drivers**

To compile and test in QEMU:
```powershell
cd baremetal_kernel
.\build.bat
```

---

## 📄 License & Integrity
Developed with a strict focus on system security, process isolation, and clean software architecture.
