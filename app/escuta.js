/* Microfone da VAMIA: acha onde a fala começa e termina e entrega cada trecho para o ouvido. Nada sai do aparelho. */
window.ESCUTA = (() => {
  let W = null, espera = new Map(), num = 0, estado = 'parado', conexoes = 0, ctx = null, fluxo = null, no = null, fonte = null, pausado = false, aoTrecho = () => {}, aoFalar = () => {}, aoEstado = () => {};
  let versao = '', temVersao; const sabeVersao = new Promise(ok => { temVersao = ok; });
  function acorda() {                        // carrega o ouvido uma vez só
    if (W) return; estado = 'carregando'; W = new Worker('ouvido-trabalho.js');
    W.onmessage = ({ data: m }) => { if (m.tipo === 'pronto') { estado = 'pronto'; conexoes = m.conexoes; versao = m.versao; temVersao(); aoEstado(estado); } else if (m.tipo === 'falhou') { estado = 'falhou'; aoEstado(estado); } else { const f = espera.get(m.id); espera.delete(m.id); if (f) f(m.r); } };
    W.onerror = () => { estado = 'falhou'; aoEstado(estado); };
  }
  const pede = m => new Promise(ok => { acorda(); m.id = ++num; espera.set(m.id, ok); W.postMessage(m); });
  /* detector de fala: compara o volume com o ruído do lugar */
  function detector(entrega, falando) {
    const Q = 320, PRE = 20, FIM = 32, MAX = 600; let resto = new Float32Array(0), antes = [], fala = null, piso = .003, quieto = 0, fortes = 0, pico = 0, n = 0;
    return x => {
      const y = new Float32Array(resto.length + x.length); y.set(resto); y.set(x, resto.length); let i = 0;
      for (; i + Q <= y.length; i += Q) {
        const q = y.slice(i, i + Q); let m = 0, e = 0; for (const v of q) m += v; m /= Q; for (const v of q) e += (v - m) * (v - m); e = Math.sqrt(e / Q); n++;
        piso = e < piso ? piso * .9 + e * .1 : Math.min(piso * (fala ? 1.002 : 1.01), .05); const forte = e > Math.max(piso * 3, .0035, fala ? pico * .06 : 0);
        if (!fala) { antes.push(q); if (antes.length > PRE) antes.shift(); fortes = forte ? fortes + 1 : Math.max(0, fortes - 1); if (fortes >= 4 && n > 10) { fala = antes; antes = []; quieto = 0; pico = e; fortes = 0; falando(true); } }
        else { fala.push(q); pico = Math.max(pico * .999, e); quieto = forte ? 0 : quieto + 1; if (quieto >= FIM || fala.length >= MAX) { const f = fala; fala = null; falando(false); if (f.length - quieto - PRE >= 3) { const o = new Float32Array(f.length * Q); f.forEach((v, k) => o.set(v, k * Q)); entrega(o.subarray(0, Math.max(Q * 10, o.length - Math.max(0, quieto - 12) * Q))); } } }
      }
      resto = y.slice(i);
    };
  }
  async function inicia(cb, falando) {
    aoTrecho = cb; aoFalar = falando || (() => {}); acorda(); pausado = false; if (ctx) return;
    fluxo = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    ctx = new AudioContext({ sampleRate: 16000 }); if (ctx.state === 'suspended') await ctx.resume();
    const u = URL.createObjectURL(new Blob(["registerProcessor('orelha', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(1280); this.n = 0; } process(e) { const x = e[0][0]; if (x) for (const v of x) { this.b[this.n++] = v; if (this.n === 1280) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } });"], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u); fonte = ctx.createMediaStreamSource(fluxo); no = new AudioWorkletNode(ctx, 'orelha', { numberOfOutputs: 0 });
    let d = detector(x => aoTrecho(x), f => aoFalar(f)); no.port.onmessage = e => { if (pausado) { d = detector(x => aoTrecho(x), f => aoFalar(f)); return; } d(e.data); }; fonte.connect(no);
  }
  function para() { if (fluxo) fluxo.getTracks().forEach(t => t.stop()); if (no) no.disconnect(); if (fonte) fonte.disconnect(); if (ctx) ctx.close().catch(() => {}); ctx = fluxo = no = fonte = null; }
  /* gravações e ajuste da voz do dono, só neste aparelho */
  const banco = () => new Promise((ok, no) => { const r = indexedDB.open('vamia-voz', 1); r.onupgradeneeded = () => r.result.createObjectStore('x'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const bd = async (modo, f) => { const b = await banco(); return new Promise((ok, no) => { const q = f(b.transaction('x', modo).objectStore('x')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
  const guarda = (k, v) => bd('readwrite', s => s.put(v, k)), le = k => bd('readonly', s => s.get(k)).catch(() => null);
  async function aprende(L) { acorda(); await sabeVersao; const velho = await le('versao') === versao ? await le('ajuste') : null, tudo = [...(await le('falas') || []), ...L].slice(-60), r = await pede({ tipo: 'adapta', L: tudo, antes: velho }); await guarda('falas', tudo); if (r.p || !velho) await guarda('ajuste', r.p || null); await guarda('versao', versao); return r; }
  /* o ajuste só serve para o ouvido em que foi feito. Quando o app traz um ouvido novo, refaz com as gravações guardadas, num segundo trabalhador, para ela não ficar surda enquanto isso */
  const refaz = L => new Promise(ok => { const w = new Worker('ouvido-trabalho.js'), fim = r => { w.terminate(); ok(r); }; w.onerror = () => fim(null); w.onmessage = ({ data: m }) => { if (m.tipo === 'falhou') fim(null); else if (m.tipo === 'resposta') fim(m.r); }; w.postMessage({ tipo: 'adapta', id: 1, L }); });
  let refazendo = null;
  async function lembra() {
    const p = await le('ajuste'), L = await le('falas') || []; if (!p && !L.length) return false; acorda(); await sabeVersao;
    if (await le('versao') === versao) { if (p) await pede({ tipo: 'pessoal', p }); return !!p; }
    refazendo = refazendo || (async () => { const r = L.length ? await refaz(L) : { p: null }; if (!r || r.erro || !(await le('falas') || []).length) return false; if (await le('versao') === versao) return true; await guarda('ajuste', r.p || null); await guarda('versao', versao); if (r.p) await pede({ tipo: 'pessoal', p: r.p }); return !!r.p; })().finally(() => { refazendo = null; }); return refazendo;
  }
  async function esquece() { await bd('readwrite', s => s.clear()).catch(() => {}); if (W) await pede({ tipo: 'pessoal', p: null }); }
  return { acorda, inicia, para, detector, pausa: () => { pausado = true; }, volta: () => { pausado = false; }, ouve: x => pede({ tipo: 'ouve', x }), aprende, lembra, esquece, temVoz: async () => !!(await le('ajuste')), temFalas: async () => !!(await le('falas') || []).length, aoEstado: f => { aoEstado = f; }, pode: () => !!(window.Worker && window.AudioWorkletNode && window.WebAssembly && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && /^http/.test(location.protocol)), get estado() { return estado; }, get conexoes() { return conexoes; }, get ligado() { return !!ctx; } };
})();
