// Three films. In the third one, "ring", somebody orders by phone; its narrator speaks English and what people say in Telugu
// is written under the picture. The other two are in eleven languages. The story has one picture for all and a file of sound for each language, so a viewer can
// change the language in the middle of a sentence and the film goes on: the sound leads, the picture follows. The purchase
// was filmed on the real page in the four languages that Beram speaks; for the others there are subtitles.

const NAMES = { en: 'English', hi: 'हिन्दी', te: 'తెలుగు', ta: 'தமிழ்', kn: 'ಕನ್ನಡ', ml: 'മലയാളം', mr: 'मराठी', gu: 'ગુજરાતી', bn: 'বাংলা', pa: 'ਪੰਜਾਬੀ', od: 'ଓଡ଼ିଆ' };
const LABEL = {
  en: ['The whole story', 'One purchase', 'Try it', 'The phone rings'], hi: ['पूरी कहानी', 'एक ख़रीदारी', 'आज़माइए', 'फ़ोन बजता है'], te: ['మొత్తం కథ', 'ఒక కొనుగోలు', 'ప్రయత్నించండి', 'ఫోన్ మోగుతోంది'], ta: ['முழுக் கதை', 'ஒரு வியாபாரம்', 'முயன்று பாருங்கள்', 'ஃபோன் ஒலிக்கிறது'], kn: ['ಪೂರ್ತಿ ಕಥೆ', 'ಒಂದು ಖರೀದಿ', 'ಪ್ರಯತ್ನಿಸಿ', 'ಫೋನ್ ಬಾರಿಸುತ್ತಿದೆ'], ml: ['മുഴുവൻ കഥ', 'ഒരു കച്ചവടം', 'പരീക്ഷിക്കൂ', 'ഫോൺ മുഴങ്ങുന്നു'],
  mr: ['संपूर्ण गोष्ट', 'एक खरेदी', 'वापरून बघा', 'फोन वाजतो'], gu: ['આખી વાત', 'એક ખરીદી', 'અજમાવો', 'ફોન વાગે છે'], bn: ['পুরো গল্প', 'একটা কেনাকাটা', 'পরখ করুন', 'ফোন বাজছে'], pa: ['ਪੂਰੀ ਕਹਾਣੀ', 'ਇੱਕ ਖ਼ਰੀਦ', 'ਅਜ਼ਮਾਓ', 'ਫ਼ੋਨ ਵੱਜਦਾ ਹੈ'], od: ['ପୂରା କାହାଣୀ', 'ଗୋଟିଏ କିଣାକିଣି', 'ପରଖନ୍ତୁ', 'ଫୋନ୍ ବାଜୁଛି'],
};
const HEARD = { en: 'en', hi: 'hi', te: 'te', ta: 'ta', kn: 'kn', ml: 'ml', mr: 'mr', gu: 'gu', bn: 'bn', pa: 'hi', od: 'hi' }; // which purchase somebody hears. The last two get subtitles: their dubbing said 74 and 86 instead of 76

const $ = (s) => document.querySelector(s), box = $('.film'), video = $('video'), words = $('.words'), way = $('.way'), clock = $('time'), tongues = $('.tongues'), tabs = [...document.querySelectorAll('.films button')];
const { story, buy, said } = await (await fetch('/film/film.json')).json(), small = Math.min(screen.width, screen.height) * devicePixelRatio < 1000 || navigator.connection?.saveData;
let film = 'story', language = 'en', on = false, now = 0, lines = [], subtitles = true, asked = 0, hiding = 0; const ears = [new Audio(), new Audio()];
for (const e of ears) e.preload = 'auto';
const ear = () => ears[now], lead = () => (film === 'story' ? ear() : video), nap = (ms) => new Promise((r) => { setTimeout(r, ms); }), when = (node, event) => new Promise((r) => { node.addEventListener(event, r, { once: true }); });

