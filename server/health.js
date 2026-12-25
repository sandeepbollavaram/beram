// How the parts are doing. Each one reports here whether it worked, failed, or was helped out by its spare; /health and the
// owner's page show it. Nothing here repairs anything: that is done where it breaks, see sarvam.js, shops.js and line.js.

const RECENT = 5 * 60_000;

export function health({ clock = Date.now } = {}) {
  const parts = new Map(), of = (name) => { if (!parts.has(name)) parts.set(name, { worked: 0, failed: 0, spare: 0, row: 0, bad: 0, why: null }); return parts.get(name); }, started = clock();
  return {
    /** what: 'worked' | 'failed' | 'spare' */
    report(name, what, why = null) { const p = of(name); p[what]++; if (what === 'worked') p.row = 0; else { if (what === 'failed') p.row++; p.bad = clock(); p.why = why ? String(why).slice(0, 120) : p.why; } },
    /** well: nothing has gone wrong lately. shaky: something has, but it goes on. down: three times in a row. */
    get view() {
      const all = Object.fromEntries([...parts].map(([name, p]) => [name, { state: p.row >= 3 ? 'down' : p.bad && clock() - p.bad < RECENT ? 'shaky' : 'well', worked: p.worked, failed: p.failed, spare: p.spare, ...(p.why && { why: p.why }) }]));
      return { state: Object.values(all).some((p) => p.state === 'down') ? 'down' : Object.values(all).some((p) => p.state === 'shaky') ? 'shaky' : 'well', minutes: Math.round((clock() - started) / 60_000), parts: all };
    },
  };
}
