/* Worker: carrega o ouvido e responde sem travar a tela. */
if (typeof importScripts === 'function') importScripts('ouvido.js');
(() => {
  const R = typeof self !== 'undefined' ? self : globalThis, O = R.OUVIDO;
  /* aprender a voz do dono: ajusta só a última camada, com frases que ele leu (som + texto certo) */
  function ctc(Y, T, C, alvo) {              // devolve [erro, derivadas]; alvo: índices das letras
    const S = 2 * alvo.length + 1, l = Array.from({ length: S }, (_, i) => i % 2 ? alvo[i >> 1] : 0), NI = -1e30, a = new Float64Array(T * S).fill(NI), b = new Float64Array(T * S).fill(NI), mais = (x, y) => x < y ? (y - x > 40 ? y : y + Math.log1p(Math.exp(x - y))) : (x - y > 40 ? x : x + Math.log1p(Math.exp(y - x)));
    a[0] = Y[0]; if (S > 1) a[1] = Y[l[1]];
    for (let t = 1; t < T; t++) for (let s = 0; s < S; s++) { let v = a[(t - 1) * S + s]; if (s) v = mais(v, a[(t - 1) * S + s - 1]); if (s > 1 && l[s] && l[s] !== l[s - 2]) v = mais(v, a[(t - 1) * S + s - 2]); a[t * S + s] = v + Y[t * C + l[s]]; }
    b[T * S - 1] = 0; if (S > 1) b[T * S - 2] = 0;
    for (let t = T - 2; t >= 0; t--) for (let s = 0; s < S; s++) { let v = b[(t + 1) * S + s] + Y[(t + 1) * C + l[s]]; if (s + 1 < S) v = mais(v, b[(t + 1) * S + s + 1] + Y[(t + 1) * C + l[s + 1]]); if (s + 2 < S && l[s + 2] && l[s + 2] !== l[s]) v = mais(v, b[(t + 1) * S + s + 2] + Y[(t + 1) * C + l[s + 2]]); b[t * S + s] = v; }
    let Z = mais(a[T * S - 1], S > 1 ? a[T * S - 2] : NI); if (!(Z > -1e29)) return null; const G = new Float32Array(T * C);
    for (let t = 0; t < T; t++) { for (let j = 0; j < C; j++) G[t * C + j] = Math.exp(Y[t * C + j]); for (let s = 0; s < S; s++) { const p = a[t * S + s] + b[t * S + s] - Z; if (p > -30) G[t * C + l[s]] -= Math.exp(p); } } return [-Z, G];
  }
  const limpo = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ').replace(/ +/g, ' ').trim();
  const troca = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q.push(Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]))); p = q; } return p[b.length]; };
  function adapta(L, voltas = 40, taxa = 2e-3, freio = .02) {      // L: [{ x, t }]; devolve { p, antes, depois } ou p = null se não ajudou
    const C = O.LET.length, d = O.cfg.d; O.pessoal = null;
    const D = L.map(({ x, t }) => { const r = O.letras(x); return r && { O: r[0], T: r[1], F: r[2], t: limpo(t), y: [...limpo(t)].map(c => O.LET.indexOf(c)) }; }).filter(z => z && z.T > z.y.length + 2);
    const sai = (z, p) => { const o = z.O.slice(); if (p) { O.soma(o, z.F, z.T, p); O.normaliza(o, z.T); } return o; }, nota = (Z, p) => { let e = 0, n = 0; for (const z of Z) { e += troca(O.guloso(sai(z, p), z.T), z.t); n += z.t.length; } return e / n; };
    const treina = Z => {
      const n = (d + 1) * C, p = new Float32Array(n), m = new Float32Array(n), v = new Float32Array(n); let k = 0;
      for (let u = 0; u < voltas; u++) for (const z of Z) { const o = sai(z, p), r = ctc(o, z.T, C, z.y); if (!r) continue; const g = new Float32Array(n), G = r[1]; for (let t = 0; t < z.T; t++) for (let j = 0; j < C; j++) { const e = G[t * C + j]; if (Math.abs(e) < 1e-3) continue; for (let i = 0; i < d; i++) g[i * C + j] += e * z.F[t * d + i]; g[d * C + j] += e; }
        k++; const a = taxa * Math.min(1, k / 10) * (1 - u / voltas), c1 = 1 - .9 ** k, c2 = 1 - .99 ** k; for (let i = 0; i < n; i++) { const x = g[i] / z.T; m[i] = .9 * m[i] + .1 * x; v[i] = .99 * v[i] + .01 * x * x; p[i] -= a * (m[i] / c1 / (Math.sqrt(v[i] / c2) + 1e-6) + freio * p[i]); } }
      return p;
    };
    const A = D.filter((_, i) => i % 4), B = D.filter((_, i) => i % 4 === 0); if (A.length < 3 || !B.length) return { p: null, antes: 0, depois: 0, poucas: true };
    const antes = nota(B), depois = nota(B, treina(A)); return { p: depois < antes ? treina(D) : null, antes, depois };      // só aceita se melhorou em frases que não usou para aprender
  }
  R.ADAPTA = adapta; if (typeof importScripts !== 'function') return;
  const pronto = (async () => { const b = await Promise.all(['nucleo.wasm', 'ouvido-dados.bin', 'lingua.bin'].map(f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }))); const u = new Uint8Array(b[1]); let h = 2166136261 ^ u.length; for (let i = 0; i < u.length; i += 101) h = Math.imul(h ^ u[i], 16777619); await O.carrega(...b); return [O.cfg.conexoes, (h >>> 0).toString(36)]; })();      // a marca muda quando o ouvido é treinado de novo
  pronto.then(([n, versao]) => postMessage({ tipo: 'pronto', conexoes: n, versao }), e => postMessage({ tipo: 'falhou', erro: String(e.message || e) }));
  onmessage = async ({ data: m }) => {
    try { await pronto; } catch (e) { return; } let r = null;
    try { if (m.tipo === 'ouve') { const t = Date.now(); r = O.ouve(m.x, 5); r.ms = Date.now() - t; } else if (m.tipo === 'pessoal') O.pessoal = m.p; else if (m.tipo === 'adapta') { r = adapta(m.L); O.pessoal = r.p || m.antes || null; } } catch (e) { r = { erro: String(e.message || e), cru: '', alts: [] }; }
    postMessage({ tipo: 'resposta', id: m.id, r });
  };
})();
