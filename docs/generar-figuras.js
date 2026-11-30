// Genera las figuras del GDD a partir de los datos reales del juego.
// Uso: node docs/generar-figuras.js
const fs = require('fs');
const path = require('path');
const S = require('../juego/sim.js');
const LEVELS = require('../juego/levels.js');

const OUT = path.join(__dirname, 'img');
fs.mkdirSync(OUT, { recursive: true });
const FONT = 'font-family="Segoe UI, Verdana, sans-serif"';
const write = (name, svg) => fs.writeFileSync(path.join(OUT, name), svg.trim() + '\n');

// ---------------------------------------------------------------------------
// 1. Greybox del nivel 1, partido en tiras para que quepa en una página
// ---------------------------------------------------------------------------
function greybox(raw, file) {
  const C = 5; // píxeles por casilla
  const PER_ROW = 180; // casillas por tira
  const ROW_H = 10 * C;
  const rows = Math.ceil(raw.length / PER_ROW);
  const W = PER_ROW * C + 60;
  const STRIP = ROW_H + 46;
  const H = rows * STRIP + 120;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT}>`);
  out.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);
  out.push(`<text x="10" y="22" font-size="16" font-weight="bold" fill="#111">Greybox — ${raw.name} (${raw.length} casillas · 1 casilla = 40 px · 4 casillas = 1 pulso)</text>`);

  for (let r = 0; r < rows; r++) {
    const c0 = r * PER_ROW;
    const c1 = c0 + PER_ROW;
    const oy = 50 + r * STRIP;
    const ox = 40;
    const X = (c) => ox + (c - c0) * C;
    const Y = (row) => oy + (9 - row) * C; // fila 0 = suelo
    out.push(`<text x="4" y="${oy + ROW_H / 2 + 4}" font-size="11" fill="#555">${c0}</text>`);
    out.push(`<rect x="${ox}" y="${oy}" width="${PER_ROW * C}" height="${ROW_H}" fill="#f3f4f6" stroke="#9ca3af"/>`);
    // suelo con huecos
    for (let c = c0; c < Math.min(c1, raw.length); c++) {
      const gap = raw.gaps.some((g) => c >= g.x && c < g.x + g.w);
      out.push(`<rect x="${X(c)}" y="${oy + ROW_H}" width="${C}" height="6" fill="${gap ? '#ffffff' : '#374151'}"/>`);
    }
    // tramos (puntos de control)
    raw.sections.forEach((s, i) => {
      if (s.x >= c0 && s.x < c1) {
        out.push(`<line x1="${X(s.x)}" y1="${oy - 6}" x2="${X(s.x)}" y2="${oy + ROW_H + 8}" stroke="#16a34a" stroke-dasharray="4 3" stroke-width="1.5"/>`);
        out.push(`<text x="${X(s.x) + 3}" y="${oy - 8}" font-size="10" fill="#16a34a">CP${i}</text>`);
      }
    });
    for (const e of raw.ents) {
      if (e.x < c0 || e.x >= c1) continue;
      const x = X(e.x);
      if (e.t === 'spike') {
        const y = Y(e.y);
        out.push(`<polygon points="${x},${y + C} ${x + C / 2},${y} ${x + C},${y + C}" fill="#dc2626"/>`);
      } else if (e.t === 'block') {
        out.push(`<rect x="${x}" y="${Y(e.y + e.h - 1)}" width="${e.w * C}" height="${e.h * C}" fill="#6b7280"/>`);
      } else if (e.t === 'wall') {
        out.push(`<rect x="${x}" y="${Y(e.y + e.h - 1)}" width="${C + 2}" height="${e.h * C}" fill="#f97316"/>`);
      } else if (e.t === 'enemy') {
        out.push(`<circle cx="${x + C / 2}" cy="${Y(e.y) + C / 2}" r="${C * 0.9}" fill="#7c3aed"/>`);
      } else if (e.t === 'coin') {
        out.push(`<text x="${x - 2}" y="${Y(e.y) + C + 2}" font-size="12" fill="#ca8a04">★</text>`);
      } else if (e.t === 'orb' || e.t === 'gorb') {
        out.push(`<circle cx="${x + C / 2}" cy="${Y(e.y) + C / 2}" r="${C * 0.7}" fill="none" stroke="#ca8a04" stroke-width="1.5"/>`);
      } else if (e.t === 'pad') {
        out.push(`<rect x="${x}" y="${Y(e.y) + C - 2}" width="${C}" height="2" fill="#eab308"/>`);
      }
    }
    for (const t of raw.texts) {
      if (t.x >= c0 && t.x < c1) out.push(`<text x="${X(t.x)}" y="${oy + 9}" font-size="8" fill="#2563eb">✎</text>`);
    }
    if (c0 === 0) {
      out.push(`<rect x="${X(0)}" y="${Y(0)}" width="${C}" height="${C}" fill="#ec4899"/>`);
      out.push(`<text x="${X(0) + 8}" y="${Y(0) - 2}" font-size="11" font-weight="bold" fill="#ec4899">INICIO</text>`);
    }
    const end = raw.length - 16;
    if (end >= c0 && end < c1) {
      out.push(`<rect x="${X(end)}" y="${oy}" width="4" height="${ROW_H}" fill="#111"/>`);
      out.push(`<text x="${X(end) + 6}" y="${oy + 12}" font-size="11" font-weight="bold" fill="#111">META</text>`);
    }
  }
  // leyenda
  const ly = H - 50;
  const items = [
    ['#ec4899', 'rect', 'Inicio (Lumi)'], ['#dc2626', 'tri', 'Pincho'], ['#6b7280', 'rect', 'Bloque'],
    ['#f97316', 'rect', 'Muro agrietado'], ['#7c3aed', 'circle', 'Nave enemiga'], ['#ca8a04', 'star', 'Estrella'],
    ['#ca8a04', 'ring', 'Esfera'], ['#eab308', 'rect', 'Trampolín'], ['#16a34a', 'line', 'Punto de control'], ['#2563eb', 'pen', 'Texto tutorial'],
  ];
  items.forEach(([color, kind, label], i) => {
    const x = 40 + (i % 5) * 180;
    const y = ly + Math.floor(i / 5) * 22;
    if (kind === 'rect') out.push(`<rect x="${x}" y="${y - 9}" width="10" height="10" fill="${color}"/>`);
    if (kind === 'tri') out.push(`<polygon points="${x},${y + 1} ${x + 5},${y - 9} ${x + 10},${y + 1}" fill="${color}"/>`);
    if (kind === 'circle') out.push(`<circle cx="${x + 5}" cy="${y - 4}" r="5" fill="${color}"/>`);
    if (kind === 'ring') out.push(`<circle cx="${x + 5}" cy="${y - 4}" r="4" fill="none" stroke="${color}" stroke-width="2"/>`);
    if (kind === 'star') out.push(`<text x="${x}" y="${y + 1}" font-size="13" fill="${color}">★</text>`);
    if (kind === 'line') out.push(`<line x1="${x + 5}" y1="${y - 11}" x2="${x + 5}" y2="${y + 2}" stroke="${color}" stroke-dasharray="3 2" stroke-width="2"/>`);
    if (kind === 'pen') out.push(`<text x="${x}" y="${y + 1}" font-size="12" fill="${color}">✎</text>`);
    out.push(`<text x="${x + 16}" y="${y}" font-size="12" fill="#111">${label}</text>`);
  });
  out.push('</svg>');
  write(file, out.join('\n'));
}
greybox(LEVELS[0], 'mapa-primer-pulso.svg');

// ---------------------------------------------------------------------------
// 2. Curva de dificultad: obstáculos por cada 10 segundos, tramo a tramo
// ---------------------------------------------------------------------------
function density(raw) {
  return raw.sections.map((s, i) => {
    const end = i + 1 < raw.sections.length ? raw.sections[i + 1].x : raw.length;
    const secs = ((end - s.x) * S.TILE) / S.BASE_SPEED;
    let n = raw.ents.filter((e) => e.x >= s.x && e.x < end && ['spike', 'wall', 'enemy', 'orb', 'gorb', 'pad', 'block'].includes(e.t)).length;
    // Arena del jefe: cuentan sus 8 golpes necesarios y una nota por compás
    if (raw.boss && raw.boss.x >= s.x && raw.boss.x < end) n += raw.boss.hp + Math.round(secs / (S.BEAT * 4));
    return (n / secs) * 10;
  });
}
{
  const W = 760; const H = 340; const ox = 60; const oy = 290; const pw = 660; const ph = 230;
  const series = LEVELS.map((raw) => ({ name: raw.name, d: density(raw) }));
  const all = series.flatMap((s) => s.d);
  const maxY = Math.ceil(Math.max(...all) / 5) * 5;
  const total = series.reduce((a, s) => a + s.d.length, 0);
  const colors = ['#0891b2', '#7c3aed', '#dc2626'];
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT}>`, `<rect width="${W}" height="${H}" fill="#fff"/>`];
  out.push(`<text x="${ox}" y="26" font-size="15" font-weight="bold" fill="#111">Curva de dificultad — obstáculos por cada 10 s, por tramo</text>`);
  for (let v = 0; v <= maxY; v += 5) {
    const y = oy - (v / maxY) * ph;
    out.push(`<line x1="${ox}" y1="${y}" x2="${ox + pw}" y2="${y}" stroke="#e5e7eb"/>`);
    out.push(`<text x="${ox - 8}" y="${y + 4}" font-size="11" text-anchor="end" fill="#555">${v}</text>`);
  }
  let k = 0;
  const step = pw / (total - 1);
  const pts = [];
  series.forEach((s, li) => {
    const start = k;
    s.d.forEach((v, i) => {
      const x = ox + k * step;
      const y = oy - (v / maxY) * ph;
      pts.push([x, y]);
      out.push(`<circle cx="${x}" cy="${y}" r="5" fill="${colors[li]}"/>`);
      out.push(`<text x="${x}" y="${oy + 16}" font-size="10" text-anchor="middle" fill="#555">T${i + 1}</text>`);
      k++;
    });
    const mid = ox + ((start + k - 1) / 2) * step;
    out.push(`<text x="${mid}" y="${oy + 34}" font-size="12" font-weight="bold" text-anchor="middle" fill="${colors[li]}">${s.name}</text>`);
    if (li < series.length - 1) out.push(`<line x1="${ox + (k - 0.5) * step}" y1="${oy - ph}" x2="${ox + (k - 0.5) * step}" y2="${oy}" stroke="#9ca3af" stroke-dasharray="4 4"/>`);
  });
  out.splice(3, 0, `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="2"/>`);
  const last = pts[pts.length - 1];
  out.push(`<text x="${last[0] - 6}" y="${last[1] - 10}" font-size="11" font-weight="bold" text-anchor="end" fill="#dc2626">Jefe</text>`);
  out.push('</svg>');
  write('curva-dificultad.svg', out.join('\n'));
}

