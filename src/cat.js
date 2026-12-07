// Prozeduraler SVG-Katzen-Renderer (Chibi-Stil). Gibt einen SVG-String zurück.
import { RAR } from './shared.js';

// Stabile IDs: gleiche Katze → gleiche SVG-IDs. So bleibt das DOM beim Neuzeichnen unverändert und Animationen laufen weiter.
const hid = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v + amt * (amt < 0 ? v : 255 - v))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
};

// mood: 'happy' | 'ok' | 'sad' | 'sleep'
export function catSVG(cat, o = {}) {
  const mood = o.mood || 'happy';
  const aura = o.aura !== false;
  const u = 'c' + hid(JSON.stringify(cat) + mood + aura);
  const fur = cat.f, belly = cat.g || shade(cat.f, 0.55), pc = cat.pc || shade(cat.f, -0.35);
  const dark = shade(cat.f, -0.45), line = '#2B2440';
  const rar = RAR[cat.r].color;
  const ri = cat.au != null ? (cat.au ? cat.au + 1 : 0) : ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'].indexOf(cat.r);
  const p = cat.p;
  const point = p === 'siamese' ? pc : p === 'panda' ? '#1F2437' : fur; // Ohren/Pfoten/Schwanz
  const furFill = p === 'rainbow' ? `url(#${u}rb)` : fur;
  const bodyFill = p === 'rainbow' ? `url(#${u}rb)` : fur;

  let defs = `
  <radialGradient id="${u}a" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${rar}" stop-opacity=".55"/><stop offset="1" stop-color="${rar}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}h" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="${u}rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8ADF"/><stop offset=".35" stop-color="#FFE27A"/><stop offset=".7" stop-color="#7AF0B8"/><stop offset="1" stop-color="#7AB8FF"/></linearGradient>
  <clipPath id="${u}hc"><ellipse cx="100" cy="92" rx="58" ry="49"/></clipPath>
  <clipPath id="${u}bc"><path d="M58 178C54 134 74 108 100 108s46 26 42 70c0 16-18 22-42 22s-42-6-42-22z"/></clipPath>`;

  let s = '';
  // Aura / Hintergrund
  if (aura && ri >= 2) {
    s += `<circle cx="100" cy="105" r="${88 + ri * 2}" fill="url(#${u}a)"/>`;
    if (ri >= 3) {
      let sp = '';
      const n = ri === 3 ? 5 : ri === 4 ? 8 : 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4, rr = 82 + (i % 3) * 7;
        const x = 100 + Math.cos(a) * rr, y = 105 + Math.sin(a) * rr * 0.9;
        sp += `<path class="tw" style="animation-delay:${(i * 0.35).toFixed(2)}s" d="M${x} ${y - 6}L${x + 1.6} ${y - 1.6}L${x + 6} ${y}L${x + 1.6} ${y + 1.6}L${x} ${y + 6}L${x - 1.6} ${y + 1.6}L${x - 6} ${y}L${x - 1.6} ${y - 1.6}Z" fill="${i % 2 ? '#fff' : rar}"/>`;
      }
      s += sp;
    }
    if (ri === 5) s += `<circle class="spin" cx="100" cy="105" r="92" fill="none" stroke="${rar}" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>`;
  }
  s += `<ellipse cx="100" cy="206" rx="52" ry="8" fill="#000" opacity=".25"/>`;

  // Schwanz
  const tailCol = p === 'siamese' ? point : fur;
  s += `<g class="tail"><path d="M136 178C180 182 196 140 170 108" fill="none" stroke="${shade(tailCol, -0.18)}" stroke-width="20" stroke-linecap="round"/>
  <path d="M136 178C180 182 196 140 170 108" fill="none" stroke="${p === 'rainbow' ? `url(#${u}rb)` : tailCol}" stroke-width="15" stroke-linecap="round"/>`;
  if (p === 'stripes') s += `<path d="M178 150l9-5M184 134l9-3M172 164l8-6" stroke="${pc}" stroke-width="4" stroke-linecap="round"/>`;
  if (p === 'panda') s += `<path d="M170 108" stroke="#1F2437" stroke-width="15" stroke-linecap="round"/>`;
  s += `</g>`;

  // Körper
  s += `<path d="M58 178C54 134 74 108 100 108s46 26 42 70c0 16-18 22-42 22s-42-6-42-22z" fill="${bodyFill}"/>`;
  s += `<g clip-path="url(#${u}bc)">`;
  if (p === 'stripes') s += `<path d="M58 140q14 2 20 12M58 158q14 0 20 8M142 140q-14 2-20 12M142 158q-14 0-20 8" stroke="${pc}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (p === 'spots') s += `<circle cx="72" cy="150" r="7" fill="${pc}"/><circle cx="128" cy="144" r="8" fill="${pc}"/><circle cx="120" cy="170" r="5" fill="${pc}"/><circle cx="78" cy="176" r="5" fill="${pc}"/>`;
  if (p === 'calico') s += `<ellipse cx="70" cy="150" rx="16" ry="20" fill="${pc}"/><ellipse cx="132" cy="165" rx="14" ry="16" fill="#3A3347"/>`;
  if (p === 'cosmic' || p === 'stars') s += starField(u, 28, cat.pc || '#fff', 100, 150, 46, 46, 2);
  if (p === 'robot') s += `<path d="M62 150h76M100 112v88" stroke="${pc}" stroke-width="2.5" opacity=".7"/><rect x="88" y="138" width="24" height="14" rx="4" fill="${cat.e}" opacity=".9"/>`;
  s += `<ellipse cx="100" cy="162" rx="26" ry="32" fill="${belly}" opacity="${p === 'tuxedo' || p === 'panda' ? 1 : 0.9}"/></g>`;
  // Pfoten
  const paw = p === 'tuxedo' ? '#FFFFFF' : point;
  s += `<ellipse cx="80" cy="196" rx="15" ry="10" fill="${paw}"/><ellipse cx="120" cy="196" rx="15" ry="10" fill="${paw}"/>`;
  s += `<path d="M74 196v4M80 197v4M86 196v4M114 196v4M120 197v4M126 196v4" stroke="${shade(paw, -0.25)}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
  if (p === 'robot') s += `<path d="M66 196h28M106 196h28" stroke="${pc}" stroke-width="2" opacity=".6"/>`;

  // Ohren (hinter dem Kopf)
  const earIn = '#FFA5BF';
  s += `<path d="M46 82Q36 30 52 22Q62 20 92 46Z" fill="${point}"/><path d="M154 82Q164 30 148 22Q138 20 108 46Z" fill="${point}"/>`;
  s += `<path d="M56 68Q52 40 58 33Q66 33 82 48Z" fill="${p === 'panda' ? '#1F2437' : earIn}" opacity=".95"/><path d="M144 68Q148 40 142 33Q134 33 118 48Z" fill="${p === 'panda' ? '#1F2437' : earIn}" opacity=".95"/>`;
  if (cat.a === 'horns') s += `<path d="M66 44Q56 20 70 8Q74 28 82 40Z M134 44Q144 20 130 8Q126 28 118 40Z" fill="#FDE68A" stroke="#C99A2E" stroke-width="2"/>`;
  if (p === 'robot') s += `<path d="M100 44V28" stroke="${pc}" stroke-width="4"/><circle cx="100" cy="24" r="6" fill="${cat.e}"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle>`;

  // Kopf
  s += `<ellipse cx="100" cy="92" rx="58" ry="49" fill="${furFill}"/>`;
  s += `<g clip-path="url(#${u}hc)">`;
  if (p === 'stripes') s += `<path d="M100 44v16M86 46l3 15M114 46l-3 15M44 96q12-1 18 6M44 112q12-2 18 3M156 96q-12-1-18 6M156 112q-12-2-18 3" stroke="${pc}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (p === 'spots') s += `<circle cx="64" cy="70" r="9" fill="${pc}"/><circle cx="132" cy="62" r="7" fill="${pc}"/><circle cx="144" cy="96" r="6" fill="${pc}"/><circle cx="92" cy="56" r="4" fill="${pc}"/>`;
  if (p === 'calico') s += `<ellipse cx="64" cy="72" rx="26" ry="24" fill="${pc}"/><ellipse cx="146" cy="70" rx="22" ry="22" fill="#3A3347"/><ellipse cx="100" cy="50" rx="10" ry="8" fill="${pc}"/>`;
  if (p === 'siamese') s += `<ellipse cx="100" cy="106" rx="34" ry="30" fill="${point}" opacity=".85"/><ellipse cx="100" cy="76" rx="14" ry="22" fill="${point}" opacity=".35"/>`;
  if (p === 'cosmic' || p === 'stars') s += starField(u, 22, cat.pc || '#fff', 100, 90, 56, 46, 1.6) + (p === 'cosmic' ? `<ellipse cx="70" cy="70" rx="30" ry="18" fill="${belly}" opacity=".35"/>` : '');
  if (p === 'robot') s += `<path d="M44 90h26M130 90h26M100 44v18" stroke="${pc}" stroke-width="2.5" opacity=".7"/><rect x="94" y="52" width="12" height="6" rx="2" fill="${pc}" opacity=".6"/>`;
  if (p === 'panda') s += `<ellipse cx="76" cy="94" rx="19" ry="23" fill="#1F2437" transform="rotate(20 76 94)"/><ellipse cx="124" cy="94" rx="19" ry="23" fill="#1F2437" transform="rotate(-20 124 94)"/>`;
  if (p === 'tuxedo') s += `<path d="M100 50Q93 68 91 90H109Q107 68 100 50Z" fill="#fff"/><ellipse cx="100" cy="108" rx="30" ry="22" fill="#fff"/>`;
  s += `<ellipse cx="100" cy="108" rx="30" ry="22" fill="${p === 'panda' ? '#fff' : belly}" opacity="${p === 'solid' || p === 'robot' ? 0.9 : 0.7}"/>`;
  s += `</g><ellipse cx="100" cy="92" rx="58" ry="49" fill="url(#${u}h)"/>`;

  // Augen
  const sleepy = mood === 'sleep';
  const ex = [78, 122];
  let eyes = '';
  for (const x of ex) {
    if (sleepy) {
      eyes += `<path d="M${x - 11} 94Q${x} 102 ${x + 11} 94" fill="none" stroke="${line}" stroke-width="3.5" stroke-linecap="round"/>`;
      continue;
    }
    if (p === 'robot') { eyes += `<rect x="${x - 12}" y="82" width="24" height="22" rx="6" fill="#0B1020"/><rect x="${x - 8}" y="86" width="16" height="14" rx="3" fill="${cat.e}"/><rect x="${x - 6}" y="88" width="5" height="4" rx="1" fill="#fff" opacity=".8"/>`; continue; }
    const ry = mood === 'sad' ? 14 : 16;
    eyes += `<ellipse cx="${x}" cy="92" rx="13" ry="${ry}" fill="#fff"/>
      <ellipse cx="${x}" cy="93" rx="10.5" ry="${ry - 2.5}" fill="${x < 100 ? cat.e : (cat.e2 || cat.e)}"/>
      <ellipse cx="${x}" cy="93" rx="10.5" ry="${ry - 2.5}" fill="url(#${u}h)" opacity=".5"/>
      <ellipse cx="${x}" cy="94" rx="4.6" ry="${ry - 6}" fill="${line}"/>
      <circle cx="${x - 3.8}" cy="86.5" r="4" fill="#fff"/><circle cx="${x + 3.5}" cy="99" r="2" fill="#fff" opacity=".9"/>`;
    if (mood === 'sad') eyes += `<path d="M${x - 14} ${x < 100 ? 76 : 80}L${x + 12} ${x < 100 ? 80 : 76}" stroke="${line}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    if (mood === 'ok') eyes += `<path d="M${x - 14} 78Q${x} 74 ${x + 14} 78" stroke="${line}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".4"/>`;
  }
  s += `<g class="eyes">${eyes}</g>`;
  if (p === 'panda') s += ''; // Augenflecken liegen unter den Augen

  // Nase, Mund, Wangen, Schnurrhaare
  s += `<path d="M94.5 103Q100 100 105.5 103Q103 109.5 100 110.5Q97 109.5 94.5 103Z" fill="#FF7FA3"/>`;
  const mouth = mood === 'happy' ? `M100 110.5V114M100 114Q93 123 85 116M100 114Q107 123 115 116`
    : mood === 'sad' ? `M100 110.5V115M100 115Q94 111 88 117M100 115Q106 111 112 117`
    : `M100 110.5V114M100 114Q95 119 88 115M100 114Q105 119 112 115`;
  s += `<path d="${mouth}" fill="none" stroke="${line}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (mood === 'happy') s += `<path d="M93 118Q100 128 107 118Q100 121 93 118Z" fill="#FF8FA8" opacity=".9"/>`;
  const chk = cat.ch || '#FF8FB1';
  s += `<ellipse cx="60" cy="108" rx="9" ry="6" fill="${chk}" opacity=".55"/><ellipse cx="140" cy="108" rx="9" ry="6" fill="${chk}" opacity=".55"/>`;
  const wk = p === 'tuxedo' || p === 'calico' || fur === '#FFFFFF' || fur === '#F4F7FB' ? '#8A93A8' : '#FFFFFF';
  s += `<g stroke="${wk}" stroke-width="1.8" stroke-linecap="round" opacity=".75"><path d="M52 104L28 98M52 110L26 112M54 116L32 124"/><path d="M148 104L172 98M148 110L174 112M146 116L168 124"/></g>`;

  // Accessoires
  s += accessory(cat.a, u, cat);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 200 238" class="cat cat-${mood}"><defs>${defs}</defs><g class="bob">${s}</g></svg>`;
}

