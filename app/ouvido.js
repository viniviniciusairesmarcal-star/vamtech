/* Ouvido da VAMIA: som -> letras -> palavras, tudo no aparelho. Treino em ia/voz. Roda dentro de um Worker (e no node, para as provas). */
(() => {
  const R = typeof self !== 'undefined' ? self : globalThis, LET = '_ abcdefghijklmnopqrstuvwxyz', NMEL = 64, NF = 512, WIN = 400, HOP = 160, SUB = 3;
  let W = null, N = null, P = {}, cfg = null, L = null, base = 0;
  /* ---- som -> 64 faixas ---- */
  const JAN = new Float32Array(WIN).map((_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / WIN));
  const FB = (() => { const m = f => 2595 * Math.log10(1 + f / 700), a = m(60), b = m(7600), hz = Array.from({ length: NMEL + 2 }, (_, i) => 700 * (10 ** ((a + (b - a) * i / (NMEL + 1)) / 2595) - 1)); return Array.from({ length: NMEL }, (_, k) => { let i0 = -1; const w = []; for (let j = 0; j <= NF / 2; j++) { const f = j * 16000 / NF, v = Math.min((f - hz[k]) / (hz[k + 1] - hz[k]), (hz[k + 2] - f) / (hz[k + 2] - hz[k + 1])); if (v > 0) { if (i0 < 0) i0 = j; w.push(v); } } return [Math.max(i0, 0), w]; }); })();
  const COS = new Float32Array(NF / 2).map((_, i) => Math.cos(2 * Math.PI * i / NF)), SEN = new Float32Array(NF / 2).map((_, i) => -Math.sin(2 * Math.PI * i / NF)), REV = new Uint16Array(NF).map((_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= (i >> b & 1) << (8 - b); return r; });
  const re = new Float32Array(NF), im = new Float32Array(NF);
  function fft() { for (let n = 2; n <= NF; n *= 2) { const h = n / 2, p = NF / n; for (let i = 0; i < NF; i += n) for (let j = 0; j < h; j++) { const c = COS[j * p], s = SEN[j * p], a = i + j, b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  function mel(x) {
    const T = Math.floor((x.length - WIN) / HOP) + 1, o = new Float32Array(T * NMEL), e = new Float32Array(NF / 2 + 1), M = new Float64Array(NMEL);
    for (let t = 0; t < T; t++) { im.fill(0); for (let i = 0; i < NF; i++) re[REV[i]] = i < WIN ? x[t * HOP + i] * JAN[i] : 0; fft(); for (let j = 0; j <= NF / 2; j++) e[j] = re[j] * re[j] + im[j] * im[j]; for (let k = 0; k < NMEL; k++) { const [a, w] = FB[k]; let s = 0; for (let j = 0; j < w.length; j++) s += w[j] * e[a + j]; M[k] += o[t * NMEL + k] = Math.log(s + 1e-4); } }
    for (let t = 0; t < T; t++) for (let k = 0; k < NMEL; k++) o[t * NMEL + k] = (o[t * NMEL + k] - M[k] / T) / 2.5; return [o, T];
  }
  /* ---- rede ---- */
  const f32 = (p, n) => new Float32Array(N.memory.buffer, p, n), poe = a => { const p = N.pega(a.length * 4); f32(p, a.length).set(a); return p; };
  async function carrega(nucleo, dados, lingua) {
    N = (await WebAssembly.instantiate(nucleo, {})).instance.exports; const dv = new DataView(dados), n = dv.getUint32(0, true); cfg = JSON.parse(new TextDecoder().decode(new Uint8Array(dados, 4, n))); let q = 4 + n; P = {};
    for (const [k, forma, esc] of cfg.pesos) {
      const t = forma.reduce((a, b) => a * b, 1); let o;
      if (!esc) { o = new Float32Array(dados.slice(q, q + t * 4)); q += t * 4; }
      else { const v = new Int8Array(dados, q, t), c = t / esc.length; o = new Float32Array(t); for (let i = 0; i < t; i++) o[i] = v[i] * esc[i / c | 0]; q += t; }
      if (/dw\.w$/.test(k)) { const [d, K] = forma, u = new Float32Array(t); for (let j = 0; j < d; j++) for (let i = 0; i < K; i++) u[i * d + j] = o[j * K + i]; o = u; }
      P[k] = poe(o);
    }
    base = N.marca(); if (lingua) L = abreLingua(lingua);
  }
  function rede(x, T0) {                     // devolve [log-probabilidades, quadros, última camada]
    const d = cfg.d, T = Math.ceil(T0 / SUB), pe = N.pega(T * NMEL * 5 * 4), h = N.pega(T * d * 4), y = N.pega(T * d * 4), z = N.pega(T * d * cfg.m * 4), r = N.pega(T * d * 4), g1 = N.pega(d / 8 * 4), g2 = N.pega(d * 4), g0 = N.pega(d * 4), o = N.pega(T * LET.length * 4);
    const en = f32(pe, T * NMEL * 5); en.fill(0);      // só cria as vistas depois de pedir toda a memória: crescer a memória invalida as antigas
    for (let t = 0; t < T; t++) for (let k = 0; k < 5; k++) { const u = t * SUB + k - 2; if (u >= 0 && u < T0) en.set(x.subarray(u * NMEL, (u + 1) * NMEL), (t * 5 + k) * NMEL); }
    N.linear(pe, P['ent.w'], P['ent.b'], h, T, NMEL * 5, d); N.relu(h, T * d);
    cfg.ks.forEach((k, i) => {
      const b = 'bl.' + i + '.'; N.canais(h, P[b + 'dw.w'], P[b + 'dw.b'], y, T, d, k); N.norma(y, P[b + 'n.w'], P[b + 'n.b'], T, d); N.linear(y, P[b + 'a.w'], P[b + 'a.b'], z, T, d, d * cfg.m); N.relu(z, T * d * cfg.m); N.linear(z, P[b + 'b.w'], P[b + 'b.b'], r, T, d * cfg.m, d);
      const H = f32(h, T * d), Q = f32(r, T * d), m = f32(g0, d); m.fill(0); for (let t = 0; t < T; t++) for (let j = 0; j < d; j++) m[j] += Q[t * d + j]; for (let j = 0; j < d; j++) m[j] /= T;
      N.linear(g0, P[b + 's1.w'], P[b + 's1.b'], g1, 1, d, d / 8); N.relu(g1, d / 8); N.linear(g1, P[b + 's2.w'], P[b + 's2.b'], g2, 1, d / 8, d); const s = f32(g2, d); for (let j = 0; j < d; j++) s[j] = 1 / (1 + Math.exp(-s[j])); for (let t = 0; t < T; t++) for (let j = 0; j < d; j++) H[t * d + j] += Q[t * d + j] * s[j];
    });
    N.norma(h, P['n.w'], P['n.b'], T, d); const C = LET.length; N.linear(h, P['sai.w'], P['sai.b'], o, T, d, C); const O = f32(o, T * C).slice(), F = f32(h, T * d).slice(); N.volta(base); if (pessoal) soma(O, F, T); normaliza(O, T); return [O, T, F];
  }
  function normaliza(O, T) { const C = LET.length; for (let t = 0; t < T; t++) { let m = -1e9, s = 0; for (let j = 0; j < C; j++) m = Math.max(m, O[t * C + j]); for (let j = 0; j < C; j++) s += Math.exp(O[t * C + j] - m); s = m + Math.log(s); for (let j = 0; j < C; j++) O[t * C + j] -= s; } }
  let pessoal = null;                        // ajuste da voz do dono: soma-se à última camada
  function soma(O, F, T, p = pessoal) { const C = LET.length, d = cfg.d; for (let t = 0; t < T; t++) for (let j = 0; j < C; j++) { let s = p[d * C + j]; for (let i = 0; i < d; i++) s += F[t * d + i] * p[i * C + j]; O[t * C + j] += s; } }
  function letras(x) { const m = maximo(x); if (m < 1e-4 || x.length < 1600) return null; const y = x.map(v => v / m * .61), [f, T] = mel(y); return rede(f, T); }
  const maximo = x => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m; };
  function guloso(O, T) { const C = LET.length; let a = 0, s = ''; for (let t = 0; t < T; t++) { let b = 0; for (let j = 1; j < C; j++) if (O[t * C + j] > O[t * C + b]) b = j; if (b && b !== a) s += LET[b]; a = b; } return s.trim().replace(/ +/g, ' '); }

  /* ---- língua: dicionário em árvore + quais palavras costumam vir juntas ---- */
  function abreLingua(buf) {
    const dv = new DataView(buf), n = dv.getUint32(0, true), c = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let q = 4 + n; q += (4 - q % 4) % 4; const bloco = (T, k) => { const a = new T(buf.slice(q, q + k * T.BYTES_PER_ELEMENT)); q += k * T.BYTES_PER_ELEMENT; q += (4 - q % 4) % 4; return a; };
    const V = c.palavras.split(' '), nv = V.length, uni = bloco(Uint8Array, nv), rec = bloco(Uint8Array, nv), ini = bloco(Uint32Array, nv + 1), seg = bloco(Uint16Array, c.pares), pro = bloco(Uint8Array, c.pares);
    const T3 = new Map(), a3 = bloco(Uint32Array, c.trios), b3 = bloco(Uint16Array, c.trios), p3 = bloco(Uint8Array, c.trios); for (let i = 0; i < c.trios; i++) T3.set(a3[i] * 65536 + b3[i], p3[i]);
    const no = [new Int32Array(28).fill(-1)], fim = [-1], grafia = (w, id) => { let k = 0; for (const x of w) { const j = LET.indexOf(x); if (no[k][j] < 0) { no[k][j] = no.length; no.push(new Int32Array(28).fill(-1)); fim.push(-1); } k = no[k][j]; } if (fim[k] < 0) fim[k] = id; };
    V.forEach((w, i) => { if (w[0] !== '<') grafia(w, i); }); for (const [g, w] of c.grafias) grafia(g, V.indexOf(w));
    const l = { V, uni, rec, ini, seg, pro, T3, no, fim, grafia, E: c.escala, ac: c.acentos, id: new Map(V.map((w, i) => [w, i])), novas: new Map() };
    /* melhor palavra abaixo de cada nó: poda mais cedo os começos improváveis */
    l.alto = new Float32Array(no.length).fill(-99); for (let k = no.length - 1; k >= 0; k--) { if (fim[k] >= 0) l.alto[k] = Math.max(l.alto[k], -uni[fim[k]] * c.escala); for (const f of no[k]) if (f >= 0) l.alto[k] = Math.max(l.alto[k], l.alto[f]); }
    return l;
  }
  const S0 = 0;                              // palavra 0 = <s>, 1 = </s>, 2 = <desconhecida>
  function par(a, b) { let i = L.ini[a], j = L.ini[a + 1] - 1; while (i <= j) { const m = (i + j) >> 1, s = L.seg[m]; if (s === b) return -L.pro[m] * L.E; if (s < b) i = m + 1; else j = m - 1; } return -(L.rec[a] + L.uni[b]) * L.E; }
  function lm(a, b, c) { const i = L.id2(a, b), t = i === undefined ? undefined : L.T3.get(i * 65536 + c); return t === undefined ? par(b, c) + (i === undefined ? 0 : -.4) : -t * L.E; }
  function achaPar(a, b) { let i = L.ini[a], j = L.ini[a + 1] - 1; while (i <= j) { const m = (i + j) >> 1, s = L.seg[m]; if (s === b) return m; if (s < b) i = m + 1; else j = m - 1; } return undefined; }
  const som = (a, b) => a < b ? (b - a > 30 ? b : b + Math.log1p(Math.exp(a - b))) : (a - b > 30 ? a : a + Math.log1p(Math.exp(b - a)));
  const AJ = { alfa: .6, beta: 1.2, feixe: 60, corte: 9, fora: -6, letra: -1.1, bonus: 0 };
  function frases(O, T, quantas = 5, aj = AJ) {   // busca em feixe: junta o que o som diz com o que a língua permite
    L.id2 = achaPar; const C = LET.length; let B = new Map([['', { t: '', no: 0, a: S0, b: S0, ult: 0, pb: 0, pn: -Infinity, l: 0, ex: 0 }]]);
    for (let t = 0; t < T; t++) {
      const o = O.subarray(t * C, t * C + C), cs = []; let mx = -1e9; for (let j = 0; j < C; j++) if (o[j] > mx) mx = o[j]; for (let j = 1; j < C; j++) if (o[j] > mx - aj.corte && o[j] > -9) cs.push(j);
      const Q = new Map(), pega = (k, e) => { let q = Q.get(k); if (!q) { q = { ...e, pb: -Infinity, pn: -Infinity }; Q.set(k, q); } return q; };
      for (const [k, e] of B) {
        const tot = som(e.pb, e.pn), q = pega(k, e); q.pb = som(q.pb, tot + o[0]); if (e.ult) q.pn = som(q.pn, e.pn + o[e.ult]);
        for (const c of cs) {
          const p = (c === e.ult ? e.pb : tot) + o[c]; if (p === -Infinity) continue; let e2;
          if (c === 1) {
            if (e.no === 0) { if (e.t === '' || e.ult === 1) { q.pb = som(q.pb, p); } continue; }
            const w = e.no > 0 ? L.fim[e.no] : -1; if (w < 0 && e.no > 0) { e2 = { t: e.t + ' ', no: 0, a: e.b, b: 2, l: e.l + aj.alfa * lm(e.a, e.b, 2) + aj.fora + aj.letra * (e.t.length - e.t.lastIndexOf(' ') - 1) + aj.beta }; } else if (w < 0) e2 = { t: e.t + ' ', no: 0, a: e.b, b: 2, l: e.l + aj.beta }; else e2 = { t: e.t + ' ', no: 0, a: e.b, b: w, l: e.l + aj.alfa * lm(e.a, e.b, w) + aj.beta };
          } else {
            const f = e.no >= 0 ? L.no[e.no][c] : -1; e2 = { t: e.t + LET[c], no: f, a: e.a, b: e.b, l: e.l };
            if (f < 0) e2.l += e.no >= 0 ? aj.alfa * lm(e.a, e.b, 2) + aj.fora + aj.letra * (e.t.length - e.t.lastIndexOf(' ')) : aj.letra;
          }
          const k2 = e2.t; let z = Q.get(k2); if (!z) { e2.ult = c; e2.pb = -Infinity; e2.pn = p; e2.ex = e2.no > 0 ? aj.alfa * .5 * L.alto[e2.no] : 0; Q.set(k2, e2); } else z.pn = som(z.pn, p);
        }
      }
      const v = [...Q].map(([k, e]) => [k, e, som(e.pb, e.pn) + e.l + e.ex]).sort((x, y) => y[2] - x[2]), m = v[0][2]; B = new Map(); for (let i = 0; i < v.length && i < aj.feixe && v[i][2] > m - 18; i++) B.set(v[i][0], v[i][1]);
    }
    const R = []; for (const e of B.values()) { let l = e.l, b = e.b, a = e.a; if (e.no > 0) { const w = L.fim[e.no]; if (w < 0) { l += aj.alfa * lm(a, b, 2) + aj.fora + aj.letra * (e.t.length - e.t.lastIndexOf(' ') - 1); a = b; b = 2; } else { l += aj.alfa * lm(a, b, w); a = b; b = w; } l += aj.beta; } l += aj.alfa * lm(a, b, 1); R.push([e.t.trim(), som(e.pb, e.pn) + l]); }
    const J = new Map(); for (const [x, p] of R) { const y = escreve(x); J.set(y, J.has(y) ? som(J.get(y), p) : p); } return [...J].sort((a, b) => b[1] - a[1]).slice(0, quantas).map(([texto, p]) => ({ texto, p }));
  }
  function escreve(t) { return t.split(' ').map(w => { let k = 0; for (const x of w) { k = L.no[k][LET.indexOf(x)]; if (k < 0) return w; } return L.fim[k] >= 0 ? L.V[L.fim[k]] : w; }).join(' '); }      // grafia de som ("vantec") vira a palavra ("vamtech")
  const acentua = t => t.split(' ').map(w => L.ac[w] || w).join(' ');
  const troca = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q.push(Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]))); p = q; } return p[b.length]; };
  function ouve(x, n = 5, aj) { const r = letras(x); if (!r) return { cru: '', alts: [] }; const [O, T] = r, cru = guloso(O, T); if (!cru) return { cru, alts: [] }; const alts = frases(O, T, n, aj ? { ...AJ, ...aj } : AJ); const a0 = alts[0] ? alts[0].texto.replace(/ /g, '') : '', c0 = cru.replace(/ /g, ''); return { cru, confia: a0 ? Math.max(0, 1 - troca(c0, a0) / Math.max(a0.length, c0.length)) : 0, alts: alts.map(a => ({ ...a, bonito: acentua(a.texto) })) }; }      // confia: quanto do texto final o som sozinho já dizia
  R.OUVIDO = { carrega, letras, guloso, frases, ouve, mel, AJ, acentua, get cfg() { return cfg; }, get lingua() { return L; }, normaliza, soma, get pessoal() { return pessoal; }, set pessoal(p) { pessoal = p; }, LET };
})();
