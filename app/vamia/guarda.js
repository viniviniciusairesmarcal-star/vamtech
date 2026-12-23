/* Guarda da VAMIA: tudo o que ela grava fica neste aparelho, cifrado (AES-GCM), e nada sai daqui sozinho.
   Sem senha, a chave fica no navegador e não pode ser copiada para fora: protege contra quem leia só os arquivos, não contra quem use o aparelho aberto.
   Com senha, a chave só existe depois de digitar a senha. Não há porta dos fundos: senha perdida = dados perdidos. Só os nomes dos registros ficam sem cifra.
   Partes: 1 valores  2 banco  3 chaves  4 leitura e gravação  5 conversas  6 projetos  7 fatos  8 regras  9 link  10 cópia  11 caixas  12 frases */
(R => {
  const V = R.VAMIA; if (!V) return;
  const norm = V.norm, C = R.crypto, sub = C && C.subtle, D = R.document, te = new TextEncoder(), td = new TextDecoder();
  const ITER = 600000, ESQUEMA = 1, PASSOS = {};       // PASSOS[n] = async () => {...}: leva os dados do esquema n para o n+1 (pode rodar duas vezes sem estragar)
  const G = {}, erro = (m, o) => Object.assign(new Error(m), o), espera = ms => new Promise(f => setTimeout(f, ms));
  const rnd = n => C.getRandomValues(new Uint8Array(n)), novoId = () => Date.now().toString(36) + [...rnd(5)].map(b => b.toString(36).padStart(2, '0')).join('');
  const junta = ps => { const o = new Uint8Array(ps.reduce((s, p) => s + p.length, 0)); let i = 0; for (const p of ps) { o.set(p, i); i += p.length; } return o; };
  const corta = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
  const data = q => { const d = new Date(q); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); }, plural = (n, s, p) => n + ' ' + (n === 1 ? s : p || s + 's'), maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
  const hud = s => { const l = ['']; for (let w of norm(s).toUpperCase().replace(/[^A-Z0-9:/%., -]/g, '').split(' ').filter(Boolean)) { w = w.slice(0, 10); const u = (l[l.length - 1] + ' ' + w).trim(); if (u.length <= 10) l[l.length - 1] = u; else l.push(w); } return l.slice(0, 4); };

  /* ---- 1. valores: JSON com data e bytes (Blob, Float32Array...) ---- */
  const TIPOS = { Uint8Array, Uint8ClampedArray, Int8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };
  function desmonta(v) {                      // { j: só JSON, bins: [Blob ou Uint8Array] }. Função e ciclo ficam de fora
    const bins = [], dentro = new Set();
    const f = x => {
      if (x === null || typeof x === 'string' || typeof x === 'boolean') return x;
      if (typeof x === 'number') return isFinite(x) ? x : null;
      if (typeof x !== 'object') return undefined;
      if (x instanceof Date) return { $: 'data', v: +x };
      if (typeof Blob !== 'undefined' && x instanceof Blob) return { $: 'blob', n: bins.push(x) - 1, tipo: x.type, nome: x.name };
      if (x instanceof ArrayBuffer) return { $: 'bytes', n: bins.push(new Uint8Array(x)) - 1, de: '' };
      if (ArrayBuffer.isView(x)) return { $: 'bytes', n: bins.push(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)) - 1, de: x.constructor.name };
      if (dentro.has(x)) return undefined; dentro.add(x); let o;
      if (Array.isArray(x)) o = Array.from(x, y => f(y) ?? null);
      else { o = {}; for (const [k, y] of Object.entries(x)) { const z = k === '__proto__' ? undefined : f(y); if (z !== undefined) o[k] = z; } if ('$' in o) o = { $: 'o', v: o }; }
      dentro.delete(x); return o;
    };
    return { j: f(v), bins };
  }
  function remonta(j, bin) {
    const f = (x, puro) => {
      if (x === null || typeof x !== 'object') return x;
      if (Array.isArray(x)) return x.map(y => f(y));
      if (!puro && '$' in x) {
        if (x.$ === 'data') return new Date(x.v); if (x.$ === 'o') return f(x.v, true);
        const b = bin(x.n); if (!b) return null;
        if (x.$ === 'blob') return x.nome && typeof File !== 'undefined' ? new File([b], String(x.nome), { type: String(x.tipo || '') }) : new Blob([b], { type: String(x.tipo || '') });
        const c = b.slice().buffer; return TIPOS[x.de] ? new TIPOS[x.de](c) : c;
      }
      const o = {}; for (const [k, y] of Object.entries(x)) if (k !== '__proto__') o[k] = f(y); return o;
    };
    return f(j);
  }
  const copia = v => { const { j, bins } = desmonta(v); return remonta(j, n => bins[n]); };
  const bytesDe = async b => b instanceof Uint8Array ? b : new Uint8Array(await b.arrayBuffer());
  async function empacota(v) { const { j, bins } = desmonta(v), bs = await Promise.all(bins.map(bytesDe)), t = te.encode(JSON.stringify({ v: j, b: bs.map(b => b.length) })), n = new Uint8Array(4); new DataView(n.buffer).setUint32(0, t.length); return junta([n, t, ...bs]); }
  function desempacota(u) { const n = new DataView(u.buffer, u.byteOffset).getUint32(0), o = JSON.parse(td.decode(u.subarray(4, 4 + n))), pos = []; let i = 4 + n; for (const t of o.b) { pos.push([i, i + t]); i += t; } return remonta(o.v, k => pos[k] && u.slice(...pos[k])); }

  /* ---- 2. banco: IndexedDB; sem ele (ou sem cifra), só a memória desta aba ---- */
  const BD = 'vamia-guarda', VELHO = 'Os dados são de uma versão mais nova da VAMIA. Feche o app e abra de novo.'; let banco = null;
  const abreBanco = () => banco || (banco = new Promise((ok, no) => {
    const r = indexedDB.open(BD, 1);
    r.onupgradeneeded = () => { for (const s of ['meta', 'dados']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
    r.onsuccess = () => { const b = r.result; b.onversionchange = () => { b.close(); banco = null; }; b.onclose = () => { banco = null; }; ok(b); };
    r.onerror = () => { banco = null; no(r.error.name === 'VersionError' ? erro(VELHO, { novo: true }) : r.error); };
  }));
  const cheio = () => { V.emite('guarda:espaco', { cheio: true }); return erro('Acabou o espaço do navegador neste aparelho. Apague conversas ou arquivos antigos.', { cheio: true }); };
  async function tx(modo, f, denovo) {
    const b = await abreBanco(); let t; try { t = b.transaction(['meta', 'dados'], modo); } catch (e) { if (denovo) throw e; banco = null; return tx(modo, f, true); }
    return new Promise((ok, no) => { let r; t.oncomplete = () => ok(r); t.onabort = t.onerror = () => no(t.error && t.error.name === 'QuotaExceededError' ? cheio() : t.error || new Error('gravação interrompida')); f(t.objectStore('dados'), t.objectStore('meta'), x => { r = x; }); });
  }
  const trecho = p => IDBKeyRange.bound(p, p + '\uffff');
  const noDisco = {
    meta: () => tx('readonly', (d, m, fim) => { m.get('chaves').onsuccess = e => fim(e.target.result || null); }),
    poeMeta: (n, atual) => tx('readwrite', (d, m, fim) => { m.get('chaves').onsuccess = e => { const a = e.target.result; if (((a && a.selo) || '') !== atual) return fim(false); m.put(n, 'chaves'); fim(true); }; }),     // troca só se ninguém trocou antes
    le: c => tx('readonly', (d, m, fim) => { d.get(c).onsuccess = e => fim(e.target.result || null); }),
    chaves: p => tx('readonly', (d, m, fim) => { d.getAllKeys(trecho(p)).onsuccess = e => fim(e.target.result); }),
    faixa: p => tx('readonly', (d, m, fim) => { let k; d.getAllKeys(trecho(p)).onsuccess = e => { k = e.target.result; }; d.getAll(trecho(p)).onsuccess = e => fim(k.map((c, i) => [c, e.target.result[i]])); }),
    grava: (ops, kid) => tx('readwrite', (d, m, fim) => { m.get('chaves').onsuccess = e => {      // tudo ou nada; `rev` diz qual versão quem grava tinha visto
      if (!e.target.result || e.target.result.atual !== kid) return fim('chave');
      const vai = () => { for (const o of ops) o.reg ? d.put(o.reg, o.chave) : d.delete(o.chave); fim('ok'); }, conf = ops.filter(o => o.rev !== undefined); let n = conf.length, bate = true; if (!n) return vai();
      for (const o of conf) d.get(o.chave).onsuccess = e => { if (((e.target.result || {}).rev || '') !== o.rev) bate = false; if (!--n) bate ? vai() : fim('rev'); };
    }; }),
    limpa: () => tx('readwrite', (d, m) => { d.clear(); m.clear(); }),
  };
  const naMemoria = () => { const M = new Map(); let meta = null; const f = p => [...M.keys()].filter(k => k.startsWith(p)).sort(); return {
    meta: async () => meta, poeMeta: async (n, a) => ((meta && meta.selo) || '') === a ? (meta = n, true) : false, le: async c => M.get(c) || null, chaves: async p => f(p), faixa: async p => f(p).map(k => [k, M.get(k)]),
    grava: async (ops, kid) => { if (!meta || meta.atual !== kid) return 'chave'; if (ops.some(o => o.rev !== undefined && ((M.get(o.chave) || {}).rev || '') !== o.rev)) return 'rev'; for (const o of ops) o.reg ? M.set(o.chave, o.reg) : M.delete(o.chave); return 'ok'; }, limpa: async () => { M.clear(); meta = null; } }; };
  let B = null, persistente = false;

  /* ---- 3. chaves ---- */
  let meta = null, avariados = 0; const K = new Map(), AES = { name: 'AES-GCM', length: 256 }, USO = ['encrypt', 'decrypt'];
  const canal = typeof BroadcastChannel !== 'undefined' && typeof indexedDB !== 'undefined' ? new BroadcastChannel('vamia-guarda') : null, conta = m => { if (canal) canal.postMessage(m); };
  const travada = () => erro('A guarda está travada. Digite a senha para abrir.', { travada: true });
  const aberta = () => !!(meta && K.has(meta.atual)), comSenha = () => !!(meta && Object.values(meta.chaves).some(x => x.emb));
  const daSenha = async (senha, sal, iter) => sub.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iter }, await sub.importKey('raw', te.encode(String(senha).normalize('NFKC')), 'PBKDF2', false, ['deriveKey']), AES, false, ['wrapKey', 'unwrapKey', ...USO]);
  async function embrulha(chave, senha, kid) { const sal = rnd(16), iv = rnd(12); return { sal, iv, iter: ITER, ct: new Uint8Array(await sub.wrapKey('raw', chave, await daSenha(senha, sal, ITER), { name: 'AES-GCM', iv, additionalData: te.encode(kid) })) }; }
  async function desembrulha(e, senha, kid, sai) { const k = await daSenha(senha, e.sal, e.iter); try { return await sub.unwrapKey('raw', e.ct, k, { name: 'AES-GCM', iv: e.iv, additionalData: te.encode(kid) }, AES, !!sai, USO); } catch (x) { return null; } }
  async function leMeta() {
    meta = await B.meta();
    if (!meta) { const kid = novoId(), n = { esquema: ESQUEMA, selo: novoId(), atual: kid, chaves: { [kid]: { k: sub ? await sub.generateKey(AES, false, USO) : true } } }; meta = await B.poeMeta(n, '') ? n : await B.meta(); }
    if (meta.esquema > ESQUEMA) throw erro(VELHO, { novo: true });
    for (const k of [...K.keys()]) if (!meta.chaves[k]) K.delete(k);
    for (const [k, x] of Object.entries(meta.chaves)) if (x.k) K.set(k, x.k);
  }
  async function trocaMeta(f) { const a = meta.selo, n = { ...meta, chaves: { ...meta.chaves }, selo: novoId() }; f(n); if (!await B.poeMeta(n, a)) { await leMeta(); throw erro('Outra aba mexeu na senha agora mesmo. Tente de novo.', { dito: true }); } meta = n; }
  async function depoisDeAbrir() {            // termina o que ficou pela metade: atualizar o formato e passar tudo para a chave nova
    while (meta.esquema < ESQUEMA) { if (PASSOS[meta.esquema]) await PASSOS[meta.esquema](); await trocaMeta(n => { n.esquema++; }); }
    if (Object.keys(meta.chaves).length < 2) return;
    for (let voltas = 0; voltas < 20; voltas++) {
      let velhas = 0; const ks = await B.chaves('');
      for (let i = 0; i < ks.length; i += 40) await Promise.all(ks.slice(i, i + 40).map(async c => {
        const r = await B.le(c); if (!r || r.k === meta.atual) return; let v; try { v = await decifra(c, r); } catch (e) { if (e.travada) throw e; return; }       // o que já não abria fica como está
        velhas++; await B.grava([{ chave: c, reg: await cifra(c, v), rev: r.rev }], meta.atual); }));
      if (!velhas) { await trocaMeta(n => { for (const k in n.chaves) if (k !== n.atual) delete n.chaves[k]; }); for (const k of [...K.keys()]) if (k !== meta.atual) K.delete(k); return; }
    }
  }
  const serve = s => { s = String(s || ''); if (s.length < 8) throw erro('A senha precisa de pelo menos 8 caracteres.', { fraca: true }); if (/^(.)\1+$/.test(s) || /^(12345678|123456789|1234567890|87654321|senha123|password|qwertyui|abcdefgh)$/i.test(s)) throw erro('Essa senha é fácil demais de adivinhar.', { fraca: true }); };
  const trava = G.trava = {
    AVISO: 'Só você sabe esta senha. Se esquecer, ninguém consegue abrir os dados, nem quem fez o app: eles estarão perdidos.',
    estado: async () => { await pronto; return { comSenha: comSenha(), aberta: aberta(), persistente, cifrado: !!sub }; },
    async poe(senha) {                        // chave nova: a antiga já esteve no disco sem senha
      await pronto; if (!sub) throw erro('Este navegador não permite cifrar aqui (precisa de https).', { dito: true }); if (!aberta()) throw travada(); if (comSenha()) throw erro('Já existe uma senha. Use a troca de senha.', { dito: true }); serve(senha);
      const kid = novoId(), k = await sub.generateKey(AES, true, USO), emb = await embrulha(k, senha, kid), uso = await desembrulha(emb, senha, kid); if (!uso) throw erro('Não consegui criar a senha.', { dito: true });
      await trocaMeta(n => { n.chaves[kid] = { emb }; n.atual = kid; }); K.set(kid, uso); await depoisDeAbrir(); conta({ t: 'trava' }); V.emite('guarda:senha', true); return true;
    },
    async troca(velha, nova) {                // false = senha atual errada
      await pronto; if (!comSenha()) throw erro('Ainda não há senha.', { dito: true }); serve(nova); const kid = meta.atual, k = await desembrulha(meta.chaves[kid].emb, velha, kid, true); if (!k) return false;
      const emb = await embrulha(k, nova, kid); if (!await desembrulha(emb, nova, kid)) throw erro('Não consegui trocar a senha.', { dito: true }); await trava.abre(velha); await trocaMeta(n => { n.chaves[kid] = { emb }; }); conta({ t: 'trava' }); return true;
    },
    async tira(senha) {
      await pronto; if (!comSenha()) return true; const kid = meta.atual, k = await desembrulha(meta.chaves[kid].emb, senha, kid); if (!k) return false;
      await trava.abre(senha); await trocaMeta(n => { n.chaves[kid] = { k }; }); K.set(kid, k); conta({ t: 'meta' }); V.emite('guarda:senha', false); return true;
    },
    async abre(senha) {
      await pronto; const e = meta.chaves[meta.atual].emb; if (!e) return true; const k = await desembrulha(e, senha, meta.atual); if (!k) return false; if (aberta()) return true;
      K.set(meta.atual, k); await depoisDeAbrir(); await recarrega(); V.emite('guarda:aberta'); return true;
    },
    async fecha(soAqui) { await pronto; if (!comSenha()) return false; for (const [k, x] of Object.entries(meta.chaves)) if (x.emb) K.delete(k); achados.clear(); await recarrega(); if (!soAqui) conta({ t: 'trava' }); V.emite('guarda:travada'); return true; },
  };

  /* ---- 4. leitura e gravação ---- */
  const marca = c => te.encode(c);            // o nome vai junto na cifra: um registro não pode ser trocado de lugar
  async function cifra(c, v) { const rev = novoId(), k = meta.atual; if (!sub) return { rev, k, v: await empacota(v) }; const iv = rnd(12), ch = K.get(k); if (!ch) throw travada(); return { rev, k, iv, c: await sub.encrypt({ name: 'AES-GCM', iv, additionalData: marca(c) }, ch, await empacota(v)) }; }
  async function decifra(c, r) {
    if (r.v) return desempacota(r.v); let ch = K.get(r.k); if (!ch) { await leMeta(); ch = K.get(r.k); if (!ch && meta.chaves[r.k]) throw travada(); }
    try { return desempacota(new Uint8Array(await sub.decrypt({ name: 'AES-GCM', iv: r.iv, additionalData: marca(c) }, ch, r.c))); } catch (e) { avariados++; throw erro('Um registro guardado está estragado e não abre.', { estragado: true }); }
  }
  let anon = null;                            // modo anônimo: Map só na memória, por cima do que está gravado
  async function pronta() { await pronto; if (!aberta()) { await leMeta(); if (!aberta()) throw travada(); } }
  async function le(c) { await pronta(); if (anon && anon.has(c)) return { v: copia(anon.get(c)) }; const r = await B.le(c); return r ? { v: await decifra(c, r), rev: r.rev } : null; }
  async function grava(ops) {                 // ops: [{ chave, v (undefined apaga), rev? }] -> 'ok' ou 'rev'
    await pronta();
    if (anon) { for (const o of ops) o.v === undefined ? anon.delete(o.chave) : anon.set(o.chave, copia(o.v)); const fora = ops.filter(o => o.v === undefined).map(o => ({ chave: o.chave, reg: null })); if (fora.length) await B.grava(fora, meta.atual); mudou(ops.map(o => o.chave), !fora.length); return 'ok'; }      // apagar vale de verdade mesmo no modo anônimo
    for (let i = 0; i < 6; i++) {
      const L = await Promise.all(ops.map(async o => ({ chave: o.chave, rev: o.rev, reg: o.v === undefined ? null : await cifra(o.chave, o.v) }))), r = await B.grava(L, meta.atual);
      if (r === 'chave') { await leMeta(); if (!aberta()) { V.emite('guarda:travada'); throw travada(); } continue; }
      if (r === 'ok') { mudou(ops.map(o => o.chave)); firma(); } return r;
    }
    throw erro('Não consegui gravar agora.', { dito: true });
  }
  const filas = new Map();                    // uma alteração por vez em cada registro, dentro desta aba; entre abas, vale o `rev`
  function altera(c, f) {
    const vai = async () => { for (let i = 0; i < 80; i++) { const a = await le(c), n = await f(a ? a.v : undefined); if (!n) return a && a.v; if (await grava([{ chave: c, v: n.v, rev: a ? a.rev : '' }, ...(n.mais || [])]) === 'ok') return n.v; await espera(Math.random() * 6 * (i + 1)); } throw erro('Outra aba está gravando sem parar. Tente de novo.', { dito: true }); };
    const p = (filas.get(c) || Promise.resolve()).catch(() => {}).then(vai), fim = () => { if (filas.get(c) === p) filas.delete(c); }; filas.set(c, p); p.then(fim, fim); return p;
  }
  async function faixa(pre) {
    await pronta(); const o = new Map(), L = await B.faixa(pre);
    for (let i = 0; i < L.length; i += 400) (await Promise.all(L.slice(i, i + 400).map(async ([c, r]) => { try { return [c, await decifra(c, r)]; } catch (e) { if (e.travada) throw e; return null; } }))).forEach(x => x && o.set(...x));
    if (anon) for (const [c, v] of anon) if (c.startsWith(pre)) o.set(c, copia(v));
    return [...o].sort((a, b) => a[0] < b[0] ? -1 : 1);
  }
  async function nomes(pre) { await pronta(); const s = new Set(await B.chaves(pre)); if (anon) for (const c of anon.keys()) if (c.startsWith(pre)) s.add(c); return [...s].sort(); }
  const nome = c => { if (typeof c !== 'string' || !c || c.length > 300) throw erro('nome de registro inválido'); return c; };
  G.pega = async (c, padrao = null) => { const r = await le(nome(c)); return r && r.v !== undefined && r.v !== null ? r.v : padrao; };
  G.poe = async (c, v) => { await grava([{ chave: nome(c), v: v === undefined ? null : v }]); return v; };
  G.tira = async c => { await grava([{ chave: nome(c), v: undefined }]); };
  G.muda = async (c, f, padrao = null) => altera(nome(c), async v => ({ v: await f(v ?? padrao) }));                                        // ler, mudar e gravar sem perder o que outra aba gravou
  G.chaves = (pre = '') => nomes(pre);
  let recarga = Promise.resolve();
  function mudou(cs, soAqui) { if (!soAqui) conta({ t: 'mudou', cs: cs.length > 500 ? null : cs }); avisaMudou(cs); }
  function avisaMudou(cs) { if (!cs || cs.some(c => /^(?:fatos|regras|projetos)\/[^a]/.test(c))) recarga = recarga.then(recarrega); V.emite('guarda:mudou', cs); }
  /* pedido para o navegador não apagar sozinho, feito quando há algo gravado */
  let firmou = false; const armazem = () => (R.navigator && R.navigator.storage) || null;
  function firma() { if (firmou || !persistente) return; firmou = true; const s = armazem(); if (s && s.persist) s.persisted().then(p => p || s.persist()).catch(() => {}).then(() => G.espaco()).then(e => { if (e && e.pct > 80) V.emite('guarda:espaco', e); }).catch(() => {}); }
  G.espaco = async () => { const s = armazem(); if (!s || !s.estimate || !persistente) return { usado: null, total: null, pct: 0, firme: false, persistente }; const e = await s.estimate(); return { usado: e.usage || 0, total: e.quota || 0, pct: e.quota ? 100 * e.usage / e.quota : 0, firme: s.persisted ? await s.persisted() : false, persistente }; };
  Object.defineProperty(G, 'anonimo', { get: () => !!anon }); Object.defineProperty(G, 'avariados', { get: () => avariados });
  G.modoAnonimo = async liga => { await pronto; if (!!liga === !!anon) return !!anon; anon = liga ? new Map() : null; conversas.atual = null; await recarrega(); V.emite('guarda:anonimo', !!anon); return !!anon; };

  /* ---- 5. conversas: cada mensagem é um registro, então duas abas nunca apagam a fala uma da outra ---- */
  const cc = id => 'conversas/c:' + id, cm = (id, m = '') => 'conversas/m:' + id + ':' + m, cb = (id, b = '') => 'conversas/b:' + id + ':' + b, dePara = c => c.slice(12).split(':');
  const sumiu = () => erro('Essa conversa foi apagada.', { apagada: true }), CAMPOS = ['texto', 'fala', 'hud', 'passos', 'fontes', 'quadro', 'sugestoes', 'links', 'origem', 'certeza', 'assunto', 'naoSei', 'habilidade', 'ms', 'nota'], refs = new WeakMap();
  function guardaAnexos(L, id, mais) {        // os bytes vão num registro à parte; na mensagem fica só a referência
    return (Array.isArray(L) ? L : []).filter(Boolean).map(a => {
      const tam = a.tam ?? (a.blob ? a.blob.size : String(a.texto || '').length), nomeA = String(a.nome || 'arquivo'), tipo = String(a.tipo || ''), ja = refs.get(a); if (a.ref || ja && ja.id === id) return { nome: nomeA, tipo, tam, ref: a.ref || ja.ref };
      const ref = novoId(); refs.set(a, { id, ref }); if (a.blob || a.texto || a.tabela) mais.push({ chave: cb(id, ref), v: { nome: nomeA, tipo, blob: a.blob, texto: a.texto, tabela: a.tabela, paginas: a.paginas } }); return { nome: nomeA, tipo, tam, ref }; });
  }
  function limpaMsg(m, id, mais) {
    const o = { de: m.de === 'eu' ? 'eu' : 'vamia', texto: String(m.texto ?? (m.r && m.r.texto) ?? ''), q: m.q ?? Date.now() };
    if (m.anexos && m.anexos.length) o.anexos = guardaAnexos(m.anexos, id, mais);
    if (m.r) { o.r = {}; for (const k of CAMPOS) if (m.r[k] !== undefined) o.r[k] = m.r[k]; if (m.r.anexos && m.r.anexos.length) o.r.anexos = guardaAnexos(m.r.anexos, id, mais); }
    return o;
  }
  const vistos = new Map(), cara = m => { const f = L => (L || []).map(a => a.nome), s = JSON.stringify([m.de, m.texto, f(m.anexos), m.r && CAMPOS.map(k => k === 'quadro' && m.r.quadro ? [m.r.quadro.tipo, m.r.quadro.titulo, String(m.r.quadro.conteudo).length] : k === 'assunto' ? 0 : m.r[k]), m.r && f(m.r.anexos)]); let h = 5381; for (let i = 0; i < s.length; i++) h = Math.imul(h, 33) ^ s.charCodeAt(i); return s.length + ':' + h; };
  const conversas = G.conversas = {
    atual: null,
    async cria({ titulo = '', projeto = projetos.atual, recebida } = {}) { await pronta(); const id = novoId(), q = Date.now(), h = { id, titulo: corta(titulo, 80), criada: q, mudou: q, ultimo: 0, fixa: false, projeto: projeto || null, n: 0, previa: '' }; if (recebida) h.recebida = true; if (anon) h.anonima = true; await grava([{ chave: cc(id), v: h }]); conversas.atual = id; return h; },
    async lista({ projeto, limite } = {}) { let L = (await faixa(cc(''))).map(x => x[1]); if (projeto !== undefined) L = L.filter(h => h.projeto === projeto); return L.sort((a, b) => (b.fixa - a.fixa) || (b.mudou - a.mudou)).slice(0, limite || Infinity).map(h => ({ ...h, titulo: h.titulo || 'Conversa sem título' })); },
    async pega(id, { anexos = true } = {}) {
      const r = await le(cc(id)); if (!r) return null; const h = r.v, ms = (await faixa(cm(id))).map(([c, m]) => ({ id: dePara(c)[1], ...m }));
      if (anexos) { const b = new Map((await faixa(cb(id))).map(([c, v]) => [dePara(c)[1], v])), f = a => { const x = b.get(a.ref); return x ? { ...a, ...x } : { ...a, falta: true }; }; for (const m of ms) { if (m.anexos) m.anexos = m.anexos.map(f); if (m.r && m.r.anexos) m.r.anexos = m.r.anexos.map(f); } }
      for (const m of ms) vistos.set(m.id, cara(m)); return { ...h, titulo: h.titulo || 'Conversa sem título', mensagens: ms };
    },
    async abre(id) { const c = await conversas.pega(id); if (c) conversas.atual = id; return c; },
    /* grava uma ou várias mensagens novas no fim. Cada uma ganha `id` */
    async adiciona(id, msgs) {
      const L = (Array.isArray(msgs) ? msgs : [msgs]).filter(m => m && (m.de || m.texto)); if (!L.length) return []; let ids;
      await altera(cc(id), h => {
        if (!h) throw sumiu(); const mais = []; let t = Math.max(Date.now(), (h.ultimo || 0) + 1), titulo = h.titulo, previa = h.previa; ids = [];
        for (const m of L) { const mid = (t++).toString(36).padStart(9, '0') + novoId().slice(-3), v = limpaMsg(m, id, mais); ids.push(mid); mais.push({ chave: cm(id, mid), v }); if (v.de === 'eu' && !titulo && v.texto.trim()) titulo = corta(v.texto.replace(/^\s*(?:vamia|vamtech)[,:!\s]+/i, ''), 48); previa = corta(v.texto, 90); }
        return { v: { ...h, titulo, previa, ultimo: t - 1, mudou: Date.now(), n: h.n + L.length }, mais };
      });
      L.forEach((m, i) => { m.id = ids[i]; vistos.set(m.id, cara(m)); }); return ids;
    },
    /* recebe a conversa inteira como está na tela e grava só o que é novo ou mudou. Não apaga o que veio de outra aba */
    async salva(id, msgs) { const novas = msgs.filter(m => m && !m.id), mud = msgs.filter(m => m && m.id && vistos.get(m.id) !== cara(m)); for (const m of mud) await conversas.troca(id, m.id, m); if (novas.length) await conversas.adiciona(id, novas); return { novas: novas.length, mudadas: mud.length }; },
    async troca(id, mid, m) { await altera(cc(id), h => { if (!h) throw sumiu(); const mais = [], v = limpaMsg(m, id, mais); mais.push({ chave: cm(id, mid), v }); return { v: { ...h, mudou: Date.now() }, mais }; }); vistos.set(mid, cara(m)); achados.delete(cm(id, mid)); },
    async tira(id, mid) { const r = await le(cm(id, mid)); if (!r) return false; const bs = [...(r.v.anexos || []), ...((r.v.r && r.v.r.anexos) || [])].map(a => ({ chave: cb(id, a.ref), v: undefined })); await altera(cc(id), h => { if (!h) throw sumiu(); return { v: { ...h, n: Math.max(0, h.n - 1), mudou: Date.now() }, mais: [{ chave: cm(id, mid), v: undefined }, ...bs] }; }); return true; },
    muda: (id, o) => altera(cc(id), h => { if (!h) throw sumiu(); return { v: { ...h, ...o } }; }),
    renomeia: async (id, t) => { t = corta(t, 80); if (!t) throw erro('Faltou o nome.', { dito: true }); return conversas.muda(id, { titulo: t }); },
    fixa: (id, sim = true) => conversas.muda(id, { fixa: !!sim }), move: (id, projeto) => conversas.muda(id, { projeto: projeto || null }),
    async apaga(id) { const ks = [cc(id), ...await nomes(cm(id)), ...await nomes(cb(id))]; await grava(ks.map(chave => ({ chave, v: undefined }))); ks.forEach(k => achados.delete(k)); if (conversas.atual === id) conversas.atual = null; },
    async apagaTudo() { const L = await conversas.lista(); for (const h of L) await conversas.apaga(h.id); return L.length; },
    /* procura em todas as conversas, sem ligar para acento: frase exata, depois todas as palavras, depois plural e parecidas.
       -> [{ conversa: { id, titulo }, mensagem, indice, de, q, trecho, ini, fim (no trecho), pos (no texto) }] */
    async busca(texto, { limite = 20, projeto } = {}) {
      const q = norm(texto || '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200); if (!q) return [];
      const ps = [...new Set(q.split(' '))].filter(w => w.length > 1 && !VAZIAS.has(w)), pal = ps.length ? ps : q.split(' '), rs = pal.map(raiz), H = new Map((await conversas.lista({ projeto })).map(h => [h.id, h])), o = [], vez = new Map();
      await indexa(); const nota = n => q.includes(' ') && comeco(n, q) >= 0 ? [3, q] : pal.every(w => comeco(n, w) >= 0) ? [2, pal[0]] : rs.every(w => comeco(n, w) >= 0) ? [1, rs[0]] : null;
      const poe = (h, r, txt, x) => { const [ini, fim] = lugar(txt, r[1]), a = ini <= 50 ? 0 : txt.lastIndexOf(' ', ini - 40) + 1 || ini - 50, i0 = Math.max(a, ini - 80), b = Math.min(txt.length, fim + 70), pre = i0 ? '…' : ''; o.push({ conversa: { id: h.id, titulo: h.titulo }, trecho: pre + txt.slice(i0, b) + (b < txt.length ? '…' : ''), ini: ini - i0 + pre.length, fim: fim - i0 + pre.length, pos: ini, nota: r[0], ...x }); };
      for (const [c, m] of [...achados].sort((x, y) => x[0] < y[0] ? -1 : 1)) { const [id, mid] = dePara(c), h = H.get(id); if (!h) continue; const i = vez.get(id) || 0; vez.set(id, i + 1); const r = nota(m.n); if (r) poe(h, r, m.t, { mensagem: mid, indice: i, de: m.de, q: m.q }); }
      const tem = new Set(o.map(x => x.conversa.id)); for (const h of H.values()) { const r = !tem.has(h.id) && nota(norm(h.titulo)); if (r) poe(h, r, h.titulo, { mensagem: null, indice: -1, de: null, q: h.mudou }); }
      return o.sort((a, b) => (b.nota - a.nota) || (+new Date(b.q) - +new Date(a.q))).slice(0, limite);
    },
  };
  const VAZIAS = new Set('a o as os um uma de do da dos das em no na nos nas que e com por pra para sobre eu me meu minha voce gente ao aos quando foi'.split(' '));
  const raiz = w => w.length > 4 ? w.replace(/(oes|aes|ais|eis|ao|ns|es|s|m)$/, '') : w, comeco = (n, w) => { for (let i = -1; (i = n.indexOf(w, i + 1)) >= 0;) if (!i || !/[a-z0-9]/.test(n[i - 1])) return i; return -1; };
  function lugar(t, w) { let n = ''; const de = []; for (let i = 0; i < t.length; i++) { const x = norm(t[i]); for (let k = 0; k < x.length; k++) de.push(i); n += x; } const i = comeco(n, w); if (i < 0) return [0, 0]; let f = i + w.length; while (f < n.length && /[a-z0-9]/.test(n[f])) f++; return [de[i], (de[f - 1] ?? t.length - 1) + 1]; }
  const achados = new Map();                  // texto das mensagens já abertas, para a segunda busca ser imediata
  async function indexa() {
    const ks = await nomes(cm('').slice(0, 12)), tem = new Set(ks), faltam = ks.filter(k => !achados.has(k)), poe = (c, m) => { const t = String(m.texto).normalize('NFC'); achados.set(c, { t, n: norm(t), de: m.de, q: m.q }); };
    if (faltam.length > 60) for (const [c, m] of await faixa('conversas/m:')) poe(c, m); else for (const c of faltam) { const r = await le(c).catch(e => { if (e.travada) throw e; return null; }); if (r) poe(c, r.v); }
    for (const c of [...achados.keys()]) if (!tem.has(c)) achados.delete(c);
  }

  /* ---- 6. projetos ---- */
  let cacheP = []; const cp = id => 'projetos/p:' + id, ca = (id, a = '') => 'projetos/a:' + id + ':' + a;
  const projetos = G.projetos = {
    atual: null,
    async cria({ nome = '', instrucoes = '' } = {}) { nome = corta(nome, 60); if (!nome) throw erro('O projeto precisa de um nome.', { dito: true }); if ((await projetos.lista()).some(p => norm(p.nome) === norm(nome))) throw erro('Já existe um projeto chamado ' + nome + '.', { existe: true }); const p = { id: novoId(), nome, instrucoes: String(instrucoes).slice(0, 8000), arquivos: [], criado: Date.now(), mudou: Date.now() }; await grava([{ chave: cp(p.id), v: p }]); await recarga; return p; },
    lista: async () => (await faixa(cp(''))).map(x => x[1]).sort((a, b) => b.mudou - a.mudou), pega: async id => { const r = await le(cp(id)); return r ? r.v : null; },
    async acha(n) { const q = norm(n).trim(), L = await projetos.lista(); return L.find(p => norm(p.nome) === q) || L.find(p => norm(p.nome).includes(q) || q.includes(norm(p.nome))) || null; },
    muda: async (id, o) => { const v = await altera(cp(id), p => { if (!p) throw erro('Esse projeto foi apagado.', { apagada: true }); return { v: { ...p, ...(typeof o === 'function' ? o(p) : o), mudou: Date.now() } }; }); await recarga; return v; },
    renomeia: async (id, n) => { n = corta(n, 60); if (!n) throw erro('Faltou o nome.', { dito: true }); return projetos.muda(id, { nome: n }); }, instrui: (id, t) => projetos.muda(id, { instrucoes: String(t || '').slice(0, 8000) }),
    async anexa(id, a) {
      const A = V.usa('arquivos'), x = { nome: corta(a.nome || 'arquivo', 120), tipo: a.tipo || (a.blob && a.blob.type) || '', blob: a.blob, texto: a.texto, tabela: a.tabela, paginas: a.paginas };
      if (x.texto === undefined && x.tabela === undefined && A && A.le && x.blob) try { const l = await A.le(x) || x; x.texto = l.texto ?? x.texto; x.tabela = l.tabela ?? x.tabela; } catch (e) {}
      const aid = novoId(); await grava([{ chave: ca(id, aid), v: x }]);
      try { await projetos.muda(id, p => ({ arquivos: [...p.arquivos, { id: aid, nome: x.nome, tipo: x.tipo, tam: x.blob ? x.blob.size : String(x.texto || '').length }] })); } catch (e) { await G.tira(ca(id, aid)); throw e; } return aid;
    },
    arquivo: async (id, aid) => { const r = await le(ca(id, aid)); return r ? r.v : null; }, tiraArquivo: async (id, aid) => { await projetos.muda(id, p => ({ arquivos: p.arquivos.filter(a => a.id !== aid) })); await G.tira(ca(id, aid)); },
    conversas: id => conversas.lista({ projeto: id }),
    async entra(id) { if (id && !(await projetos.pega(id))) throw erro('Esse projeto não existe mais.', { dito: true }); await grava([{ chave: 'projetos/dentro', v: { projeto: id || null } }]); await recarga; V.emite('guarda:projeto', projetos.atual); }, sai: () => projetos.entra(null),
    async apaga(id, { conversas: junto = false } = {}) { for (const h of await projetos.conversas(id)) await (junto ? conversas.apaga(h.id) : conversas.move(h.id, null)); const ks = [cp(id), ...await nomes(ca(id))], era = projetos.atual === id; await grava(ks.map(chave => ({ chave, v: undefined }))); await recarga; if (era) await projetos.sai(); },
  };

  /* ---- 7. fatos: o que a pessoa pediu para lembrar ---- */
  let cacheF = [], cofreLigado = false; const cf = id => 'fatos/f:' + id, NOTA = 'Sobre mim: ';
  const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const NUM = { primeiro: 1, um: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, novecentos: 900 };
  const porExtenso = s => { let t = 0; for (const w of s.split(/ (?:e )?/)) if (w === 'mil') t = (t || 1) * 1000; else if (NUM[w]) t += NUM[w]; else return NaN; return t; }, nu = s => /^\d+$/.test(s) ? +s : porExtenso(s);
  function dataDe(n) {                        // "3 de maio de 2009", "três do cinco", "03/05/2009" -> { d, m, a? }
    const N = '((?:\\d{1,2}|(?:vinte|trinta)(?: e [a-z]+)?|[a-z]+))', AN = '(?: (?:de |do )?(\\d{4}|(?:dois )?mil(?: (?:e )?(?:' + Object.keys(NUM).join('|') + '))*))?'; let x = n.match(new RegExp('\\b' + N + ' de (' + MESES.join('|') + ')\\b' + AN)), d, m, a;
    if (x) { d = nu(x[1]); m = MESES.indexOf(x[2]) + 1; a = x[3] && nu(x[3]); } else if (x = n.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}|\d{2}))?\b/)) { d = +x[1]; m = +x[2]; a = x[3] && +x[3]; if (a < 100) a += a > new Date().getFullYear() % 100 ? 1900 : 2000; }
    else if (x = n.match(new RegExp('\\b' + N + ' do ([a-z]+|\\d{1,2})\\b' + AN))) { d = nu(x[1]); m = nu(x[2]); a = x[3] && nu(x[3]); }
    if (!(d >= 1 && m >= 1 && m <= 12) || d > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]) return null; return a >= 1000 && a <= 2200 ? { d, m, a } : { d, m };
  }
  const ate = ({ d, m }) => { const h = new Date(); h.setHours(0, 0, 0, 0); for (let a = h.getFullYear(); ; a++) { const x = new Date(a, m - 1, d); if (x >= h && x.getMonth() === m - 1) return { dias: Math.round((x - h) / 864e5), ano: a }; } };
  const quantoFalta = dt => { const { dias, ano } = ate(dt); return (dias === 0 ? ' É hoje! Parabéns!' : dias === 1 ? ' É amanhã!' : ' Faltam ' + dias + ' dias.') + (dt.a && ano > dt.a ? ' Serão ' + (ano - dt.a) + ' anos.' : ''); };
  function chaveDe(n) {                       // o que só pode ter um valor é trocado, não repetido
    let m; if (/^(?:o )?meu aniversario\b/.test(n) || /^(?:eu )?nasci (?:em|no dia|dia)\b/.test(n) && dataDe(n)) return 'aniversario';
    if (/^(?:o )?meu nome (?:e|eh)\b|^(?:eu )?me chamo\b/.test(n)) return 'nome'; if (/^(?:eu )?(?:moro|vivo) (?:em|no|na)\b|^(?:o )?meu endereco\b/.test(n)) return 'mora'; if (/^(?:eu )?trabalho\b/.test(n)) return 'trabalho'; if (/^(?:eu )?tenho \S+(?: e \S+)? anos$|^(?:a )?minha idade\b/.test(n)) return 'idade';
    if (m = n.match(/^(?:o |a )?(?:meu|minha) (.{2,40}?) (?:se chama|favorit[oa] (?:e|eh)|preferid[oa] (?:e|eh))\b/)) return 'x:' + m[1]; if (m = n.match(/^(?:o )?aniversario (d[aoe] .{2,40}?) (?:e|eh)\b/)) return 'niver:' + m[1];
    if (m = n.match(/^(?:o |a )?(?:meu|minha) (telefone|celular|e-?mail|signo|time|altura|peso|placa|tipo sanguineo|convenio|plano de saude|tamanho de \w+|numero de \w+) (?:e|eh)\b/)) return 'x:' + m[1]; return null;
  }
  const VERBO = { sou: 'é', tenho: 'tem', gosto: 'gosta', moro: 'mora', vivo: 'vive', trabalho: 'trabalha', estudo: 'estuda', estou: 'está', faco: 'faz', nasci: 'nasceu', adoro: 'adora', amo: 'ama', odeio: 'odeia', detesto: 'detesta', prefiro: 'prefere', posso: 'pode', uso: 'usa', tomo: 'toma', quero: 'quer', vou: 'vai', fui: 'foi', chamo: 'chama', jogo: 'joga', toco: 'toca', torco: 'torce', como: 'come', bebo: 'bebe', falo: 'fala', acordo: 'acorda', durmo: 'dorme', corro: 'corre', treino: 'treina', sei: 'sabe', fico: 'fica', preciso: 'precisa', comecei: 'começou', comprei: 'comprou' };
  function paraVoce(t) {                      // "eu sou alérgico" -> "você é alérgico" (aproximado: só os verbos mais comuns)
    const P = { eu: 'você', meu: 'seu', minha: 'sua', meus: 'seus', minhas: 'suas', mim: 'você', comigo: 'com você' }; let antes = '^';
    return t.split(' ').map(w => { const m = w.match(/^([^\p{L}]*)([\p{L}-]*)(.*)$/u), n = norm(m[2]); let r = m[2];
      if (P[n]) r = P[n]; else if (n === 'me' && /^(\^|eu|nao|e|que)$/.test(antes)) r = 'se'; else if (VERBO[n] && (/^(eu|nao|me|\^|tambem|ja|so|sempre|nunca|mas)$/.test(antes) || antes === 'e' && n !== 'como')) r = VERBO[n]; antes = m[3] ? (/,/.test(m[3]) ? 'mas' : '.') : n || antes; return m[1] + r + m[3]; }).join(' ');
  }
  const ponto = s => /[.!?…]$/.test(s) ? s : s + '.', doVoce = f => { const s = paraVoce(f.texto), a = norm(f.texto).split(' ')[0]; return ponto(VERBO[a] || a === 'me' || a === 'nao' ? 'Você ' + s.charAt(0).toLowerCase() + s.slice(1) : maiuscula(s)); };
  const SIN = { aniversario: ['nasc'], nasci: ['aniversario'], alergia: ['alergic'], alergico: ['alergi'], alergica: ['alergi'], moro: ['mora', 'vivo', 'endereco'], endereco: ['moro'], nome: ['chamo', 'chama'], chamo: ['nome'], idade: ['anos'], anos: ['idade'], trabalho: ['trabalh', 'profissao'], profissao: ['trabalho'], preferida: ['favorit'], preferido: ['favorit'], favorita: ['preferid'], favorito: ['preferid'], celular: ['telefone'], telefone: ['celular'], chama: ['nome'] };
  const SOLTAS = new Set('qual quais quando onde como quem quanto quantos quantas que sou eh fica faco tenho lembra lembrar sabe sabia disse contei falei dia data mesmo hoje agora vamia vamtech faltam falta ate seu sua se favor ta esta oi ei diz fala conta esquece esqueca apaga tira remove isso'.split(' '));
  const fatos = G.fatos = {
    lista: async () => (await faixa(cf(''))).map(x => x[1]).sort((a, b) => a.q - b.q), get cache() { return copia(cacheF); },
    async poe(texto, o = {}) {                // -> { fato, antes (o que foi trocado), repetido }
      texto = String(texto || '').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, ''); if (!texto) throw erro('Faltou o que lembrar.', { dito: true }); if (texto.length > 1000) throw erro('Isso é grande demais para um fato. Guarde num projeto.', { dito: true });
      const n = norm(texto).replace(/[^a-z0-9/.@ -]/g, ' ').replace(/\s+/g, ' ').trim(), L = await fatos.lista(), igual = L.find(f => f.n === n); if (igual) return { fato: igual, repetido: true };
      const chave = o.chave === undefined ? chaveDe(n) : o.chave, antes = chave ? L.find(f => f.chave === chave) : null, f = { id: antes ? antes.id : novoId(), texto, n, chave, q: Date.now(), origem: o.origem || 'pessoa' }, dt = dataDe(n); if (dt) f.data = dt;
      await grava([{ chave: cf(f.id), v: f }]); await recarga; if (cofreLigado && !anon) { if (antes) tiraNota(antes); poeNota(f); } return { fato: f, antes };
    },
    async tira(id) { const r = await le(cf(id)); if (!r) return false; await G.tira(cf(id)); await recarga; tiraNota(r.v); return true; },
    async limpa() { const L = await fatos.lista(); if (L.length) await grava(L.map(f => ({ chave: cf(f.id), v: undefined }))); await recarga; L.forEach(tiraNota); return L.length; },
    /* acha fatos pela pergunta: todas as palavras com conteúdo têm de aparecer no fato (ou um sinônimo) */
    acha(pergunta, L = cacheF) {
      const ps = norm(pergunta).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !SOLTAS.has(w) && !VAZIAS.has(w)); if (!ps.length) return [];
      const tem = (f, w) => comeco(f.n, raiz(w)) >= 0 || (SIN[w] || []).some(s => comeco(f.n, s) >= 0); return L.filter(f => ps.every(w => tem(f, w))).sort((a, b) => (b.chave ? 1 : 0) - (a.chave ? 1 : 0) || a.n.length - b.n.length);
    },
    /* cofre do Obsidian: escolha da pessoa, porque lá o texto fica aberto (sem cifra) */
    get noCofre() { return cofreLigado; },
    async usaCofre(liga) { if (!R.MEMORIA) throw erro('A memória do óculos não está disponível aqui.', { dito: true }); await G.poe('regras/cofre', !!liga); await recarga; const L = await fatos.lista(); L.forEach(liga ? poeNota : tiraNota); return { quantos: L.length, pasta: R.MEMORIA.ligado || null }; },
    async doCofre() { if (!cofreLigado || !R.MEMORIA || anon) return 0; let k = 0; const L = await fatos.lista(); for (const x of [...R.MEMORIA.M.notas]) if (x.t.startsWith(NOTA)) { const t = x.t.slice(NOTA.length).trim(); if (t && t.length <= 1000 && !L.some(f => limpaNota(f.texto) === t)) { const r = await fatos.poe(t, { origem: 'cofre' }).catch(() => null); if (r && !r.repetido) k++; } } return k; },
  };
  const limpaNota = s => String(s).replace(/[\r\n|]+/g, ' ').replace(/\[\[|\]\]/g, '').trim();
  const poeNota = f => { const M = R.MEMORIA; if (!M) return; const t = NOTA + limpaNota(f.texto); if (!M.M.notas.some(x => x.t === t)) M.poe('notas', { q: M.dia(new Date(f.q)) + ' ' + M.hm(new Date(f.q)), t }); }, tiraNota = f => { const M = R.MEMORIA; if (!M) return; const t = NOTA + limpaNota(f.texto); M.M.notas.filter(x => x.t === t).forEach(x => M.tira('notas', x)); };

  /* ---- 8. regras: como ela deve responder. ctx.regras = { nome, tamanho: 'curta'|'longa', tom: 'formal'|'informal', passos, emoji, idioma, livres: [texto] } ---- */
  let cacheR = {};
  const IDI = { ingles: 'inglês', espanhol: 'espanhol', frances: 'francês', italiano: 'italiano', alemao: 'alemão' }, DIZ = { nome: v => 'chamar você de ' + v, tamanho: v => v === 'curta' ? 'responder curto' : 'responder com detalhes', tom: v => 'falar de um jeito ' + v, passos: v => v ? 'sempre mostrar os passos' : 'não mostrar os passos', emoji: v => v ? 'poder usar emoji' : 'não usar emoji', idioma: v => 'responder em ' + v };
  const VERB = /\b(?:respond\w*|respostas?|fal[ea]r?|seja|sejam|escrev[ae]|us[ea]|prefiro|quero que)\b/;
  /* lê uma frase e diz o que ela muda (null = volta ao normal). `solta`: veio marcada como regra, então vale sem o "sempre" */
  function leRegra(n, o, solta) {
    const r = {}; let m; const fim = /(?: por favor| a partir de agora| de agora em diante| sempre| daqui pra frente)+$/;
    if (/\b(?:para|pare|deixa|deixe) de me chamar\b|\bnao me cham[ea] (?:mais )?de\b/.test(n)) r.nome = null;
    else if (m = /\bme cham(?:e|a|ar|em) de ([^,.;!?]{1,60})/d.exec(n)) { let t = o.slice(...m.indices[1]); const k = m[1].search(/ (?:e|mas) (?:responda|responde|fale|fala|sempre|nao|use|usa|seja|mostre|mostra)\b/); if (k >= 0) t = t.slice(0, k); t = t.slice(0, norm(t).replace(fim, '').length).trim(); if (t && !/^(novo|volta|manha|tarde|noite|madrugada|dentro)\b/.test(norm(t)) && t.split(' ').length <= 5) r.nome = maiuscula(t); }
    if (VERB.test(n)) { if (/\b(?:curt[oa]s?|breves?|diret[oa]s?(?: ao ponto)?|resumid[oa]s?|poucas palavras|objetiv[oa]s?)\b/.test(n)) r.tamanho = 'curta'; else if (/\b(?:long[oa]s?|detalhad[oa]s?|complet[oa]s?|(?:mais|com) detalhes)\b/.test(n)) r.tamanho = 'longa'; else if (/\b(?:respostas?|responda|responde) (?:de |no )?(?:tamanho|jeito) normal\b/.test(n)) r.tamanho = null; }
    if (VERB.test(n) || /\blinguagem\b|\btom\b/.test(n)) { if (/\b(?:informal|informalmente|descontraid[oa]|casual|com girias)\b/.test(n)) r.tom = 'informal'; else if (/\b(?:formal|formalmente)\b/.test(n)) r.tom = 'formal'; else if (/\b(?:fale|fala|falar) (?:de (?:um )?jeito )?normal(?:mente)?\b/.test(n)) r.tom = null; }
    if (/\b(?:nao|sem|para de|pare de)\b.{0,20}\b(?:passos|passo a passo)\b/.test(n)) r.passos = false; else if (/\b(?:passos|passo a passo|como chegou)\b/.test(n) && (solta || /\bsempre\b/.test(n))) r.passos = true;
    if (/\b(?:nao us|sem |para de us|pare de us|nao (?:quero|coloc|ponh))\w*.{0,12}\bemojis?\b/.test(n)) r.emoji = false; else if (/\b(?:pode usar|use|usa|quero) (?:\w+ )?emojis?\b/.test(n)) r.emoji = true;
    if (m = n.match(/\b(?:responda|responde|fale|fala|falar|responder) (?:comigo )?(?:sempre )?(?:so |apenas )?em (ingles|espanhol|frances|italiano|alemao|portugues)\b(?! (?:o|a|que|como|esse|essa|este|isso)\b)/)) r.idioma = IDI[m[1]] || null;
    return r;
  }
  const semNulo = n => { for (const k in n) if (n[k] === null || n[k] === undefined || Array.isArray(n[k]) && !n[k].length) delete n[k]; return n; };
  const regras = G.regras = {
    le: () => copia(cacheR), leRegra, diz: r => Object.entries(r).filter(([k, v]) => DIZ[k] && v !== null && v !== undefined).map(([k, v]) => DIZ[k](v)),
    async muda(o) { const v = await altera('regras/r', a => ({ v: semNulo({ ...(a || {}), ...o }) })); await recarga; return v; },
    async livre(t) { const v = await altera('regras/r', a => ({ v: { ...(a || {}), livres: [...((a || {}).livres || []).filter(x => norm(x) !== norm(t)), corta(t, 300)].slice(-30) } })); await recarga; return v; }, limpa: async () => { await G.tira('regras/r'); await recarga; },
    /* o que vale agora: regras da pessoa, com as instruções do projeto por cima */
    vale(projeto) { const r = copia(cacheR), p = projeto && projeto.instrucoes; if (p) { for (const l of String(p).normalize('NFC').split(/[\n.;]+/)) if (l.trim()) Object.assign(r, leRegra(norm(l), l, true)); r.livres = [...(r.livres || []), p]; } return semNulo(r); },
  };
  V.porteiro((p, ctx) => {                    // põe regras e projeto no contexto de todo pedido
    if (!ctx) return null; const id = typeof ctx.projeto === 'string' ? ctx.projeto : projetos.atual; if (!ctx.projeto || typeof ctx.projeto === 'string') ctx.projeto = copia(cacheP.find(x => x.id === id) || null);
    ctx.regras = { ...regras.vale(ctx.projeto), ...(ctx.regras || {}) }; if (anon) ctx.anonimo = true; return null;
  });
  V.aoFim((r, p, ctx) => { if (!ctx || !ctx.regras || ctx.regras.emoji !== false) return r; const s = t => typeof t === 'string' ? t.replace(/ ?(?![©®™])[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}][\u200d\ufe0f\u{1F3FB}-\u{1F3FF}\p{Extended_Pictographic}]*/gu, '') : t; return { ...r, texto: s(r.texto), fala: s(r.fala) }; });

  async function recarrega() {                // o que precisa responder na hora fica também na memória
    if (!aberta()) { cacheF = []; cacheR = {}; cacheP = []; projetos.atual = null; cofreLigado = false; return; }
    try {
      const so = async c => { const r = anon && anon.has(c) ? { v: anon.get(c) } : await B.le(c).then(async r => r && { v: await decifra(c, r) }); return r ? r.v : null; }, varios = async pre => { const o = new Map(); for (const [c, r] of await B.faixa(pre)) try { o.set(c, await decifra(c, r)); } catch (e) { if (e.travada) throw e; } if (anon) for (const [c, v] of anon) if (c.startsWith(pre)) o.set(c, v); return [...o.values()]; };
      const [F, r, P, a, co] = await Promise.all([varios('fatos/f:'), so('regras/r'), varios('projetos/p:'), so('projetos/dentro'), so('regras/cofre')]);
      cacheF = F.sort((x, y) => x.q - y.q); cacheR = r || {}; cacheP = P; projetos.atual = a && P.some(p => p.id === a.projeto) ? a.projeto : null; cofreLigado = !!co;
    } catch (e) { if (!e.travada) console.error(e); }
  }

  /* ---- 9. link: a conversa vai dentro do próprio endereço, depois do #, que o navegador não envia a servidor nenhum ---- */
  const fluxo = async (u, T, max) => { const l = new Blob([u]).stream().pipeThrough(T).getReader(), p = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) return junta(p); n += value.length; if (max && n > max) { l.cancel().catch(() => {}); throw erro('Conteúdo grande demais.', { grande: true }); } p.push(value); } };
  const aperta = u => fluxo(u, new CompressionStream('deflate-raw')), estica = (u, max) => fluxo(u, new DecompressionStream('deflate-raw'), max), semHttps = () => erro('Este navegador não permite usar senha aqui (precisa de https).', { dito: true });
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const RUIM = 'Link estragado ou incompleto.', paraUrl = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), daUrl = s => { try { return deB64(s.replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { throw erro(RUIM, { dito: true }); } };
  async function fechaCom(senha, u) { serve(senha); if (!sub) throw semHttps(); const sal = rnd(16), iv = rnd(12); return junta([sal, iv, new Uint8Array(await sub.encrypt({ name: 'AES-GCM', iv }, await daSenha(senha, sal, ITER), u))]); }
  async function abreCom(senha, u) { if (!senha) throw erro('Isto está protegido por senha.', { precisaSenha: true }); if (!sub) throw semHttps(); try { return new Uint8Array(await sub.decrypt({ name: 'AES-GCM', iv: u.subarray(16, 28) }, await daSenha(senha, u.subarray(0, 16), ITER), u.subarray(28))); } catch (e) { throw erro('Senha errada, ou arquivo estragado.', { precisaSenha: true, senhaErrada: true }); } }
  const soWeb = u => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } }, soTexto = (t, n) => typeof t === 'string' ? t.slice(0, n) : '';
  const anexosDe = m => [...(m.anexos || []), ...((m.r && m.r.anexos) || [])];
  const links = G.links = {
    LIMITE: 8000,
    async cria(c, { senha, base, limite = links.LIMITE } = {}) {      // c: id ou conversa -> { url, tamanho } ou, se não couber, { arquivo, tamanho }
      if (typeof c !== 'object') c = await conversas.pega(c, { anexos: false }); if (!c) throw sumiu(); if (!c.mensagens.length) throw erro('Essa conversa está vazia.', { dito: true });
      const m = c.mensagens.map(x => { const an = anexosDe(x), fs = ((x.r && x.r.fontes) || []).map(f => [corta(f.titulo, 80), soWeb(f.url)]).filter(f => f[1]).slice(0, 8), l = [x.de === 'eu' ? 0 : 1, x.texto + (an.length ? '\n[anexo não incluído: ' + an.map(a => a.nome).join(', ') + ']' : ''), Math.round(+new Date(x.q) / 1000) || 0]; if (fs.length) l.push(fs); return l; });
      let u = await aperta(te.encode(JSON.stringify({ v: 1, t: c.titulo || '', m }))); if (senha) u = await fechaCom(senha, u); const corpo = (senha ? '1s.' : '1z.') + paraUrl(u);
      const url = (base || (R.location ? R.location.href.split(/[?#]/)[0] : '')) + '#vamia=' + corpo, o = { tamanho: url.length, comSenha: !!senha, mensagens: m.length, anexos: c.mensagens.some(x => anexosDe(x).length) };
      return url.length <= limite ? { ...o, url } : { ...o, arquivo: { nome: arqNome(c.titulo || 'conversa') + '.vamia.txt', tipo: 'text/plain', blob: new Blob(['VAMIA-CONVERSA:' + corpo], { type: 'text/plain' }) } };
    },
    ehLink: t => /#vamia=1[zs]\.[\w-]/.test(String(t)),
    /* o que chega é só texto: campos conferidos um a um, sem botões, sem sugestões, sem HTML, sem comando */
    async le(t, { senha } = {}) {
      const x = String(t).trim().match(/(?:#vamia=|^VAMIA-CONVERSA:)1([zs])\.([\w-]+)/); if (!x) throw erro('Isso não é um link de conversa da VAMIA.', { dito: true }); if (x[2].length > 12e6) throw erro('Conteúdo grande demais.', { grande: true });
      let u = daUrl(x[2]), j; if (x[1] === 's') u = await abreCom(senha, u); try { j = JSON.parse(td.decode(await estica(u, 8e6))); } catch (e) { throw e.grande ? e : erro(RUIM, { dito: true }); }
      if (!j || j.v !== 1 || !Array.isArray(j.m)) throw erro('Link estragado ou de outra versão.', { dito: true });
      const ms = j.m.slice(0, 3000).filter(Array.isArray).map(m => { const o = { de: m[0] === 0 ? 'eu' : 'vamia', texto: soTexto(m[1], 100000), q: +m[2] > 0 && m[2] < 1e11 ? m[2] * 1000 : Date.now() }, fs = (Array.isArray(m[3]) ? m[3] : []).filter(Array.isArray).slice(0, 8).map(f => ({ titulo: soTexto(f[0], 80), url: soWeb(f[1]) })).filter(f => f.url); if (fs.length) o.r = { texto: o.texto, fontes: fs, origem: 'arquivo' }; return o; });
      if (!ms.length) throw erro(RUIM, { dito: true }); return { titulo: corta(soTexto(j.t, 200), 80) || 'Conversa recebida', recebida: true, mensagens: ms };
    },
    async guarda(c) { const antes = conversas.atual, h = await conversas.cria({ titulo: c.titulo, projeto: null, recebida: true }); conversas.atual = antes; await conversas.adiciona(h.id, c.mensagens.map(m => ({ de: m.de, texto: m.texto, q: m.q, r: m.r }))); return h.id; },
  };

  /* ---- 10. cópia de tudo: zip (dados.json + textos legíveis) ou json, e a volta ---- */
  const arqNome = s => corta(String(s).replace(/[\\/:*?"<>|\u0000-\u001f.]+/g, ' '), 60).replace(/…$/, '') || 'sem nome', diaIso = q => { const d = new Date(q); return isNaN(d) ? 'sem data' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = d => { let c = -1; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  async function fazZip(fs) {                 // fs: Map nome -> Uint8Array
    const L = [], X = []; let pos = 0; const n = (v, b) => Array.from({ length: b }, (_, i) => Math.floor(v / 2 ** (8 * i)) & 255), a = new Date(), hora = a.getHours() << 11 | a.getMinutes() << 5, dia = (a.getFullYear() - 1980) << 9 | (a.getMonth() + 1) << 5 | a.getDate();
    for (const [p, d] of fs) { const nm = te.encode(p); let z = d, met = 0; if (d.length > 200) { const y = await aperta(d); if (y.length < d.length) { z = y; met = 8; } } const h = [...n(20, 2), ...n(2048, 2), ...n(met, 2), ...n(hora, 2), ...n(dia, 2), ...n(crc(d), 4), ...n(z.length, 4), ...n(d.length, 4), ...n(nm.length, 2), 0, 0]; L.push(new Uint8Array([80, 75, 3, 4, ...h]), nm, z); X.push(new Uint8Array([80, 75, 1, 2, 20, 0, ...h, ...n(0, 10), ...n(pos, 4)]), nm); pos += 30 + nm.length + z.length; }
    if (fs.size > 65000) throw erro('São arquivos demais para um zip. Peça a cópia em JSON.', { dito: true }); const t = X.reduce((s, x) => s + x.length, 0); return junta([...L, ...X, new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, ...n(fs.size, 2), ...n(fs.size, 2), ...n(t, 4), ...n(pos, 4), 0, 0])]);
  }
  function abreZip(u) {                       // -> função que lê um arquivo pelo nome
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength), ruim = () => erro('Esse zip está estragado ou não é da VAMIA.', { dito: true }), T = new Map(); let f = u.length - 22; while (f > 0 && f > u.length - 66000 && v.getUint32(f, true) !== 0x06054b50) f--; if (f < 0 || v.getUint32(f, true) !== 0x06054b50) throw ruim();
    let p = v.getUint32(f + 16, true), resta = 1.5e9; const q = v.getUint16(f + 10, true); try { for (let i = 0; i < q; i++) { if (v.getUint32(p, true) !== 0x02014b50) throw ruim(); const nl = v.getUint16(p + 28, true); T.set(td.decode(u.subarray(p + 46, p + 46 + nl)), { met: v.getUint16(p + 10, true), z: v.getUint32(p + 20, true), t: v.getUint32(p + 24, true), pos: v.getUint32(p + 42, true) }); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); } } catch (e) { throw ruim(); }
    return async nome => { const e = T.get(nome); if (!e) return null; if ((resta -= e.t) < 0) throw erro('Conteúdo grande demais.', { grande: true }); const i = e.pos + 30 + v.getUint16(e.pos + 26, true) + v.getUint16(e.pos + 28, true), d = u.subarray(i, i + e.z); if (e.met !== 0 && e.met !== 8) throw ruim(); return e.met ? estica(d, e.t + 1) : d.slice(); };
  }
  const mdMsg = m => '**' + (m.de === 'eu' ? 'Você' : 'VAMIA') + '**' + (m.q ? ' · ' + new Date(m.q).toLocaleString('pt-BR') : '') + '\n\n' + m.texto + ((m.r && m.r.fontes) || []).map(f => '\n- Fonte: [' + String(f.titulo).replace(/[[\]]/g, '') + '](' + f.url + ')').join('') + anexosDe(m).map(a => '\n- Anexo: ' + a.nome).join('');
  G.markdown = c => '# ' + (c.titulo || 'Conversa') + '\n\n' + c.mensagens.map(mdMsg).join('\n\n---\n\n') + '\n';
  const RESERVA = 'VAMIA-COPIA1', OCULOS = ['notas', 'contatos', 'lugares', 'aprendi'], FICA = new Set(['projetos/dentro', 'regras/cofre']);
  const dados = G.dados = {
    /* sempre o que está gravado; o modo anônimo não entra. -> { nome, tipo, blob } */
    async exporta({ formato = 'zip', senha } = {}) {
      if (senha) serve(senha); await pronta(); const regs = []; for (const [c, r] of await B.faixa('')) try { regs.push([c, await decifra(c, r)]); } catch (e) { if (e.travada) throw e; }
      const o = { formato: 'vamia', versao: ESQUEMA, criado: new Date().toISOString(), registros: {}, oculos: {} }, bins = []; if (R.MEMORIA) for (const k of OCULOS) o.oculos[k] = copia(R.MEMORIA.M[k] || []);
      for (const [c, v] of regs) { const d = desmonta(v), i = bins.length; for (const b of d.bins) bins.push(await bytesDe(b)); o.registros[c] = { i, v: d.j }; }
      let u, nome = 'VAMIA_' + diaIso(Date.now()), tipo;
      if (formato === 'json') { o.bytes = bins.map(b64); u = te.encode(JSON.stringify(o)); nome += '.json'; tipo = 'application/json'; }
      else {
        const F = new Map([['dados.json', te.encode(JSON.stringify(o))]]), usa = (p, x) => { let q = p, i = 2; while (F.has(q)) q = p.replace(/(\.\w+)?$/, ' ' + i++ + '$1'); F.set(q, typeof x === 'string' ? te.encode(x) : x); }, T = new Map(regs), de = pre => regs.filter(([c]) => c.startsWith(pre)).map(x => x[1]), P = de('projetos/p:'), M = new Map(); bins.forEach((b, i) => F.set('bytes/' + i, b));
        for (const [c, m] of regs) if (c.startsWith('conversas/m:')) { const id = dePara(c)[0]; M.has(id) ? M.get(id).push(m) : M.set(id, [m]); }
        usa('LEIA-ME.md', '# Seus dados da VAMIA\n\nCópia feita em ' + new Date().toLocaleString('pt-BR') + '.\n\n- `conversas/`, `projetos/`, `sobre-mim.md`, `regras.md` e `oculos.md`: para você ler (abre no Obsidian).\n- `dados.json` e `bytes/`: para a VAMIA trazer tudo de volta. Diga "importar meus dados".\n\nGuarde em lugar seguro. A gravação da sua voz e os ajustes do óculos não entram na cópia.\n');
        for (const h of de('conversas/c:')) { const p = P.find(p => p.id === h.projeto); usa((p ? 'projetos/' + arqNome(p.nome) + '/' : '') + 'conversas/' + diaIso(h.criada) + ' ' + arqNome(h.titulo || 'Conversa') + '.md', G.markdown({ ...h, mensagens: M.get(h.id) || [] })); }
        for (const p of P) { if (p.instrucoes) usa('projetos/' + arqNome(p.nome) + '/instruções.md', p.instrucoes + '\n'); for (const a of p.arquivos) { const x = T.get(ca(p.id, a.id)); if (x) usa('projetos/' + arqNome(p.nome) + '/arquivos/' + String(a.nome).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/^\.+/, '_'), x.blob ? await bytesDe(x.blob) : x.texto || ''); } }
        const r = T.get('regras/r') || {}, lista = (t, L, nada) => '# ' + t + '\n\n' + (L.map(x => '- ' + x).join('\n') || nada) + '\n'; usa('sobre-mim.md', lista('O que a VAMIA lembra', de('fatos/f:').map(f => f.texto + ' (' + data(f.q) + ')'), 'Nada ainda.')); usa('regras.md', lista('Regras', [...regras.diz(r).map(maiuscula), ...(r.livres || [])], 'Nenhuma.'));
        if (R.MEMORIA) usa('oculos.md', lista('Notas do óculos', o.oculos.notas.map(x => x.q + ' ' + x.t), 'Nenhuma.') + '\n' + lista('Contatos', o.oculos.contatos.map(x => x.n + ' | ' + x.f), 'Nenhum.') + '\n' + lista('Lugares', o.oculos.lugares.map(x => x.n + ' | ' + x.lat + ', ' + x.lon), 'Nenhum.'));
        u = await fazZip(F); nome += '.zip'; tipo = 'application/zip';
      }
      if (senha) { u = junta([te.encode(RESERVA), await fechaCom(senha, u)]); nome += '.vamia'; tipo = 'application/octet-stream'; } return { nome, tipo, blob: new Blob([u], { type: tipo }), registros: regs.length };
    },
    /* só acrescenta: o que já existe aqui fica, a não ser que `substitui` */
    async importa(arq, { senha, substitui = false } = {}) {
      await pronta(); if (anon) throw erro('Saia do modo anônimo para importar.', { dito: true }); const b = arq && arq.blob ? arq.blob : arq; if (!b || !b.arrayBuffer) throw erro('Faltou o arquivo.', { dito: true }); if (b.size > 1.5e9) throw erro('Conteúdo grande demais.', { grande: true });
      let u = new Uint8Array(await b.arrayBuffer()), j, bin; const ini = td.decode(u.subarray(0, 15)), r = { novos: 0, iguais: 0, conversas: 0, fatos: 0, projetos: 0, oculos: 0, recusados: 0 }, NAO = 'Esse arquivo não é uma cópia da VAMIA, ou está estragado.';
      if (ini === 'VAMIA-CONVERSA:') { await links.guarda(await links.le(td.decode(u), { senha })); return { ...r, novos: 1, conversas: 1 }; } if (ini.startsWith(RESERVA)) u = await abreCom(senha, u.subarray(RESERVA.length));
      try { if (u[0] === 80 && u[1] === 75) { const z = abreZip(u), t = await z('dados.json'); if (!t) throw 0; j = JSON.parse(td.decode(t)); bin = i => z('bytes/' + i); } else { j = JSON.parse(td.decode(u)); const L = Array.isArray(j.bytes) ? j.bytes : []; bin = async i => typeof L[i] === 'string' ? deB64(L[i]) : null; } } catch (e) { throw e && e.grande ? e : erro(NAO, { dito: true }); }
      if (!j || j.formato !== 'vamia' || !j.registros || typeof j.registros !== 'object') throw erro(NAO, { dito: true }); if (j.versao > ESQUEMA) throw erro('Essa cópia é de uma versão mais nova da VAMIA. Atualize o app primeiro.', { dito: true });
      const ja = new Set(await B.chaves('')), textos = new Set(cacheF.map(f => f.n)), unicos = new Set(cacheF.map(f => f.chave).filter(Boolean)), tocou = new Set(); let ops = []; const despeja = async () => { if (ops.length) await grava(ops); ops = []; };
      for (const [c, e] of Object.entries(j.registros)) {
        if (!e || typeof e !== 'object' || !c || c.length > 300 || !formaOk(c, e.v)) { r.recusados++; continue; } if (FICA.has(c)) continue; if (ja.has(c) && !substitui) { r.iguais++; continue; }
        if (c.startsWith('fatos/f:') && !substitui) { if (textos.has(e.v.n) || unicos.has(e.v.chave)) { r.iguais++; continue; } textos.add(e.v.n); }
        const ns = [], cata = x => { if (x && typeof x === 'object') { if ((x.$ === 'blob' || x.$ === 'bytes') && Number.isInteger(x.n)) ns.push(x.n); Object.values(x).forEach(cata); } }; cata(e.v); const bs = new Map(); for (const n of ns) bs.set(n, await bin((+e.i || 0) + n));
        ops.push({ chave: c, v: remonta(e.v, n => bs.get(n)) }); r.novos++; for (const [pre, k] of [['conversas/c:', 'conversas'], ['fatos/f:', 'fatos'], ['projetos/p:', 'projetos']]) if (c.startsWith(pre)) r[k]++; if (c.startsWith('conversas/m:')) { tocou.add(dePara(c)[0]); achados.delete(c); } if (ops.length >= 200) await despeja();
      }
      await despeja(); for (const id of tocou) { const n = (await B.chaves(cm(id))).length; await altera(cc(id), h => ({ v: h ? { ...h, n } : { id, titulo: 'Conversa recuperada', criada: Date.now(), mudou: Date.now(), ultimo: 0, fixa: false, projeto: null, n, previa: '' } })); }
      if (R.MEMORIA && j.oculos) for (const k of OCULOS) for (const x of Array.isArray(j.oculos[k]) ? j.oculos[k] : []) if (oculosOk(k, x) && !R.MEMORIA.M[k].some(y => k === 'notas' ? y.q + y.t === x.q + x.t : k === 'aprendi' ? y.f === x.f : norm(y.n) === norm(x.n))) { R.MEMORIA.poe(k, copia(x)); r.oculos++; }
      await recarrega(); V.emite('guarda:mudou', null); return r;
    },
    async apagaTudo() { await pronto; await B.limpa(); K.clear(); achados.clear(); vistos.clear(); anon = null; conversas.atual = null; await leMeta(); await recarrega(); conta({ t: 'zerou' }); V.emite('guarda:mudou', null); V.emite('guarda:nova'); return true; },
  };
  const ehT = x => typeof x === 'string';
  function formaOk(c, v) {                    // o arquivo pode ter sido mexido: cada registro meu precisa ter a forma certa
    if (FICA.has(c) || !/^(?:conversas|projetos|fatos|regras)\//.test(c)) return true; if (!v || typeof v !== 'object' || Array.isArray(v)) return false; if (c === 'regras/r') return (!v.nome || ehT(v.nome)) && (!v.livres || Array.isArray(v.livres) && v.livres.every(ehT));
    const m = c.match(/^(conversas\/[cmb]|projetos\/[pa]|fatos\/f):([\w-]{1,60})(?::([\w-]{1,60}))?$/); if (!m) return false; const meu = v.id === m[2] && !m[3], L = x => x === undefined || Array.isArray(x);
    return m[1] === 'conversas/c' ? meu && ehT(v.titulo) && +v.mudou > 0 && +v.n >= 0 : m[1] === 'projetos/p' ? meu && ehT(v.nome) && ehT(v.instrucoes) && Array.isArray(v.arquivos) && v.arquivos.every(a => a && ehT(a.id) && ehT(a.nome)) : m[1] === 'fatos/f' ? meu && ehT(v.texto) && ehT(v.n) && v.texto.length <= 1000 : m[1] === 'conversas/m' ? !!m[3] && ehT(v.texto) && (v.de === 'eu' || v.de === 'vamia') && L(v.anexos) && (!v.r || typeof v.r === 'object' && L(v.r.anexos) && L(v.r.fontes)) : !!m[3];
  }
  const oculosOk = (k, x) => x && typeof x === 'object' && (k === 'notas' ? ehT(x.q) && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(x.q) && ehT(x.t) : k === 'contatos' ? ehT(x.n) && ehT(x.f) && /^[\d+]{3,20}$/.test(x.f) : k === 'lugares' ? ehT(x.n) && Number.isFinite(x.lat) && Number.isFinite(x.lon) && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180 && ehT(x.q ?? '') : ehT(x.f) && ehT(x.k) && /^\w{1,30}$/.test(x.k));

  /* ---- 11. caixas próprias (senha e conversa recebida): só textContent, nunca HTML. O app atrás continua vivo ---- */
  const el = (t, css, txt) => { const e = D.createElement(t); if (css) e.style.cssText = css; if (txt !== undefined) e.textContent = txt; return e; };
  const COR = { ink: 'color:var(--ink,#eef3f6);', soft: 'color:var(--soft,#9fabb5);', warn: 'color:var(--warn,#ffb454);', band: 'background:var(--band,#10141a);', lin: 'border:1px solid var(--line,#232a33);' }, BT = 'min-height:48px;padding:0 16px;border-radius:12px;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;flex:1;' + COR.lin, B1 = BT + 'background:var(--cyan,#22c7e8);color:#001318', B2 = BT + COR.band + COR.ink;
  function caixa(titulo) { const f = el('div', 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;padding:12px'), c = el('form', 'box-sizing:border-box;margin:0;width:100%;max-width:520px;max-height:88vh;overflow:auto;background:var(--bg,#07090c);border-radius:18px;padding:18px;display:grid;gap:12px;font:16px/1.5 Inter,system-ui,sans-serif;' + COR.ink + COR.lin); c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', titulo); c.autocomplete = 'off'; c.noValidate = true; f.className = 'guarda-caixa'; c.append(el('h2', 'margin:0;font-size:20px', titulo)); f.append(c); D.body.append(f); return { f, c }; }
  /* campos: [{ nome, rotulo, novo }]. confere(valores) devolve o texto do erro, ou nada se deu certo */
  G.pedeSenha = ({ titulo, aviso, campos, botao = 'Continuar', confere }) => new Promise(ok => {
    if (!D || !D.body) return ok(null); const volta = D.activeElement, { f, c } = caixa(titulo), In = {}, fim = v => { f.remove(); if (volta && volta.focus) volta.focus(); ok(v); }; if (aviso) c.append(el('p', 'margin:0;font-size:15px;' + COR.warn, aviso));
    for (const x of campos) { const l = el('label', 'display:grid;gap:4px;font-size:14px;' + COR.soft, x.rotulo), i = el('input', 'box-sizing:border-box;width:100%;min-height:48px;border-radius:12px;padding:0 12px;font-size:17px;' + COR.band + COR.ink + COR.lin); i.type = 'password'; i.name = x.nome; i.autocomplete = x.novo ? 'new-password' : 'current-password'; l.append(i); c.append(l); In[x.nome] = i; }
    const e = el('p', 'margin:0;min-height:1.5em;' + COR.warn, ''), l = el('div', 'display:flex;gap:8px'), no = el('button', B2, 'Cancelar'), sim = el('button', B1, botao); e.setAttribute('role', 'alert'); no.type = 'button'; no.onclick = () => fim(null); l.append(no, sim); c.append(e, l); c.onkeydown = k => { k.stopPropagation(); if (k.key === 'Escape') fim(null); };
    c.onsubmit = async k => { k.preventDefault(); if (sim.disabled) return; const v = Object.fromEntries(Object.entries(In).map(([n, i]) => [n, i.value])); sim.disabled = true; e.textContent = 'Um momento…'; let m; try { m = await confere(v); } catch (x) { m = x.message; } sim.disabled = false; if (m) e.textContent = m; else fim(v); }; Object.values(In)[0].focus();
  });
  const duas = v => v.nova !== v.outra ? 'As duas senhas não são iguais.' : null, CN = [{ nome: 'nova', rotulo: 'Senha nova (8 letras ou mais)', novo: 1 }, { nome: 'outra', rotulo: 'Repita a senha', novo: 1 }], pede = (o, f) => G.pedeSenha({ ...o, confere: f }).then(v => !!v);
  const telas = G.telas = {
    destrava: () => pede({ titulo: 'Abrir a guarda', campos: [{ nome: 'senha', rotulo: 'Senha' }], botao: 'Abrir' }, async v => await trava.abre(v.senha) ? null : 'Senha errada.'), cria: () => pede({ titulo: 'Criar senha', aviso: trava.AVISO, campos: CN, botao: 'Criar senha' }, async v => duas(v) || (await trava.poe(v.nova), null)),
    troca: () => pede({ titulo: 'Trocar a senha', aviso: trava.AVISO, campos: [{ nome: 'velha', rotulo: 'Senha atual' }, ...CN], botao: 'Trocar' }, async v => duas(v) || (await trava.troca(v.velha, v.nova) ? null : 'Senha atual errada.')), tira: () => pede({ titulo: 'Tirar a senha', aviso: 'Sem senha, quem abrir este navegador consegue ler as conversas.', campos: [{ nome: 'senha', rotulo: 'Senha atual' }], botao: 'Tirar' }, async v => await trava.tira(v.senha) ? null : 'Senha errada.'),
    nova: titulo => G.pedeSenha({ titulo, aviso: 'Quem for abrir vai precisar desta senha. Mande a senha por outro caminho. Se ela se perder, não abre mais.', campos: CN, confere: v => { const d = duas(v); if (d) return d; serve(v.nova); } }).then(v => v && v.nova),
    /* conversa que chegou por link: mostra antes de guardar. `guarda.aoLink = f(conversa)` troca esta caixa por outra */
    async recebida(t) {
      let c = null; const abre_ = async senha => { c = await links.le(t, { senha }); };
      try { await abre_(); } catch (e) { if (e.precisaSenha) { if (!await pede({ titulo: 'Conversa protegida', campos: [{ nome: 'senha', rotulo: 'Senha de quem mandou' }], botao: 'Abrir' }, v => abre_(v.senha))) return null; } else { if (D) { const { f, c: x } = caixa('Link recebido'); x.append(el('p', 'margin:0', e.message), el('button', B1, 'Fechar')); x.onsubmit = k => { k.preventDefault(); f.remove(); }; } return null; } }
      G.recebido = c; V.emite('guarda:link', c); if (G.aoLink) return G.aoLink(c); if (!D) return c;
      return new Promise(ok => {
        const { f, c: x } = caixa('Conversa recebida'), L = el('div', 'display:grid;gap:10px;max-height:48vh;overflow:auto'), l = el('div', 'display:flex;gap:8px'), no = el('button', B2, 'Fechar'), sim = el('button', B1, 'Guardar'), e = el('p', 'margin:0;' + COR.warn, ''), fim = () => { f.remove(); ok(c); };
        x.append(el('p', 'margin:0;font-weight:600;overflow-wrap:anywhere', c.titulo), el('p', 'margin:0;font-size:14px;' + COR.soft, 'Veio de outra pessoa, por um link. É só texto para ler: não há como garantir que esteja certo nem que não tenha sido mudado.' + (c.mensagens.length > 300 ? ' Mostrando as primeiras 300 mensagens.' : '')));
        for (const m of c.mensagens.slice(0, 300)) { const d = el('div', 'padding:10px 12px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;' + (m.de === 'eu' ? 'background:var(--deep,#03222b)' : COR.band)); d.append(el('b', 'display:block;font-size:13px;' + COR.soft, m.de === 'eu' ? 'Pessoa' : 'VAMIA'), D.createTextNode(m.texto)); L.append(d); }
        no.type = 'button'; no.onclick = fim; x.onkeydown = k => { if (k.key === 'Escape') fim(); }; l.append(no, sim); x.append(L, e, l); sim.focus();
        x.onsubmit = async k => { k.preventDefault(); if (sim.disabled) return; sim.disabled = true; try { const id = await links.guarda(c); fim(); V.emite('guarda:abre', { id }); } catch (y) { e.textContent = y.message; sim.disabled = false; } };
      });
    },
  };
  function chegouLink() { if (!links.ehLink(location.hash)) return; const h = location.hash; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} telas.recebida(h).catch(e => console.error(e)); }

  /* ---- 12. frases ---- */
  const lidas = new WeakMap();                // texto original e sem acento com as mesmas posições
  function P(p) {
    let x = lidas.get(p); if (x) return x; let o = String(p.texto || '').normalize('NFC').slice(0, 3000).replace(/\s+/g, ' ').trim(), n = norm(o); if (n.length !== o.length) o = n;
    const i = (n.match(/^(?:(?:ei|oi|ola|hey|ok) )?(?:vamia|vamtech)\b[,:!. ]*/) || [''])[0].length; o = o.slice(i); n = n.slice(i); const f = n.replace(/[\s,]*(?:por favor|por gentileza|pra mim|para mim)?[\s.!?]*$/, '').length;
    x = { perg: /\?/.test(o), o: o.slice(0, f), n: n.slice(0, f), longo: String(p.texto || '').length > 2900 }; lidas.set(p, x); return x;
  }
  const casa = (x, re) => { const m = new RegExp(re.source, 'd').exec(x.n); if (!m) return null; m.o = m.indices.map(i => i ? x.o.slice(i[0], i[1]).replace(/^["'“”\s:]+|["'“”\s,.;]+$/g, '') : undefined); return m; };
  const certeza = (c, o) => ({ certeza: c, ...o }), OK = (texto, o) => ({ texto, certeza: 1, ...o }), limpo = s => String(s).replace(/[\n`*|#]+/g, ' ');
  const presa = () => OK('Suas coisas estão travadas com senha.', { fala: 'Está travado. Digite a senha na tela.', hud: ['TRAVADO', 'USE SENHA'], acoes: [{ rotulo: 'Digitar a senha', faz: async () => await telas.destrava() ? OK('Aberto. Pode pedir de novo.') : undefined }] });
  const aviso = () => persistente ? '' : '\n\nEste navegador não deixou gravar: isso vale só enquanto a página estiver aberta.';
  const trata = f => async (p, d, ctx) => { try { await pronto; return await f(P(p), d, ctx || {}, p); } catch (e) { if (e.travada) return presa(); if (e.apagada || e.existe || e.cheio || e.fraca || e.novo || e.grande || e.dito) return OK(e.message); throw e; } };
  const nova = (id, nome, exemplos, entende, faz, prioridade = 5) => V.registra({ id: 'guarda-' + id, nome, exemplos, prioridade, entende: (p, ctx) => { if (!p || !p.norm && !(p.anexos || []).length) return null; return entende(P(p), ctx || {}, p); }, faz: trata(faz) });
  const SOS = /\b(?:socorro|emergencia|desmai\w*|(?:nao|sem) (?:consig\w+ |consegu\w+ )?respira\w*|passando mal|infart\w*|avc|ambulancia|samu|bombeiros?|ladrao|assalt\w*|incendio|pegando fogo|cheiro de gas|suicid\w*|me matar|sangra\w*|engasg\w*|falta de ar|inchad\w*|inchando|convuls\w*|morrendo|dor no peito)\b/;
  const daVez = ctx => (ctx.conversa && (ctx.conversa.id || ctx.conversa)) || conversas.atual, semConversa = () => OK('Esta conversa ainda não foi guardada. Mande uma mensagem primeiro.'), quer = async t => !!await V.confirma(t);
  const abre = (id, mensagem) => { V.emite('guarda:abre', { id, mensagem }); };

  const FAL = '(?:falei|falamos|falou|conversei|conversamos|conversou|comentei|comentamos|comentou|perguntei|perguntou|pedi|disse|mencionei|discuti|discutimos|citei)', EU = '(?:eu |a gente |nos |voce |vc )?', DE = '(?:(?:de|sobre|do|da|dos|das|no|na|em|com) )?(?:(?:o|a|os|as) )?';
  nova('busca', 'Procurar nas conversas', ['procura nas conversas quando falei de viagem', 'quando foi que eu falei de bicicleta?'], x => {
    let m = casa(x, /^(?:(?:voce )?(?:pode|consegue) )?(?:me )?(?:procur|busc|ach|encontr|pesquis|localiz)\w* (?:\w+ ){0,3}?(?:conversas?|historico|mensagens|chats?) (.+)$/), certo = .95;
    if (m) { const k = m[1].match(new RegExp('^(?:(?:anteriores|antigas|passadas|quando|onde|que|em|por|pela|pelo|palavra|sobre|de|do|da|eu|a gente|nos|voce|vc) )*(?:' + FAL + ' )?' + DE)); if (k && k[0].length < m[1].length) m.o[1] = m.o[1].slice(k[0].length); }
    else if (!(m = casa(x, new RegExp('^(?:(?:em )?qual (?:foi )?(?:a )?conversa|em que conversa|quando|que dia) (?:foi )?(?:em )?(?:que )?' + EU + FAL + ' ' + DE + '(.+)$'))) && !(m = casa(x, new RegExp('^o que (?:foi que )?(?:eu|a gente|nos) (?:ja )?' + FAL + ' (?:de|sobre|do|da|dos|das) (.+)$')))) { m = casa(x, /^(?:procur|busc|pesquis)\w* (?:por )?(.+) (?:nas|em|na|no) (?:minhas |todas as )?(?:conversas?|historico|mensagens)(?: antigas| anteriores)?$/); certo = .93; }
    return m && m.o[1] && !/^(?:hoje|ontem|isso|mim)$/.test(norm(m.o[1])) ? certeza(certo, { q: m.o[1] }) : null;
  }, async (x, d) => {
    const L = await conversas.busca(d.q, { limite: 8 }); if (!L.length) return OK('Procurei em todas as conversas guardadas e não achei "' + corta(limpo(d.q), 60) + '".', { fala: 'Não achei nada sobre isso nas conversas.', hud: ['NAO ACHEI'] }); const a = L[0];
    return OK('Achei ' + plural(L.length, 'trecho') + (L.length === 8 ? ' (os 8 melhores)' : '') + ' sobre **' + corta(limpo(d.q), 60) + '**' + (a.nota === 1 ? ' (palavras parecidas)' : '') + ':\n\n' + L.map(r => '- **' + corta(limpo(r.conversa.titulo), 50) + '**, ' + data(r.q) + (r.de ? r.de === 'eu' ? ', você' : ', VAMIA' : '') + ': ' + limpo(r.trecho)).join('\n'), { fala: 'Foi em ' + new Date(a.q).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) + ', na conversa ' + corta(a.conversa.titulo, 40) + '.', hud: [data(a.q).slice(0, 5), ...hud(a.conversa.titulo)].slice(0, 4), achados: L, acoes: [...new Map(L.map(r => [r.conversa.id, r])).values()].slice(0, 4).map(r => ({ rotulo: 'Abrir: ' + corta(r.conversa.titulo, 28), faz: async () => abre(r.conversa.id, r.mensagem) })) });
  }, 9);

  nova('conversas', 'Suas conversas', ['minhas conversas', 'renomeia essa conversa para Viagem', 'fixa essa conversa', 'apaga essa conversa'], x => {
    const n = x.n, E = '(?:essa|esta|a|nossa|essa nossa) (?:conversa|chat)(?: atual| aqui)?', T = (v, c = '') => new RegExp('^(?:' + v + ') ' + E + c + '$').test(n); let m;
    if (/^(?:(?:me )?(?:lista|liste|mostra|mostre|ve|ver|abre|abrir|quais sao|cade) )?(?:as |todas as )?(?:minhas|nossas) (?:ultimas )?conversas(?: antigas| salvas| guardadas)?$|^(?:ver|mostra|mostrar|abre|abrir) (?:o )?(?:meu )?historico(?: de conversas)?$/.test(n)) return certeza(.92, { o: 'lista' });
    if (/^(?:(?:comec|inici|abr|cri|faz)\w* )?(?:uma |um )?(?:nova conversa|conversa nova|novo chat)$/.test(n)) return certeza(.95, { o: 'nova' });
    if (m = casa(x, new RegExp('^(?:renomei\\w*|(?:mud|troc)\\w* o (?:nome|titulo) d|coloca\\w* o (?:nome|titulo) n|chama\\w*) ?' + E + ' (?:para|pra|de|como|por) (.+)$'))) return certeza(.95, { o: 'nome', t: m.o[1] });
    if (T('fix\\w+|favorit\\w+|prend\\w+')) return certeza(.95, { o: 'fixa', v: true }); if (T('desafix\\w+|desfix\\w+|solt\\w+|para de fixar')) return certeza(.95, { o: 'fixa', v: false });
    if (T('apag\\w+|exclu\\w+|delet\\w+|remov\\w+')) return certeza(.95, { o: 'apaga' }); if (/^(?:apag|exclu|delet|limp)\w+ (?:todas )?(?:as |o )?(?:minhas |meu |nossas )?(?:todas as )?(?:conversas|historico)(?: todas| todo| inteiro| de conversas)?$/.test(n)) return certeza(.95, { o: 'apagatudo' });
    if (m = casa(x, /^(?:abr\w+|volt\w+ (?:para|pra)|vai (?:para|pra)|continu\w+) (?:a |aquela |na )?conversa (?:sobre|de|do|da|em que falamos de|chamada) (.+)$/)) return certeza(.92, { o: 'abre', t: m.o[1] }); return null;
  }, async (x, d, ctx) => {
    if (d.o === 'nova') { conversas.atual = null; V.emite('guarda:nova'); return OK('Conversa nova. O que você quer saber?'); } const L = /lista|abre|tudo/.test(d.o) ? await conversas.lista() : null;
    if (d.o === 'lista') return L.length ? OK('Você tem ' + plural(L.length, 'conversa guardada', 'conversas guardadas') + '.' + (L.length > 12 ? ' As 12 primeiras:' : '') + '\n\n' + L.slice(0, 12).map(h => '- ' + (h.fixa ? '(fixada) ' : '') + '**' + corta(limpo(h.titulo), 60) + '**, ' + data(h.mudou) + ', ' + plural(h.n, 'mensagem', 'mensagens')).join('\n'), { fala: 'Você tem ' + plural(L.length, 'conversa') + '. A primeira é ' + corta(L[0].titulo, 40) + '.', hud: [plural(L.length, 'CONVERSA').slice(0, 10)], acoes: L.slice(0, 5).map(h => ({ rotulo: 'Abrir: ' + corta(h.titulo, 28), faz: async () => abre(h.id) })) }) : OK('Ainda não há conversas guardadas.', { hud: ['NENHUMA'] });
    if (d.o === 'abre') { const t = norm(d.t), h = L.find(h => norm(h.titulo).includes(t)), id = h ? h.id : ((await conversas.busca(d.t, { limite: 1 }))[0] || { conversa: {} }).conversa.id; if (!id) return OK('Não achei nenhuma conversa sobre "' + corta(limpo(d.t), 60) + '".'); const c = await conversas.abre(id); abre(id); return OK('Abri a conversa **' + corta(limpo(c.titulo), 60) + '**, de ' + data(c.mudou) + '.'); }
    if (d.o === 'apagatudo') { if (!L.length) return OK('Não há conversas guardadas.'); if (!await quer('Apagar ' + plural(L.length, 'conversa') + '? Não dá para desfazer.')) return OK('Não apaguei nada.'); const n = await conversas.apagaTudo(); V.emite('guarda:nova'); return OK('Pronto, apaguei ' + plural(n, 'conversa') + '. O que eu lembro sobre você continua: para apagar também, diga "esquece tudo sobre mim".'); }
    const id = daVez(ctx), r = id && await le(cc(id)), h = r && r.v; if (!h) return semConversa(); const t = corta(limpo(h.titulo || 'Conversa sem título'), 60);
    if (d.o === 'nome') { await conversas.renomeia(id, d.t); return OK('Agora esta conversa se chama **' + corta(limpo(d.t), 80) + '**.'); }
    if (d.o === 'fixa') { await conversas.fixa(id, d.v); return OK(d.v ? 'Fixei esta conversa no começo da lista.' : 'Tirei esta conversa do começo da lista.'); }
    if (!await quer('Apagar a conversa "' + t + '"? Não dá para desfazer.')) return OK('Não apaguei.'); await conversas.apaga(id); V.emite('guarda:nova'); return OK('Apaguei a conversa **' + t + '**.');
  });

  nova('projetos', 'Projetos', ['começa um projeto chamado Feira de Ciências', 'meus projetos', 'instruções do projeto: responda curto'], x => {
    const n = x.n; let m; if (!/\bprojetos?\b/.test(n)) return null;
    if (/^(?:comec|cri|inici|faz)\w* (?:um )?(?:novo )?projeto(?: novo)?$/.test(n)) return certeza(.9, { o: 'cria', t: '' });
    if (m = casa(x, /^(?:eu quero |quero |vamos |pode )?(?:comec|cri|inici|abr|faz|faca|mont)\w* (?:um |o |meu )?(?:novo projeto|projeto novo|projeto) (?:(?:chamado|chamada|com o nome(?: de)?|de nome|sobre|do|da|de|para|pra) )?(.+)$/)) return certeza(/chamad|nome/.test(n) ? .96 : .9, { o: /^(?:eu quero |quero |vamos |pode )?abr/.test(n) && !/\bnovo\b|\bum projeto\b/.test(n) ? 'entra' : 'cria', t: m.o[1] });
    if (/^(?:(?:me )?(?:lista|liste|mostra|mostre|quais sao|ver|abre) )?(?:os )?(?:meus|todos os) projetos$/.test(n)) return certeza(.93, { o: 'lista' }); if (/^(?:sai\w*|fech\w+|deix\w+) (?:do|o|desse|deste|esse|este) projeto(?: atual)?$/.test(n)) return certeza(.95, { o: 'sai' });
    if (m = casa(x, /^(?:entr\w+ (?:no|em)|vai (?:para|pra) o|volt\w+ (?:para|pra) o|volt\w+ ao|us\w+ o|mud\w+ (?:para|pra) o) projeto (?:chamado |de |do |da )?(.+)$/)) return certeza(.94, { o: 'entra', t: m.o[1] });
    if (m = casa(x, /^(?:(?:as )?(?:instrucoes|instrucao|regras?) (?:do|desse|deste|para o|para este|para esse) projeto(?: e| sao| eh)?|(?:nesse|neste) projeto,?)[: ]+(.+)$/)) return certeza(/^n/.test(n) ? .8 : .96, { o: 'instrui', t: m.o[1] });
    if (m = casa(x, /^(?:renomei\w*|mud\w+ o nome d)(?:o|esse|este)? ?(?:o )?projeto (?:para|pra|de) (.+)$/)) return certeza(.94, { o: 'nome', t: m.o[1] });
    if (/^(?:guard|coloc|anex|adicion|poe|bot|salv|junt)\w* (?:(?:esse|este|esses|estes|o|os) )?(?:arquivos?|anexos?|documentos?|isso|pdf|foto|imagem|planilha) (?:no|nesse|neste|em um|ao) projeto(?: atual)?$/.test(n)) return certeza(.95, { o: 'anexa' }); if (/^(?:coloc|poe|mov|guard|bot)\w* (?:essa|esta) conversa (?:no|nesse|neste|para o|pro) projeto(?: atual)?$/.test(n)) return certeza(.95, { o: 'move' });
    if (m = casa(x, /^(?:apag\w+|exclu\w+|delet\w+|remov\w+) (?:o |esse |este )?projeto(?: atual)?(?: (?:chamado )?(.+))?$/)) return certeza(.94, { o: 'apaga', t: m.o[1] || '' }); if (/^(?:em )?(?:qual|que) projeto (?:eu )?(?:estou|e esse|estamos)$|^(?:o que tem n|como esta |fala d|mostra )(?:o |este |esse )?projeto(?: atual)?$/.test(n)) return certeza(.9, { o: 'mostra' }); return null;
  }, async (x, d, ctx, p) => {
    if (d.o === 'cria') { if (!d.t) return OK('Qual vai ser o nome do projeto? Diga: "começa um projeto chamado...".'); const q = await projetos.cria({ nome: maiuscula(d.t) }); await projetos.entra(q.id); for (const a of p.anexos || []) await projetos.anexa(q.id, a); V.emite('guarda:nova'); return OK('Projeto **' + limpo(q.nome) + '** criado, e já estamos nele. As próximas conversas ficam aqui.\n\nVocê pode dizer "instruções do projeto: ..." ou anexar um arquivo e pedir "guarda esse arquivo no projeto".' + aviso(), { fala: 'Projeto ' + q.nome + ' criado.', hud: ['PROJETO', ...hud(q.nome)].slice(0, 4) }); }
    if (d.o === 'lista') { const L = await projetos.lista(), H = await conversas.lista(); return L.length ? OK(plural(L.length, 'projeto') + ':\n\n' + L.map(q => '- **' + limpo(q.nome) + '**' + (q.id === projetos.atual ? ' (aberto)' : '') + ', ' + plural(H.filter(h => h.projeto === q.id).length, 'conversa') + ', ' + plural(q.arquivos.length, 'arquivo')).join('\n'), { fala: 'Você tem ' + plural(L.length, 'projeto') + ': ' + L.slice(0, 4).map(q => q.nome).join(', ') + '.' }) : OK('Você ainda não tem projetos. Diga: "começa um projeto chamado...".'); }
    if (d.o === 'sai') { if (!projetos.atual) return OK('Não há projeto aberto.'); await projetos.sai(); V.emite('guarda:nova'); return OK('Saí do projeto.'); }
    const porNome = d.t && /entra|apaga/.test(d.o), alvo = porNome ? await projetos.acha(d.t) : projetos.atual && await projetos.pega(projetos.atual); if (!alvo) return OK(porNome ? 'Não achei um projeto chamado "' + corta(limpo(d.t), 60) + '".' : 'Nenhum projeto está aberto. Diga: "entra no projeto..." ou "começa um projeto chamado...".'); const N = '**' + limpo(alvo.nome) + '**';
    if (d.o === 'entra') { await projetos.entra(alvo.id); V.emite('guarda:nova'); return OK('Estamos no projeto ' + N + '.' + (alvo.instrucoes ? ' Instruções: ' + corta(alvo.instrucoes, 200) : '')); }
    if (d.o === 'instrui') { await projetos.instrui(alvo.id, d.t); const e = regras.diz(leRegra(norm(d.t), d.t, true)); return OK('Guardei as instruções do projeto ' + N + '.' + (e.length ? ' Entendi: ' + e.join(', ') + '.' : ' Não reconheci nelas uma regra que eu saiba seguir sozinha (nome, tamanho, tom, passos, idioma, emoji); ficam anotadas e podem não ter efeito.')); }
    if (d.o === 'nome') { await projetos.renomeia(alvo.id, d.t); return OK('O projeto agora se chama **' + corta(limpo(d.t), 60) + '**.'); }
    if (d.o === 'anexa') { const A = p.anexos && p.anexos.length ? p.anexos : ((ctx.mensagens || []).slice().reverse().find(m => m.anexos && m.anexos.length) || {}).anexos || []; if (!A.length) return OK('Não vi nenhum arquivo. Anexe e peça de novo.'); for (const a of A) await projetos.anexa(alvo.id, a); return OK('Guardei ' + plural(A.length, 'arquivo') + ' no projeto ' + N + ': ' + A.map(a => limpo(a.nome)).join(', ') + '.'); }
    if (d.o === 'move') { const id = daVez(ctx); if (!id || !await le(cc(id))) return semConversa(); await conversas.move(id, alvo.id); return OK('Esta conversa agora está no projeto ' + N + '.'); }
    if (d.o === 'apaga') { if (!await quer('Apagar o projeto "' + alvo.nome + '" e ' + plural(alvo.arquivos.length, 'arquivo') + '? As conversas dele continuam, fora do projeto.')) return OK('Não apaguei.'); await projetos.apaga(alvo.id); return OK('Apaguei o projeto ' + N + '. As conversas dele continuam guardadas.'); }
    const cs = await projetos.conversas(alvo.id); return OK('Projeto ' + N + ': ' + plural(cs.length, 'conversa') + ', ' + plural(alvo.arquivos.length, 'arquivo') + (alvo.arquivos.length ? ' (' + alvo.arquivos.map(a => limpo(a.nome)).join(', ') + ')' : '') + '.' + (alvo.instrucoes ? '\n\nInstruções: ' + corta(alvo.instrucoes, 400) : ''));
  });

  const PERG = /^(?:e )?(?:qual|quais|quando|onde|como|quem|quanto|quantos|quantas|que |o que|voce (?:sabe|lembra)|(?:voce )?se lembra|(?:lembra|sabe) (?:qual|quando|onde|como|quem|o que))\b/, SEGREDO = /\b(?:senhas?|cvv|cvc|pin|codigo de seguranca|numero do (?:meu )?cartao)\b/;
  const AFIRMA = /^(?:(?:o )?meu aniversario (?:e|eh|cai)\b|(?:o )?meu nome (?:e|eh)\b|(?:eu )?me chamo\b|(?:o |a )?(?:meu|minha) .{2,40}(?:favorit|preferid)[oa] (?:e|eh)\b|(?:o |a )?(?:meu|minha) [a-z ]{2,30} se chama\b|(?:o )?aniversario d[aoe] (?:meu|minha) [a-z ]{2,30} (?:e|eh)\b|(?:eu )?sou (?:alergic|intolerante|diabetic|vegetarian|vegan|celiac|hipertens|canhot|daltonic|asmatic)|(?:eu )?tenho (?:alergia|intolerancia|diabetes|asma|pressao alta|rinite)\b|(?:eu )?(?:moro|nasci) (?:em|no|na|dia)\b|eu trabalho (?:com|como|em|na|no|de)\b)/;
  nova('fatos', 'Memória sobre você', ['lembra que eu sou alérgico a camarão', 'meu aniversário é 3 de maio', 'o que você sabe sobre mim?', 'esquece que eu moro em Recife'], x => {
    const n = x.n; let m; if (SOS.test(n)) return null;
    if (/^(?:(?:me )?(?:diz|fala|conta|mostra) )?(?:tudo )?o que (?:voce |vc |ce )?(?:ja )?(?:sabe|lembra|guardou|conhece|tem guardado|aprendeu) (?:sobre|de|a respeito de) mim$|^(?:voce )?(?:sabe|lembra) (?:alguma coisa|algo) (?:sobre|de) mim$|^quem sou eu$|^(?:mostra|abre|ver) (?:a )?(?:sua |tua )?memoria sobre mim$|^o que (?:voce )?tem na (?:sua )?memoria$/.test(n)) return certeza(.96, { o: 'lista' });
    if (/^(?:esquec|apag|limp)\w+ (?:tudo|todas as (?:coisas|memorias)|(?:toda )?a (?:sua )?memoria)(?: o)?(?: que)?(?: voce)?(?: (?:sabe|lembra|guardou))? (?:sobre|de) mim$/.test(n)) return certeza(.96, { o: 'limpa' });
    if (m = casa(x, /^(?:pode )?(?:esquec\w+|nao precisa mais lembrar|(?:apag|tir|remov)\w+ da (?:sua )?memoria) (?:de )?(?:que |o fato de que |sobre )?(.+)$/)) { if (/^(?:isso|tudo|o que eu (?:disse|falei)|a ultima|a senha|minha senha)$/.test(m[1])) return null; const eu = /\b(?:eu|meu|minha|meus|minhas|sou|moro|gosto|tenho)\b/.test(m[1]) || /memoria/.test(n); return eu || fatos.acha(m[1]).length ? certeza(.95, { o: 'tira', t: m.o[1] }) : /^esquec\w+ que /.test(n) ? certeza(.7, { o: 'tira', t: m.o[1] }) : null; }
    if (/^(?:guard|salv|mand|coloc|poe)\w* (?:as |a |o )?(?:minhas |sua |suas |minha )?(?:memorias?|fatos|que (?:voce )?sabe sobre mim) (?:no|para o|pro) (?:cofre|obsidian)(?: do obsidian)?$/.test(n)) return certeza(.95, { o: 'cofre', v: true }); if (/^(?:nao guard|par[ae] de guardar|tir|desliga)\w* (?:mais )?(?:as |a )?(?:minhas |sua |suas |minha )?memorias? (?:no|do) (?:cofre|obsidian)(?: do obsidian)?$/.test(n)) return certeza(.95, { o: 'cofre', v: false });
    m = !PERG.test(n) && !x.perg && casa(x, /^(?:(?:eu )?quero que (?:voce )?)?(?:(?:se )?lembr[ae]r?(?:-se)?|nao (?:se )?esquec[ae]|memoriz[ae]|grav[ae] na (?:sua )?memoria|guard[ae] (?:isso )?na (?:sua )?memoria|fi(?:que|ca) sabendo|saiba)(?: sempre| bem| disso| ai)?(?: de)?(?::| que|, que) ?(.+)$/);
    if (m && !/\b(?:me lembr|as \d{1,2}(?:h|:| horas)|amanha|daqui a|em \d+ minutos)/.test(n)) return certeza(/^(?:eu|(?:o |a |os |as )?(?:meus?|minhas?)|sou|nao sou|tenho|gosto|nao gosto|moro|nasci|trabalho|estudo|odeio|adoro|prefiro|me chamo|uso|tomo|aniversario|o aniversario)\b/.test(m[1]) || /memori/.test(n) ? .96 : .6, { o: 'poe', t: m.o[1], longo: x.longo });
    if (!x.perg && !PERG.test(n) && n.length < 160 && AFIRMA.test(n) && !/\b(?:quando|qual|quem|onde|posso|sera que|quanto)\b/.test(n)) return certeza(.86, { o: 'poe', t: x.o });
    if (m = n.match(/^(?:eu )?(?:posso|da pra|devo|pode) (?:eu )?(?:comer|beber|tomar|usar|provar) (?:um |uma |o |a |os |as |ess[ea] |est[ea] )?(.{3,60})$/)) { const c = m[1].split(' ').filter(w => w.length > 2 && !VAZIAS.has(w)), f = cacheF.filter(f => /alergi|intoleran|nao posso/.test(f.n) && c.some(w => comeco(f.n, raiz(w)) >= 0)); if (f.length) return certeza(.93, { o: 'cuidado', f }); }
    if (n.length < 160 && (PERG.test(n) || x.perg) && /\b(?:meus?|minhas?|eu|mim|me)\b/.test(n)) {
      const alvo = /\b(?:meu|o meu) nome$|\beu me chamo\b/.test(n) ? 'nome' : /\bmeu aniversario\b|\beu nasci$/.test(n) ? 'aniversario' : /\beu moro$/.test(n) ? 'mora' : null, f = alvo && cacheF.filter(f => f.chave === alvo), g = f && f.length ? f : fatos.acha(n); if (g.length) return certeza(.92, { o: 'diz', f: g, dias: /\b(?:faltam?|quantos dias)\b/.test(n) }); if (alvo) return certeza(.8, { o: 'naosei', alvo });
    }
    return null;
  }, async (x, d, ctx) => {
    if (d.o === 'poe') {
      if (d.longo || d.t.length > 1000) return OK('Isso é grande demais para eu decorar. Crie um projeto e guarde como arquivo.'); if (SEGREDO.test(norm(d.t))) return OK('Prefiro não decorar senha nem código de cartão: eu poderia dizer em voz alta sem querer. Use o gerenciador de senhas do celular.', { fala: 'Prefiro não guardar senhas.' }); if (anon || ctx.anonimo) return OK('Estamos no modo anônimo, então não vou guardar isso. Saia do modo anônimo e diga de novo.', { hud: ['ANONIMO'] });
      const r = await fatos.poe(d.t), f = r.fato; if (r.repetido) return OK('Eu já sabia: ' + ponto(paraVoce(f.texto))); if (f.chave === 'nome' && !cacheR.nome) { const m = casa({ n: norm(f.texto), o: f.texto }, /^(?:(?:o )?meu nome (?:e|eh)|(?:eu )?me chamo) ([^,.;]{2,40})$/); if (m && m.o[1].split(' ').length <= 5) await regras.muda({ nome: maiuscula(m.o[1].split(' ')[0]) }); }
      return OK((r.antes ? 'Atualizei. Antes era: ' + ponto(paraVoce(r.antes.texto)) + ' Agora: ' : 'Vou lembrar: ') + ponto(paraVoce(f.texto)) + (f.chave === 'aniversario' && f.data ? quantoFalta(f.data) : '') + aviso(), { fala: 'Certo, vou lembrar disso.', hud: ['GUARDEI', ...hud(f.texto)].slice(0, 4), acoes: [{ rotulo: 'Desfazer', faz: async () => { await fatos.tira(f.id); if (r.antes) await fatos.poe(r.antes.texto); return OK('Desfeito.'); } }] });
    }
    if (d.o === 'diz') { const f = d.f.slice(0, 3); return OK(f.map(y => doVoce(y) + (y.data && (d.dias || y.chave === 'aniversario') ? quantoFalta(y.data) : '')).join('\n\n'), { hud: hud(f[0].texto.replace(/^(?:o |a )?(?:meu|minha) \S+ (?:é|e) /i, '')) }); }
    if (d.o === 'naosei') return OK({ nome: 'Você ainda não me disse seu nome. Diga: "meu nome é...".', aniversario: 'Você ainda não me contou seu aniversário. Diga, por exemplo: "meu aniversário é 3 de maio".', mora: 'Você ainda não me contou onde mora. Diga: "eu moro em...". Para saber onde você está agora, pergunte "onde estou".' }[d.alvo], { naoSei: true, certeza: .5, hud: ['NAO SEI'] });
    if (d.o === 'cuidado') return OK('Cuidado: você me contou isto: ' + d.f.map(f => '"' + f.texto + '"').join(', ') + '. Eu só comparo palavras: não sei os ingredientes de um prato. Na dúvida, não coma e pergunte a quem preparou ou ao seu médico.', { fala: 'Cuidado. Você me contou: ' + paraVoce(d.f[0].texto) + '.', hud: ['CUIDADO', ...hud(d.f[0].texto.replace(/^eu sou /i, ''))].slice(0, 4) });
    if (d.o === 'cofre') { if (d.v && !await quer('No cofre do Obsidian o que eu sei sobre você fica em texto aberto, sem senha, junto com as suas notas. Quer mesmo?')) return OK('Deixei só na guarda cifrada.'); const r = await fatos.usaCofre(d.v), n = d.v ? await fatos.doCofre() : 0; return OK(d.v ? 'Pronto: ' + plural(r.quantos, 'memória') + ' nas notas do óculos, começando com "Sobre mim:". ' + (r.pasta ? 'Vão para a pasta ' + r.pasta + '.' : 'Vão para o Obsidian quando você conectar a pasta ou baixar o cofre, em "Memória e contatos".') + (n ? ' Trouxe ' + n + ' de lá.' : '') : 'Tirei as memórias das notas do óculos. Elas continuam na guarda cifrada.'); }
    const L = await fatos.lista();
    if (d.o === 'tira') { const a = fatos.acha(d.t, L).slice(0, 5); if (!a.length) return OK('Não tenho nada guardado sobre isso. Para ver o que eu sei: "o que você sabe sobre mim?".'); if (!await quer('Esquecer: ' + a.map(f => '"' + corta(f.texto, 80) + '"').join(', ') + '?')) return OK('Continuo lembrando.'); for (const f of a) await fatos.tira(f.id); return OK('Esqueci: ' + a.map(f => ponto(paraVoce(f.texto))).join(' '), { fala: 'Pronto, esqueci.', hud: ['ESQUECI'] }); }
    if (d.o === 'limpa') { if (!L.length) return OK('Eu não tenho nada guardado sobre você.'); if (!await quer('Esquecer ' + plural(L.length, 'coisa') + ' que eu sei sobre você? Não dá para desfazer.')) return OK('Continuo lembrando.'); await fatos.limpa(); return OK('Esqueci ' + plural(L.length, 'coisa') + ' sobre você. As conversas continuam guardadas.'); }
    const r = regras.diz(cacheR), M = R.MEMORIA && R.MEMORIA.M, nn = M ? M.notas.filter(x => !x.t.startsWith(NOTA)).length : 0, s = M ? [nn && plural(nn, 'nota'), M.contatos.length && plural(M.contatos.length, 'contato'), M.lugares.length && plural(M.lugares.length, 'lugar', 'lugares')].filter(Boolean) : [], oc = s.length ? '\n\nNo óculos também há: ' + s.join(', ') + '.' : '';
    if (!L.length && !r.length) return OK('Ainda não sei nada sobre você, só o que você me contar. Diga: "lembra que eu sou alérgico a camarão".' + oc, { fala: 'Ainda não sei nada sobre você.', hud: ['NADA AINDA'] });
    return OK((L.length ? 'Você me contou:\n\n' + L.map(f => '- ' + doVoce(f) + ' (' + data(f.q) + ')').join('\n') : '') + (r.length ? '\n\nComo você quer que eu responda: ' + r.join(', ') + '.' : '') + oc + '\n\nPara apagar algo: "esquece que...".', { fala: L.length ? L.slice(0, 5).map(doVoce).join(' ') + (L.length > 5 ? ' E mais ' + (L.length - 5) + ', na tela.' : '') : 'Sei como você quer que eu responda. Está na tela.', hud: ['SEI', plural(L.length, 'COISA').slice(0, 10)] });
  }, 8);

  nova('regras', 'Como responder', ['me chame de Capitão', 'responda curto', 'sempre mostre os passos', 'fale formal', 'quais são as minhas regras'], x => {
    const n = x.n; let m; if (!n || n.length > 400 || SOS.test(n)) return null;
    if (/^(?:(?:me )?(?:mostra|lista|diz|quais sao|ver) )?(?:as )?(?:minhas|suas) (?:regras|instrucoes)(?: fixas| personalizadas)?$/.test(n)) return certeza(.93, { o: 'lista' }); if (/^(?:apag|esquec|tir|limp|remov)\w+ (?:todas )?(?:as )?(?:minhas |suas )?(?:regras|instrucoes)(?: fixas| personalizadas)?$|^volt\w+ a responder (?:do jeito )?normal(?:mente)?$/.test(n)) return certeza(.96, { o: 'limpa' });
    if (m = casa(x, /^(?:tir|apag|remov|esquec)\w+ a regra (?:de |que |do |da )?(.+)$/)) return certeza(.96, { o: 'tira', t: m.o[1] });
    if (m = casa(x, /^(?:nova regra|(?:cria|adiciona|guarda|anota) uma regra|minha regra|regra (?:nova|fixa)|(?:regra|instrucao)(?=:)|instrucao fixa)(?::| e| eh| de que)? ?(.+)$/)) return certeza(.92, { o: 'muda', t: m.o[1] });
    const fixo = casa(x, /^(?:a partir de agora|de agora em diante|daqui (?:pra|para) frente|de hoje em diante)[, ]+(?:eu quero que (?:voce )?)?(.+)$/), t = fixo ? { n: fixo[1], o: fixo.o[1] } : x;
    if (/^sempre que\b/.test(t.n) || /\b(?:me lembr|me avis|regra de tres)/.test(t.n)) return null; const livre = fixo && !x.perg ? certeza(.6, { o: 'muda', t: fixo.o[1] }) : null;
    const COM = /^(?:(?:eu )?(?:quero|prefiro|gostaria) (?:que )?(?:voce )?|pode |voce pode |por favor,? ?)?(?:sempre |nao |nunca )?(?:respond\w*|respostas|fale|fala|falar|seja|escrev[ae]|use|usa|usar|usando|mostr[ae]|explique|explica|me cham[ea]r?|nao me|coloque|coloca|par[ae] de|deix[ae] de|sem emojis?)\b/;
    if (!COM.test(t.n) || t.n.split(' ').length > (fixo ? 40 : 16) || x.perg || /[:"“]/.test(t.o)) return livre;
    const r = leRegra(t.n, t.o); if (!Object.keys(r).length) return livre; if (!fixo && /\b(?:sobre|ess[ea]|est[ea]|isso|o que e|resum\w*|traduz\w*|e-?mail|carta|textos?|mensagem|redacao|quem|porque)\b/.test(t.n)) return null; return certeza(.93, { o: 'muda', r, t: t.o });
  }, async (x, d, ctx) => {
    const so = anon || ctx.anonimo ? ' Vale só neste modo anônimo.' : '', doCtx = r => { if (ctx.regras) for (const k in r) if (r[k] === null) delete ctx.regras[k]; else ctx.regras[k] = r[k]; };
    if (d.o === 'muda') {
      const r = d.r || leRegra(norm(d.t), d.t, true), ks = Object.keys(r); if (!ks.length) { await regras.livre(d.t); return OK('Guardei a regra: "' + corta(d.t, 200) + '".' + so + ' Sendo honesta: eu só sigo sozinha regras de nome, tamanho, tom, passos, emoji e idioma. As outras ficam anotadas e podem não ter efeito.', { fala: 'Guardei, mas pode ser que eu não saiba seguir.' }); }
      await regras.muda(r); doCtx(r); const nao = ks.filter(k => r[k] === null).map(k => ({ nome: 'deixar o apelido de lado', tamanho: 'responder no tamanho normal', tom: 'falar do jeito normal', idioma: 'responder em português' }[k])).filter(Boolean);
      return OK('Combinado' + (r.nome ? ', ' + limpo(r.nome) : '') + '. Vou ' + [...regras.diz(r).map(limpo), ...nao].join(', ') + '.' + so + (r.idioma ? ' Meu ' + r.idioma + ' é limitado: nem toda resposta vai sair traduzida.' : '') + aviso(), { fala: 'Combinado' + (r.nome ? ', ' + r.nome : '') + '.', hud: ['COMBINADO', ...(r.nome ? hud(r.nome) : [])].slice(0, 4) });
    }
    await pronta(); const a = regras.le(), l = [...regras.diz(a).map(maiuscula), ...(a.livres || []).map(t => '"' + t + '" (anotada; posso não saber seguir)')]; if (!l.length) return OK('Nenhuma regra ainda. Exemplos: "me chame de...", "responda curto", "sempre mostre os passos", "fale formal".');
    if (d.o === 'lista') return OK('Suas regras:\n\n' + l.map(y => '- ' + y).join('\n') + '\n\nPara tirar: "tira a regra ..." ou "apaga minhas regras".', { fala: l.slice(0, 4).join('. ') });
    if (d.o === 'limpa') { if (!await quer('Apagar todas as suas regras?')) return OK('Deixei como estava.'); await regras.limpa(); if (ctx.regras) ctx.regras = {}; return OK('Pronto, voltei ao jeito normal.'); }
    const w = norm(d.t), k = Object.keys(DIZ).find(k => { if (a[k] === undefined) return false; const z = norm(DIZ[k](a[k])); return z.includes(w) || w.includes(k) || w.split(' ').some(y => y.length > 3 && z.includes(raiz(y))); }), i = (a.livres || []).findIndex(y => norm(y).includes(w)); if (!k && i < 0) return OK('Não achei essa regra. Diga "minhas regras" para ver a lista.');
    if (k) { await regras.muda({ [k]: null }); doCtx({ [k]: null }); } else await regras.muda({ livres: a.livres.filter((_, j) => j !== i) }); return OK('Tirei a regra: ' + (k ? DIZ[k](a[k]) : a.livres[i]) + '.');
  }, 7);

  nova('anonimo', 'Modo anônimo', ['modo anônimo', 'sai do modo anônimo'], x => {
    const n = x.n; if (!/\b(?:anonim|incognit|privad|temporari)[oa]\b/.test(n)) return null; const M = '(?:o |no |do |para o |pro )?(?:modo |conversa |chat )(?:anonim|incognit|privad|temporari)[oa]';
    if (new RegExp('^(?:sai\\w*|deslig\\w+|desativ\\w+|fech\\w+|tir\\w+|encerr\\w+|par\\w+) (?:com )?' + M + '$').test(n)) return certeza(.97, { v: false }); if (new RegExp('^(?:(?:lig|ativ|entr|abr|us|vai|inici|comec|quero|coloc)\\w* )?(?:em |uma |um )?' + M + '$').test(n)) return certeza(.97, { v: true }); if (/^(?:estou|a gente esta|esta|estamos) (?:n?o |em )?modo (?:anonimo|privado)(?: esta)?(?: ligado)?$/.test(n)) return certeza(.95, { v: null }); return null;
  }, async (x, d, ctx) => {
    if (d.v === null) return OK(anon ? 'Sim, o modo anônimo está ligado.' : 'Não, o modo anônimo está desligado.'); if (!!anon === d.v) return OK(d.v ? 'O modo anônimo já está ligado.' : 'O modo anônimo já está desligado.');
    await G.modoAnonimo(d.v); ctx.anonimo = d.v; V.emite('guarda:nova'); return OK(d.v ? 'Modo anônimo ligado. Nada desta conversa será guardado por mim, e ela some quando você sair ou fechar a página. O que já estava guardado continua lá.\n\nSites que você pedir para consultar ainda recebem a consulta.' : 'Modo anônimo desligado. O que foi dito nele não ficou guardado.', { fala: d.v ? 'Modo anônimo ligado.' : 'Modo anônimo desligado.', hud: ['ANONIMO', d.v ? 'LIGADO' : 'DESLIGADO'] });
  }, 9);

  const mb = b => b >= 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
  const importou = r => { const nao = r.recusados ? ' Recusei ' + plural(r.recusados, 'registro') + ' fora do formato.' : ''; if (!r.novos && !r.oculos) return OK('Não havia nada novo nesse arquivo.' + nao); return OK('Trouxe de volta: ' + ([r.conversas && plural(r.conversas, 'conversa'), r.fatos && plural(r.fatos, 'fato'), r.projetos && plural(r.projetos, 'projeto'), r.oculos && plural(r.oculos, 'item do óculos', 'itens do óculos')].filter(Boolean).join(', ') || plural(r.novos, 'registro')) + '.' + (r.iguais ? ' O que já estava aqui ficou como estava.' : '') + nao); };
  async function traz(a) { try { return importou(await dados.importa(a)); } catch (e) { if (!e.precisaSenha) return OK(e.message); let r = null; await pede({ titulo: 'Arquivo protegido', campos: [{ nome: 'senha', rotulo: 'Senha do arquivo' }], botao: 'Abrir' }, async v => { r = await dados.importa(a, { senha: v.senha }); }); return r ? importou(r) : OK('Não importei: faltou a senha.'); } }
  const escolhe = () => new Promise(ok => { if (!D) return ok(null); const i = el('input', 'display:none'), fim = v => { i.remove(); ok(v); }; i.type = 'file'; i.accept = '.zip,.json,.vamia,.txt'; i.className = 'guarda-arquivo'; i.onchange = () => fim(i.files[0] || null); i.oncancel = () => fim(null); D.body.append(i); i.click(); });
  nova('dados', 'Seus dados', ['exporta meus dados', 'importar meus dados', 'quanto espaço você está usando', 'apaga todos os meus dados'], (x, ctx, p) => {
    const n = x.n, T = '(?:todos os |todas as |tudo|os |as |o |a |um |uma )?(?:meus |minhas |meu |minha |seus )?(?:dados|conversas|historico|backup|copia de seguranca|copia|informacoes)(?: da vamia| dos meus dados| das conversas| completo| completa)?', F = '(?: (?:em|no formato|como) (?:json|zip|markdown))?(?: com senha)?$';
    if ((p.anexos || []).some(a => /\.vamia(?:\.txt)?$|^VAMIA_.*\.(?:zip|json)$/i.test(a.nome || '')) && (!n || /\b(?:abr|import|restaur|traz|le)\w*/.test(n))) return certeza(.96, { o: 'importa' }); if (!n) return null;
    if (new RegExp('^(?:(?:quero|pode) )?(?:export|baix|salv|faz|faca|fazer|quero)\\w* ' + T + F).test(n) && !/^(?:(?:quero|pode) )?(?:faz|faca|fazer|quero|salv)\w* (?!.*\b(?:backup|copia)\b)/.test(n)) return certeza(.95, { o: 'exporta', json: /\bjson\b/.test(n), senha: /com senha$/.test(n) });
    if (new RegExp('^(?:quero )?(?:import\\w*|restaur\\w*|traz\\w* de volta|recuper\\w*) ' + T + '$').test(n)) return certeza(.95, { o: 'importa' });
    if (/^(?:apag|exclu|delet|limp)\w+ (?:todos os |tudo dos |os )?meus dados(?: todos)?$|^apag\w+ tudo (?:que (?:voce )?(?:tem|guardou|sabe)|da vamia)(?: aqui)?$/.test(n)) return certeza(.95, { o: 'zera' });
    if (/^(?:quanto|qual) (?:de )?(?:o )?espaco (?:que )?(?:voce |vc |a vamia |eu )?(?:(?:esta|estou|ta|ainda) )?(?:us|ocup|tenho|tem|sobr|livre|gast)\w*(?: livre| aqui| no celular| no navegador)?$|^(?:espaco|armazenamento) (?:usado|livre|da vamia)$/.test(n)) return certeza(.85, { o: 'espaco' });
    if (/^onde (?:ficam|estao|voce guarda|sao guardad[oa]s) (?:os |as )?(?:meus dados|minhas conversas)(?: guardad[oa]s| salv[oa]s)?$/.test(n)) return certeza(.93, { o: 'onde' }); return null;
  }, async (x, d, ctx, p) => {
    if (d.o === 'exporta') {
      const faz = async senha => { const a = await dados.exporta({ formato: d.json ? 'json' : 'zip', senha }); return OK('Sua cópia está pronta: **' + a.nome + '**, ' + mb(a.blob.size) + '. ' + (senha ? 'Só abre na VAMIA, com a senha que você escolheu.' : 'Ela não tem senha: quem pegar o arquivo consegue ler. Guarde em lugar seguro.' + (d.json ? '' : ' Dentro há textos para ler e o arquivo que eu uso para trazer tudo de volta.')) + ' A gravação da sua voz e os ajustes do óculos não entram.', { fala: 'Sua cópia está pronta para baixar.', anexos: [{ nome: a.nome, tipo: a.tipo, blob: a.blob }], origem: 'arquivo' }); };
      const A = [{ rotulo: d.senha ? 'Escolher senha' : 'Fazer com senha', faz: async () => { const s = await telas.nova('Senha da cópia'); return s ? faz(s) : undefined; } }]; return d.senha ? OK('Escolha a senha da cópia.', { acoes: A }) : { ...await faz(), acoes: A };
    }
    if (d.o === 'importa') { const a = (p.anexos || []).find(a => /\.(?:vamia|txt|zip|json)$/i.test(a.nome || '')) || (p.anexos || [])[0]; if (a) return traz(a); return OK('Escolha o arquivo da cópia (.zip, .json ou .vamia). Eu só acrescento: nada do que está aqui é apagado.', { acoes: [{ rotulo: 'Escolher arquivo', faz: async () => { const f = await escolhe(); return f ? traz(f) : undefined; } }] }); }
    if (d.o === 'zera') { if (!await quer('Apagar TODAS as conversas, projetos, memórias e regras da VAMIA neste aparelho? Não dá para desfazer. Se quiser, exporte antes.')) return OK('Não apaguei nada.'); await dados.apagaTudo(); return OK('Apaguei tudo o que a VAMIA guardava aqui. As notas e os contatos do óculos têm botão próprio, em "Memória e contatos". Cópias que você já baixou continuam onde estão.'); }
    if (d.o === 'onde') { const e = await trava.estado(); return OK('Ficam só neste navegador, neste aparelho' + (e.cifrado && persistente ? ', cifrados' : '') + '. Não existe servidor nem conta. ' + (e.comSenha ? 'Estão protegidos com a sua senha.' : 'Ainda sem senha: quem abrir este navegador consegue ler. Para proteger, diga "coloca uma senha".') + ' Se você limpar os dados do navegador, tudo some: faça uma cópia com "exporta meus dados".'); }
    const e = await G.espaco(); if (e.usado === null) return OK('Este navegador não informa o espaço usado.' + aviso()); return OK('O app inteiro usa **' + mb(e.usado) + '** de até ' + mb(e.total) + ' que o navegador permite (' + (e.pct < 1 ? 'menos de 1' : Math.round(e.pct)) + '%). São estimativas do navegador.\n\n' + (e.firme ? 'O navegador prometeu não apagar isso sozinho.' : 'O navegador ainda pode apagar isso sozinho se o celular ficar sem espaço. Instalar o app na tela inicial costuma ajudar; e faça cópias com "exporta meus dados".') + (e.pct > 80 ? '\n\nEstá quase cheio: apague conversas ou arquivos antigos.' : ''), { fala: 'Estou usando ' + mb(e.usado) + '.', hud: ['USO', mb(e.usado)] });
  }, 6);

  nova('senha', 'Senha', ['coloca uma senha', 'troca a senha', 'tira a senha', 'tranca as conversas'], x => {
    const n = x.n, S = '(?:a |uma |minha |sua )?senha(?: (?:nas|das|da|na|no|do|em) (?:minhas |suas )?(?:conversas|vamia|app|aplicativo|guarda))?$', Q = '(?:as |a )?(?:minhas )?(?:conversas|vamia|guarda|memoria)$'; if (/\b(?:gera\w*|forte|aleatoria)\b/.test(n)) return null;
    if (new RegExp('^(?:quero )?(?:coloc|poe|por|cri|bot|ativ|us|adicion|defin)\\w* ' + S).test(n) || /^protege\w* (?:as )?(?:minhas )?(?:conversas|vamia)(?: com senha)?$/.test(n)) return certeza(.93, { o: 'cria' }); if (new RegExp('^(?:quero )?(?:troc|mud|alter)\\w* (?:de )?' + S).test(n)) return certeza(.93, { o: 'troca' }); if (new RegExp('^(?:quero )?(?:tir|remov|desativ|apag)\\w* ' + S).test(n)) return certeza(.93, { o: 'tira' });
    if (new RegExp('^(?:tranc|trav|bloque)\\w* ' + Q).test(n)) return certeza(.94, { o: 'fecha' }); if (new RegExp('^(?:destranc|destrav|desbloque)\\w* ' + Q).test(n)) return certeza(.94, { o: 'abre' }); if (/^(?:eu )?(?:esqueci|perdi) a (?:minha )?senha(?: da vamia| das conversas)?$/.test(n)) return certeza(.8, { o: 'perdi' }); return null;
  }, async (x, d) => {
    const e = await trava.estado(), b = (rotulo, tela, feito) => [{ rotulo, faz: async () => await telas[tela]() ? OK(feito) : undefined }]; if (!e.cifrado) return OK('Este navegador não permite cifrar aqui: abra o app pelo endereço https.');
    if (d.o === 'perdi') return OK(e.comSenha ? 'Sem a senha não há como abrir: ela não fica guardada em lugar nenhum e não existe porta dos fundos. ' + (e.aberta ? 'Agora está aberto: exporte seus dados antes de fechar.' : 'O que dá para fazer é apagar tudo e começar de novo, dizendo "apaga todos os meus dados". Se você tem uma cópia baixada, ela pode ser importada depois.') : 'A VAMIA está sem senha agora.');
    if (d.o === 'cria') return e.comSenha ? OK('Já existe uma senha. Quer trocar?', { acoes: b('Trocar senha', 'troca', 'Senha trocada.') }) : OK('Toque para escolher a senha. ' + trava.AVISO + '\n\nNão digite a senha na conversa: use só a caixa que vai abrir.' + aviso(), { fala: 'Escolha a senha na tela. Se esquecer, os dados se perdem.', acoes: b('Criar senha', 'cria', 'Senha criada. Ela será pedida quando você abrir o app de novo.') });
    if (!e.comSenha) return OK('A VAMIA está sem senha. Para criar, diga "coloca uma senha".'); if (d.o === 'troca') return OK('Toque para trocar. ' + trava.AVISO, { acoes: b('Trocar senha', 'troca', 'Senha trocada.') }); if (d.o === 'tira') return OK('Sem senha, quem abrir este navegador consegue ler tudo.', { acoes: b('Tirar senha', 'tira', 'Tirei a senha.') });
    if (d.o === 'abre') return e.aberta ? OK('Já está aberta.') : presa(); await trava.fecha(); return OK('Tranquei. Para abrir, só com a senha.', { fala: 'Tranquei.', hud: ['TRANCADO'] });
  });

  nova('link', 'Compartilhar conversa', ['compartilha essa conversa', 'compartilha essa conversa com senha'], (x, ctx, p) => {
    const n = x.n; if (links.ehLink(p.texto)) return certeza(1, { o: 'le' }); return /^(?:quero )?(?:compartilh\w+|(?:ger|cri|faz)\w* (?:um )?link (?:d|para compartilhar )) ?(?:essa|esta|a|nossa) (?:conversa|chat)(?: por link)?(?: com senha)?$|^(?:me da|quero) (?:o |um )link (?:dessa|desta|da) conversa(?: com senha)?$/.test(n) ? certeza(.95, { o: 'cria', senha: /com senha$/.test(n) }) : null;
  }, async (x, d, ctx, p) => {
    if (d.o === 'le') { telas.recebida(p.texto).catch(e => console.error(e)); return OK('Esse link traz uma conversa de outra pessoa. ' + (D ? 'Abri para você ler; nada é guardado sem você tocar em Guardar.' : 'Abra no app para ler.')); }
    const id = daVez(ctx), c = id ? await conversas.pega(id, { anexos: false }) : ctx.mensagens && ctx.mensagens.length ? { titulo: 'Conversa', mensagens: ctx.mensagens } : null; if (!c || !c.mensagens.length) return semConversa();
    const comSenha_ = rotulo => ({ rotulo, faz: async () => { const s = await telas.nova('Senha da conversa'); return s ? faz(s) : undefined; } });
    const faz = async senha => {
      const l = await links.cria(c, { senha }), nota = (senha ? 'Só abre com a senha: mande a senha por outro caminho.' : 'Sem senha: quem tiver o link lê a conversa inteira.') + ' Link enviado não pode ser cancelado.' + (l.anexos ? ' Os anexos não vão junto.' : ''), mais = senha ? [] : [comSenha_('Fazer com senha')], N = R.navigator || {};
      if (l.arquivo) return OK('A conversa é grande demais para um link (' + l.tamanho.toLocaleString('pt-BR') + ' letras; o limite é ' + links.LIMITE.toLocaleString('pt-BR') + '). Fiz um arquivo: quem receber abre na VAMIA com "importar meus dados". ' + nota, { fala: 'Ficou grande para um link, então fiz um arquivo.', anexos: [l.arquivo], acoes: mais });
      return OK('Link pronto, com ' + plural(l.mensagens, 'mensagem', 'mensagens') + '. A conversa vai dentro do próprio link, sem passar por servidor da VAMIA. ' + nota + (l.tamanho > 2000 ? ' Ele é comprido: alguns aplicativos cortam links assim. Teste antes de contar com ele.' : ''), { fala: 'O link está pronto na tela.', link: l.url, quadro: { tipo: 'texto', titulo: 'Link da conversa', conteudo: l.url }, acoes: [...(N.clipboard ? [{ rotulo: 'Copiar link', faz: async () => { try { await N.clipboard.writeText(l.url); return OK('Copiado.'); } catch (e) { return OK('O navegador não deixou copiar. Selecione o link no quadro e copie.'); } } }] : []), ...(N.share ? [{ rotulo: 'Enviar para...', confirma: 'Abrir a lista de aplicativos para enviar esta conversa?', faz: async () => { try { await N.share({ title: 'Conversa com a VAMIA', url: l.url }); } catch (e) { if (e.name !== 'AbortError') return OK('Não consegui abrir a lista. Use "Copiar link".'); } } }] : []), ...mais] });
    };
    return d.senha ? OK('Escolha a senha do link.', { acoes: [comSenha_('Escolher senha')] }) : faz();
  }, 9);

  /* ---- começo ---- */
  const pronto = G.pronto = (async () => {
    B = naMemoria();
    if (typeof indexedDB !== 'undefined' && sub) { try { await abreBanco(); await noDisco.meta(); B = noDisco; persistente = true; } catch (e) { if (e.novo) { G.falha = e.message; V.emite('guarda:falha', e.message); throw e; } console.warn('guarda: sem banco, só na memória', e); } }
    try { await leMeta(); } catch (e) { G.falha = e.message; V.emite('guarda:falha', e.message); throw e; } if (aberta()) await depoisDeAbrir().catch(e => console.error(e)); await recarrega();
  })();
  pronto.then(() => { V.emite('guarda:pronta', { persistente, travada: !aberta() }); if (!aberta()) V.emite('guarda:travada'); else fatos.doCofre().catch(() => {}); }, e => console.error(e));
  if (canal) canal.onmessage = async ({ data: m }) => { await pronto.catch(() => {}); if (!m) return;
    if (m.t === 'mudou') { (m.cs || [...achados.keys()]).forEach(c => achados.delete(c)); avisaMudou(m.cs); } else if (m.t === 'trava') { await leMeta().catch(() => {}); await trava.fecha(true); }
    else { achados.clear(); await leMeta().catch(() => {}); if (m.t === 'zerou') { conversas.atual = null; vistos.clear(); } await recarrega(); V.emite('guarda:mudou', null); } };
  if (typeof chegouLink === 'function' && R.addEventListener && R.location && D) { R.addEventListener('hashchange', chegouLink); if (links.ehLink(location.hash)) D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', chegouLink) : chegouLink(); }
  V.servico('guarda', G);
})(typeof window !== 'undefined' ? window : globalThis);
