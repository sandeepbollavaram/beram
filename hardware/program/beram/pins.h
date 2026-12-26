// Which wire goes where. The upper half is fixed on the Waveshare ESP32-S3-Touch-LCD-3.5, the lower half is our board.
#pragma once

constexpr int LCD_SCLK = 5, LCD_MOSI = 1, LCD_MISO = 2, LCD_DC = 3, LCD_LIGHT = 6;   // the picture: ST7796
constexpr int WIRE_SDA = 8, WIRE_SCL = 7;                                             // touch, sound chip, more pins
constexpr int TOUCH = 0x38, CODEC = 0x18, MORE_PINS = 0x20, POWER = 0x34;             // FT6336, ES8311, TCA9554, AXP2101
constexpr int SAY_MCLK = 12, SAY_BCLK = 13, SAY_WS = 15, SAY_DATA = 16;               // Beram's voice

constexpr int EAR_CLOCK = 40, EAR_WS = 41, EAR_DATA = 42, EARS_ON = 21;               // two INMP441; high: the ear switch is on
constexpr int KNOB = 39, LIGHTS = 38;                                                 // to ground when pressed; five WS2812B
constexpr int PRINT_OUT = 17, PRINT_IN = 18, PRINT_BUSY = 48;                         // the serial line of the bill printer
