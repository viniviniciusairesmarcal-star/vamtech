/* Com todos os módulos juntos: cada exemplo cai no módulo dono? Toda emergência das provas abre o SOS? Pedido comum abre SOS por engano? */
const { chromium } = require('playwright'), fs = require('fs'), IA = __dirname + '/../ia/', U = process.env.URL || 'http://localhost:8766/repo/app/index.html';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ locale: 'pt-BR', serviceWorkers: 'block' }), p = await c.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message)); await c.route(u => u.hostname !== 'localhost', r => r.abort()); await p.goto(U); await p.waitForTimeout(1500);
  const L = fs.readdirSync(IA).filter(f => /^prova\d*\.tsv$/.test(f)).flatMap(f => fs.readFileSync(IA + f, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'))), EM = ['samu', 'policia', 'bombeiros', 'socorro', 'apoio'];
  const D = await p.evaluate(() => VAMIA.habilidades.filter(h => h.id !== 'oculos').flatMap(h => (h.exemplos || []).map(e => { const x = VAMIA.candidatos(VAMIA.pedido(e), { mensagens: [], regras: {} })[0]; return [h.id, e, x ? x.h.id : '-', x ? +x.d.certeza.toFixed(2) : 0]; })).filter(a => a[0] !== a[2]));
  const total = await p.evaluate(() => VAMIA.habilidades.reduce((s, h) => s + (h.id === 'oculos' ? 0 : (h.exemplos || []).length), 0)); console.log(`exemplos no dono: ${total - D.length} de ${total}`); D.forEach(a => console.log('   ' + a.join(' | ')));
  const S = await p.evaluate(async ([L, EM]) => { const o = [], sos = document.getElementById('sos'); for (const [k, t] of L) { if (!EM.includes(k)) continue; sos.hidden = true; try { await VAMIA.responde(t, { ctx: { mensagens: [], regras: {} } }); } catch (e) {} if (sos.hidden) o.push([k, t]); } sos.hidden = true; return o; }, [L, EM]);
  const N = L.filter(a => EM.includes(a[0])).length; console.log(`emergências que abrem o SOS pela conversa: ${N - S.length} de ${N}`); S.forEach(a => console.log('   PERDEU ' + a.join(' | ')));
  const ex = await p.evaluate(() => VAMIA.habilidades.filter(h => !/apoio|oculos/.test(h.id)).flatMap(h => h.exemplos || []).concat([]).filter(e => { const s = document.getElementById('sos'); s.hidden = true; return CEREBRO.entende(e).emergencia > .35; })); console.log('exemplos que o cérebro acha emergência:', ex.length, ex);
  console.log('erros:', erros, S.length || erros.length ? 'FALHA' : 'OK'); await b.close();
})();
