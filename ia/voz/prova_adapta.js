/* O ajuste à voz ajuda? Cada pessoa do LapsBM lê 12 frases para treinar; as outras 8 medem antes e depois. */
const { O, carrega, som, dist, V } = require('./prova_voz.js'), fs = require('fs'); require('../../app/ouvido-trabalho.js');
(async () => {
  await carrega(); const J = JSON.parse(fs.readFileSync(V + '/pronto/prova.json')).filter(a => a[0] === 'laps'), G = {}; J.forEach(a => (G[a[4]] = G[a[4]] || []).push(a)); let a0 = 0, a1 = 0, n = 0, w0 = 0, w1 = 0, m = 0, melhor = 0, pior = 0, usou = 0; const q = +process.argv[2] || 12, t = Date.now();
  for (const L of Object.values(G).slice(0, q)) {
    const T = L.slice(12), mede = () => { let c = 0, w = 0; for (const [, i, k, f] of T) { const r = O.ouve(som(i, k), 1); c += dist(r.cru, f); w += dist((r.alts[0] || { texto: '' }).texto.split(' '), f.split(' ')); } return [c, w]; };
    O.pessoal = null; const [c, w] = mede(), r = ADAPTA(L.slice(0, 12).map(([, i, k, f]) => ({ x: som(i, k), t: f }))); O.pessoal = r.p; const [c2, wb] = mede(); usou += !!r.p; a0 += c; a1 += c2; w0 += w; w1 += wb; n += T.reduce((s, z) => s + z[3].length, 0); m += T.reduce((s, z) => s + z[3].split(' ').length, 0); if (wb < w) melhor++; if (wb > w) pior++;
  }
  console.log(`${q} pessoas | letras erradas ${(100 * a0 / n).toFixed(1)}% -> ${(100 * a1 / n).toFixed(1)}% | palavras ${(100 * w0 / m).toFixed(1)}% -> ${(100 * w1 / m).toFixed(1)}% | ajuste aceito em ${usou}; melhorou ${melhor}, piorou ${pior} | ${((Date.now() - t) / 1000 / q).toFixed(1)} s por pessoa`);
})();
