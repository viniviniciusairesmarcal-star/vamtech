/* VAMIA criação: cores, caneta (formas SVG com luz e estilo) e cadastro de objetos. Coordenadas: x no meio, y=0 no chão, para cima é negativo. */
(R => {
  const V = R.VAMIA, C = V.usa('criacao'), N = V.norm;
  /* ---------- cores ---------- */
  const rgb = h => { h = h.replace(/[#!]/g, ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const esc = (c, q = .2) => mix(c, '#141a3a', q), cla = (c, q = .25) => mix(c, '#ffffff', q);
  const lum = c => { const [r, g, b] = rgb(c); return (.299 * r + .587 * g + .114 * b) / 255; };
  const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return hex([0, 8, 4].map(n => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))))); };
  const paraHsl = c => { const [r, g, b] = rgb(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d) h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const COR = { vermelho: '#e5484d', azul: '#3b82e0', verde: '#3fa866', amarelo: '#f9c846', laranja: '#f58a3c', roxo: '#8b5cd6', rosa: '#f283b0', branco: '#f7f8fa', preto: '#262a35', cinza: '#9aa3b0', marrom: '#8f5f3f', bege: '#e9d3ae', ciano: '#22c7e8', turquesa: '#2ec4b6', dourado: '#e6b13a', prata: '#c3cad4', prateado: '#c3cad4', lilas: '#b79be8', violeta: '#7a4fd0', vinho: '#8c2f45', bordo: '#8c2f45', creme: '#fbeecb', salmao: '#fa8f7a', coral: '#ff7f66', magenta: '#d9388f', anil: '#3f51b5', indigo: '#3f51b5', caramelo: '#c98a4b', mostarda: '#d9a520', lavanda: '#c5b3ee', pink: '#ee4f9b', celeste: '#7cc4f2', marinho: '#24407c', bronze: '#b0793f', grafite: '#4a5060', loiro: '#f0cf7a', ruivo: '#c8553a', escarlate: '#d3263a', esmeralda: '#1f9d70', petroleo: '#1f6272', gelo: '#e6f0f5', areia: '#ecd29a', chumbo: '#5a6270' };
  /* lê uma cor a partir da palavra i; devolve { cor, nome, n } (n = palavras usadas) */
  const corEm = (w, i) => {
    let s = w[i]; if (!s) return null; if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(s)) return { cor: s, nome: s, n: 1 };
    let n = 1, base = null; if (s === 'cor' && w[i + 1] === 'de' && COR[w[i + 2]]) return { cor: COR[w[i + 2]], nome: w[i + 2], n: 3 };
    const tenta = x => COR[x] ? x : COR[x.replace(/s$/, '')] ? x.replace(/s$/, '') : COR[x.replace(/as?$/, 'o')] ? x.replace(/as?$/, 'o') : COR[x.replace(/is$/, 'l')] ? x.replace(/is$/, 'l') : COR[x.replace(/ns$/, 'm')] ? x.replace(/ns$/, 'm') : COR[x.replace(/oes$/, 'ao')] ? x.replace(/oes$/, 'ao') : null;
    base = tenta(s); if (!base) return null; let cor = COR[base], nome = base;
    const m = w[i + 1] || ''; if (/^clar[oa]s?$/.test(m)) { cor = cla(cor, .42); nome += ' claro'; n = 2; } else if (/^escur[oa]s?$/.test(m)) { cor = mix(cor, '#0a0f24', .38); nome += ' escuro'; n = 2; } else if (base === 'azul' && /^(marinho|celeste|turquesa|petroleo)$/.test(m)) { cor = COR[m]; nome = 'azul ' + m; n = 2; } else if (/^(neon|vivo|viva|forte)$/.test(m)) { const [h, , l] = paraHsl(cor); cor = hsl(h, 1, Math.max(.45, Math.min(.6, l))); n = 2; }
    return { cor, nome, n };
  };
  /* ---------- acaso repetível ---------- */
  const acaso = s => { let a = (s >>> 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
  const xml = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?:[^\ud800-\udbff]|^)[\udc00-\udfff]/g, '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f1 = n => Math.round(n * 10) / 10;
  let serie = 0;
  /* ---------- caneta ---------- */
  class Caneta {
    constructor(o = {}) { this.b = []; this.d = []; this.estilo = o.estilo || 'plano'; this.amb = o.amb || null; this.k = 0; this.id = 'v' + (++serie).toString(36) + Math.floor(Math.random() * 1e6).toString(36); this.neve = o.neon || '#22c7e8'; this.marca = false; this.esc = 1; }
    /* cor final: luz do ambiente (noite, pôr do sol, distância) e depois o estilo. "!cor" = brilha sozinha */
    tom(c) {
      if (!c || c === 'none' || c[0] === 'u') return c || 'none'; const luz = c[0] === '!'; if (luz) c = c.slice(1);
      if (this.amb && !luz) for (const [k, q] of this.amb) c = mix(c, k, q);
      const e = this.estilo; if (e === 'traco') return this.marca ? mix('#fffdf6', c, .82) : lum(c) < .26 ? '#3a3f4d' : mix('#fffdf6', c, .07);
      if (e === 'neon') return mix('#070b14', this.marca ? c : this.neve, luz ? .5 : .1); if (e === 'aquarela') { const [h, s, l] = paraHsl(c); return hsl(h, Math.min(1, s * .95), .16 + l * .8); } return c;
    }
    tinta(c) { return this.estilo === 'neon' ? (this.marca && c && c !== 'none' ? (() => { const [h, s] = paraHsl(c.replace('!', '')); return hsl(h, s < .12 ? .1 : .95, .66); })() : this.neve) : '#2a2e3b'; }
    pinta(f) {     // f: cor | { g: [cores], a: graus } | { r: [cores] }
      if (!f || typeof f === 'string') return this.tom(f); const cs = f.g || f.r; if (this.estilo === 'traco' || this.estilo === 'neon') return Array.isArray(cs[0]) ? 'none' : this.tom(cs[0]);
      const id = this.id + (this.k++).toString(36), st = cs.map((c, i) => { let o = 1; if (Array.isArray(c)) [c, o] = c; return `<stop offset="${f1((f.p ? f.p[i] : i / (cs.length - 1)) * 100)}%" stop-color="${this.tom(c)}"${o < 1 ? ` stop-opacity="${o}"` : ''}/>`; }).join('');
      const a = (f.a == null ? 90 : f.a) * Math.PI / 180, x = Math.cos(a) / 2, y = Math.sin(a) / 2;
      this.d.push(f.r ? `<radialGradient id="${id}">${st}</radialGradient>` : `<linearGradient id="${id}" x1="${f1(.5 - x)}" y1="${f1(.5 - y)}" x2="${f1(.5 + x)}" y2="${f1(.5 + y)}">${st}</linearGradient>`); return `url(#${id})`;
    }
    at(f, o = {}) {
      let s = ` fill="${this.pinta(f)}"`; const cor0 = typeof f === 'string' ? f : f ? (f.g || f.r)[0] : ''; if (o.s) s += ` stroke="${this.tom(o.s)}" stroke-width="${o.w || 2}" stroke-linejoin="round" stroke-linecap="round"`;
      else if ((this.estilo === 'traco' || this.estilo === 'neon') && f && f !== 'none' && !o.limpo) s += ` stroke="${this.tinta(Array.isArray(cor0) ? cor0[0] : cor0)}" stroke-width="${f1((this.estilo === 'neon' ? 2.6 : 2.3) / this.esc)}" stroke-linejoin="round" stroke-linecap="round"`;
      const op = this.estilo === 'aquarela' && !o.s ? (o.o || 1) * .86 : o.o; if (op != null && op < 1) s += ` opacity="${f1(op * 100) / 100}"`; if (o.x) s += ' ' + o.x; return s;
    }
    p(d, f, o) { if (d.startsWith('M0 0H1200') && (this.estilo === 'neon' || this.estilo === 'traco')) { this.b.push(`<path d="${d}" fill="${this.estilo === 'neon' ? '#070b14' : '#fffdf6'}"/>`); return this; } this.b.push(`<path d="${d}"${this.at(f, o)}/>`); return this; }
    r(x, y, w, h, f, rx = 0, o) { this.b.push(`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"${rx ? ` rx="${rx}"` : ''}${this.at(f, o)}/>`); return this; }
    c(x, y, r, f, o) { this.b.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"${this.at(f, o)}/>`); return this; }
    e(x, y, rx, ry, f, o = {}) { this.b.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}"${o.rot ? ` transform="rotate(${f1(o.rot)} ${f1(x)} ${f1(y)})"` : ''}${this.at(f, o)}/>`); return this; }
    l(d, c, w = 3, o = {}) {
      const L = (cor, e) => this.b.push(`<path d="${d}" fill="none" stroke="${cor}" stroke-width="${f1(e)}" stroke-linecap="${o.reta ? 'butt' : 'round'}" stroke-linejoin="round"${o.o ? ` opacity="${o.o}"` : ''}${o.x ? ' ' + o.x : ''}/>`);
      if (this.estilo === 'traco' || this.estilo === 'neon') { const t = 2.4 / this.esc; if (w * this.esc > 6) { L(this.tinta(c), w + t); L(this.tom(c), w - t); } else L(this.tinta(c), Math.min(w, t)); } else L(this.tom(c), w); return this;
    }
    poli(n, x, y, r, f, o = {}) { const p = [], k = o.dentro || 1, m = k < 1 ? n * 2 : n; for (let i = 0; i < m; i++) { const a = (o.rot || 0) * Math.PI / 180 - Math.PI / 2 + i * 2 * Math.PI / m, q = k < 1 && i % 2 ? r * k : r; p.push(f1(x + q * Math.cos(a)) + ' ' + f1(y + q * Math.sin(a))); } return this.p('M' + p.join('L') + 'Z', f, o); }
    t(x, y, s, rot, fn) { const sx = Array.isArray(s) ? s : [s, s], a = this.esc; this.esc *= Math.abs(sx[1]) || 1; this.b.push(`<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f1(rot)})` : ''}${sx[0] !== 1 || sx[1] !== 1 ? ` scale(${+sx[0].toFixed(3)} ${+sx[1].toFixed(3)})` : ''}">`); fn(this); this.b.push('</g>'); this.esc = a; return this; }
    esp(fn) { fn(this); return this.t(0, 0, [-1, 1], 0, fn); }
    corta(d, fn) { const id = this.id + (this.k++).toString(36); this.d.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); this.b.push(`<g clip-path="url(#${id})">`); fn(this); this.b.push('</g>'); return this; }
    sb(d, q = .13) { if (this.estilo === 'plano' || this.estilo === 'aquarela') this.b.push(`<path d="${d}" fill="#141a3a" opacity="${q}"/>`); return this; }
    br(d, q = .28) { if (this.estilo === 'plano' || this.estilo === 'aquarela') this.b.push(`<path d="${d}" fill="#fff" opacity="${q}"/>`); return this; }
    olho(x, y, r = 3.2) { this.c(x, y, r, '#20243a', { limpo: 1 }); this.b.push(`<circle cx="${f1(x + r * .3)}" cy="${f1(y - r * .35)}" r="${f1(r * .34)}" fill="#fff"/>`); return this; }
    txt(x, y, s, tam, c, o = {}) { this.b.push(`<text x="${f1(x)}" y="${f1(y)}" font-family="${o.f || C.FONTE}" font-size="${f1(tam)}" font-weight="${o.p || 700}" text-anchor="${o.a || 'middle'}" fill="${o.cru ? c : this.tom(c)}"${o.e ? ` letter-spacing="${o.e}"` : ''}${o.o ? ` opacity="${o.o}"` : ''}${o.s ? ` stroke="${o.s}" stroke-width="${o.w || 3}" paint-order="stroke" stroke-linejoin="round"` : ''}>${xml(s)}</text>`); return this; }
    get saida() { return this.b.join(''); }
  }
  /* ---------- cadastro ---------- */
  const OBJ = {}, NOMES = new Map();
  const plural = s => { const [a, ...r] = s.split(' '), p = /ao$/.test(a) ? a.replace(/ao$/, 'oes') : /al$|ol$|ul$|el$/.test(a) ? a.slice(0, -1) + 'is' : /il$/.test(a) ? a.slice(0, -2) + 'is' : /[rz]$/.test(a) ? a + 'es' : /m$/.test(a) ? a.slice(0, -1) + 'ns' : /[sx]$/.test(a) ? a : a + 's'; return [p, ...r].join(' '); };
  const obj = (id, nomes, o, f) => {
    const L = nomes.split('|'); OBJ[id] = { id, nome: o.nome || L[0], w: 100, h: 100, m: 1, l: 'chao', g: /^(arvore|flor|nuvem|ponte|mulher|televisao|estante|chave)$/.test(N(L[0]).split(' ')[0]) || /a$/.test(N(L[0]).split(' ')[0]) && !/^(planeta|astronauta)$/.test(id) ? 'f' : 'm', ...o, f };
    for (const n of L.map(N)) { if (!NOMES.has(n)) NOMES.set(n, { id }); const p = plural(n); if (!NOMES.has(p)) NOMES.set(p, { id, pl: true }); if (/ao$/.test(n.split(' ')[0])) { const q = n.replace(/ao\b/, 'aos'); if (!NOMES.has(q)) NOMES.set(q, { id, pl: true }); } }
    for (const n of (o.pl || '').split('|').filter(Boolean)) NOMES.set(N(n), { id, pl: true });
  };
  Object.assign(C, { rgb, hex, mix, esc, cla, lum, hsl, paraHsl, COR, corEm, acaso, semente, xml, f1, Caneta, OBJ, NOMES, plural, obj, FONTE: "Inter, Roboto, 'Segoe UI', Helvetica, Arial, sans-serif", PELES: ['#f6cfae', '#e8b48c', '#c98d63', '#9a6240', '#6f4630'], CABELOS: ['#3a2a25', '#5b3a28', '#2a2430', '#8a5530', '#c98a45'] });
})(typeof window !== 'undefined' ? window : globalThis);
