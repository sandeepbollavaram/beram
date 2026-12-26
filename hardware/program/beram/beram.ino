// Beram, the box on the counter. This program knows no prices, no letters and no rules: it listens, speaks, shows, prints
// and says where a finger was. Everything else is done by the server, see server/line.js. So the box in a shop gets better
// without anybody touching it.
//
// The board: Waveshare ESP32-S3-Touch-LCD-3.5 (16 MB, 8 MB PSRAM) and our own beside it, see hardware/circuit.
// Build it with hardware/program/build.py, or in the Arduino IDE: ESP32S3 Dev Module, Flash 16 MB, PSRAM OPI PSRAM.

#include <Arduino.h>
#include <Wire.h>
#include <time.h>
#include "door.h"
#include "lights.h"
#include "line.h"
#include "paper.h"
#include "screen.h"
#include "sound.h"

constexpr char SERVER[] = "beram.bollavaramsandeep.workers.dev";
constexpr uint32_t AWAKE = 60000, STALE = 600000, LOST = 3000; // so long it listens after the last word; so long a sentence waits for a line; so long without a line before the screen says it

Screen screen; Ears ears; Mouth mouth; Paper paper; Lights lights; Line line; Shop shop;

/** A picture that is kept, to be shown again. */
struct Kept { uint8_t *runs = nullptr; size_t size = 0; void take(const char *data, size_t n) { free(runs); runs = static_cast<uint8_t *>(ps_malloc(n)); size = runs ? n : 0; if (runs) memcpy(runs, data, n); } void show() const { if (size) screen.show(runs, size); } } counter, away;

/** The sentence that is being spoken, or was the last one. The box keeps it until the server has written it down: a line may break at any moment, and the server knows the numbers and counts nothing twice. */
struct Sentence {
  static constexpr size_t ROOM = 16 * EAR_RATE * 2; uint8_t *sound = nullptr; size_t size = 0, sent = 0; uint64_t k = 0; uint32_t at = 0; bool speaking = false, waits = false, told = false, noise = false;
  void begin(uint64_t number) { if (!sound) sound = static_cast<uint8_t *>(ps_malloc(ROOM)); size = sent = 0; k = number; at = millis(); speaking = waits = true; told = noise = false; }
  void add(const int16_t *piece) { if (sound && size + BLOCK * 2 <= ROOM) { memcpy(sound + size, piece, BLOCK * 2); size += BLOCK * 2; } }
} said;

uint32_t awake = 0, tried = 0, pause_ = 500, gone = 0, asked = 0, note = 0, heard = 0; bool settled = false, missing = false, leaving = false; uint64_t lastNumber = 0;

/** Numbers that only grow, also after a restart: the time, in thousandths of a millisecond. */
uint64_t number() { timeval t; gettimeofday(&t, nullptr); const uint64_t n = uint64_t(t.tv_sec) * 1000000 + t.tv_usec; return lastNumber = n > lastNumber ? n : lastNumber + 1; }
String digits(uint64_t n) { char s[24]; snprintf(s, sizeof s, "%llu", static_cast<unsigned long long>(n)); return s; }
bool listening() { return Ears::allowed() && int32_t(awake - millis()) > 0; }
void wake() { awake = millis() + AWAKE; }

/** Everything the server says. */
void hears(bool text, char *data, size_t size) {
  if (!text) { mouth.add(reinterpret_cast<uint8_t *>(data), size); return; }
  const String t = word(data, size, "t"); const char *at; size_t n;
  const auto picture = [&](Kept &to) { if (value(data, size, "data", at, n)) { char *own = data + (at - data); to.take(own, bytesOf(own, n)); } };
  if (t == "screen") { picture(counter); settled = true; if (missing) missing = false; if (!note) counter.show(); }
  else if (t == "away") picture(away);
  else if (t == "note") { Kept once; picture(once); once.show(); free(once.runs); note = millis() + 2500; }
  else if (t == "slip") { const int high = word(data, size, "h").toInt(); if (high > 0 && high < 6000 && value(data, size, "data", at, n)) { char *own = data + (at - data); const size_t bytes = bytesOf(own, n); paper.print(reinterpret_cast<uint8_t *>(own), bytes, high); } }
  else if (t == "say") mouth.speed(word(data, size, "rate").toInt());
  else if (t == "done") { if (word(data, size, "k") == digits(said.k)) said.waits = false; }
  else if (t == "words") { const String pace = word(data, size, "pace"); ears.pace(pace == "done" ? 1 : pace == "open" ? -1 : 0); }
  else if (t == "heard" || t == "meant") { heard = millis(); if (t == "meant") { wake(); ears.meant(); } }
  else if (t == "shop") { const String id = word(data, size, "id"), key = word(data, size, "key"); if (id.length() && key.length()) { shop.id = id; shop.key = key; remember(shop); } }
  else if (t == "trouble") { const String why = word(data, size, "why"); if (why == "again") said.waits = false; else if (why == "shut" || why == "taken") { shop.id = shop.key = ""; remember(shop); line.close(); } }
  else if (t == "anew") leaving = true;
}