function starField(u, n, color, cx, cy, rx, ry, r) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, d = Math.sqrt((i + 0.5) / n);
    o += `<circle cx="${(cx + Math.cos(a) * rx * d).toFixed(1)}" cy="${(cy + Math.sin(a) * ry * d).toFixed(1)}" r="${(r * (0.5 + ((i * 7) % 5) / 6)).toFixed(1)}" fill="${color}" opacity="${(0.55 + ((i * 3) % 4) / 10).toFixed(2)}"/>`;
  }
  return o;
}

function accessory(a, u, cat) {
  switch (a) {
    case 'crown': return `<path d="M64 52L68 22L84 38L100 14L116 38L132 22L136 52Z" fill="#FFD23F" stroke="#C99A00" stroke-width="2.5" stroke-linejoin="round"/><rect x="64" y="48" width="72" height="9" rx="3" fill="#FFB800" stroke="#C99A00" stroke-width="2"/><circle cx="100" cy="30" r="4.5" fill="#EF4444"/><circle cx="76" cy="40" r="3" fill="#38BDF8"/><circle cx="124" cy="40" r="3" fill="#34D399"/>`;
    case 'wizard': return `<path d="M62 54Q100 40 138 54L108 -14Q100 -18 92 -14Z" fill="#5B3FD6" stroke="#3B2799" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="100" cy="54" rx="46" ry="9" fill="#6D4FF0" stroke="#3B2799" stroke-width="2.5"/><path d="M100 14l3 7 7 .6-5.4 4.6 1.8 7.2L100 30l-6.4 3.4 1.8-7.2-5.4-4.6 7-.6z" fill="#FFE066"/><circle cx="116" cy="34" r="2" fill="#FFE066"/>`;
    case 'astro': return `<circle cx="100" cy="92" r="70" fill="#9ED8FF" opacity=".16" stroke="#DCEBFF" stroke-width="5"/><path d="M52 60Q70 36 98 34" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><rect x="82" y="152" width="36" height="14" rx="6" fill="#DCE4F2" stroke="#9AA8BC" stroke-width="2"/>`;
    case 'pirate': return `<path d="M52 56Q100 -12 148 56Q100 42 52 56Z" fill="#20202E" stroke="#000" stroke-width="2"/><path d="M52 56Q100 40 148 56L142 62Q100 50 58 62Z" fill="#C0392B"/><circle cx="100" cy="30" r="6" fill="#F4F7FB"/><path d="M96 38l8 0M92 32l16 0" stroke="#20202E" stroke-width="1.5"/><path d="M64 86L92 98" stroke="#20202E" stroke-width="3"/>`;
    case 'ninja': return `<path d="M44 62Q100 50 156 62L156 74Q100 62 44 74Z" fill="#E11D48" stroke="#9F1239" stroke-width="2"/><path d="M152 66l20 8-10 2 12 12-18-6z" fill="#E11D48"/><path d="M92 62h16v12H92z" fill="#C8CDD8" stroke="#8A93A8" stroke-width="1.5"/>`;
    case 'knight': return `<path d="M46 76Q44 24 100 18Q156 24 154 76L140 70Q100 56 60 70Z" fill="#C4CCDA" stroke="#7B869B" stroke-width="3" stroke-linejoin="round"/><path d="M100 18Q112 -6 132 4Q112 6 106 22Z" fill="#EF4444"/><path d="M100 22V62" stroke="#7B869B" stroke-width="3"/><rect x="90" y="30" width="20" height="5" rx="2" fill="#7B869B"/>`;
    case 'glasses': return `<g fill="#9ED8FF" fill-opacity=".18" stroke="#2B2440" stroke-width="4"><circle cx="78" cy="92" r="18"/><circle cx="122" cy="92" r="18"/></g><path d="M96 90Q100 86 104 90M60 88L48 82M140 88L152 82" stroke="#2B2440" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'bow': return `<g transform="translate(138 48) rotate(18)"><path d="M0 0L-22 -13V13Z M0 0L22 -13V13Z" fill="#FF5C9E" stroke="#C2185B" stroke-width="2" stroke-linejoin="round"/><circle r="6" fill="#FF8DBF" stroke="#C2185B" stroke-width="2"/></g>`;
    case 'halo': return `<ellipse cx="100" cy="22" rx="32" ry="8" fill="none" stroke="#FFE066" stroke-width="6"/><ellipse cx="100" cy="22" rx="32" ry="8" fill="none" stroke="#FFF7C2" stroke-width="2.5"/>`;
    case 'headphones': return `<path d="M44 92C42 26 158 26 156 92" fill="none" stroke="#2B2440" stroke-width="8" stroke-linecap="round"/><rect x="36" y="82" width="18" height="30" rx="8" fill="#6D4FF0" stroke="#2B2440" stroke-width="3"/><rect x="146" y="82" width="18" height="30" rx="8" fill="#6D4FF0" stroke="#2B2440" stroke-width="3"/>`;
    case 'flower': return `<g transform="translate(60 52)">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-8" rx="6" ry="9" fill="#FF8FB8" transform="rotate(${r})"/>`).join('')}<circle r="5" fill="#FFD23F"/></g>`;
    case 'scarf': return `<path d="M62 142Q100 162 138 142L140 158Q100 176 60 158Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2.5" stroke-linejoin="round"/><path d="M118 156L126 186L140 180L134 154Z" fill="#E53E3E" stroke="#9B2C2C" stroke-width="2.5" stroke-linejoin="round"/>`;
    default: return '';
  }
}