/** What was chosen before, or the language of the device. A link can name both: /film#hi, /film#ta.buy, /film#en.ring */
function start() {
  const [l, f] = location.hash.slice(1).split('.'), own = navigator.languages.map((x) => x.split('-')[0].replace('or', 'od')).find((x) => x in NAMES); let kept; try { kept = localStorage.getItem('beram-film'); } catch { /* private window */ }
  tongues.replaceChildren(...Object.entries(NAMES).map(([id, name]) => { const b = document.createElement('button'); b.textContent = name; b.lang = id; b.dataset.l = id; b.onclick = (e) => { speak(id); if (e.detail) b.blur(); }; return b; }));
  language = l in NAMES ? l : kept in NAMES ? kept : own ?? 'en'; if (f === 'buy' || f === 'ring') film = f; open(0);
}
const source = (e, l) => { e.src = `/film/${l}.m4a`; }, texts = () => { lines = film === 'ring' ? [] : film === 'story' ? story[language] : HEARD[language] === language ? [] : said[HEARD[language]].map(([a, b, i]) => [a, b, buy[language][i]]); };
function open(at) {
  video.poster = film === 'story' ? '/film/poster.jpg' : ''; video.muted = film === 'story'; video.playbackRate = 1; video.src = film === 'story' ? `/film/${small ? 'small' : 'picture'}.mp4` : film === 'ring' ? `/film/ring${small ? '-small' : ''}.mp4` : `/film/buy-${HEARD[language]}.mp4`; for (const e of ears) e.pause(); if (film === 'story') source(ear(), language); if (at) go(at); texts(); paint();
}
function paint() {
  document.documentElement.lang = language; for (const b of tongues.children) { b.classList.toggle('now', b.dataset.l === language); b.setAttribute('aria-pressed', b.dataset.l === language); }
  tabs.forEach((b) => { b.textContent = LABEL[language][{ story: 0, buy: 1, ring: 3 }[b.dataset.film]]; b.classList.toggle('now', b.dataset.film === film); }); $('.try').textContent = LABEL[language][2]; box.classList.toggle('plays', on); $('.cc').classList.toggle('on', subtitles); $('.cc').hidden = !lines.length; tick();
  history.replaceState(null, '', `#${language}${film === 'story' ? '' : `.${film}`}`); try { localStorage.setItem('beram-film', language); } catch { /* private window */ }
}

// ---------- playing ----------
async function play() {
  on = true; paint(); show();
  try {
    if (film === 'story') { const spare = ears[1 - now]; if (!spare.src) { source(spare, language); spare.muted = true; spare.play().then(() => { spare.pause(); spare.muted = false; }, () => { spare.muted = false; }); } await Promise.all([video.play(), ear().play()]); } else await video.play(); // the second ear is woken by the same touch, or a phone would not let it speak later
  } catch (e) { if (e.name === 'NotAllowedError') pause(); }
}
function pause() { on = false; video.pause(); for (const e of ears) e.pause(); box.classList.remove('waits'); paint(); }
function go(s) { const at = Math.max(0, Math.min(s, (lead().duration || 1e9) - 0.1)); video.currentTime = at; if (film === 'story') ear().currentTime = at; tick(); }
for (const e of ears) e.addEventListener('ended', () => e === ear() && film === 'story' && pause()); video.addEventListener('ended', () => film !== 'story' && pause());
/** Ten times a second: has one run out of data? Then the other waits for it. Otherwise the picture follows the sound. */
setInterval(() => {
  if (!on || film !== 'story') return; const both = [video, ear()], ready = both.map((m) => m.readyState > 2 && !m.seeking), all = ready.every(Boolean); box.classList.toggle('waits', !all);
  both.forEach((m, i) => { if (all && m.paused && !m.ended) m.play().catch(() => {}); else if (!all && ready[i] && !m.paused) m.pause(); }); if (!all) return;
  const off = video.currentTime - ear().currentTime; if (Math.abs(off) > 0.4) video.currentTime = ear().currentTime + 0.08; else video.playbackRate = Math.abs(off) < 0.03 ? 1 : 1 - Math.max(-0.1, Math.min(0.1, off));
}, 100);

