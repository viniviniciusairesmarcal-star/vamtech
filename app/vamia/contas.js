/* Probleminhas escritos em português: uma rede própria (ia/contas/) lê a frase e escolhe a conta; quem calcula é o programa.
   "comprei 3 pães de 1,50 e um leite de 6 reais, quanto gastei" -> a*b+c. Sem certeza, ela não responde e outra habilidade tenta. */
(R => {
  const V = R.VAMIA, P = R.CONTAS_REDE; if (!V || !P) return; const norm = V.norm, W = {}, D = 32, K = 64, H = P.H, MAX = 44;
  for (const k in P.w) { const [e, forma, b] = P.w[k], s = atob(b), a = new Float32Array(s.length); for (let i = 0; i < s.length; i++) a[i] = ((s.charCodeAt(i) << 24) >> 24) * e; W[k] = a; }
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h % (H - 8) + 8; };
  const NP = {}; 'zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove vinte'.split(' ').forEach((w, i) => { NP[w] = i; }); Object.assign(NP, { duas: 2, catorze: 14, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quinhentos: 500, mil: 1000 });
  const valor = w => w in NP ? NP[w] : Number(w.replace('%', '').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.'));
  function le(texto) {
    const n = norm(texto).replace(/r\$ ?/g, '').replace(/\buma? duzia e meia\b/g, '18').replace(/\bmeia duzia\b/g, '6').replace(/\b(\d+) duzias\b/g, (_, a) => String(a * 12)).replace(/\buma? duzia\b/g, '12').replace(/\b(cento|duzentos|trezentos|quinhentos|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa) e (um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa)\b/g, (_, a, b) => String(NP[a] + (b === 'uma' ? 1 : NP[b]))).replace(/(\d) ?reais e (\d\d)(?: centavos)?\b/g, '$1,$2 reais').replace(/\?+$/, '');
    const w = n.match(/\d+(?:[.,]\d+)*%?|[a-z]+|[,.;:?]/g) || [], T = [], N = [], pos = []; w.forEach(x => { if (T.length >= MAX) return; if (/^\d/.test(x) || (x in NP && x !== 'um')) { T.push([/%$/.test(x) ? 6 : 1 + Math.min(N.length, 3), 0, 0]); if (N.length < 3) pos.push(T.length - 1); N.push(valor(x)); } else T.push([fnv('=' + x), fnv('<' + x.slice(0, 4)), fnv(x.slice(-3) + '>')]); });
    return { n, T, N, pos };
  }
  const conv = (h, c, b, E, S, T) => { const o = new Float32Array(S * T); for (let s = 0; s < S; s++) for (let t = 0; t < T; t++) { let v = b[s]; for (let e = 0; e < E; e++) for (let k = 0; k < 5; k++) { const u = t + k - 2; if (u >= 0 && u < T) v += c[(s * E + e) * 5 + k] * h[e * T + u]; } o[s * T + t] = v > 0 ? v : 0; } return o; };
  function pensa(L) {
    const T = L.T.length, h = new Float32Array(D * T); L.T.forEach((t, j) => t.forEach(i => { if (i) for (let d = 0; d < D; d++) h[d * T + j] += W.e[i * D + d]; }));
    const a = conv(h, W.c1, W.c1b, D, K, T), b = conv(a, W.c2, W.c2b, K, K, T); for (let i = 0; i < b.length; i++) b[i] += a[i];
    const x = new Float32Array(K * 5); for (let k = 0; k < K; k++) { let m = -1e9, s = 0; for (let t = 0; t < T; t++) { const v = b[k * T + t]; if (v > m) m = v; s += v; } x[k] = m; x[K + k] = s / T; L.pos.forEach((p, i) => { x[K * (2 + i) + k] = b[k * T + p]; }); }
    const f = new Float32Array(64); for (let j = 0; j < 64; j++) { let s = W.fb[j]; for (let i = 0; i < x.length; i++) s += W.f[j * x.length + i] * x[i]; f[j] = s > 0 ? s : 0; }
    const o = P.classes.map((_, j) => { let s = W.ob[j]; for (let i = 0; i < 64; i++) s += W.o[j * 64 + i] * f[i]; return s; }), m = Math.max(...o), e = o.map(v => Math.exp(v - m)), S = e.reduce((a, b) => a + b, 0); let i = o.indexOf(m); return { conta: P.classes[i], p: e[i] / S };
  }
  const br = v => { const r = Math.round(v * 100) / 100; return r.toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }, OP = { '*': ' × ', '/': ' ÷ ', '+': ' + ', '-': ' − ' };
  function resolve(texto) {
    if (texto.length > 260 || !/\d|\b(?:dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|duzia|cem|metade|dobro|triplo)\b/.test(norm(texto)) || !/\bquant[oa]s?\b|\bqual\b|\bqto\b|\bque (?:idade|numero)\b|\btroco\b|\?/.test(norm(texto))) return null;
    const L = le(texto); if (/\b(?:metade|dobro|triplo|terco|quinta parte|quarta parte)\b/.test(L.n) && L.N.length > 1) return null; if (!L.N.length || L.N.length > 3 || L.N.some(v => !isFinite(v))) return null; const r = pensa(L); if (r.conta === 'nenhuma') return null;
    const [a, b, c] = L.N, usa = new Set(r.conta.replace(/[^abc]/g, '')), quer = usa.size; if (quer !== L.N.length || (r.conta.includes('%') !== L.T.some(t => t[0] === 6))) return null;
    const k = r.conta, dif = k[0] === '|', X = { a, b, c }, conta = k.replace(/\|/g, '').replace(/b%/, '(b/100)').replace(/a%/, '(a/100)'); let v; try { v = conta.replace(/[abc]/g, x => '(' + X[x] + ')'); v = calcula(v); } catch (e) { return null; } if (dif) v = Math.abs(v);
    if (!isFinite(v) || v < 0 || k === 'a/b' && a < b && !/reais|litro|kg|quilo/.test(L.n)) return null; const din = /\b(?:reais|real|r\$|conto|centavos)\b/.test(norm(texto)) && !/\bquant[oa]s (?!reais|conto)/.test(L.n) && !/\b(?:anos|dias|horas|litros)\b/.test((L.n.match(/quant.*$/) || [''])[0]);
    const mostra = k.replace(/\|/g, '').replace(/([ab])%/, '$1%').replace(/[abc]/g, x => br(X[x])).replace(/[*/+-]/g, o => OP[o]); return { v, p: r.p, conta: k, texto: `**${din ? 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) : br(v)}**. A conta: ${mostra} = ${br(v)}.` };
  }
  /* calculadora pequena: + - * / e parênteses, sem eval */
  function calcula(s) { let i = 0; const f = () => { if (s[i] === '(') { i++; const v = e(); i++; return v; } const m = /^-?\d+(?:\.\d+)?(?:e-?\d+)?/.exec(s.slice(i)); i += m[0].length; return +m[0]; }, t = () => { let v = f(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], w = f(); v = o === '*' ? v * w : v / w; } return v; }, e = () => { let v = t(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], w = t(); v = o === '+' ? v + w : v - w; } return v; }; return e(); }
  V.registra({ id: 'contas', nome: 'Problemas de matemática', prioridade: 85, exemplos: ['comprei 3 pães de 1,50 e um suco de 6 reais, quanto gastei?', 'se 2 kg custam 14 reais, quanto custam 5 kg?', '8 copos enchem uma jarra, quantos copos enchem 3 jarras?'],
    entende(p) { if (p.anexos.length) return null; const r = resolve(p.texto); return r && r.p >= .8 ? { certeza: r.p >= .93 ? .975 : .86, r } : null; },
    faz: (p, d) => ({ texto: d.r.texto, certeza: d.r.p, passos: [`Li o problema e escolhi a conta ${d.r.conta.replace(/\*/g, '×').replace(/\//g, '÷')} (a, b, c são os números na ordem em que aparecem).`, 'Quem lê é uma rede própria pequena; quem calcula é o programa.'] }) });
  V.servico('contas', { resolve });
})(typeof window !== 'undefined' ? window : globalThis);
