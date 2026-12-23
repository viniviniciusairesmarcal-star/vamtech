/* Prova o ouvido exatamente como roda no celular. node prova_voz.js conjunto[,conjunto] [quantas] [ajustes json] */
const fs = require('fs'), A = __dirname + '/../../app/', V = process.env.VOZ || '/home/user/voz'; require(A + 'ouvido.js'); const O = globalThis.OUVIDO, ab = f => { const b = fs.readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q.push(Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]))); p = q; } return p[b.length]; };
const carrega = async () => { const l = A + 'lingua.bin'; await O.carrega(ab(process.env.NUCLEO || A + 'nucleo.wasm'), ab(process.env.PESOS || A + 'ouvido-dados.bin'), fs.existsSync(l) ? ab(l) : null); };
const som = (() => { let fd; return (i, n) => { fd = fd || fs.openSync(V + '/pronto/prova.i16'); const b = Buffer.alloc(n * 2); fs.readSync(fd, b, 0, n * 2, i * 2); const x = new Float32Array(n); for (let k = 0; k < n; k++) x[k] = b.readInt16LE(k * 2) / 32768; return x; }; })();
module.exports = { O, carrega, som, dist, V };
if (require.main === module) (async () => {
  await carrega(); const J = JSON.parse(fs.readFileSync(V + '/pronto/prova.json')), [q, n = 1e9, aj] = process.argv.slice(2);
  for (const c of q.split(',')) {
    const L = J.filter(a => a[0] === c).slice(0, +n); let l = 0, L1 = 0, w = 0, W = 0, lw = 0, ok = 0, seg = 0; const t = Date.now(), ex = [];
    for (const [, i, k, frase] of L) { const x = som(i, k), r = O.lingua ? O.ouve(x, 1, aj && JSON.parse(aj)) : (([o, T]) => ({ cru: O.guloso(o, T), alts: [] }))(O.letras(x)), b = r.alts[0] ? r.alts[0].texto : ''; seg += k / 16000; l += dist(r.cru, frase); L1 += frase.length; const f = frase.split(' '); w += dist(r.cru.split(' '), f); lw += dist(b.split(' '), f); W += f.length; ok += b === frase; if (ex.length < 4) ex.push([frase, r.cru, b]); }
    console.log(`${c.padEnd(8)} ${String(L.length).padStart(4)} gravações | letras erradas ${(100 * l / L1).toFixed(1)}% | palavras erradas: só som ${(100 * w / W).toFixed(1)}%, com a língua ${(100 * lw / W).toFixed(1)}% | frase perfeita ${(100 * ok / L.length).toFixed(0)}% | ${(seg / (Date.now() - t) * 1000).toFixed(1)}x mais rápido que a fala`); if (process.env.EX) ex.forEach(e => console.log('   ' + e.join('\n   -> ')));
  }
})();