/** Another language. The old voice goes on until the new one is ready. */
async function speak(l) {
  if (l === language) { if (!on) play(); return; } const mine = ++asked, at = lead().currentTime, was = HEARD[language]; language = l;
  if (film === 'ring') { paint(); return; }
  if (film === 'buy') { if (HEARD[l] !== was) { open(at); if (on) play(); } else { texts(); paint(); } return; }
  const next = ears[1 - now], button = tongues.querySelector(`[data-l=${l}]`); button.classList.add('loads'); source(next, l); if (on) { next.muted = true; next.play().catch(() => {}); } if (next.readyState < 1) await Promise.race([when(next, 'loadedmetadata'), nap(8000)]); if (mine !== asked) return;
  next.currentTime = ear().currentTime + (on ? 0.12 : 0); await Promise.race([when(next, 'seeked'), nap(4000)]); if (on && next.readyState < 3) await Promise.race([when(next, 'canplay'), nap(6000)]); if (mine !== asked) return;
  const old = ear(), off = old.currentTime - next.currentTime; if (on && Math.abs(off) > 0.15) next.currentTime = old.currentTime + 0.05; now = 1 - now; next.muted = false; old.pause(); if (on) next.play().catch(() => {}); else next.pause(); button.classList.remove('loads'); texts(); paint();
}

// ---------- what one sees ----------
const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; let shown = null;
function tick() {
  const at = lead().currentTime, whole = lead().duration || video.duration || (film === 'story' ? 180 : 36); if (!way.matches(':active')) way.value = (at / whole) * 1000; way.style.setProperty('--at', `${way.value / 10}%`); clock.textContent = `${minutes(at)} / ${minutes(whole)}`;
  const text = subtitles ? lines.find(([a, b]) => at >= a - 0.05 && at < b + 0.25)?.[2] ?? '' : ''; if (text === shown) return; shown = text; words.replaceChildren(...(text ? [Object.assign(document.createElement('span'), { textContent: text })] : []));
}
setInterval(tick, 80);
function show() { box.classList.add('shows'); clearTimeout(hiding); hiding = setTimeout(() => box.classList.remove('shows'), 2200); }
box.addEventListener('pointermove', show); box.addEventListener('pointerleave', () => box.classList.remove('shows')); const toggle = () => (on ? pause() : play());
$('.knob').onclick = play; video.onclick = (e) => { if (e.pointerType === 'touch' && on && !box.classList.contains('shows')) show(); else toggle(); }; way.oninput = () => { go((way.value / 1000) * (lead().duration || 0)); show(); }; $('.cc').onclick = () => { subtitles = !subtitles; paint(); };
for (const b of tabs) b.onclick = () => { if (b.dataset.film === film) return; asked++; pause(); film = b.dataset.film; open(0); play(); };
$('.big').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen(); else video.webkitEnterFullscreen?.(); };
video.addEventListener('webkitbeginfullscreen', () => { const t = video.addTextTrack('subtitles', NAMES[language], language); for (const [a, b, text] of lines) t.addCue(new VTTCue(a, b, text)); t.mode = subtitles ? 'showing' : 'hidden'; }); video.addEventListener('webkitendfullscreen', () => { for (const t of video.textTracks) t.mode = 'disabled'; if (video.paused && on) pause(); }); // an iPhone shows its own player
addEventListener('keydown', (e) => { if (e.target.closest('button, a, input') && e.key !== 'Escape' && !e.key.startsWith('Arrow')) return; const step = { ArrowRight: 5, ArrowLeft: -5 }[e.key]; if (e.key === ' ') toggle(); else if (step) go(lead().currentTime + step); else if (e.key === 'f') $('.big').click(); else if (e.key === 'c') $('.cc').click(); else return; e.preventDefault(); show(); });
start();