export function catSilhouette() {
  return `<svg viewBox="0 -18 200 238" class="cat sil"><ellipse cx="100" cy="92" rx="58" ry="49" fill="#000" opacity=".45"/><path d="M46 82Q36 30 52 22Q62 20 92 46ZM154 82Q164 30 148 22Q138 20 108 46Z" fill="#000" opacity=".45"/><path d="M58 178C54 134 74 108 100 108s46 26 42 70c0 16-18 22-42 22s-42-6-42-22z" fill="#000" opacity=".45"/><text x="100" y="112" text-anchor="middle" font-size="46" fill="#fff" opacity=".6" font-family="system-ui" font-weight="800">?</text></svg>`;
}

export function chestSVG(color, open = false) {
  const hi = shade(color, 0.35), lo = shade(color, -0.35);
  return `<svg viewBox="0 0 160 140" class="chest"><ellipse cx="80" cy="128" rx="58" ry="8" fill="#000" opacity=".25"/>
  <rect x="22" y="62" width="116" height="62" rx="9" fill="${color}" stroke="${lo}" stroke-width="3"/>
  <rect x="22" y="62" width="116" height="16" fill="${lo}" opacity=".25"/>
  <ellipse class="cglow" cx="80" cy="60" rx="46" ry="12" fill="#FFF3A8" opacity="${open ? .9 : 0}"/>
  <g class="lid"><path d="M22 62Q22 24 80 22Q138 24 138 62Z" fill="${hi}" stroke="${lo}" stroke-width="3" ${open ? 'transform="translate(0 -14) rotate(-6 22 62)"' : ''}/></g>
  <rect x="64" y="${open ? 52 : 56}" width="32" height="30" rx="6" fill="#FFD23F" stroke="#B7860B" stroke-width="3"/>
  <circle cx="80" cy="68" r="5" fill="#B7860B"/><rect x="78" y="70" width="4" height="9" rx="2" fill="#B7860B"/>
  <path d="M40 62V124M120 62V124" stroke="${lo}" stroke-width="5" opacity=".5"/>
</svg>`;
}
