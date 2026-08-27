@echo off
echo ===================================================
echo   SIS OS - Bare-Metal Kernel Builder
echo ===================================================

echo [1/4] Assembling bootloader (boot.asm)...
nasm -f bin boot.asm -o boot.bin
if %errorlevel% neq 0 (
    echo [ERROR] NASM failed to compile boot.asm!
    pause
    exit /b %errorlevel%
)

echo [2/4] Assembling kernel entry (kernel_entry.asm)...
nasm -f elf32 kernel_entry.asm -o kernel_entry.o

echo [3/4] Compiling kernel C source (kernel.c)...
gcc -m32 -ffreestanding -c kernel.c -o kernel.o

echo [4/4] Linking into flat OS image (os-image.bin)...
ld -m i386pe -o kernel.bin -T linker.ld kernel_entry.o kernel.o --oformat binary 2>nul || (
    gcc -m32 -nostdlib -Wl,-T,linker.ld kernel_entry.o kernel.o -o kernel.bin
)

copy /b boot.bin + kernel.bin os-image.bin > nul

echo.
echo [SUCCESS] os-image.bin created successfully!
echo.
echo Launching SIS OS in QEMU emulator...
qemu-system-x86_64 -drive format=raw,file=os-image.bin