// ---------------------------------------------------------------------------
// 3. Paleta de color
// ---------------------------------------------------------------------------
{
  const pal = [
    ['#0D0B2B', 'Noche de Metrónoma', 'Fondo'], ['#F472B6', 'Rosa Lumi', 'Protagonista, corazones'],
    ['#22D3EE', 'Cian alma', 'Poder, HUD'], ['#FF4D6D', 'Rojo Estática', 'Peligro, jefe'], ['#FACC15', 'Oro estrella', 'Estrellas, puntaje'],
  ];
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="760" height="150" viewBox="0 0 760 150" ${FONT}>`, '<rect width="760" height="150" fill="#fff"/>'];
  pal.forEach(([hex, name, use], i) => {
    const x = 10 + i * 150;
    out.push(`<rect x="${x}" y="10" width="140" height="80" rx="8" fill="${hex}" stroke="#d1d5db"/>`);
    out.push(`<text x="${x}" y="110" font-size="13" font-weight="bold" fill="#111">${name}</text>`);
    out.push(`<text x="${x}" y="127" font-size="12" fill="#444">${hex}</text>`);
    out.push(`<text x="${x}" y="143" font-size="11" fill="#666">${use}</text>`);
  });
  out.push('</svg>');
  write('paleta.svg', out.join('\n'));
}

// ---------------------------------------------------------------------------
// 4. Boceto del HUD (800 x 600, a escala 0.9)
// ---------------------------------------------------------------------------
{
  const k = 0.9;
  const R = (x, y, w, h, extra = '') => `<rect x="${x * k}" y="${y * k}" width="${w * k}" height="${h * k}" ${extra}/>`;
  const T = (x, y, s, txt, extra = '') => `<text x="${x * k}" y="${y * k}" font-size="${s}" ${extra}>${txt}</text>`;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${800 * k}" height="${600 * k}" viewBox="0 0 ${800 * k} ${600 * k}" ${FONT}>`];
  out.push(R(0, 0, 800, 600, 'fill="#1e1b4b"'));
  out.push(R(0, 480, 800, 120, 'fill="#0a0a1e"'), R(0, 0, 800, 80, 'fill="#0a0a1e"'));
  out.push(R(150, 14, 500, 12, 'fill="none" stroke="#fff" stroke-width="2"'), R(152, 16, 260, 8, 'fill="#22d3ee"'));
  out.push(T(662, 26, 13, '52%', 'fill="#fff" font-weight="bold"'), T(770, 26, 15, 'II', 'fill="#fff" font-weight="bold"'));
  out.push(T(14, 50, 12, 'Intento 3', 'fill="#fff" font-weight="bold"'));
  [0, 1, 2].forEach((n) => out.push(`<circle cx="${(26 + n * 26) * k}" cy="${72 * k}" r="${9 * k}" fill="#22d3ee" stroke="#fff" stroke-width="2"/>`));
  [0, 1, 2].forEach((n) => out.push(T(16 + n * 28, 108, 18, '♥', `fill="${n < 2 ? '#f472b6' : '#4b3a6b'}"`)));
  [0, 1, 2].forEach((n) => out.push(T(700 + n * 30, 58, 18, '★', `fill="${n === 0 ? '#facc15' : '#3f3f6b'}"`)));
  out.push(T(700, 92, 15, '4 210 pts', 'fill="#fff" font-weight="bold"'));
  out.push(T(340, 50, 11, 'DIRECTOR MUDO', 'fill="#ff4d6d" font-weight="bold"'), R(250, 56, 300, 10, 'fill="#ff4d6d"'));
  out.push(R(240, 440, 32, 40, 'fill="#f472b6"'), T(230, 432, 11, 'Lumi', 'fill="#fff"'));
  out.push(R(620, 300, 70, 100, 'fill="#6b7280"'), T(612, 292, 11, 'Jefe (solo en Tormenta)', 'fill="#fff"'));
  out.push(T(400, 200, 18, '¡Toast de mensajes!', 'fill="#fff" text-anchor="middle" font-weight="bold"'));
  // anotaciones
  const note = (x, y, txt) => T(x, y, 11, txt, 'fill="#fde047"');
  out.push(note(160, 44, '① progreso del nivel'), note(98, 76, '② cargas de alma (poder)'), note(100, 106, '③ corazones'),
    note(560, 120, '④ estrellas y puntaje'), note(260, 84, '⑤ vida del jefe'), note(320, 540, 'Suelo: 1 casilla = 40 px'));
  out.push('</svg>');
  write('hud.svg', out.join('\n'));
}
console.log('Figuras generadas en', OUT);