/** A line, and who we are. After a break the last sentence goes out again. */
void dial() {
  if (line.open() || WiFi.status() != WL_CONNECTED || millis() - tried < pause_) return; tried = millis(); settled = leaving = false;
  String name = shop.id; if (!name.length()) for (int i = 0; i < 16; i++) name += "0123456789abcdef"[esp_random() & 15];
  if (!line.dial(SERVER, "/line?shop=" + name)) { pause_ = min<uint32_t>(pause_ * 2, 15000); return; } pause_ = 500; asked = 0;
  line.say("{\"t\":\"hi\",\"box\":1,\"id\":\"" + name + "\"" + (shop.key.length() ? ",\"key\":\"" + shop.key + "\"" : "") + ",\"language\":\"" + shop.language + "\"}"); said.told = false; said.sent = 0;
}

/** What the ears have caught goes into the sentence; the sentence goes to the server. */
void speak() {
  static Ears::Piece p;
  while (ears.next(p)) {
    if (p.turn == BEGINS) { said.begin(number()); wake(); }
    else if (p.turn == GOES_ON && said.speaking) said.add(p.sound);
    else if (said.speaking) { said.speaking = false; said.noise = p.turn == WAS_NOISE; said.at = millis(); if (said.noise && !said.told) said.waits = false; }
  }
  if (!said.waits || !settled || !line.open()) return; const uint32_t ago = said.speaking ? 0 : millis() - said.at;
  if (ago > STALE) { line.say("{\"t\":\"late\",\"k\":" + digits(said.k) + "}"); said.waits = false; return; }
  if (!said.told) { if (!line.say("{\"t\":\"talk\",\"k\":" + digits(said.k) + ",\"ago\":" + ago + "}")) return; said.told = true; said.sent = 0; }
  for (int i = 0; i < 6 && said.sent < said.size; i++) { const size_t n = min<size_t>(said.size - said.sent, 4096); if (!line.sound(said.sound + said.sent, n)) return; said.sent += n; }
  if (!said.speaking && said.sent == said.size) { line.say(said.noise ? "{\"t\":\"noise\"}" : "{\"t\":\"over\"}"); said.sent = said.size + 1; if (said.noise) said.waits = false; heard = millis(); }
}

void setup() {
  Serial.begin(115200); pinMode(KNOB, INPUT_PULLUP); Wire.begin(WIRE_SDA, WIRE_SCL, 400000); screen.begin(); lights.begin(); shop = remembered();
  if (!shop.wifi.length() || !digitalRead(KNOB)) door(screen, shop); // the knob held down while the plug goes in: another Wi-Fi, another shop
  mouth.begin(); ears.begin(); paper.begin(); line.on = hears; WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.setSleep(false); WiFi.begin(shop.wifi.c_str(), shop.secret.c_str()); configTime(0, 0, "in.pool.ntp.org", "time.google.com"); gone = millis();
}

void loop() {
  const uint32_t now = millis(); static bool was = false, pressed = false; static uint32_t since = 0, looked = 0; const bool clock = time(nullptr) > 1766000000; // certificates can only be checked by somebody who knows the day
  if (clock) dial(); line.look(); speak();
  if (line.open()) { gone = now; if (line.silent() > 15000 && !asked) { line.say("{\"t\":\"ping\"}"); asked = now; } if (line.silent() < 5000) asked = 0; if (asked && now - asked > 6000) line.close(); if (leaving && !said.waits && !mouth.speaking()) { line.close(); tried = 0; } }
  else if (now - gone > LOST && !missing) { missing = true; away.show(); }
  if (note && int32_t(now - note) > 0) { note = 0; if (!missing) counter.show(); }

  const bool down = !digitalRead(KNOB); if (down != was) { was = down; since = now; } // the knob: listen, or be quiet
  if (now - since > 30 && down != pressed) { pressed = down; if (down) { if (mouth.speaking()) { mouth.hush(); line.say("{\"t\":\"quiet\"}"); wake(); } else if (listening()) awake = now; else { wake(); ears.anybody(); } } }
  if (now - looked > 25) { looked = now; int x, y; if (screen.touched(x, y)) { wake(); ears.anybody(); if (settled) line.say("{\"t\":\"touch\",\"k\":" + digits(number()) + ",\"x\":" + x + ",\"y\":" + y + "}"); } }

  const bool speaking = mouth.speaking(); ears.open = listening() && !speaking; if (speaking) wake();
  lights.show(!line.open() ? Lights::NO_LINE : speaking ? Lights::SPEAKS : said.speaking ? Lights::HEARS : said.waits || now - heard < 1500 ? Lights::THINKS : listening() ? Lights::LISTENS : Lights::ASLEEP, ears.loud * 5);
  delay(2);
}
