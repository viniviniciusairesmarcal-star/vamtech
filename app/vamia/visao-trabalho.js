/* Trabalhador da visão: faz as contas fora da tela, para o app não travar. */
importScripts('visao-olho.js', 'visao-qr.js', 'visao-analise.js');
let carga = null; const pronto = () => carga = carga || Promise.all(['visao-nucleo.wasm', 'visao-pesos.bin'].map(a => fetch(a).then(r => { if (!r.ok) throw new Error('faltou ' + a); return r.arrayBuffer(); }))).then(([n, p]) => OLHO.carrega(n, p)).catch(e => { carga = null; throw e; });
const corta = (I, f) => { const w = Math.max(1, I.w / f | 0), h = Math.max(1, I.h / f | 0), d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { let s = 0; for (let v = 0; v < f; v++) for (let u = 0; u < f; u++) s += I.d[((y * f + v) * I.w + x * f + u) * 4 + c]; d[(y * w + x) * 4 + c] = s / f / f; } return { d, w, h }; };
const mini = (I, m) => { const f = Math.ceil(Math.max(I.w, I.h) / m); return f > 1 ? corta(I, f) : I; };
const FAZ = {
  async texto(I, o, anda) { await pronto(); const G = OLHO.cinza(I.d, I.w, I.h); return OLHO.texto(G, { anda }); },
  cor(I) { const J = mini(I, 600), l = Math.max(2, Math.min(J.w, J.h) * .12 | 0), x = J.w >> 1, y = J.h >> 1; return { centro: ANALISA.cores(J, { x0: Math.max(0, x - l), y0: Math.max(0, y - l), x1: Math.min(J.w, x + l), y1: Math.min(J.h, y + l) }), tudo: ANALISA.cores(J) }; },
  codigos(I) { let J = I; const f = Math.round(Math.max(I.w, I.h) / 1100), le = J => { const G = OLHO.cinza(J.d, J.w, J.h), a = LEQR.qr(G); return a.length ? a : LEQR.barras(G); }; if (f > 1) { J = corta(I, f); const r = le(J); if (r.length) return r; } return le(I); },
  objetos: I => ANALISA.objetos(mini(I, 700)), compara: (I, o) => ANALISA.compara(mini(I, 900), mini(o.B, 900)),
  async analisa(I, o, anda) { const J = mini(I, 900), m = ANALISA.medidas(J); delete m.G; let ocr = null; try { ocr = await FAZ.texto(I, o, anda); } catch (e) { ocr = null; } const cod = FAZ.codigos(I), gr = ANALISA.grafico(I.w * I.h < 4e6 ? I : J, I.w * I.h < 4e6 ? ocr : null); return { largura: I.w, altura: I.h, ...m, cores: ANALISA.cores(J), texto: ocr, codigos: cod, grafico: gr, objetos: ANALISA.objetos(mini(I, 700)), tipo: ANALISA.tipo(m, ocr, gr, I.w, I.h) }; },
};
if (typeof onmessage !== 'undefined') onmessage = async e => { const { id, acao, I, o } = e.data; try { postMessage({ id, r: await FAZ[acao](I, o || {}, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, erro: String(x && x.message || x) }); } };
