/* Shared by index.html (Maps app, terminal `map`) and phone.html (terminal `map`).
   Uses VISITED from assets/content.js; the outlines in assets/world.js load on first use. */

let worldPromise = null;
function loadWorld() {
  return worldPromise ||= new Promise((resolve, reject) => {
    if (window.WORLD) return resolve(window.WORLD);
    const s = document.createElement('script');
    s.src = 'assets/world.js';
    s.onload = () => resolve(window.WORLD);
    s.onerror = () => { worldPromise = null; reject(new Error('map failed to load')); };
    document.head.append(s);
  });
}

// "GR" -> 🇬🇷 (regional indicator letters)
const flagEmoji = cc => cc ? String.fromCodePoint(...[...cc.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0))) : '📍';
const visitedNames = () => new Set(VISITED.map(v => v[0]));

/* The world as coloured characters: visited countries in coral, the rest dim.
   Each character cell is the majority of a 4×4 patch of a canvas the outlines are drawn onto. */
function asciiWorld(W, cols) {
  const rows = Math.max(6, Math.round(cols * W.h / W.w * 0.6));   // drawn with line-height 1: cells ~1.65× taller than wide
  const S = 4, cw = cols * S, ch = rows * S;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.scale(cw / W.w, ch / W.h);
  const seen = visitedNames();
  for (const c of W.countries) if (c.d) { g.fillStyle = seen.has(c.name) ? '#f00' : '#0f0'; g.fill(new Path2D(c.d)); }
  const px = g.getImageData(0, 0, cw, ch).data;
  const lines = [];
  for (let r = 0; r < rows; r++) {
    let line = '', run = '', cls = '';
    const flush = () => { if (run) line += cls ? `<span class="${cls}">${run}</span>` : run; run = ''; };
    for (let c = 0; c < cols; c++) {
      let land = 0, vis = 0;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = ((r * S + y) * cw + c * S + x) * 4;
        if (px[i + 3] > 127) { land++; if (px[i] > 127) vis++; }
      }
      const [ch2, k] = vis >= 5 ? ['█', 'c-r'] : land >= 6 ? ['░', 'c-d'] : [' ', ''];
      if (k !== cls) { flush(); cls = k; }
      run += ch2;
    }
    flush();
    lines.push(line.replace(/\s+$/, ''));
  }
  return lines.join('\n');
}
