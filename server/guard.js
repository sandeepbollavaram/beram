// Watches a program and starts it again when it falls over, or when it gives no sign of life for a while.

import { fork } from 'node:child_process';

/** missed: so many signs of life may be missing. give up: what the program says when starting again makes no sense. -> { stop } */
export function guard(program, args = [], { beat = 1000, missed: most = 12, giveUp = 3, first = 100, tell = console.error } = {}) {
  let falls = 0, over = false, child = null;
  const begin = () => {
    const started = Date.now(); let missed = 0; child = fork(program, args); child.on('message', () => { missed = 0; });
    const look = setInterval(() => { if (++missed > most) { tell('Beram gives no sign of life'); child.kill('SIGKILL'); } else if (child.connected) child.send('there?', () => {}); }, beat);
    child.on('exit', (code) => {
      clearInterval(look); if (over) return; if (code === giveUp) { process.exitCode = code; return; }
      if (Date.now() - started > 60_000) falls = 0; tell(`Beram has stopped (${code}) and starts again`); setTimeout(() => { if (!over) begin(); }, Math.min(10_000, first * 2 ** falls++));
    });
  };
  begin(); return { stop() { over = true; child.kill(); } };
}
/** The other side: gives a sign of life when it is asked, and ends when nobody watches any more. */
export function watched() { if (!process.send) return; process.on('message', () => process.send('here')); process.on('disconnect', () => process.exit()); }
