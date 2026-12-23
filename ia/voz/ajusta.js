/* Acha o melhor equilíbrio entre som e língua no conjunto de ajuste (nunca nas provas). */
const { O, carrega, som, dist, V } = require('./prova_voz.js'), fs = require('fs'); (async () => {
  await carrega(); const J = JSON.parse(fs.readFileSync(V + '/pronto/prova.json')), G = ['ajuste', 'ajuste_cmd'].map(c => J.filter(a => a[0] === c).slice(0, +process.argv[2] || 60).map(a => [O.letras(som(a[1], a[2])), a[3].split(' ')])).filter(g => g.length);
  const mede = aj => G.map(g => { let e = 0, n = 0; for (const [r, f] of g) { const a = O.frases(r[0], r[1], 1, { ...O.AJ, ...aj })[0]; e += dist((a ? a.texto : '').split(' '), f); n += f.length; } return 100 * e / n; });
  const soma = v => v.reduce((a, b) => a + b, 0); let m = { alfa: O.AJ.alfa, beta: O.AJ.beta, fora: O.AJ.fora, letra: O.AJ.letra }, r = mede(m), v = soma(r); console.log('início', JSON.stringify(m), r.map(x => x.toFixed(1)));
  for (const [k, op] of [['alfa', [.4, .8, 1]], ['beta', [0, .6, 2, 3]], ['fora', [-3, -9]], ['letra', [-.7, -1.6]], ['alfa', [-.1, .1]], ['beta', [-.4, .4]]]) for (const x of op) { const y = { ...m, [k]: Math.abs(x) <= .4 && x !== .4 && k !== 'letra' && k !== 'fora' && op.length === 2 ? m[k] + x : x }, q = mede(y); if (soma(q) < v) { v = soma(q); m = y; r = q; } }
  console.log('melhor', JSON.stringify(m), r.map(x => x.toFixed(1)));
})();
