/* Prova de inteligência da VAMIA, sem internet: node testes/inteligencia.js [saida.json]. PROVA=prova2.tsv SO_NOTA=1 dá só a nota da prova que não se usa para corrigir nada  (servidor em :8766 na pasta acima do repositório) */
const { chromium } = require('playwright'), fs = require('fs'), PARTES = 3;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\*\*/g, '');
const Q = fs.readFileSync(__dirname + '/../ia/inteligencia/' + (process.env.PROVA || 'prova.tsv'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t'));
(async () => {
  const b = await chromium.launch(), roda = async L => { const p = await (await b.newContext({ serviceWorkers: 'block', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' })).newPage(); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto('http://localhost:8766/' + (process.env.PASTA || 'repo') + '/app/index.html'); await p.waitForFunction(() => window.VAMIA && VAMIA.usa('tela'), null, { timeout: 30000 }); await p.waitForTimeout(600);
    return p.evaluate(async L => { const o = []; for (const q of L) { let r; try { r = await Promise.race([VAMIA.responde(q, { ctx: { mensagens: [] } }), new Promise(k => setTimeout(() => k({ texto: '(demorou)', naoSei: true }), 25000))]); } catch (e) { r = { texto: 'ERRO ' + e.message, naoSei: true }; } o.push({ t: String(r.texto || ''), h: r.habilidade || '', n: !!r.naoSei }); } return o; }, L); };
  const partes = [...Array(PARTES)].map((_, i) => Q.filter((_, j) => j % PARTES === i)), R = await Promise.all(partes.map(P => roda(P.map(q => q[1])))), res = [];
  partes.forEach((P, i) => P.forEach((q, j) => { const r = R[i][j], ok = !r.n && new RegExp(q[2]).test(norm(r.t)); res.push({ c: q[0], q: q[1], ok, n: r.n, h: r.h, t: r.t.replace(/\s+/g, ' ').slice(0, 160) }); }));
  const C = {}; for (const r of res) { C[r.c] = C[r.c] || [0, 0, 0]; C[r.c][1]++; if (r.ok) C[r.c][0]++; else if (r.n) C[r.c][2]++; }
  if (!process.env.SO_NOTA) for (const r of res) if (!r.ok) console.log('ERROU', r.c, '|', r.q, '|', r.h, '|', r.t);
  const tot = res.filter(r => r.ok).length; console.log(Object.entries(C).map(([k, [a, n, z]]) => `${k} ${a}/${n} (${z} "não sei", ${n - a - z} errou)`).join(' · '), `| TOTAL ${tot}/${res.length} = ${Math.round(tot / res.length * 100)}%`);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1)); await b.close();
})();
