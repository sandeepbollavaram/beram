// The first evening: the box does not know the Wi-Fi of the shop yet. It opens a small one of its own, "Beram", shows how to
// get in, and asks for the rest on a page. Whoever wants to change something must have the number that stands on the screen.
#pragma once
#include <Arduino.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>
#include "line.h"
#include "pictures.h"
#include "screen.h"

struct Shop { String wifi, secret, id, key, language; };
inline Shop remembered() { Preferences p; p.begin("beram", true); Shop s{p.getString("wifi"), p.getString("secret"), p.getString("id"), p.getString("key"), p.getString("language", "te")}; p.end(); return s; }
inline void remember(const Shop &s) { Preferences p; p.begin("beram", false); p.putString("wifi", s.wifi); p.putString("secret", s.secret); p.putString("id", s.id); p.putString("key", s.key); p.putString("language", s.language); p.end(); }

/** Out of a link like https://…/#shop.key come the shop and its key. -> false: that is no such link */
inline bool shopOf(const String &link, String &id, String &key) {
  const int a = link.lastIndexOf('#'), b = link.lastIndexOf('.'); if (a < 0 || b < a) return false; id = link.substring(a + 1, b); key = link.substring(b + 1); key.trim();
  const auto plain = [](const String &s) { for (char c : s) if (!isalnum(c) && c != '-' && c != '_') return false; return true; }; return id.length() >= 8 && id.length() <= 40 && key.length() >= 10 && key.length() <= 60 && plain(id) && plain(key);
}

inline String safe(String s) { s.replace("&", "&amp;"); s.replace("<", "&lt;"); s.replace("\"", "&quot;"); return s; }

/** Stays here until somebody has filled in the page; then the box starts again. */
[[noreturn]] inline void door(Screen &screen, Shop shop) {
  WiFi.mode(WIFI_AP_STA); WiFi.softAP("Beram"); delay(200); char code[5]; snprintf(code, sizeof code, "%04u", unsigned(esp_random() % 10000)); int wrong = 0;
  screen.show(SETUP, sizeof SETUP); int x = SETUP_CODE_X; for (char c : String(code)) { const auto &d = DIGITS[c - '0']; screen.show(d.runs, d.size, x, SETUP_CODE_Y, d.w, d.h); x += d.w; }
  static WebServer web(80); static DNSServer names; names.start(53, "*", WiFi.softAPIP()); WiFi.scanNetworks(true);
  const auto page = [&](const String &note) {
    String list; const int n = WiFi.scanComplete(); for (int i = 0; i < n && i < 20; i++) list += "<option value=\"" + safe(WiFi.SSID(i)) + "\">"; if (n >= 0) { WiFi.scanDelete(); WiFi.scanNetworks(true); }
    static const char *L[][2] = {{"te", "తెలుగు"}, {"hi", "हिन्दी"}, {"ta", "தமிழ்"}, {"kn", "ಕನ್ನಡ"}, {"ml", "മലയാളം"}, {"mr", "मराठी"}, {"gu", "ગુજરાતી"}, {"bn", "বাংলা"}, {"pa", "ਪੰਜਾਬੀ"}, {"od", "ଓଡ଼ିଆ"}, {"en", "English"}}; String talk; for (auto &l : L) talk += String("<option value=") + l[0] + (shop.language == l[0] ? " selected>" : ">") + l[1] + "</option>";
    web.sendHeader("Cache-Control", "no-store"); web.send(200, "text/html; charset=utf-8", String("<!doctype html><meta name=viewport content='width=device-width'><title>Beram</title><style>body{font:18px/1.5 system-ui;margin:0 auto;padding:24px;max-width:420px;background:#faf6ea;color:#13213b}h1{color:#a5331b;margin:0 0 12px}label{display:block;margin:16px 0 4px;font-weight:600}input,select,button{font:inherit;width:100%;box-sizing:border-box;padding:12px;border:2px solid #13213b;border-radius:10px;background:#fff}button{margin-top:24px;background:#0f5a44;color:#fff;border:0;font-weight:700}p{color:#a5331b;font-weight:600}</style><h1>బేరం</h1>") + (note.length() ? "<p>" + note + "</p>" : "") + "<form method=post><label>Wi-Fi</label><input name=wifi list=w required maxlength=32 value=\"" + safe(shop.wifi) + "\"><datalist id=w>" + list + "</datalist><label>Wi-Fi password</label><input name=secret type=password maxlength=63><label>Language</label><select name=language>" + talk + "</select><label>Link of your shop (My shop, connect the box)</label><input name=link placeholder=\"empty: a shop to try\"><label>The number on the screen of the box</label><input name=code inputmode=numeric required maxlength=4><button>Save</button></form>");
  };
  web.on("/", HTTP_GET, [&] { page(""); });
  web.on("/", HTTP_POST, [&] {
    if (wrong > 9) { page("Too many wrong numbers. Switch the box off and on."); return; } if (web.arg("code") != code) { wrong++; page("That is not the number on the screen."); return; }
    Shop next = shop; next.wifi = web.arg("wifi"); next.secret = web.arg("secret"); next.language = web.arg("language").substring(0, 2); const String link = web.arg("link");
    if (link.length() && !shopOf(link, next.id, next.key)) { page("This link does not lead to a shop."); return; } if (!next.wifi.length()) { page("Which Wi-Fi?"); return; }
    remember(next); web.send(200, "text/html; charset=utf-8", "<!doctype html><meta name=viewport content='width=device-width'><body style='font:20px system-ui;padding:32px;background:#faf6ea;color:#0f5a44'><b>✓</b> The box starts again now."); delay(1200); ESP.restart();
  });
  web.onNotFound([&] { web.sendHeader("Location", "http://192.168.4.1/"); web.send(302, "text/plain", ""); }); // a phone asks for some page to see whether it is online: so it finds ours
  web.begin(); for (;;) { names.processNextRequest(); web.handleClient(); delay(2); }
}
