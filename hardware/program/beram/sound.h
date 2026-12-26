// Ears and mouth. Each has a task of its own, so that a slow line never tears a word apart.
#pragma once
#include <Arduino.h>
#include <ESP_I2S.h>
#include <Wire.h>
#include <atomic>
#include <freertos/idf_additions.h>
#include "finder.h"
#include "pins.h"

constexpr int EAR_RATE = 16000, BLOCK = FRAME; // a fiftieth of a second
constexpr float EAR_GAIN = 16; // these microphones are quiet: somebody who talks at the counter should come to about a twentieth of full strength

class Ears {
 public:
  struct Piece { int turn; int16_t sound[BLOCK]; };
  std::atomic<bool> open{false};
  std::atomic<float> loud{0};
  void begin() {
    pinMode(EARS_ON, INPUT_PULLDOWN); quietPins(); out = xQueueCreateWithCaps(500, sizeof(Piece), MALLOC_CAP_SPIRAM); before = static_cast<float *>(ps_malloc(KEEP * BLOCK * sizeof(float))); ready(ear); // ten seconds may wait for the line
    xTaskCreatePinnedToCore([](void *me) { static_cast<Ears *>(me)->run(); }, "ears", 8192, this, 6, nullptr, 1);
  }
  static bool allowed() { return on; } // the switch cuts the current of the ears and their sound line. This only asks
  bool next(Piece &p) { return xQueueReceive(out, &p, 0) == pdTRUE; }
  /** What the server says about the sentence: 1 it is done, -1 somebody is still counting up. */
  void pace(int done) { hint = done; }
  void meant() { was = true; }
  void anybody() { any = true; }

 private:
  static inline std::atomic<bool> on{false};
  I2SClass i2s; QueueHandle_t out = nullptr; float *before = nullptr; Finder ear; uint32_t at = 0; float gain = 1; std::atomic<int> hint{0}; std::atomic<bool> was{false}, any{false};
  void push(int turn, const float *sound) { static Piece p; p.turn = turn; if (sound) for (int i = 0; i < BLOCK; i++) p.sound[i] = int16_t(constrain(sound[i] * gain, -1.f, 1.f) * 32767); xQueueSend(out, &p, 0); }
  /** The maker of the ears warns: no clock while they have no current, it would flow in through the clock. So the clock runs only while the switch is on. */
  static void quietPins() { for (int pin : {EAR_CLOCK, EAR_WS, EAR_DATA}) pinMode(pin, INPUT_PULLDOWN); }
  void start() { i2s.setPins(EAR_CLOCK, EAR_WS, -1, EAR_DATA); i2s.begin(I2S_MODE_STD, EAR_RATE, I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_STEREO, I2S_STD_SLOT_BOTH); gpio_pulldown_en(gpio_num_t(EAR_DATA)); on = true; } // between two words nobody drives the sound line: it must not float
  void stop() { on = false; i2s.end(); quietPins(); loud = 0; if (ear.speaking) push(ear.voiced >= LEAST ? ENDS : WAS_NOISE, nullptr); quiet(ear, 0); }
  void run() {
    static int32_t raw[BLOCK * 2]; static float now[BLOCK]; int steady = 0, nothing = 0; uint32_t since = 0;
    for (;;) {
      if (!on) { steady = digitalRead(EARS_ON) ? steady + 1 : 0; vTaskDelay(pdMS_TO_TICKS(20)); if (steady >= 5) { start(); since = millis(); nothing = steady = 0; } continue; }
      if (i2s.readBytes(reinterpret_cast<char *>(raw), sizeof raw) != sizeof raw) { vTaskDelay(1); continue; }
      int32_t any1 = 0; for (int32_t v : raw) any1 |= v; nothing = any1 || millis() - since < 600 ? 0 : nothing + 1; // living ears always rustle a little. Only zeros: the switch has cut the sound line, even if the current has not gone yet. They need a quarter of a second to wake up
      if (!digitalRead(EARS_ON) || nothing >= 5) { stop(); continue; }
      float sum = 0; for (int i = 0; i < BLOCK; i++) { now[i] = constrain((float(raw[2 * i]) + float(raw[2 * i + 1])) / 2 / 2147483648.f * EAR_GAIN, -1.f, 1.f); sum += now[i] * now[i]; } // both ears together: what comes from the front grows, the rest does not
      loud = sqrtf(sum / BLOCK);
      if (!open || !allowed()) { if (ear.speaking) push(ear.voiced >= LEAST ? ENDS : WAS_NOISE, nullptr); quiet(ear, 0); continue; }
      if (was.exchange(false)) ::meant(ear);
      if (any.exchange(false)) ::anybody(ear);
      memcpy(before + (at % KEEP) * BLOCK, now, sizeof now); at++; const int turn = step(ear, now);
      if (turn == BEGINS) { gain = ear.knows ? constrain(powf(10, (-20 - ear.near_) / 20), 1.f, 8.f) : 1; push(BEGINS, nullptr); } // somebody soft is turned up, equally for the whole sentence
      if (turn == BEGINS || turn == GOES_ON) for (uint32_t i = at - min<uint32_t>(ear.frames, at); i < at; i++) push(GOES_ON, before + (i % KEEP) * BLOCK);
      else if (turn != NOTHING) push(turn, nullptr);
      if (ear.speaking) { const int h = hint.exchange(0); if (h) ::pace(ear, h); }
    }
  }
};

