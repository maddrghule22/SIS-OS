# 🌌 SIS OS - Operating System

**SIS OS** is an Operating System built from scratch, available in two formats:
1. **Desktop GUI Operating System** (Standalone Windows Desktop Application via Electron)
2. **Bare-Metal x86 Kernel** (16-bit Bootloader + 32-bit Protected Mode C Kernel running in QEMU emulator)

---

## 🖥️ Mode 1: Run as a Standalone Desktop Application (Electron)

Runs as a native Windows desktop app in its own frameless/windowed desktop environment with the full glassmorphic UI, Virtual File System, Terminal, Window Manager, and 9 built-in applications.

### Quick Start:
```bash
# 1. Open terminal in project directory
cd "c:\Users\darsh\OneDrive\Desktop\SIS OS"

# 2. Launch native desktop window
npm run electron:dev
```

### Features:
- **Glassmorphic Desktop**: Drag-selection, customizable wallpapers, start menu, system tray, and control center.
- **Window Management Engine**: Draggable, resizable (8 edges/corners), minimizable, maximizable, and z-index focus.
- **Virtual File System (VFS)**: Persistent storage in browser/local storage with `/home/user`, `/Desktop`, `/Documents`, `/System`.
- **Audio Synthesizer**: Web Audio API synthesized boot chime and clicks.
- **Built-in System Apps**:
  - 📁 File Explorer
  - 💻 Terminal (SIS Shell with `neofetch`, `matrix`, `js` eval, VFS commands)
  - 📝 Code & Text Editor
  - ⚙️ Settings App (Wallpapers, Themes, Accent colors)
  - 📊 Task Manager & System Monitor (Live CPU/RAM charts)
  - 🌐 Web Browser (Tabs & Bookmarks)
  - 🧮 Scientific Calculator
  - 🎨 Canvas Paint & PNG Exporter
  - 🎮 Retro Snake Arcade Game

---

## ⚡ Mode 2: Run Bare-Metal Kernel in QEMU Emulator

Runs a low-level x86 bare-metal kernel written from scratch in NASM Assembly and C.

### Quick Start:
1. Install NASM and QEMU (via Windows Terminal / PowerShell):
   ```powershell
   winget install NASM.NASM
   winget install SoftwareFreedomConservancy.QEMU
   ```
2. Build and boot in QEMU:
   ```cmd
   cd baremetal_kernel
   build.bat
   ```
