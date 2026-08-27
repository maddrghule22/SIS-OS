# SIS OS - Bare-Metal Kernel

This directory contains the low-level x86 bare-metal Operating System kernel written from scratch in NASM Assembly and C99.

## Architecture
- **Bootloader (`boot.asm`)**: 16-bit real mode BIOS bootloader that enables the A20 line, loads kernel sectors from disk into memory at `0x1000`, configures the GDT (Global Descriptor Table), and performs the far jump to 32-bit Protected Mode.
- **Kernel Entry (`kernel_entry.asm`)**: 32-bit assembly trampoline that invokes `kernel_main()` in C.
- **Kernel Core (`kernel.c`)**: C kernel with VGA text-mode memory mapped driver at `0xB8000`, terminal printing with colors, cursor position handling, scrolling, and system specs.
- **Linker Script (`linker.ld`)**: Combines sections into a flat binary at origin `0x1000`.

## Quick Start on Windows

### 1. Prerequisites (Install with Winget)
Open PowerShell and run:
```powershell
winget install NASM.NASM
winget install SoftwareFreedomConservancy.QEMU
```

### 2. Build & Launch in QEMU
Double-click `build.bat` or run:
```cmd
cd baremetal_kernel
build.bat
```
