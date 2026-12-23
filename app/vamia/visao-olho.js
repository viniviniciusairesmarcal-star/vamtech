/* Olho da VAMIA: acha as linhas de texto numa imagem e lê as letras, tudo no aparelho. Treino em ia/visao. Roda dentro de um Worker (e no node, para as provas). */
(() => {
  const R = typeof self !== 'undefined' ? self : globalThis, ALT = 28; let N = null, P = {}, cfg = null, base = 0;
  const f32 = (p, n) => new Float32Array(N.memory.buffer, p, n), meio = a => { const b = Float64Array.from(a).sort(); return b[b.length >> 1]; };

  /* ---- a rede ---- */
  async function carrega(nucleo, dados) {
    N = (await WebAssembly.instantiate(nucleo, {})).instance.exports; const n = new DataView(dados).getUint32(0, true); cfg = JSON.parse(new TextDecoder().decode(new Uint8Array(dados, 4, n))); let q = 4 + n; P = {};
    for (const [k, forma, esc] of cfg.pesos) {
      const t = forma.reduce((a, b) => a * b, 1); let o;
      if (!esc) { o = new Float32Array(dados.slice(q, q + t * 4)); q += t * 4; } else { const v = new Int8Array(dados, q, t), c = t / esc.length; o = new Float32Array(t); for (let i = 0; i < t; i++) o[i] = v[i] * esc[i / c | 0]; q += t; }
      if (/dw\.w$/.test(k)) { const [d, K] = forma, u = new Float32Array(t); for (let j = 0; j < d; j++) for (let i = 0; i < K; i++) u[i * d + j] = o[j * K + i]; o = u; }
      const p = N.pega(o.length * 4); f32(p, o.length).set(o); P[k] = p;
    }
    base = N.marca();
  }
  function rede(x, w) {                      // x: [largura, 28] -> probabilidade de cada letra em cada quadro
    const T = (w + 1) >> 1, d = cfg.d, C = cfg.letras.length, [c1, c2, c3] = cfg.c, m = n => N.pega(n * 4), pe = m(w * ALT), a = m(T * 14 * c1), b = m(T * 7 * c2), c = m(T * 4 * c3), h = m(T * d), y = m(T * d), z = m(T * d * cfg.m), r = m(T * d), o = m(T * C), tmp = m(9 * Math.max(c1, c2, c3) + 4);
    f32(pe, w * ALT).set(x);                 // só cria as vistas depois de pedir toda a memória
    N.conv(pe, P['co.0.w'], P['co.0.b'], a, w, 28, 1, c1, 2, tmp); N.relu(a, T * 14 * c1); N.conv(a, P['co.1.w'], P['co.1.b'], b, T, 14, c1, c2, 1, tmp); N.relu(b, T * 7 * c2); N.conv(b, P['co.2.w'], P['co.2.b'], c, T, 7, c2, c3, 1, tmp); N.relu(c, T * 4 * c3);
    N.linear(c, P['ent.w'], P['ent.b'], h, T, 4 * c3, d); N.relu(h, T * d);
    cfg.ks.forEach((k, i) => { const e = 'bl.' + i + '.'; N.canais(h, P[e + 'dw.w'], P[e + 'dw.b'], y, T, d, k); N.norma(y, P[e + 'n.w'], P[e + 'n.b'], T, d); N.linear(y, P[e + 'a.w'], P[e + 'a.b'], z, T, d, d * cfg.m); N.relu(z, T * d * cfg.m); N.linear(z, P[e + 'b.w'], P[e + 'b.b'], r, T, d * cfg.m, d); const H = f32(h, T * d), Q = f32(r, T * d); for (let j = 0; j < T * d; j++) H[j] += Q[j]; });
    N.norma(h, P['n.w'], P['n.b'], T, d); N.linear(h, P['sai.w'], P['sai.b'], o, T, d, C); const O = f32(o, T * C).slice(); N.volta(base); return [O, T];
  }
  function letras(O, T) {                    // letra mais provável de cada quadro, com a certeza e a posição de cada uma
    const C = cfg.letras.length, L = []; let ant = 0;
    for (let t = 0; t < T; t++) { let b = 0, s = 0; const k = t * C; for (let j = 1; j < C; j++) if (O[k + j] > O[k + b]) b = j; for (let j = 0; j < C; j++) s += Math.exp(O[k + j] - O[k + b]); const p = 1 / s; if (b) { if (b !== ant) L.push({ c: cfg.letras[b], p, t, f: t }); else { const u = L[L.length - 1]; u.p = Math.max(u.p, p); u.f = t; } } ant = b; }
    return L;
  }

  /* ---- imagem ---- */
  function cinza(d, w, h) { const g = new Float32Array(w * h); for (let i = 0, k = 0; k < g.length; i += 4, k++) { const a = d[i + 3] / 255; g[k] = (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) * a + 255 * (1 - a); } return { w, h, g }; }
  function reduz(I, f) { const w = Math.floor(I.w / f), h = Math.floor(I.h / f), g = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let v = 0; v < f; v++) for (let u = 0; u < f; u++) s += I.g[(y * f + v) * I.w + x * f + u]; g[y * w + x] = s / f / f; } return { w, h, g }; }
  function triang(n0, n1, a, b) {            // redimensiona com pesos em triângulo, igual ao treino
    const e = (b - a) / n1, s = Math.max(e, 1), o = []; for (let i = 0; i < n1; i++) { const c = a + (i + .5) * e, l = []; let t = 0; for (let j = Math.floor(c - s); j <= Math.ceil(c + s); j++) { const w = 1 - Math.abs(j + .5 - c) / s; if (w > 0) { l.push(Math.min(n0 - 1, Math.max(0, j)), w); t += w; } } for (let k = 1; k < l.length; k += 2) l[k] /= t; o.push(l); } return o;
  }
  function prepara(I, y0, y1, x0, x1, pol, inc = 0) {      // recorte -> 28 de altura, tinta perto de 1 e fundo perto de 0
    const h = y1 - y0, w = Math.max(4, Math.round((x1 - x0) * ALT / h)), c = Math.max(0, Math.floor(x0 - 2 - h / ALT)), d = Math.min(I.w, Math.ceil(x1 + 2 + h / ALT)), desv = Math.abs(inc) * (x1 - x0) / 2, a = Math.max(0, Math.floor(y0 - 2 - h / ALT - desv)), b = Math.min(I.h, Math.ceil(y1 + 2 + h / ALT + desv)), A = b - a, L = d - c;
    const cx = triang(L, w, x0 - c, x1 - c), m = new Float32Array(A * w); for (let y = 0; y < A; y++) for (let i = 0; i < w; i++) { let s = 0; const l = cx[i], k = (a + y) * I.w + c; for (let q = 0; q < l.length; q += 2) s += I.g[k + l[q]] * l[q + 1]; m[y * w + i] = s * pol; }
    const o = new Float32Array(w * ALT); let cy = inc ? null : triang(A, ALT, y0 - a, y1 - a); for (let i = 0; i < w; i++) { if (inc) { const k = inc * ((i + .5) * (x1 - x0) / w - (x1 - x0) / 2); cy = triang(A, ALT, y0 - a + k, y1 - a + k); } for (let j = 0; j < ALT; j++) { let s = 0; const l = cy[j]; for (let q = 0; q < l.length; q += 2) s += m[l[q] * w + i] * l[q + 1]; o[i * ALT + j] = s; } }
    let v = o.slice().sort(), con = v[v.length * .985 | 0] - v[v.length * .25 | 0]; const nb = Math.max(1, Math.round(w / 56));
    if (nb > 1) {                            // sombra ao longo da linha: nivela o fundo por trechos
      const f = []; for (let k = 0; k < nb; k++) { const q = o.slice((w * k / nb | 0) * ALT, (w * (k + 1) / nb | 0) * ALT).sort(); f.push(q[q.length * .25 | 0]); }
      if (Math.max(...f) - Math.min(...f) > .08 * con) { for (let i = 0; i < w; i++) { const u = Math.min(nb - 1, Math.max(0, (i + .5) * nb / w - .5)), k = Math.min(nb - 2, u | 0), z = f[k] + (f[k + 1] - f[k]) * (u - k); for (let j = 0; j < ALT; j++) o[i * ALT + j] -= z; } v = o.slice().sort(); }
    }
    const f = v[v.length * .25 | 0], p = Math.max(4, v[Math.min(v.length - 1, v.length * .985 | 0)] - f); for (let i = 0; i < o.length; i++) o[i] = Math.min(1.25, Math.max(-.25, (o[i] - f) / p)); return [o, w];
  }
  /* fundo de cada pedaço = tom mais comum em volta; tinta = o que se afasta dele (para o claro ou para o escuro) */
  function tinta(I) {
    const { w, h, g } = I, pas = 8, r = 26, cw = Math.ceil(w / pas), ch = Math.ceil(h / pas), o = new Int8Array(w * h), H = new Float32Array(64);
    let ru = 0, n = 0; { const q = []; for (let i = 0; i < 4000; i++) { const x = 1 + (i * 7919) % Math.max(1, w - 2), y = 1 + (i * 104729 >> 3) % Math.max(1, h - 2), k = y * w + x; if (y < h - 1 && x < w - 1) q.push(Math.abs(g[k] - (g[k - 1] + g[k + 1]) / 2)); } n = q.length; ru = n ? meio(q) * 1.4 : 0; }
    for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
      const X = Math.min(w - 1, cx * pas + 4), Y = Math.min(h - 1, cy * pas + 4); H.fill(0); let t = 0;
      for (let y = Math.max(0, Y - r); y <= Math.min(h - 1, Y + r); y += 3) for (let x = Math.max(0, X - r); x <= Math.min(w - 1, X + r); x += 3) { const p = Math.abs(x - X) < 13 && Math.abs(y - Y) < 13 ? 2 : 1; H[Math.min(63, g[y * w + x] / 4 | 0)] += p; t += p; }
      let s = 0, m = -1, lo = -1, hi = 63; for (let i = 0; i < 64; i++) { s += H[i]; if (lo < 0 && s >= t * .015) lo = i; if (m < 0 && s >= t / 2) m = i; if (s >= t * .985) { hi = i; break; } }
      /* se há um tom que domina, usa ele; senão a mediana */
      let mo = 0, best = 0; for (let i = 0; i < 64; i++) { const v = H[i] + (H[i - 1] || 0) + (H[i + 1] || 0); if (v > best) { best = v; mo = i; } } if (best > t * .42) m = mo;
      let f = 0, fn = 0; for (let y = Math.max(0, Y - r); y <= Math.min(h - 1, Y + r); y += 5) for (let x = Math.max(0, X - r); x <= Math.min(w - 1, X + r); x += 5) { const v = g[y * w + x]; if (Math.abs(v - m * 4 - 2) < 7) { f += v; fn++; } } f = fn ? f / fn : m * 4 + 2;
      const amp = Math.max(hi - m, m - lo) * 4, lim = Math.max(13, ru * 4, amp * .27);
      for (let y = cy * pas; y < Math.min(h, (cy + 1) * pas); y++) for (let x = cx * pas; x < Math.min(w, (cx + 1) * pas); x++) { const v = g[y * w + x] - f; o[y * w + x] = v > lim ? 1 : v < -lim ? -1 : 0; }
    }
    return o;
  }
  function pecas(M, w, h, max = 60000) {     // pedaços de tinta ligados entre si
    const ini = [], fim = [], lin = [], sin = [], pai = []; let ant = [0, 0], q = 0; const raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
    for (let y = 0; y < h; y++) {
      const a0 = ini.length; let x = 0, k = y * w; q = ant[0];
      while (x < w) { const v = M[k + x]; if (!v) { x++; continue; } const s = x; while (x < w && M[k + x] === v) x++; const i = ini.length; ini.push(s); fim.push(x); lin.push(y); sin.push(v); pai.push(i); while (q < ant[1] && fim[q] < s) q++; for (let j = q; j < ant[1] && ini[j] <= x; j++) if (sin[j] === v) { const a = raiz(i), b = raiz(j); if (a !== b) pai[Math.max(a, b)] = Math.min(a, b); } }
      ant = [a0, ini.length];
    }
    const o = new Map(); for (let i = 0; i < ini.length; i++) { const r = raiz(i); let c = o.get(r); if (!c) { c = { x0: 1e9, x1: 0, y0: lin[i], y1: 0, n: 0, s: sin[i] }; o.set(r, c); } c.x0 = Math.min(c.x0, ini[i]); c.x1 = Math.max(c.x1, fim[i]); c.y1 = Math.max(c.y1, lin[i] + 1); c.n += fim[i] - ini[i]; }
    return [...o.values()].slice(0, max);
  }
  /* junta letras vizinhas da mesma altura em linhas */
  function agrupa(C, hmin, hmax) {
    const G = [], P = [];
    for (const c of C) { c.w = c.x1 - c.x0; c.h = c.y1 - c.y0; const ch = c.n / (c.w * c.h); if (c.h > hmax || (c.w > 2.2 * c.h && ch < .13) || c.w > 40 * c.h || (c.w > 60 && c.h > 12 && ch > .8)) continue; if (c.h >= hmin && !(c.w > 5 * c.h && ch > .75)) G.push(c); else if (c.n >= 2) P.push(c); }
    G.sort((a, b) => a.x0 - b.x0); const pai = G.map((_, i) => i), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
    const cel = new Map(), B = 24, poe = i => { const c = G[i]; for (let y = c.y0 / B | 0; y <= (c.y1 / B | 0); y++) { let l = cel.get(y); if (!l) cel.set(y, l = []); l.push(i); } }; G.forEach((_, i) => poe(i));
    for (const l of cel.values()) for (let a = 0; a < l.length; a++) { const i = l[a], c = G[i]; let achou = 0; for (let b = a + 1; b < l.length && achou < 4; b++) { const d = G[l[b]]; if (d.x0 - c.x1 > 1.15 * hmax) break; const M = Math.max(c.h, d.h), m = Math.min(c.h, d.h), v = Math.min(c.y1, d.y1) - Math.max(c.y0, d.y0); if (c.s !== d.s || d.x0 - c.x1 > 1.15 * M || M > 2.7 * m || v < .42 * m || v < .3 * M || Math.abs(c.y0 + c.y1 - d.y0 - d.y1) > .95 * M) continue; achou++; const p = raiz(i), q = raiz(l[b]); if (p !== q) pai[q] = p; } }
    const J = new Map(); G.forEach((c, i) => { const r = raiz(i); if (!J.has(r)) J.set(r, []); J.get(r).push(c); });
    let L = [...J.values()].map(p => caixa(p)); const emb = q => { q.sort((a, b) => a.x0 - b.x0); return q; };
    /* pingos, acentos, vírgulas e traços entram na linha mais perto */
    const fx = new Map(); L.forEach(l => { for (let y = (l.y0 - 20) / 32 | 0; y <= ((l.y1 + 20) / 32 | 0); y++) { if (!fx.has(y)) fx.set(y, []); fx.get(y).push(l); } });
    const anexa = (l, c) => { l.p.push(c); l.x0 = Math.min(l.x0, c.x0); l.x1 = Math.max(l.x1, c.x1); l.y0 = Math.min(l.y0, c.y0); l.y1 = Math.max(l.y1, c.y1); };
    for (let volta = 0; volta < 2; volta++) for (const c of P) { if (c.dono) continue; const cy = (c.y0 + c.y1) / 2; let m = null, md = 1e9; for (const l of fx.get(cy / 32 | 0) || []) { const hm = l.hm; if (l.s !== c.s || c.w > 1.6 * hm || c.h > hm || cy < l.b0 - .5 * hm || cy > l.b1 + .32 * hm) continue; const d = Math.max(0, c.x0 - l.x1, l.x0 - c.x1) + .5 * Math.max(0, l.b0 - cy, cy - l.b1); if (d < .95 * hm && d < md) { md = d; m = l; } } if (m && c.n >= .004 * m.hm * m.hm) { c.dono = m; anexa(m, c); } }
    /* pedaços da mesma linha que ficaram separados por um traço ou ponto */
    L.sort((a, b) => a.x0 - b.x0); for (let i = 0; i < L.length; i++) { const a = L[i]; if (!a) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (!b) continue; const M = Math.max(a.hm, b.hm), m = Math.min(a.hm, b.hm); if (b.x0 - a.x1 > 1.25 * M) { if (b.x0 - a.x1 > 1.25 * hmax) break; continue; } if (a.s !== b.s || M > 1.8 * m || Math.min(a.b1, b.b1) - Math.max(a.b0, b.b0) < .55 * m) continue; const q = caixa(a.p.concat(b.p)); L[i] = q; L[j] = null; i--; break; } }
    return L.filter(Boolean);
  }
  function caixa(p) { const hs = p.map(c => c.h), o = { p, s: p[0].s, x0: 1e9, x1: 0, y0: 1e9, y1: 0, hm: meio(hs) }; for (const c of p) { o.x0 = Math.min(o.x0, c.x0); o.x1 = Math.max(o.x1, c.x1); o.y0 = Math.min(o.y0, c.y0); o.y1 = Math.max(o.y1, c.y1); } o.hm = Math.max(o.hm, .55 * (o.y1 - o.y0)); o.b0 = o.y0; o.b1 = o.y1; return o; }
  function inclina(l) {                      // inclinação de uma linha pelos pés das letras
    const p = l.p.filter(c => c.h > .45 * l.hm); if (p.length < 5 || l.x1 - l.x0 < 6 * l.hm) return null; const X = p.map(c => (c.x0 + c.x1) / 2), Y = p.map(c => c.y1), a = []; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (Math.abs(X[j] - X[i]) > (l.x1 - l.x0) * .3) a.push((Y[j] - Y[i]) / (X[j] - X[i])); return a.length ? meio(a) : null;
  }
  function gira(I, ang) {                    // gira em torno do meio, completando com o tom da borda
    const c = Math.cos(ang), s = Math.sin(ang), { w, h, g } = I, W = Math.ceil(w * Math.abs(c) + h * Math.abs(s)), H = Math.ceil(w * Math.abs(s) + h * Math.abs(c)), o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = c * (x - W / 2) - s * (y - H / 2) + w / 2, Y = s * (x - W / 2) + c * (y - H / 2) + h / 2, xx = Math.min(w - 1.001, Math.max(0, X)), yy = Math.min(h - 1.001, Math.max(0, Y)), a = xx | 0, b = yy | 0, u = xx - a, v = yy - b, k = b * w + a, k2 = h > 1 ? k + w : k; o[y * W + x] = (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k2] * (1 - u) + g[k2 + 1] * u) * v; }
    return { w: W, h: H, g: o };
  }
  const quarto = (I, n) => { for (; n > 0; n--) { const { w, h, g } = I, o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + h - 1 - y] = g[y * w + x]; I = { w: h, h: w, g: o }; } return I; };   // 90° no sentido do relógio
  /* procura linhas em três tamanhos (letra pequena, média e enorme) e dentro de botões coloridos */
  function linhas(I) {
    const o = [];
    [1, 3, 9].forEach((f, n) => {
      if (n && Math.min(I.w, I.h) / f < 20) return; const J = f > 1 ? reduz(I, f) : I, M = tinta(J), C = pecas(M, J.w, J.h), lo = n ? 14 : 5, hi = 72;
      if (f < 9) for (const c of C) {        // botão ou etiqueta: o miolo tem outro fundo
        const w = c.x1 - c.x0, h = c.y1 - c.y0; if (h < 11 || h > 90 || w < 14 || c.n / (w * h) < .45 || w > J.w * .98) continue; const v = []; for (let y = c.y0; y < c.y1; y += 2) for (let x = c.x0; x < c.x1; x += 2) if (M[y * J.w + x] === c.s) v.push(J.g[y * J.w + x]); const m = meio(v), S = new Int8Array(w * h), esq = new Int32Array(h).fill(w), dir = new Int32Array(h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M[(y + c.y0) * J.w + x + c.x0] === c.s) { esq[y] = Math.min(esq[y], x); dir[y] = x; }
        let t = 0; for (let y = 0; y < h; y++) for (let x = esq[y]; x <= dir[y]; x++) { const d = J.g[(y + c.y0) * J.w + x + c.x0] - m; if (Math.abs(d) > 24) { S[y * w + x] = d > 0 ? 1 : -1; t++; } } if (t < 8 || t > .55 * w * h) continue;
        for (const l of agrupa(pecas(S, w, h).filter(p => p.x0 > 0 && p.x1 < w && (p.y0 > 0 || p.y1 < h) && p.y1 - p.y0 < h * .95), 5, 72)) { if (l.y1 - l.y0 < 6) continue; if (w > 1.4 * h && h > 13 && l.x0 > .1 * h && l.x1 < w - .1 * h && l.p.filter(q => q.y0 > .1 * h && q.y1 < .92 * h && q.y1 - q.y0 > .28 * h).length > 1 && l.x1 - l.x0 > l.y1 - l.y0) c.botao = true; const u = q => ({ ...q, x0: q.x0 + c.x0, x1: q.x1 + c.x0, y0: q.y0 + c.y0, y1: q.y1 + c.y0 }); o.push({ ...u(l), b0: l.b0 + c.y0, b1: l.b1 + c.y0, p: l.p.map(u), f, I: J, dentro: { y0: c.y0, y1: c.y1, x0: c.x0, x1: c.x1 } }); }
      }
      for (const l of agrupa(C.filter(c => !c.botao).map(c => ({ ...c })), lo, hi)) o.push({ ...l, f, I: J });
    });
    return o.filter(l => { const h = l.y1 - l.y0, w = l.x1 - l.x0; return h >= 5 && w >= 2 && w * h >= 24 && l.p.length < 400; });
  }
  function apara(L) {                        // tira espaço falso dentro de número (letra de largura fixa) e desenhos lidos como letra nas pontas
    const dg = c => c >= '0' && c <= '9', m = q => (q.t + q.f) / 2, d = []; for (let i = 1; i < L.length; i++) if (dg(L[i].c) && dg(L[i - 1].c)) d.push(m(L[i]) - m(L[i - 1]));
    if (d.length > 1) { const p = meio(d); for (let i = L.length - 2; i > 0; i--) if (L[i].c === ' ' && ((/[.,:\/-]/.test(L[i - 1].c) && dg(L[i + 1].c)) || (/[.,:\/-]/.test(L[i + 1].c) && dg(L[i - 1].c))) && m(L[i + 1]) - m(L[i - 1]) < 1.15 * p) L.splice(i, 1); }
    for (const fim of [0, 1]) { const e = L.map(q => q.c === ' '), k = fim ? e.lastIndexOf(true) : e.indexOf(true); if (k < 0) continue; const a = fim ? L.slice(k + 1) : L.slice(0, k), b = fim ? L.slice(0, k) : L.slice(k + 1), md = q => q.reduce((s, x) => s + (x.c === ' ' ? 0 : x.p), 0) / (q.filter(x => x.c !== ' ').length || 1); if (a.length < 4 && a.length && b.length > 3 && md(a) < .82 && md(b) > .94) fim ? L.splice(k) : L.splice(0, k + 1); }
  }
  function le(l) {                           // uma linha achada -> texto e certeza
    const h0 = l.y1 - l.y0, inc = l.f && Math.abs(l.inc || 0) > .004 ? l.inc : 0; let y0 = l.y0, y1 = l.y1; if (inc) { const d = Math.abs(inc) * (l.x1 - l.x0) * .92, m = (y0 + y1) / 2, h = Math.max(l.hm, h0 - d); y0 = m - h / 2; y1 = m + h / 2; }
    const h = y1 - y0, f = .1 * h, g = .3 * h; let a = y0 - f, b = y1 + f, c = l.x0 - g, d = l.x1 + g; if (l.dentro) { a = Math.max(a, l.dentro.y0 + 1); b = Math.min(b, l.dentro.y1 - 1); c = Math.max(c, l.dentro.x0 + 1); d = Math.min(d, l.dentro.x1 - 1); }
    const [x, w] = prepara(l.I, a, b, c, d, l.s, inc), [O, T] = rede(x, w), L = letras(O, T); while (L.length && L[0].c === ' ') L.shift(); while (L.length && L[L.length - 1].c === ' ') L.pop();
    apara(L); const vis = L.filter(q => q.c !== ' '), p = vis.length ? Math.exp(vis.reduce((s, q) => s + Math.log(q.p), 0) / vis.length) : 0, k = l.f, t = L.map(q => q.c).join(''); xa = L.length ? Math.max(l.x0, c + L[0].t * 2 / w * (d - c) - .4 * h) : l.x0, xb = L.length ? Math.min(l.x1, c + (L[L.length - 1].f * 2 + 1) / w * (d - c) + .4 * h) : l.x1; return { texto: t, certeza: p, x0: xa * k, x1: Math.max(xb, xa + 1) * k,      // só o trecho onde houve letra
      y0: l.y0 * k, y1: l.y1 * k, h: (l.y1 - l.y0) * k, n: vis.length, L };
  }
  const area = a => Math.max(0, a.x1 - a.x0) * Math.max(0, a.y1 - a.y0), cruza = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  function conserta(t) {                     // confusões que o contexto resolve: O/0, l/1, I/l
    t = t.replace(/(\d{1,3}\.) (?=\d{3}(?!\d))/g, '$1').replace(/^(\D{0,4}(?:\d{1,3}\.)*\d{1,3}[.,]) (\d{2})$/, '$1$2');      // letra de largura fixa parece ter espaço depois do ponto
    return t.split(' ').map(w => {
      const n = (w.match(/\d/g) || []).length, a = (w.match(/[a-zA-Zà-úÀ-Ú]/g) || []).length;
      if (n && /^[^a-zA-Z]*[\dOolISB.,:%/()+-]+[^a-zA-Z]*$/.test(w) && n >= a) w = w.replace(/[Oo]/g, '0').replace(/[lI]/g, '1').replace(/S/g, '5').replace(/B/g, '8');
      else if (a > n) w = w.replace(/([a-zà-ú])0(?=[a-zà-ú]|$)/g, '$1o').replace(/([a-zà-ú])[1I|](?=[a-zà-ú])/g, '$1l').replace(/([A-ZÀ-Ú]{2,})0(?=[A-ZÀ-Ú]|$)/g, '$1O').replace(/([A-ZÀ-Ú])l(?=[A-ZÀ-Ú])/g, '$1I');
      const lo = (w.match(/[a-zà-ú]/g) || []).join(''), up = (w.match(/[A-ZÀ-Ú]/g) || []).length; if (lo && up >= 2 && up > lo.length && /^[cosuvwxzpkóôõúç]+$/.test(lo)) w = w.toUpperCase(); else if (lo.length > 1) w = w.replace(/(?<=[a-zà-ú]{2})[COSUVWXZPKÓÔÕÚÇ](?=[a-zà-ú]|\W*$)/g, c => c.toLowerCase());      // letras que só mudam de tamanho
      return w.replace(/^([nN])°(?=\d|$)/, '$1º').replace(/^(\d+)°(?=[.,;:!?)]*$)/, (m, d) => m);
    }).join(' ');
  }
  /* ordem de leitura: colunas de texto corrido uma depois da outra; tabelas e notas, linha por linha */
  function monta(S) {
    if (!S.length) return []; const larg = Math.max(...S.map(s => s.x1)) - Math.min(...S.map(s => s.x0));
    const corta = L => {
      if (L.length > 7) {
        const xs = L.flatMap(s => [s.x1]).sort((a, b) => a - b); let best = null;
        for (const c of xs) { const A = L.filter(s => s.x1 <= c), B = L.filter(s => s.x0 > c); if (A.length < 4 || B.length < 4 || A.length + B.length < L.length) continue; const gap = Math.min(...B.map(s => s.x0)) - c, hm = meio(L.map(s => s.h)), cor = q => q.filter(s => s.n >= 12 && !/^[\d\s.,:R$%/-]+$/.test(s.texto)).length / q.length, wa = q => Math.max(...q.map(s => s.x1)) - Math.min(...q.map(s => s.x0)), vy = q => [Math.min(...q.map(s => s.y0)), Math.max(...q.map(s => s.y1))], [a0, a1] = vy(A), [b0, b1] = vy(B); if (gap > hm * .8 && cor(A) > .55 && cor(B) > .55 && Math.min(a1, b1) - Math.max(a0, b0) > .4 * Math.min(a1 - a0, b1 - b0) && Math.min(wa(A), wa(B)) > .2 * larg && (!best || gap > best.gap)) best = { gap, A, B }; }
        if (best) return Object.assign([...corta(best.A), ...corta(best.B)], { colunas: true });
        const ys = L.slice().sort((a, b) => a.y0 - b.y0); let fundo = -1; const cortes = []; ys.forEach((s, i) => { if (i && s.y0 > fundo) cortes.push([s.y0 - fundo, s.y0]); fundo = Math.max(fundo, s.y1); }); cortes.sort((a, b) => b[0] - a[0]);     // título em cima de colunas
        for (const [, y] of cortes.slice(0, 6)) { const A = L.filter(s => s.y0 < y), B = L.filter(s => s.y0 >= y); if (B.length > 7 && A.length < B.length) { const r = corta(B); if (r.colunas) return Object.assign([...fila(A), ...r], { colunas: true }); } }
      }
      return fila(L);
    };
    const fila = L => {
      const o = []; for (const s of L.slice().sort((a, b) => a.y0 + a.y1 - b.y0 - b.y1)) { let m = null; for (let i = o.length - 1; i >= 0 && i > o.length - 6; i--) { const r = o[i], v = Math.min(r.y1, s.y1) - Math.max(r.y0, s.y0); if (v > .5 * Math.min(r.y1 - r.y0, s.h) && !r.s.some(q => Math.min(q.x1, s.x1) - Math.max(q.x0, s.x0) > .3 * Math.min(q.x1 - q.x0, s.x1 - s.x0))) { m = r; break; } } if (m) { m.s.push(s); m.y0 = (m.y0 + s.y0) / 2; m.y1 = (m.y1 + s.y1) / 2; } else o.push({ s: [s], y0: s.y0, y1: s.y1 }); }
      return o.map(r => { r.s.sort((a, b) => a.x0 - b.x0); return { partes: r.s, y0: Math.min(...r.s.map(s => s.y0)), y1: Math.max(...r.s.map(s => s.y1)), x0: r.s[0].x0, x1: Math.max(...r.s.map(s => s.x1)) }; }).sort((a, b) => a.y0 + a.y1 - b.y0 - b.y1);
    };
    return corta(S);
  }
  function leitura(I, anda, fixo) {
    let S = linhas(I); const a = S.map(l => [inclina(l), l.p.length]).filter(q => q[0] !== null), tot = a.reduce((s, q) => s + q[1], 0); let ang = 0;
    if (a.length) { a.sort((p, q) => p[0] - q[0]); let s = 0; for (const q of a) { s += q[1]; if (s >= tot / 2) { ang = Math.atan(q[0]); break; } } }
    if (Math.abs(ang) > .012 && Math.abs(ang) < .6 && !fixo) { const J = gira(I, ang), r = leitura(J, anda, true); r.angulo = ang; return r; }
    for (const l of S) { const k = inclina(l); l.inc = k !== null && Math.abs(k) < .05 ? k : 0; }
    S.sort((p, q) => q.p.length - p.p.length); S = S.slice(0, 420); const o = []; let i = 0, t = Date.now(); for (const l of S) { o.push(le(l)); i++; if (anda && Date.now() - t > 250) { t = Date.now(); anda(i / S.length); } }
    /* onde duas leituras disputam o mesmo lugar (claro/escuro, tamanhos), fica a melhor */
    const nota = s => s.certeza ** 3 * Math.min(12, s.n + .5) * (/[a-zA-Zà-úÀ-Ú\d]/.test(s.texto) ? 1 : .3); o.sort((p, q) => nota(q) - nota(p)); const f = [];
    for (const s of o) { const an = /[a-zA-Zà-úÀ-Ú\d]/.test(s.texto), min = !an ? 2 : s.n < 2 ? .86 : s.n < 3 ? .78 : s.n < 5 ? .66 : .5; if (s.certeza < min || f.some(q => cruza(q, s) > .35 * Math.min(area(q), area(s)))) continue; f.push(s); }
    return { S: f, angulo: 0, achadas: S.length };
  }
  function texto(I, o = {}) {                // imagem cinza -> { texto, certeza, linhas }
    if (!N) throw new Error('leitor não carregado'); let r = leitura(I, o.anda), virada = 0; const forca = q => q.S.reduce((s, l) => s + l.n * l.certeza ** 4 * Math.min(1, l.n / 5), 0);
    if (!o.fixo && r.achadas > 0) { const n = r.S.reduce((s, l) => s + l.n, 0), c = n ? r.S.reduce((s, l) => s + l.n * l.certeza, 0) / n : 0; if (n < 6 || c < .8 || n < 2.6 * r.S.length) for (const k of [2, 1, 3]) { const q = leitura(quarto(I, k)); if (forca(q) > Math.max(6, 1.6 * forca(r))) { r = q; virada = k * 90; } } }
    { const n = r.S.reduce((s, l) => s + l.n, 0); if (n && r.S.reduce((s, l) => s + l.n * l.certeza, 0) / n < .8) r.S = r.S.filter(l => l.certeza > .86 && l.n > 3); }      // quase tudo duvidoso: era textura, não texto
    for (const s of r.S) s.texto = conserta(s.texto); const L = monta(r.S), n = r.S.reduce((s, l) => s + l.n, 0), certeza = n ? r.S.reduce((s, l) => s + l.n * l.certeza, 0) / n : 0, hm = r.S.length ? meio(r.S.map(s => s.h)) : 0; let t = '', ant = null;
    const li = L.map(l => { const tx = l.partes.map(s => s.texto).join('  '); if (ant) t += l.y0 - ant.y1 > 1.5 * Math.max(hm, Math.min(l.y1 - l.y0, ant.y1 - ant.y0)) || l.y1 < ant.y0 ? '\n\n' : '\n'; t += tx; ant = l; return { texto: tx, partes: l.partes.map(s => ({ texto: s.texto, certeza: +s.certeza.toFixed(3), x: Math.round(s.x0), y: Math.round(s.y0), w: Math.round(s.x1 - s.x0), h: Math.round(s.h) })), certeza: Math.min(...l.partes.map(s => s.certeza)) }; });
    return { texto: t, certeza: +certeza.toFixed(3), linhas: li, letras: n, angulo: +(r.angulo * 180 / Math.PI).toFixed(1), virada, largura: I.w, altura: I.h };
  }
  R.OLHO = { carrega, cinza, texto, linhas, leitura, prepara, rede, letras, tinta, pecas, agrupa, reduz, gira, quarto, conserta, monta, meio, get pronto() { return !!N; }, get cfg() { return cfg; } };
})();
