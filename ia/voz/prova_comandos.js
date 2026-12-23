/* Som -> ouvido -> cérebro: o comando sai certo? */
const { O, carrega, som, V, dist } = require('./prova_voz.js'), fs = require('fs'); global.window = globalThis; if (!global.atob) global.atob = s => Buffer.from(s, 'base64').toString('binary'); for (const f of ['cerebro-dados.js', 'cerebro.js']) (0, eval)(fs.readFileSync(__dirname + '/../../app/' + f, 'utf8'));
(async () => {
  await carrega(); const EM = window.CEREBRO.EM, J = JSON.parse(fs.readFileSync(V + '/pronto/prova.json')); let aj = process.argv[2] ? JSON.parse(process.argv[2]) : undefined;
  for (const c of ['comando', 'chama']) {
    let ok = 0, ideal = 0, em = 0, EMt = 0, fa = 0, nn = 0, w = 0, W = 0, ch = 0; const L = J.filter(a => a[0] === c), ex = [];
    for (const [, i, k, f, cmd] of L) {
      const r = O.ouve(som(i, k), 5, aj), t = r.alts.map(a => a.texto), tira = s => s.replace(/^(vamtech|vamia) ?/, ''), e = window.CEREBRO.entende(tira(t[0] || '')), certo = window.CEREBRO.entende(tira(f)); w += dist((t[0] || '').split(' '), f.split(' ')); W += f.split(' ').length; ok += e.comando === cmd; ideal += certo.comando === cmd; if (/^(vamtech|vamia)\b/.test(t[0] || '')) ch++;
      if (EM.includes(cmd)) { EMt++; em += e.emergencia > .35; } else { nn++; fa += e.emergencia > .35; } if (e.comando !== cmd && ex.length < 12) ex.push(f + '  =>  ' + (t[0] || '(nada)') + '  [' + e.comando + ']');
    }
    console.log(`${c}: ${L.length} falas de gente nova | palavras erradas ${(100 * w / W).toFixed(1)}% | comando certo ${(100 * ok / L.length).toFixed(1)}% (com texto perfeito seria ${(100 * ideal / L.length).toFixed(1)}%) | emergência percebida ${em}/${EMt}, alarme falso ${fa}/${nn} | ouviu o nome no começo: ${ch}`); if (process.env.EX) console.log('   ' + ex.join('\n   '));
  }
})();
