// The ear: finds speech in the sound of the shop, so that silence, a fan or a mixer never leave it. The same as Finder in
// box/mic.js, with the same limits, which were chosen by listening to thousands of sentences in loud shops. Only plain
// arithmetic, because test/thin.test.js turns this very text into JavaScript and compares the two ears.
#pragma once
#include <math.h>

constexpr int FRAME = 320, KEEP = 108, LATELY = 125, LONGEST = 1250; // blocks of 20 milliseconds
constexpr int LEAD = 12, TAIL = 8, LEAST = 11, BREATH = 40, PAUSE = 20;
constexpr float RISE = 6, JUMP = 8, STAY = 3.5f, ABOVE = 1, DEPTH = 16, FAR_AWAY = 7, HOLD = 9, SOFTER = 12;
constexpr int NOTHING = 0, BEGINS = 1, GOES_ON = 2, ENDS = 3, WAS_NOISE = 4;

struct Finder {
  float filters[28];    // four filters: five numbers and two memories each
  float louds[KEEP]; float lately[LATELY * 4]; float louder[LONGEST + 1]; int hits[8]; float room[3];
  int kept = 0; int late = 0; int many = 0; int hit = 0; int started = 0; int speaking = 0; int still = 0; int voiced = 0; int held = 0; int patience = PAUSE;
  float usual = -60; float peak = -100; float near_ = 0; int knows = 0; float top = 0; int heard = 0;
  int frames = 0;       // BEGINS: so many of the last blocks belong to it. GOES_ON: so many are to be sent; silence waits until somebody goes on
};

/** A band-pass of second order from a to b hertz, or, with b = 0, a high-pass. */
inline void tune(Finder &f, int at, float a, float b) {
  const float middle = b > 0 ? sqrtf(a * b) : a; const float q = b > 0 ? middle / (b - a) : 0.70710678f; const float w = 2 * 3.14159265f * middle / 16000; const float c = cosf(w); const float s = sinf(w) / (2 * q); const float n = 1 + s;
  f.filters[at] = b > 0 ? s / n : (1 + c) / 2 / n; f.filters[at + 1] = b > 0 ? 0 : -(1 + c) / n; f.filters[at + 2] = b > 0 ? -s / n : (1 + c) / 2 / n; f.filters[at + 3] = -2 * c / n; f.filters[at + 4] = (1 - s) / n; f.filters[at + 5] = 0; f.filters[at + 6] = 0;
}
inline float pass(Finder &f, int at, float x) {
  const float y = f.filters[at] * x + f.filters[at + 5]; f.filters[at + 5] = f.filters[at + 1] * x - f.filters[at + 3] * y + f.filters[at + 6]; f.filters[at + 6] = f.filters[at + 2] * x - f.filters[at + 4] * y; return y;
}
inline float decibels(float energy) { return 10 * log10f(energy / FRAME + 1e-10f); }

/** Nobody speaks. After a piece that was too short to be a sentence its sound is kept: if somebody goes on, it was the beginning. */
inline void quiet(Finder &f, int brief) { f.speaking = 0; if (!brief) { f.kept = 0; } f.held = 0; f.hit = 0; f.still = 0; f.voiced = 0; f.peak = -100; f.many = 0; f.late = 0; f.patience = PAUSE; for (int i = 0; i < 8; i++) { f.hits[i] = 0; } }
inline void ready(Finder &f) { tune(f, 0, 180, 0); tune(f, 7, 250, 700); tune(f, 14, 700, 1700); tune(f, 21, 1700, 3600); quiet(f, 0); }

/** What was said so far is done ("… give me"): a short silence is enough. Or it is open ("three kilos …"): people think while they count up. */
inline void pace(Finder &f, int done) { f.patience = done > 0 ? 13 : done < 0 ? 32 : PAUSE; }
/** The last sentence was meant for Beram: so loud are the people at this counter. */
inline void meant(Finder &f) { if (!f.heard) { return; } if (!f.knows) { f.near_ = f.top; f.knows = 1; } else { f.near_ += (f.top - f.near_) * (f.top > f.near_ ? 0.5f : 0.15f); } }
/** Somebody has touched the box: whoever speaks now is the right one, however softly. */
inline void anybody(Finder &f) { f.knows = 0; }

/** The louder moments of the sentence that is just over. */
inline void measure(Finder &f) {
  for (int i = 1; i < f.many; i++) { const float x = f.louder[i]; int j = i - 1; while (j >= 0 && f.louder[j] > x) { f.louder[j + 1] = f.louder[j]; j--; } f.louder[j + 1] = x; }
  f.heard = f.many > 0 ? 1 : 0; if (f.many > 0) { f.top = f.louder[int(f.many * 0.85f)]; }
}
/** Where did this voice begin? Back over softer syllables and a short breath, as long as somebody speaks about as loud. */
inline int first(Finder &f, float strongest) {
  const float least = strongest - SOFTER; int at = f.kept - 8; int pause = 0;
  for (int i = f.kept - 9; i >= 0 && pause < BREATH; i--) { if (f.louds[i] > fmaxf(least, f.usual + 6)) { at = i; pause = 0; } else { pause++; } }
  return at - LEAD > 0 ? at - LEAD : 0;
}

