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
    const dev = Object.assign(new EventTarget(), { gatt: { connected: false, connect: async () => (dev.gatt.connected = true, { getPrimaryService: async () => ({ getCharacteristic: async u => mk(u.includes('0002') ? 'rx' : 'tx') }) }), disconnect() { dev.gatt.connected = false; dev.dispatchEvent(new Event('gattserverdisconnected')); } } });
    Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => dev } });
    window.__say = t => { ch.tx.value = new DataView(new TextEncoder().encode(t).buffer); ch.tx.dispatchEvent(new Event('characteristicvaluechanged')); };
    class SR { start() { if (this.on) throw 0; this.on = 1; window.__sr = this; setTimeout(() => this.onstart && this.onstart(), 1); } stop() { if (this.on) { this.on = 0; setTimeout(() => this.onend && this.onend(), 5); } } }
    window.SpeechRecognition = window.webkitSpeechRecognition = SR;
    window.__fala = t => window.__sr.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] });
  });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errs.push(m.text()));
  await p.goto('http://localhost:8766/repo/app/index.html'); await p.waitForTimeout(500);
  const W = () => p.evaluate(() => window.__w.slice()), last = async () => (await W()).at(-1), reply = () => p.textContent('#reply'), w = ms => p.waitForTimeout(ms);
  T('botão de conectar aparece', await p.isVisible('#ble'));
  await p.click('#ble'); await w(150); T('conecta e manda a tela', (await W()).includes('T|VAMTECH|PRONTO'), await W());
  await p.evaluate(() => __say('V|87')); T('mostra bateria', (await p.textContent('#ble')) === 'Óculos 87%');
  await p.click('#mic'); await w(50); await p.evaluate(() => __fala('quanto é 2 mais 2')); await w(900); T('sem VAMTECH pergunta em vez de agir', /Era comigo/.test(await p.textContent('#heard')));
  await p.evaluate(() => __fala('Van Tech quanto é 15% de 80')); await w(1200); T('com VAMTECH calcula', / = 12$/.test(await reply()), await reply()); T('resultado vai ao óculos', (await last()) === 'T|CONTA|=12', await W());
  await p.click('#mic'); await w(60);
  await p.evaluate(() => __say('B|L')); await w(60); T('botão esquerdo liga a escuta', (await last()) === 'T|FALE' && await p.evaluate(() => !!__sr.on), await W());
  await p.evaluate(() => __fala('GPS para a padaria')); await w(1300); T('comando sem VAMTECH após botão', /Padaria Teste/.test(await reply()), await reply()); T('seta vai ao óculos', /^[AN]\|[\d|-]+M\|/.test(await last()), await last());
  T('escuta desliga depois', await p.evaluate(() => !__sr.on));
  const n0 = (await W()).length; await p.evaluate(() => { const e = new Event('deviceorientationabsolute'); Object.assign(e, { absolute: true, alpha: 90 }); dispatchEvent(e); }); await w(200); const a = await last(); T('bússola gira a seta', /^[AN]\|/.test(a) && (await W()).length > n0, a);
  await p.evaluate(() => __say('B|R')); await w(80); T('botão direito pergunta o que mostrar', (await last()) === 'T|MOSTRAR|O QUE?', await last()); await p.evaluate(() => __say('B|R')); await w(80); T('direito de novo cancela', !(await p.evaluate(() => __vamtech.holoAgora()))); await w(2500); T('e a seta volta', /^[AN]\|/.test(await last()), await last());
  await p.fill('#cmd', 'clima'); await p.click('form button'); await w(400); T('clima por GPS', /27°C/.test(await reply()), await reply()); T('clima no óculos', (await last()) === 'T|27°C|NUVENS|20/30°', await last());
  await p.fill('#cmd','parar'); await p.click('form button'); await w(300); await p.evaluate(() => __say('B|R')); await w(60); await p.evaluate(() => __say('B|R')); await w(200); T('sem rota, direito duas vezes apaga', (await last()) === 'C', await last());
  await p.click('#ble'); await w(60); T('desconecta', (await p.textContent('#ble')) === 'Conectar óculos');
  T('não alarga a tela de 360 px', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await w(500); await p.reload(); await w(500); await ctx.setOffline(true); await p.reload().catch(e => errs.push('offline: ' + e.message)); await w(300); T('abre sem internet', await p.isVisible('#mic').catch(() => false));
  console.log(`\n${ok} ok, ${bad} falhas | erros na página: ${errs.length ? errs.join(' || ') : 'nenhum'}`); await b.close();
})();