class Mouth {
 public:
  void begin() {
    codec(); i2s.setPins(SAY_BCLK, SAY_WS, SAY_DATA, -1, SAY_MCLK); i2s.begin(I2S_MODE_STD, rate, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO, I2S_STD_SLOT_BOTH);
    sounds = xStreamBufferCreateWithCaps(SECONDS * 44100, 2, MALLOC_CAP_SPIRAM); xTaskCreatePinnedToCore([](void *me) { static_cast<Mouth *>(me)->run(); }, "mouth", 4096, this, 5, nullptr, 1);
  }
  void speed(uint32_t hz) { if (hz >= 8000 && hz <= 48000 && hz != rate) { rate = hz; again = true; } }
  void add(const uint8_t *data, size_t size) { if (xStreamBufferSend(sounds, data, size, 0)) busy = millis(); }
  void hush() { quiet = true; }
  /** Still speaking, or just finished: the ears must not hear Beram itself. */
  bool speaking() const { return xStreamBufferBytesAvailable(sounds) > 0 || millis() - busy < 350; }

 private:
  static constexpr int SECONDS = 20;
  I2SClass i2s; StreamBufferHandle_t sounds = nullptr; volatile uint32_t rate = 22050, busy = 0; volatile bool again = false, quiet = false;
  void run() {
    static int16_t one[512], two[1024]; size_t odd = 0;
    for (;;) {
      if (quiet) { quiet = false; odd = 0; xStreamBufferReset(sounds); busy = 0; }
      if (again) { again = false; i2s.configureTX(rate, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO, I2S_STD_SLOT_BOTH); }
      const size_t n = odd + xStreamBufferReceive(sounds, reinterpret_cast<uint8_t *>(one) + odd, sizeof one - odd, pdMS_TO_TICKS(20)), whole = n / 2; if (!whole) { odd = n; continue; }
      for (size_t i = 0; i < whole; i++) two[2 * i] = two[2 * i + 1] = one[i];
      i2s.write(reinterpret_cast<uint8_t *>(two), whole * 4); busy = millis(); odd = n % 2; if (odd) reinterpret_cast<uint8_t *>(one)[0] = reinterpret_cast<uint8_t *>(one)[n - 1];
    }
  }
  static void supply(uint8_t where, uint8_t what) { Wire.beginTransmission(POWER); Wire.write(where); Wire.write(what); Wire.endTransmission(); }
  static uint8_t supply(uint8_t where) { Wire.beginTransmission(POWER); Wire.write(where); Wire.endTransmission(false); return Wire.requestFrom(POWER, 1) == 1 ? Wire.read() : 0; }
  static void set(uint8_t where, uint8_t what) { Wire.beginTransmission(CODEC); Wire.write(where); Wire.write(what); Wire.endTransmission(); }
  static uint8_t get(uint8_t where) { Wire.beginTransmission(CODEC); Wire.write(where); Wire.endTransmission(false); return Wire.requestFrom(CODEC, 1) == 1 ? Wire.read() : 0; }
  /** ES8311, with its clock at 256 times the rate, 16 bit. The order and the numbers are those of the maker's own example. */
  static void codec() {
    supply(0x92, 0x1c); supply(0x90, supply(0x90) | 0x01);                   // 3.3 volts for the sound chip: output ALDO1 in both versions of the maker's plan
    supply(0x64, 0x02); supply(0x62, 0x09);                                // the battery: up to 4.1 volts, with 300 milliamperes. It lives longer, and the plug keeps enough for the printer
    set(0x00, 0x1f); delay(20); set(0x00, 0x00); set(0x00, 0x80); set(0x01, 0x3f); set(0x06, get(0x06) & ~0x20);
    set(0x02, get(0x02) & 0x07); set(0x03, 0x10); set(0x04, 0x10); set(0x05, 0x00); set(0x06, (get(0x06) & 0xe0) | 3); set(0x07, get(0x07) & 0xc0); set(0x08, 0xff);
    set(0x00, get(0x00) & 0xbf); set(0x09, 0x0c); set(0x0a, 0x0c); set(0x0d, 0x01); set(0x0e, 0x02); set(0x12, 0x00); set(0x13, 0x10); set(0x1c, 0x6a); set(0x37, 0x08); set(0x32, 0xc8);
  }
};
