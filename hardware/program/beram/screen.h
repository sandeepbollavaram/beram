// The picture. It knows no letters: runs of sixteen colours come from the server, see server/picture.js.
#pragma once
#include <Arduino.h>
#include <SPI.h>
#include <Wire.h>
#include <initializer_list>
#include "pins.h"

constexpr int WIDE = 320, HIGH_ = 480;
constexpr uint16_t rgb(uint32_t c) { return ((c >> 8) & 0xf800) | ((c >> 5) & 0x07e0) | ((c >> 3) & 0x001f); }
/** The same sixteen as COLOURS in server/picture.js; a test compares them. */
constexpr uint32_t COLOURS[16] = {0xfaf6ea, 0xadafb0, 0x606875, 0x13213b, 0xdeb5a5, 0xc17460, 0xa5331b, 0xabc2b3, 0x5d8e7b, 0x0f5a44, 0xf0a030, 0xffffff, 0xdcd6c6, 0x5d8e7b, 0xabc2b3, 0xfaf6ea};

/** Reads runs one after the other: colour in the upper half of a byte, length in the lower. */
class Runs {
 public:
  Runs(const uint8_t *from, size_t size) : at(from), end(from + size) {}
  bool next(uint8_t &colour, uint32_t &length) {
    if (at >= end) return false;
    colour = *at >> 4; length = *at++ & 15;
    if (length == 13) { if (at >= end) return false; length = 13 + *at++; }
    else if (length == 14) { if (at + 1 >= end) return false; length = at[0] | (at[1] << 8); at += 2; }
    return true;
  }

 private:
  const uint8_t *at, *end;
};

class Screen {
 public:
  void begin() {
    more(0x03, 0x7d); reset(true); delay(10); reset(false); delay(10); reset(true); delay(200); // pin 1 of the expander is the reset of the picture, pin 7 switches the loudspeaker on
    pinMode(LCD_DC, OUTPUT); bus.begin(LCD_SCLK, LCD_MISO, LCD_MOSI, -1);
    order(0x01); delay(120); order(0x11); delay(120);
    order(0xf0, {0xc3}); order(0xf0, {0x96}); order(0x36, {0x48}); order(0x3a, {0x55}); order(0xb4, {0x01}); order(0xb6, {0x80, 0x02, 0x3b});
    order(0xe8, {0x40, 0x8a, 0x00, 0x00, 0x29, 0x19, 0xa5, 0x33}); order(0xc1, {0x06}); order(0xc2, {0xa7}); order(0xc5, {0x18}); delay(120);
    order(0xe0, {0xf0, 0x09, 0x0b, 0x06, 0x04, 0x15, 0x2f, 0x54, 0x42, 0x3c, 0x17, 0x14, 0x18, 0x1b}); order(0xe1, {0xe0, 0x09, 0x0b, 0x06, 0x04, 0x03, 0x2b, 0x43, 0x42, 0x3b, 0x16, 0x14, 0x17, 0x1b}); delay(120);
    order(0xf0, {0x3c}); order(0xf0, {0x69}); order(0x21); fill(0, 0, WIDE, HIGH_, 0); order(0x29); delay(20); pinMode(LCD_LIGHT, OUTPUT); light(220);
  }
  void light(uint8_t strong) { analogWrite(LCD_LIGHT, strong); }
  /** Runs of a picture w wide. What is missing at the end stays as it was. */
  void show(const uint8_t *runs, size_t size, int x = 0, int y = 0, int w = WIDE, int h = HIGH_) {
    window(x, y, w, h); Runs all(runs, size); uint8_t colour; uint32_t length, left = w * h; size_t n = 0;
    while (left && all.next(colour, length)) { const uint16_t c = rgb(COLOURS[colour]); if (length > left) length = left; left -= length; while (length--) { dots[n++] = c; if (n == PIECE) { bus.writePixels(dots, n * 2); n = 0; } } }
    if (n) bus.writePixels(dots, n * 2);
    bus.endTransaction();
  }
  void fill(int x, int y, int w, int h, uint8_t colour) {
    window(x, y, w, h); for (size_t i = 0; i < PIECE; i++) dots[i] = rgb(COLOURS[colour]);
    for (uint32_t left = w * h; left;) { const size_t n = left < PIECE ? left : PIECE; bus.writePixels(dots, n * 2); left -= n; }
    bus.endTransaction();
  }
  /** Has a finger just come down? Asked again and again. */
  bool touched(int &x, int &y) {
    Wire.beginTransmission(TOUCH); Wire.write(0x02); if (Wire.endTransmission(false) || Wire.requestFrom(TOUCH, 5) != 5) return false;
    const uint8_t n = Wire.read() & 15, a = Wire.read(), b = Wire.read(), c = Wire.read(), d = Wire.read(); const bool now = n == 1 || n == 2, fresh = now && !down; down = now;
    if (fresh) { x = ((a & 15) << 8) | b; y = ((c & 15) << 8) | d; }
    return fresh;
  }

 private:
  static constexpr size_t PIECE = 2048;
  SPIClass bus{FSPI}; uint16_t dots[PIECE]; bool down = false;
  static void more(uint8_t where, uint8_t what) { Wire.beginTransmission(MORE_PINS); Wire.write(where); Wire.write(what); Wire.endTransmission(); }
  static void reset(bool high) { more(0x01, high ? 0xff : 0xfd); }
  void order(uint8_t what, std::initializer_list<uint8_t> with = {}) {
    bus.beginTransaction(SPISettings(40000000, MSBFIRST, SPI_MODE0)); digitalWrite(LCD_DC, LOW); bus.write(what); digitalWrite(LCD_DC, HIGH); for (uint8_t b : with) bus.write(b); bus.endTransaction();
  }
  void window(int x, int y, int w, int h) {
    const int r = x + w - 1, b = y + h - 1; order(0x2a, {uint8_t(x >> 8), uint8_t(x), uint8_t(r >> 8), uint8_t(r)}); order(0x2b, {uint8_t(y >> 8), uint8_t(y), uint8_t(b >> 8), uint8_t(b)});
    bus.beginTransaction(SPISettings(40000000, MSBFIRST, SPI_MODE0)); digitalWrite(LCD_DC, LOW); bus.write(0x2c); digitalWrite(LCD_DC, HIGH);
  }
};
