// Base dos testes de logica e financas: carrega os módulos no node e compara casos gerados com sympy/scipy/numpy.
const fs = require('fs'), vm = require('vm'), path = require('path'), D = path.join(__dirname, '../../app/vamia/');
delete globalThis.VAMIA; for (const f of ['nucleo', 'logica', 'financas']) vm.runInThisContext(fs.readFileSync(D + f + '.js', 'utf8'), f + '.js');
let ok = 0, falhas = 0; const certo = (nome, c, det) => { if (c) ok++; else { falhas++; console.log('FALHA', nome, det === undefined ? '' : '\n   ' + String(det).slice(0, 260)); } };
const diz = (s, ctx = {}, anexos) => VAMIA.responde(typeof s === 'string' && anexos ? { texto: s, anexos } : s, { ctx: { mensagens: [], assunto: null, regras: {}, ...ctx } });
const quem = s => VAMIA.candidatos(VAMIA.pedido(s), { mensagens: [], regras: {} }).map(x => x.h.id).filter(i => /^(?:logica|financas)\./.test(i));
const L = VAMIA.usa('logica'), perto = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
const neg = t => [...t.matchAll(/\*\*([\s\S]+?)\*\*/g)].map(m => m[1]), num = t => { t = t.replace(/−/g, '-').split('≈').pop().replace(/^.*=/, '').replace(/R\$ ?/g, ''); const s = t.match(/-?\d[\d.]*(?:,\d+)?(?:\/\d+)?/); if (!s) return NaN; const [a, b] = s[0].replace(/\.(?=\d{3})/g, '').replace(',', '.').split('/'); return +a / (b ? +b : 1); };
async function casos(arq) { const G = {}; for (const c of JSON.parse(fs.readFileSync(path.join(__dirname, arq), 'utf8'))) { let r, bom = false, viu; try {
  if (c.t === 'conta') { viu = L.conta(c.s); bom = perto(viu, c.e, 1e-9); }
  else if (c.t === 'resolve') { viu = (L.resolve(c.s) || []).sort((a, b) => a - b); bom = viu.length === c.e.length && viu.every((v, i) => perto(v, c.e[i], 1e-7)); }
  else if (c.t === 'estat') { viu = JSON.stringify(r = L.estatistica(c.s)); bom = Object.keys(c.e).every(k => perto(r[k], c.e[k], 1e-9)); }
  else if (c.t === 'regr') { r = L.regressao(c.s); viu = JSON.stringify(r); bom = c.e.every(v => Object.values(r).some(q => perto(typeof q === 'number' ? q : Number(q.n) / Number(q.d), v, 1e-9))); }
  else if (c.t === 'conv') { viu = L.converte(...c.s); bom = viu !== null && perto(viu, c.e, 1e-5); }
  else { r = await diz(c.s); viu = r.texto; const B = neg(viu);
    if (c.t === 'func') { const f = B[0].split('=').pop().replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/·/g, '*'); bom = c.e.every(([p, v]) => perto(L.conta(f, { x: p }), v, 1e-6)); }
    else if (c.t === 'bal') { const q = B[0].split(/ \+ | → /).map(t => +(t.match(/^\d+/) || [1])[0]); viu = B[0]; bom = q.join() === c.e.join(); }
    else if (c.t === 'nome') { const n = ['Ana', 'Bruno', 'Caio', 'Davi'].filter(k => viu.split(' A ordem é')[0].includes(k)); bom = n.join() === c.e.join(); }
    else if (c.t === 'vm') { const N = ['Ana', 'Bruno', 'Caio']; if (!c.e.length) bom = /paradoxo/.test(viu); else if (c.e.length > 1) bom = /Não dá para saber/.test(viu); else { const v = viu.replace(/\*\*/g, ''), p = v.startsWith('Ninguém') ? '' : v.split(/ di(?:z|zem) a verdade/)[0]; bom = N.every((k, i) => p.includes(k) === !!c.e[0][i]); } }
    else { const v = (c.idx ? B.filter(b => /R\$|%/.test(b)).slice(0, 1) : B).flatMap(b => b.split(/, (?=[a-z] =)| e (?=\d)/)); const ns = v.map(b => num(c.idx ? b.replace(/^.*parcelas de/, '').replace(/^R\$.*mais.*$/, '') : b)); if (c.g === 'taxa embutida') { const m = neg(viu).pop(); ns[0] = num(m); } if (c.g === 'SAC') ns[0] = num(B.find(b => /R\$/.test(b))); if (ns.every(isNaN)) ns.splice(0, 9, ...viu.replace(/\*\*/g, '').split(';').map(num)); viu += ' => ' + ns; const N2 = ns.filter(n => !isNaN(n)); bom = c.e.every((e, i) => c.cen ? Math.abs(N2[i] - e) <= .0051 * (c.cen === 2 ? 2 : 1) + 1e-9 * e : perto(N2[i], e, 2e-6)); } }
  } catch (e) { viu = e.message; } G[c.g] = G[c.g] || [0, 0]; G[c.g][bom ? 0 : 1]++; certo(c.g + ': ' + (typeof c.s === 'string' ? c.s : JSON.stringify(c.s).slice(0, 90)), bom, viu + ' | esperado ' + JSON.stringify(c.e)); } console.log('Comparação: ' + Object.entries(G).map(([k, v]) => k + ' ' + v[0] + '/' + (v[0] + v[1])).join(', ')); }
module.exports = { certo, diz, quem, casos, L, neg, fim: () => { console.log('RESULTADO ' + ok + ' ok ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0); } };
