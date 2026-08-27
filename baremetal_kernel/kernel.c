/* =============================================================================
   SIS OS - Bare-Metal Kernel Core (C99 / x86 Protected Mode)
   ============================================================================= */

#define VGA_ADDRESS 0xB8000
#define VGA_WIDTH 80
#define VGA_HEIGHT 25

// VGA Color Constants
enum vga_color {
    COLOR_BLACK = 0,
    COLOR_BLUE = 1,
    COLOR_GREEN = 2,
    COLOR_CYAN = 3,
    COLOR_RED = 4,
    COLOR_MAGENTA = 5,
    COLOR_BROWN = 6,
    COLOR_LIGHT_GREY = 7,
    COLOR_DARK_GREY = 8,
    COLOR_LIGHT_BLUE = 9,
    COLOR_LIGHT_GREEN = 10,
    COLOR_LIGHT_CYAN = 11,
    COLOR_LIGHT_RED = 12,
    COLOR_LIGHT_MAGENTA = 13,
    COLOR_LIGHT_BROWN = 14,
    COLOR_WHITE = 15,
};

static volatile unsigned short* const vga_buffer = (unsigned short*)VGA_ADDRESS;
static int cursor_x = 0;
static int cursor_y = 0;
static unsigned char current_color = 0x0F;

static inline unsigned char vga_entry_color(enum vga_color fg, enum vga_color bg) {
    return fg | (bg << 4);
}

static inline unsigned short vga_entry(unsigned char uc, unsigned char color) {
    return (unsigned short)uc | ((unsigned short)color << 8);
}

void vga_clear(void) {
    for (int y = 0; y < VGA_HEIGHT; y++) {
        for (int x = 0; x < VGA_WIDTH; x++) {
            const int index = y * VGA_WIDTH + x;
            vga_buffer[index] = vga_entry(' ', current_color);
        }
    }
    cursor_x = 0;
    cursor_y = 0;
}

void vga_putc(char c) {
    if (c == '\n') {
        cursor_x = 0;
        cursor_y++;
    } else if (c == '\r') {
        cursor_x = 0;
    } else {
        const int index = cursor_y * VGA_WIDTH + cursor_x;
        vga_buffer[index] = vga_entry((unsigned char)c, current_color);
        cursor_x++;
        if (cursor_x >= VGA_WIDTH) {
            cursor_x = 0;
            cursor_y++;
        }
    }

    // Scroll if reaching bottom
    if (cursor_y >= VGA_HEIGHT) {
        for (int y = 1; y < VGA_HEIGHT; y++) {
            for (int x = 0; x < VGA_WIDTH; x++) {
                vga_buffer[(y - 1) * VGA_WIDTH + x] = vga_buffer[y * VGA_WIDTH + x];
            }
        }
        for (int x = 0; x < VGA_WIDTH; x++) {
            vga_buffer[(VGA_HEIGHT - 1) * VGA_WIDTH + x] = vga_entry(' ', current_color);
        }
        cursor_y = VGA_HEIGHT - 1;
    }
}

void vga_print(const char* str) {
    for (int i = 0; str[i] != '\0'; i++) {
        vga_putc(str[i]);
    }
}

void vga_print_color(const char* str, enum vga_color fg, enum vga_color bg) {
    unsigned char prev = current_color;
    current_color = vga_entry_color(fg, bg);
    vga_print(str);
    current_color = prev;
}

/* -----------------------------------------------------------------------------
   Kernel Main Entry Point
   ----------------------------------------------------------------------------- */
void kernel_main(void) {
    current_color = vga_entry_color(COLOR_LIGHT_CYAN, COLOR_BLACK);
    vga_clear();

    vga_print_color("================================================================================\n", COLOR_CYAN, COLOR_BLACK);
    vga_print_color("                         SIS OS - Bare-Metal Kernel v1.0                        \n", COLOR_WHITE, COLOR_BLUE);
    vga_print_color("================================================================================\n\n", COLOR_CYAN, COLOR_BLACK);

    vga_print_color("[ OK ] ", COLOR_LIGHT_GREEN, COLOR_BLACK);
    vga_print("CPU initialized in 32-bit Protected Mode (Ring 0)\n");

    vga_print_color("[ OK ] ", COLOR_LIGHT_GREEN, COLOR_BLACK);
    vga_print("GDT (Global Descriptor Table) active and configured\n");

    vga_print_color("[ OK ] ", COLOR_LIGHT_GREEN, COLOR_BLACK);
    vga_print("VGA Text Driver mapped to memory at 0x000B8000\n");

    vga_print_color("[ OK ] ", COLOR_LIGHT_GREEN, COLOR_BLACK);
    vga_print("Kernel loaded at memory address: 0x00001000\n\n");

    vga_print_color("--------------------------------------------------------------------------------\n", COLOR_DARK_GREY, COLOR_BLACK);
    vga_print_color("System Specifications:\n", COLOR_YELLOW, COLOR_BLACK);
    vga_print("  * Architecture: x86 (IA-32 Standard)\n");
    vga_print("  * Video Mode:   VGA 80x25 Color Text Matrix\n");
    vga_print("  * OS Kernel:    SIS-MicroCore v1.0.0\n");
    vga_print_color("--------------------------------------------------------------------------------\n\n", COLOR_DARK_GREY, COLOR_BLACK);

    vga_print_color("root@sis-os:/# ", COLOR_LIGHT_GREEN, COLOR_BLACK);
    vga_print_color("Kernel is running and ready.\n", COLOR_WHITE, COLOR_BLACK);

    // Halt loop
    while (1) {
        __asm__ __volatile__("hlt");
    }
}
