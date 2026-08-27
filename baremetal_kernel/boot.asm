; =============================================================================
; SIS OS - 16-bit / 32-bit Bootloader (x86)
; =============================================================================
[bits 16]
[org 0x7c00]

KERNEL_OFFSET equ 0x1000   ; Memory offset where kernel is loaded

start:
    ; Set up segments & stack
    mov [BOOT_DRIVE], dl
    xor ax, ax
    mov ds, ax
    mov es, ax
    mov ss, ax
    mov sp, 0x9000

    ; Print real mode boot message
    mov si, MSG_REAL_MODE
    call print_string_16

    ; Load kernel from disk into memory
    call load_kernel

    ; Switch to 32-bit Protected Mode
    call switch_to_pm

    jmp $

; -----------------------------------------------------------------------------
; 16-bit Real Mode String Printing (BIOS INT 10h)
; -----------------------------------------------------------------------------
print_string_16:
    pusha
.loop:
    lodsb
    or al, al
    jz .done
    mov ah, 0x0e
    int 0x10
    jmp .loop
.done:
    popa
    ret

; -----------------------------------------------------------------------------
; Load Kernel Sectors from Disk (BIOS INT 13h)
; -----------------------------------------------------------------------------
load_kernel:
    mov bx, KERNEL_OFFSET
    mov dh, 15              ; Load 15 sectors
    mov dl, [BOOT_DRIVE]
    mov ch, 0               ; Cylinder 0
    mov dh, 0               ; Head 0
    mov cl, 2               ; Start reading from sector 2 (after boot sector)
    mov ah, 0x02            ; BIOS read sector function
    mov al, 15              ; Number of sectors to read
    int 0x13
    jc disk_error
    ret

disk_error:
    mov si, MSG_DISK_ERR
    call print_string_16
    jmp $

; -----------------------------------------------------------------------------
; Global Descriptor Table (GDT) for 32-bit Protected Mode
; -----------------------------------------------------------------------------
gdt_start:
    dd 0x0                  ; Null descriptor
    dd 0x0

; Kernel Code Segment Descriptor
gdt_code:
    dw 0xffff               ; Limit low (16 bits)
    dw 0x0                  ; Base low (16 bits)
    db 0x0                  ; Base middle (8 bits)
    db 10011010b            ; Access Byte (Present, Ring 0, Executable, Readable)
    db 11001111b            ; Flags + Limit High
    db 0x0                  ; Base High

; Kernel Data Segment Descriptor
gdt_data:
    dw 0xffff
    dw 0x0
    db 0x0
    db 10010010b            ; Access Byte (Present, Ring 0, Writable)
    db 11001111b
    db 0x0

gdt_end:

gdt_descriptor:
    dw gdt_end - gdt_start - 1
    dd gdt_start

CODE_SEG equ gdt_code - gdt_start
DATA_SEG equ gdt_data - gdt_start

; -----------------------------------------------------------------------------
; Switch to 32-bit Protected Mode
; -----------------------------------------------------------------------------
switch_to_pm:
    cli                     ; Disable interrupts
    lgdt [gdt_descriptor]  ; Load GDT descriptor table
    mov eax, cr0
    or eax, 0x1             ; Set Protected Mode bit in CR0
    mov cr0, eax
    jmp CODE_SEG:init_pm    ; Far jump to 32-bit code segment to flush pipeline

[bits 32]
init_pm:
    ; Update segment registers for 32-bit mode
    mov ax, DATA_SEG
    mov ds, ax
    mov ss, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ebp, 0x90000
    mov esp, ebp

    ; Jump directly to loaded C Kernel
    call KERNEL_OFFSET
    jmp $

; -----------------------------------------------------------------------------
; Data Variables
; -----------------------------------------------------------------------------
BOOT_DRIVE      db 0
MSG_REAL_MODE   db ">> [SIS OS] Booting in 16-bit Real Mode...", 0x0d, 0x0a, 0
MSG_DISK_ERR    db ">> [ERROR] Disk read failed!", 0

; Boot Sector Padding & Signature
times 510-($-$$) db 0
dw 0xaa55