/** One block of sound, from -1 to 1. -> what happens now */
inline int step(Finder &f, const float *frame) {
  float whole = 0; float a = 0; float b = 0; float c = 0;
  for (int i = 0; i < FRAME; i++) { const float y = pass(f, 0, frame[i]); whole += y * y; const float p = pass(f, 7, y); a += p * p; const float q = pass(f, 14, y); b += q * q; const float r = pass(f, 21, y); c += r * r; }
  const float loud = decibels(whole); float now[3]; now[0] = decibels(a); now[1] = decibels(b); now[2] = decibels(c); float sum = 0; float lowest = 999;
  for (int i = 0; i < 3; i++) {
    if (!f.started) { f.room[i] = fminf(now[i], -44); }
    f.room[i] += (now[i] - f.room[i]) * (now[i] < f.room[i] ? 0.12f : f.speaking ? 0.0002f : 0.012f); const float over = now[i] - fmaxf(f.room[i], -68); sum += over; lowest = fminf(lowest, over);
  }
  f.started = 1; f.peak = fmaxf(f.peak - 0.05f, loud); const float clear = (sum - lowest) / 2;
  const float least = fmaxf(fmaxf(-58, f.usual + ABOVE + (f.speaking ? 0 : 2)), f.knows ? f.near_ - (f.speaking ? HOLD : FAR_AWAY) : -99);
  const int voice = loud > least && clear > (f.speaking ? STAY : RISE) && !(f.speaking && loud < f.peak - DEPTH) ? 1 : 0;

  if (f.kept == KEEP) { for (int i = 1; i < KEEP; i++) { f.louds[i - 1] = f.louds[i]; } f.kept--; }
  f.louds[f.kept] = loud; f.kept++;
  if (!f.speaking) {
    if (f.kept > LEAD + 8) { f.usual += f.louds[f.kept - LEAD - 9] > f.usual ? 0.2f : -0.05f; } // four of five moments of the room are softer than this
    f.hits[f.hit % 8] = voice; f.hit++; int on = 0; for (int i = 0; i < 8; i++) { on += f.hits[i]; }
    if (on < 5 || f.kept < 9) { return NOTHING; }
    float strongest = -999; float before = 999; for (int i = f.kept - 8; i < f.kept; i++) { strongest = fmaxf(strongest, f.louds[i]); } for (int i = f.kept > 24 ? f.kept - 24 : 0; i < f.kept - 8; i++) { before = fminf(before, f.louds[i]); }
    if (strongest - before < JUMP) { return NOTHING; }
    f.frames = f.kept - first(f, strongest); f.speaking = 1; f.voiced = 5; return BEGINS;
  }
  f.near_ -= 0.0004f; // after a quiet minute the ear opens a little
  if (voice) { f.voiced++; if (f.many < LONGEST) { f.louder[f.many] = loud; f.many++; } f.still = f.still > 3 ? f.still - 3 : 0; } else { f.still++; }
  f.held++; f.frames = 0; if (voice || f.still <= TAIL) { f.frames = f.held; f.held = 0; }
  if (f.late == LATELY) { for (int i = 4; i < LATELY * 4; i++) { f.lately[i - 4] = f.lately[i]; } f.late--; }
  f.lately[f.late * 4] = loud; f.lately[f.late * 4 + 1] = now[0]; f.lately[f.late * 4 + 2] = now[1]; f.lately[f.late * 4 + 3] = now[2]; f.late++;
  for (int k = 0; k < 2; k++) { // equally loud all the time: a machine was switched on, or many people talk at once
    const int blocks = k ? 125 : 75; const float even = k ? 2.5f : 1.6f; if (f.late < blocks) { continue; }
    float mean[4]; for (int j = 0; j < 4; j++) { mean[j] = 0; for (int i = f.late - blocks; i < f.late; i++) { mean[j] += f.lately[i * 4 + j] / blocks; } }
    float spread = 0; for (int i = f.late - blocks; i < f.late; i++) { const float d = f.lately[i * 4] - mean[0]; spread += d * d / blocks; } if (sqrtf(spread) >= even) { continue; }
    for (int i = 0; i < 3; i++) { f.room[i] = mean[i + 1]; } f.usual = fmaxf(f.usual, mean[0] + 3); const int said = f.voiced > blocks + 12 ? 1 : 0; measure(f); quiet(f, 0); return said ? ENDS : WAS_NOISE;
  }
  if (f.still >= f.patience || f.voiced > LONGEST) { const int enough = f.voiced >= LEAST ? 1 : 0; measure(f); quiet(f, enough ? 0 : 1); return enough ? ENDS : WAS_NOISE; }
  return GOES_ON;
}
