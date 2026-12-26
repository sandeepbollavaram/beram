// Five lights behind the sign. They say one thing at a time: asleep, listening, thinking, speaking, no line.
#pragma once
#include <Arduino.h>
#include "pins.h"

class Lights {
 public:
  enum Mood { ASLEEP, LISTENS, HEARS, THINKS, SPEAKS, NO_LINE };
  void begin() { ready = rmtInit(LIGHTS, RMT_TX_MODE, RMT_MEM_NUM_BLOCKS_2, 10000000); }
  /** Called often; loud: how loud it is in front of the box, 0 to 1. */
  void show(Mood mood, float loud) {
    const uint32_t now = millis(); if (now - last < 33 || !ready) return; last = now; float t = now / 1000.f; if (mood != before) { before = mood; } level += (loud - level) * .35f;
    for (int i = 0; i < 5; i++) {
      const float away = fabsf(i - 2.f); float a = 0; uint32_t c = 0xff9628; // amber, as the sign
      switch (mood) {
        case ASLEEP: a = .03f; break;
        case LISTENS: a = .12f + .05f * sinf(t * 2 - away); break;
        case HEARS: a = .15f + constrain(level * 3.2f - away * .3f, 0.f, .75f); break;
        case THINKS: a = .08f + .45f * powf(fmaxf(0, sinf(t * 5 - i * .8f)), 3); break;
        case SPEAKS: a = .25f + .3f * sinf(t * 9 + away * 1.3f) * sinf(t * 2.3f); c = 0xffd0a0; break;
        case NO_LINE: a = .12f + .1f * sinf(t * 1.5f); c = 0xff1000; break;
      }
      a = constrain(a, 0.f, .8f); const uint8_t rgb[3] = {uint8_t(((c >> 8) & 255) * a), uint8_t(((c >> 16) & 255) * a), uint8_t((c & 255) * a)}; // these lights want green first
      for (int b = 0; b < 24; b++) { const bool on = rgb[b / 8] & (0x80 >> (b & 7)); wave[i * 24 + b].level0 = 1; wave[i * 24 + b].duration0 = on ? 8 : 4; wave[i * 24 + b].level1 = 0; wave[i * 24 + b].duration1 = on ? 5 : 9; }
    }
    rmtWriteAsync(LIGHTS, wave, 120);
  }

 private:
  bool ready = false; uint32_t last = 0; float level = 0; Mood before = ASLEEP; rmt_data_t wave[120];
};
