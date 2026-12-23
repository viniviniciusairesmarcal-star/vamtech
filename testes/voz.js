const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, geolocation: { latitude: -23.5614, longitude: -46.6559, accuracy: 12 }, permissions: ['geolocation'], locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const errs = []; let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? 'OK   ' : 'FALHA ') + n + (c ? '' : ' -> ' + JSON.stringify(x))); };
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.route(/nominatim.*reverse/, r => r.fulfill({ json: { address: { road: 'Avenida Paulista', suburb: 'Bela Vista', city: 'São Paulo' } } }));
  await ctx.route(/nominatim.*search/, r => r.fulfill({ json: [{ lat: '-23.5590', lon: '-46.6600', name: 'Padaria Teste', display_name: 'Padaria Teste, SP' }] }));
  await ctx.route(/\/\/api\.open-meteo/, r => r.fulfill({ json: { current: { temperature_2m: 27.4, weather_code: 2 }, daily: { temperature_2m_max: [30.2], temperature_2m_min: [19.6], precipitation_probability_max: [35] } } }));
  await ctx.addInitScript(() => { try { localStorage.setItem('vamtech.chrome', 'true'); } catch (e) {}
    window.__w = []; const ch = {}; const mk = n => ch[n] = Object.assign(new EventTarget(), { startNotifications: async () => {}, writeValueWithResponse: async v => { window.__w.push(new TextDecoder().decode(v)); } });
    const dev = Object.assign(new EventTarget(), { gatt: { connect: async () => ({ getPrimaryService: async () => ({ getCharacteristic: async u => mk(u.includes('0002') ? 'rx' : 'tx') }) }), disconnect() { dev.dispatchEvent(new Event('gattserverdisconnected')); } } });
    Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => dev } });
    window.__say = t => { ch.tx.value = new DataView(new TextEncoder().encode(t).buffer); ch.tx.dispatchEvent(new Event('characteristicvaluechanged')); };
    class SR { start() { if (this.on) throw 0; this.on = 1; window.__sr = this; setTimeout(() => this.onstart && this.onstart(), 1); } stop() { if (this.on) { this.on = 0; setTimeout(() => this.onend && this.onend(), 5); } } }
    window.SpeechRecognition = window.webkitSpeechRecognition = SR;
    window.__fala = t => window.__sr.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] });
  });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8766/repo/app/index.html'); await p.waitForTimeout(400);
  const w = ms => p.waitForTimeout(ms), reply = () => p.textContent('#reply'), heard = () => p.textContent('#heard');
  await p.evaluate(() => { const mk = (a, f) => Object.assign(a.map(t => ({ transcript: t, confidence: f ? .9 : 0 })), { isFinal: true });
    window.fala = (alts) => __sr.onresult({ resultIndex: 0, results: [mk(alts, 1)] });
    window.android = async f => { const ws = f.split(' '), R = []; for (let i = 1; i <= ws.length; i++) { R.push(mk([ws.slice(0, i).join(' ')], i === ws.length)); __sr.onresult({ resultIndex: R.length - 1, results: R }); await new Promise(r => setTimeout(r, 120)); } }; });
  await p.click('#mic'); await w(60);
  await p.evaluate(() => android('vão ter que quanto é 12 vezes 8')); await w(1200); T('Android: frase em pedaços vira um comando só', / = 96$/.test(await reply()) && await p.locator('#log li').count() === 1, [await reply(), await heard()]);
  T('explica o que entendeu', /como VAMTECH/.test(await heard()), await heard());
  await p.evaluate(() => fala(['vão te quando horas', 'vamos lá em casa', 'vam tec que horas são'])); await w(1200); T('usa a 3ª alternativa do Chrome', /^São /.test(await reply()), await reply());
  await p.evaluate(() => fala(['vão ter que'])); await w(1000); T('só o nome: fica esperando', /Pode falar/.test(await heard()), await heard()); await p.evaluate(() => fala(['clima'])); await w(1300); T('comando depois do nome', /27°C/.test(await reply()), await reply());
  const n = await p.locator('#log li').count(); await p.evaluate(() => fala(['vão ter que sair cedo'])); await w(900); T('conversa comum não ativa', /Não pareceu/.test(await heard()) && await p.locator('#log li').count() === n, await heard());
  await p.click('#mic'); await w(100);
  await p.click('#ensina'); await w(100); for (const f of ['pão tem', 'pão tem', 'boa noite pessoal da rua', 'vão tem que', 'pão tem', 'vã tem']) { await p.evaluate(f => fala([f]), f); await w(1000); }
  T('treino aprende e termina', /Aprendi/.test(await p.textContent('#vozPasso')), [await p.textContent('#vozPasso'), await p.textContent('#vozLista')]); T('mostra o que aprendeu', /"pao tem" ×3/.test(await p.textContent('#vozLista')), await p.textContent('#vozLista')); T('ignora frase longa no treino', !/noite/.test(await p.textContent('#vozLista')));
  await p.reload(); await w(400); await p.evaluate(() => { window.fala = (alts) => __sr.onresult({ resultIndex: 0, results: [Object.assign(alts.map(t => ({ transcript: t })), { isFinal: true })] }); });
  await p.click('#mic'); await w(60); await p.evaluate(() => fala(['pão tem que horas são'])); await w(1200); T('usa o que aprendeu, mesmo após recarregar', /^São /.test(await reply()), [await heard(), await reply()]);
  await p.evaluate(() => fala(['que dia é hoje'])); await w(900); await p.click('#ask button'); await w(400); T('"Sim" na dúvida executa', /^Hoje é/.test(await reply()), await reply());
  await p.click('#vozApaga'); T('esquecer apaga', /Ainda não/.test(await p.textContent('#vozLista')));
  T('360 px sem alargar', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log(`\n${ok} ok, ${bad} falhas | erros: ${errs.join(' || ') || 'nenhum'}`); await b.close();
})();
