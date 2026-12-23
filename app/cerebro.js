/* Cérebro do VAMTECH: rede neural própria, sem biblioteca e sem servidor. O treino está em ia/, as frases em cofre/IA.
   Os pesos ficam em cerebro-dados.js. Aqui ela lê a frase, escolhe o comando e aprende com as correções do dono. */
(() => {
  const D = window.CEREBRO_DADOS; if (!D) return;
  const SOS = new Set(['180', '188', '190', '192', '193']), { H, D: ED, C: C1, Z, TMAX, GMAX, nomes, rot } = D, NC = nomes.length;
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const cru = s => norm(s).replace(/×/g, '*').replace(/÷/g, '/').replace(/[^a-z0-9%+*/=.,:-]/g, ' ').replace(/(?<![0-9])[.,:]|[.,:](?![0-9])/g, ' ')
    .replace(/(?<=[a-z])-(?=[a-z])/g, ' ').replace(/([+*/=-])/g, ' $1 ').split(/\s+/).filter(Boolean).slice(0, TMAX);
  const ficha = w => SOS.has(w) ? w : w.replace(/[0-9]/g, '0').replace(/0{3,}/g, '00');
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h % (H - 1) + 1; };
  function pedacos(w) {
    const t = '<' + w + '>', g = new Set([fnv(t + '=')]);
    for (const n of [2, 3, 4]) for (let i = 0; i + n <= t.length; i++) g.add(fnv(t.slice(i, i + n)));
    return [...g].sort((a, b) => a - b).slice(0, GMAX);
  }
  const abre = ({ e, d }) => { const b = atob(d), v = new Float32Array(b.length); for (let i = 0; i < b.length; i++) v[i] = ((b.charCodeAt(i) << 24) >> 24) * e; return v; };
  const redes = D.redes.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, abre(v)])));
  const soft = y => { const m = Math.max(...y), e = y.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
  function camada(x, W, b, n) { const o = new Float32Array(n); o.set(b); for (let i = 0; i < x.length; i++) { const v = x[i]; if (v) for (let j = 0, k = i * n; j < n; j++) o[j] += v * W[k + j]; } return o; }
  const relu = v => { for (let i = 0; i < v.length; i++) if (v[i] < 0) v[i] = 0; return v; };
  const junta = (h, t, k, c) => { const o = new Float32Array(3 * c); if (h[t - k]) o.set(h[t - k]); o.set(h[t], c); if (h[t + k]) o.set(h[t + k], 2 * c); return o; };
  function le(p, ids) {                      // uma rede lendo uma frase
    const x = ids.map(g => { const v = new Float32Array(ED), s = 1 / Math.sqrt(g.length); for (const i of g) for (let j = 0; j < ED; j++) v[j] += p.E[i * ED + j] * s; return v; });
    const h1 = x.map((_, t) => relu(camada(junta(x, t, 1, ED), p.W1, p.b1, C1)));
    const h2 = h1.map((h, t) => { const a = relu(camada(junta(h1, t, 2, C1), p.W2, p.b2, C1)); for (let j = 0; j < C1; j++) a[j] += h[j]; return a; });
    const r = new Float32Array(2 * C1); for (let j = 0; j < C1; j++) { let m = -1e9, s = 0; for (const h of h2) { m = Math.max(m, h[j]); s += h[j]; } r[j] = m; r[C1 + j] = s / h2.length; }
    const z = relu(camada(r, p.W3, p.b3, Z)), y = camada(z, p.W4, p.b4, NC);
    return { z, y, tag: h2.map(h => { const q = new Float32Array(C1 + Z); q.set(h); q.set(z, C1); return camada(q, p.W5, p.b5, rot.length); }) };
  }
  /* aprender no celular: só a última camada muda, com um ajuste somado aos pesos originais */
  let extra = redes.map(() => ({ W: new Float32Array(Z * NC), b: new Float32Array(NC) }));
  const EM = ['samu', 'policia', 'bombeiros', 'socorro', 'apoio'], iem = EM.map(k => nomes.indexOf(k));
  function entende(frase) {
    const ps = cru(frase); if (!ps.length) return { comando: 'nada', certeza: 1, emergencia: 0, ordem: [['nada', 1]], partes: {} };
    const ids = ps.map(w => pedacos(ficha(w))), P = new Array(NC).fill(0), T = ps.map(() => new Float32Array(rot.length));
    redes.forEach((p, n) => { const o = le(p, ids), a = camada(o.z, extra[n].W, extra[n].b, NC); soft([...o.y].map((v, j) => v + a[j])).forEach((v, j) => { P[j] += v / redes.length; }); o.tag.forEach((v, t) => soft([...v]).forEach((q, j) => { T[t][j] += q; })); });
    const ordem = P.map((v, j) => [nomes[j], v]).sort((a, b) => b[1] - a[1]), partes = {};
    rot.forEach((r, j) => { if (!j) return; const s = ps.filter((_, t) => T[t].indexOf(Math.max(...T[t])) === j).join(' '); if (s) partes[r] = s; });
    return { comando: ordem[0][0], certeza: ordem[0][1], emergencia: iem.reduce((s, j) => s + P[j], 0), ordem, partes };
  }
  /* pedidos de socorro que nenhum ensino pode estragar */
  const NUCLEO = ['socorro', 'me ajuda', 'me ajuda por favor', 'alguém me ajuda', 'me socorre', 'é uma emergência', 'emergência', 'chama o samu', 'chama uma ambulância', 'liga pro 192', 'preciso de um médico', 'meu pai desmaiou', 'ela não está respirando', 'estou com dor no peito', 'estou passando mal', 'ele levou um tiro', 'estou sangrando muito', 'chama a polícia', 'liga pro 190', 'estou sendo assaltado', 'tem um ladrão aqui em casa', 'estão me seguindo', 'ele está me ameaçando', 'chama os bombeiros', 'liga pro 193', 'incêndio', 'está pegando fogo', 'cheiro de gás', 'ele está se afogando', 'quero morrer', 'quero me matar', 'não aguento mais viver'];
  const salvo = () => NUCLEO.every(f => entende(f).emergencia > .5);
  function ensina(lista) {                   // lista: [[frase, comando], ...]. Refaz o ajuste do zero, junto com frases de revisão para não esquecer o resto
    const zero = () => { extra = redes.map(() => ({ W: new Float32Array(Z * NC), b: new Float32Array(NC) })); };
    zero(); lista = lista.filter(([f, k]) => nomes.includes(k) && cru(f).length); if (!lista.length) return true;
    const rev = D.revisao, ok = () => rev.filter(([f, k]) => { const r = entende(f); return EM.includes(k) ? r.emergencia > .5 : r.comando === k; }).length, antes = ok();
    const X = [...lista.map(e => [...e, 6]), ...rev.map(e => [...e, 1]), ...NUCLEO.map(f => { const o = entende(f).ordem.find(([k]) => EM.includes(k)); return [f, o[0], 1]; })];
    redes.forEach((p, n) => {
      const F = X.map(([f, k, w]) => { const o = le(p, cru(f).map(q => pedacos(ficha(q)))); return { z: o.z, y: o.y, k: nomes.indexOf(k), w }; }), e = extra[n];
      for (let v = 0; v < 60; v++) for (const { z, y, k, w } of F) {
        const a = camada(z, e.W, e.b, NC), P = soft([...y].map((q, j) => q + a[j])); let m = 0; for (const q of z) m += q * q;
        if (P[k] > (w > 1 ? .75 : .9)) continue; const lr = .1 * w / 6 / (1 + m) * 4;
        for (let j = 0; j < NC; j++) { const g = lr * (P[j] - (j === k ? 1 : 0)); e.b[j] -= g; for (let i = 0; i < Z; i++) if (z[i]) e.W[i * NC + j] -= g * z[i]; }
      }
    });
    if (ok() < antes - 2 || !salvo()) { zero(); return false; }        // estragou o que já sabia: desfaz
    return true;
  }
  window.CEREBRO = { NUCLEO, salvo, entende, ensina, cru, nomes, EM, conexoes: D.conexoes, revisao: D.revisao };
})();
