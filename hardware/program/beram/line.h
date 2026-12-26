// The open line to the server: a WebSocket over an encrypted connection whose certificate is checked. What is said on it
// stands at the top of server/line.js.
#pragma once
#include <Arduino.h>
#include <NetworkClientSecure.h>
#include <functional>

/** The value behind "name": in a flat message. The server sends a thin box no free text, so this is enough. */
inline bool value(const char *json, size_t size, const char *name, const char *&at, size_t &length) {
  const size_t n = strlen(name);
  for (size_t i = 1; i + n + 2 < size; i++) {
    if (json[i - 1] != '"' || memcmp(json + i, name, n) || json[i + n] != '"' || json[i + n + 1] != ':') continue;
    at = json + i + n + 2; const char *end = json + size;
    if (*at == '"') { const char *to = ++at; while (to < end && *to != '"') to++; length = to - at; } else { const char *to = at; while (to < end && *to != ',' && *to != '}') to++; length = to - at; }
    return true;
  }
  return false;
}
inline String word(const char *json, size_t size, const char *name) { const char *at; size_t n; return value(json, size, name, at, n) && n < 200 ? String(at, n) : String(); }

/** Base64 onto its own place. -> how many bytes */
inline size_t bytesOf(char *text, size_t size) {
  const auto six = [](char c) -> int { return c >= 'A' && c <= 'Z' ? c - 'A' : c >= 'a' && c <= 'z' ? c - 'a' + 26 : c >= '0' && c <= '9' ? c - '0' + 52 : c == '+' ? 62 : c == '/' ? 63 : -1; };
  uint32_t bits = 0; int have = 0; size_t out = 0;
  for (size_t i = 0; i < size; i++) { const int v = six(text[i]); if (v < 0) continue; bits = (bits << 6) | v; have += 6; if (have >= 8) { have -= 8; text[out++] = char(bits >> have); } }
  return out;
}

class Line {
 public:
  std::function<void(bool text, char *data, size_t size)> on;
  bool open() { return up && net.connected(); }
  bool dial(const char *host, const String &path) {
    close(); if (!in) in = static_cast<uint8_t *>(ps_malloc(ROOM)), all = static_cast<uint8_t *>(ps_malloc(ROOM));
    net.useBuiltinCACertBundle(); net.setHandshakeTimeout(12); if (!in || !all || !net.connect(host, 443, 12000)) return false;
    uint8_t key[16]; esp_fill_random(key, sizeof key); static const char A[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; String k;
    for (int i = 0; i < 15; i += 3) { const uint32_t v = key[i] << 16 | key[i + 1] << 8 | key[i + 2]; k += A[v >> 18]; k += A[(v >> 12) & 63]; k += A[(v >> 6) & 63]; k += A[v & 63]; }
    k += A[key[15] >> 2]; k += A[(key[15] & 3) << 4]; k += "==";
    net.printf("GET %s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\nUser-Agent: Beram-box/1\r\n\r\n", path.c_str(), host, k.c_str());
    const uint32_t start = millis(); String head; while (millis() - start < 10000 && net.connected()) { if (!net.available()) { delay(5); continue; } head += char(net.read()); if (head.endsWith("\r\n\r\n") || head.length() > 4000) break; }
    up = head.startsWith("HTTP/1.1 101"); have = joined = 0; heard = millis(); if (!up) net.stop(); return up;
  }
  void close() { if (up) { frame(8, nullptr, 0); up = false; } net.stop(); }
  bool say(const String &message) { return frame(1, reinterpret_cast<const uint8_t *>(message.c_str()), message.length()); }
  bool sound(const uint8_t *data, size_t size) { while (size) { const size_t n = min<size_t>(size, 4096); if (!frame(2, data, n)) return false; data += n; size -= n; } return true; }
  /** Milliseconds since the server has said anything. */
  uint32_t silent() const { return millis() - heard; }
  /** Reads what has come. Whole messages go to on(). */
  void look() {
    if (!up) return;
    for (int round = 0; round < 24 && net.available(); round++) { const int n = net.read(in + have, min<size_t>(ROOM - have, 4096)); if (n <= 0) break; have += n; heard = millis(); while (one()) {} if (have >= ROOM) { close(); return; } }
    if (!net.connected()) up = false;
  }

 private:
  static constexpr size_t ROOM = 200000;
  NetworkClientSecure net; bool up = false; uint8_t *in = nullptr, *all = nullptr; size_t have = 0, joined = 0; bool text = false; uint32_t heard = 0;
  bool frame(uint8_t kind, const uint8_t *data, size_t size) {
    if (!net.connected()) { up = false; return false; } static uint8_t out[4096 + 14]; size_t n = 0; if (size > 4096) return false; // nobody here says more at once
    out[n++] = 0x80 | kind; if (size < 126) out[n++] = 0x80 | size; else { out[n++] = 0x80 | 126; out[n++] = size >> 8; out[n++] = size; }
    uint8_t mask[4]; esp_fill_random(mask, 4); memcpy(out + n, mask, 4); n += 4; for (size_t i = 0; i < size; i++) out[n + i] = data[i] ^ mask[i & 3];
    if (net.write(out, n + size) != n + size) { up = false; return false; } return true;
  }
  /** Takes one frame off the front. */
  bool one() {
    if (have < 2) return false; size_t at = 2; uint64_t size = in[1] & 127; if (size == 126) { if (have < 4) return false; size = in[2] << 8 | in[3]; at = 4; } else if (size == 127) { if (have < 10) return false; size = 0; for (int i = 2; i < 10; i++) size = size << 8 | in[i]; at = 10; }
    if (size > ROOM - 16) { close(); return false; } if (have < at + size) return false;
    const uint8_t kind = in[0] & 15; const bool last = in[0] & 0x80;
    if (kind == 9) frame(10, in + at, size < 126 ? size : 0); else if (kind == 8) { up = false; net.stop(); have = 0; return false; }
    else if (kind <= 2) { if (kind) { text = kind == 1; joined = 0; } if (joined + size < ROOM) { memcpy(all + joined, in + at, size); joined += size; } if (last) { all[joined] = 0; if (on) on(text, reinterpret_cast<char *>(all), joined); joined = 0; } }
    if (!up) return false; have -= at + size; memmove(in, in + at + size, have); return true;
  }
};
