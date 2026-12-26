// The bill printer. A bill is a strip of 384 dots, drawn by the server; the printer only burns dots.
#pragma once
#include <Arduino.h>
#include "pins.h"
#include "screen.h"

class Paper {
 public:
  void begin() {
    pinMode(PRINT_BUSY, INPUT_PULLDOWN); jobs = xQueueCreate(3, sizeof(Job)); xTaskCreatePinnedToCore([](void *me) { static_cast<Paper *>(me)->run(); }, "paper", 6144, this, 2, nullptr, 0);
  }
  /** Takes a copy of the runs. */
  void print(const uint8_t *runs, size_t size, int high) { Job j{static_cast<uint8_t *>(ps_malloc(size)), size, high}; if (!j.runs) return; memcpy(j.runs, runs, size); if (xQueueSend(jobs, &j, 0) != pdTRUE) free(j.runs); }
  uint32_t speed() const { return baud; }

 private:
  static constexpr int DOTS = 384, ROW = DOTS / 8, ROWS = 24;
  struct Job { uint8_t *runs; size_t size; int high; };
  QueueHandle_t jobs = nullptr; volatile uint32_t baud = 0;
  /** At what speed does it answer "how are you"? Printers of the same kind come with different speeds. */
  bool find() {
    for (uint32_t b : {9600u, 115200u, 19200u, 38400u, 57600u}) {
      Serial1.end(); Serial1.begin(b, SERIAL_8N1, PRINT_IN, PRINT_OUT); delay(30); while (Serial1.available()) Serial1.read();
      Serial1.write("\x10\x04\x01", 3); Serial1.flush(); const uint32_t start = millis(); while (millis() - start < 250) { if (Serial1.available() && (Serial1.read() & 0x93) == 0x12) { baud = b; return true; } delay(2); }
    }
    return false;
  }
  void run() {
    static uint8_t strip[8 + ROW * ROWS]; Job j;
    for (;;) {
      xQueueReceive(jobs, &j, portMAX_DELAY); if (!baud && !find()) { baud = 9600; Serial1.end(); Serial1.begin(9600, SERIAL_8N1, PRINT_IN, PRINT_OUT); } // it does not talk back: the usual speed
      Serial1.write("\x1b@", 2); Runs all(j.runs, j.size); uint8_t colour = 0; uint32_t left = 0;
      for (int y = 0; y < j.high; y += ROWS) {
        const int rows = min(ROWS, j.high - y); const uint8_t head[8] = {0x1d, 'v', '0', 0, ROW, 0, uint8_t(rows), 0}; memcpy(strip, head, 8); memset(strip + 8, 0, ROW * ROWS);
        for (int i = 0; i < rows * DOTS;) { if (!left && !all.next(colour, left)) { y = j.high; break; } const int n = min<uint32_t>(left, rows * DOTS - i); if (colour) for (int k = i; k < i + n; k++) strip[8 + k / 8] |= 0x80 >> (k & 7); i += n; left -= n; }
        for (uint32_t t = millis(); digitalRead(PRINT_BUSY) && millis() - t < 3000;) delay(5); // only some have this wire
        Serial1.write(strip, 8 + rows * ROW); Serial1.flush(); delay(rows / 2); // the paper needs its time as well
      }
      Serial1.write("\x1b" "d\x04", 3); Serial1.flush(); free(j.runs);
    }
  }
};
