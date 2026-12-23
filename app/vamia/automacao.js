/* Automação da VAMIA: rotinas, webhooks de saída, APIs e servidores MCP da pessoa, integrações por link, skills em Markdown e vida diária.
   Nada sai do aparelho sem confirmação. O que vem de fora (API, MCP, webhook, arquivo) é dado: aparece na tela, nunca vira comando. */
(R => {
  const V = R.VAMIA; if (!V) return;
  const norm = V.norm, MIN = 6e4, DIA = 864e5, nav = R.navigator || {}, doc = R.document;
  const doisD = n => String(n).padStart(2, '0'), novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const limpo = (s, n = 200) => { s = String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\s]+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const md = (s, n) => limpo(s, n).replace(/[*`|\\]/g, '');                                     // texto de pessoa no meio do Markdown
  const cerca = (s, n = 3000) => { s = String(s ?? '').replace(/`{3,}/g, "'''"); return '```\n' + (s.length > n ? s.slice(0, n) + '\n… (cortado: ' + s.length + ' letras no total)' : s) + '\n```'; };
  const hudl = s => norm(s).toUpperCase().replace(/[^A-Z0-9%:\/., -]/g, '').trim().slice(0, 10);
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b), lista = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '';
  const ok = (texto, o) => ({ texto, origem: 'propria', certeza: 1, ...o });

  /* ---- ler o pedido: t guarda como foi escrito, n é igual sem acento e com o mesmo tamanho, então um corte em n vale em t ---- */
  const alinha = t => { let o = ''; for (const c of t) { const k = norm(c); o += k.length === c.length ? k : c; } return o; };
  const lidos = new WeakMap();
  function le(p) {
    let r = lidos.get(p); if (r) return r;
    let t = String(p.texto).normalize('NFC').replace(/\u00a0/g, ' ').trim().slice(0, 40000), n = alinha(t), m;
    while ((m = /^(?:(?:oi|ei|ola|e ai)[,!]?\s+(?=vamia|vamtech))|^(?:vamia|vamtech)[,:!]?\s+|^(?:por favor|por gentileza)[,]?\s+|^(?:voce\s+)?(?:pode|poderia|consegue)\s+(?:me\s+)?(?=\w+[aei]r\b)|^(?:eu\s+)?(?:quero|queria|preciso)\s+(?=(?:cri|adicion|ver|mand|envi|mont|cadastr|coloc|agend|marc)\w*r?\b)/.exec(n))) { t = t.slice(m[0].length); n = n.slice(m[0].length); }
    let c = ''; m = /(?:[\s,]+por favor)?[\s.!?]*$/.exec(n); if (m && !/```/.test(n)) { c = (/[.!?]+$/.exec(m[0]) || [''])[0]; t = t.slice(0, m.index); n = n.slice(0, m.index); }
    lidos.set(p, r = { t, n, c }); return r;           // c: a pontuação do fim, devolvida quando o texto é para outra pessoa
  }
  const rx = (s, ...v) => new RegExp(String.raw(s, ...v), 'ds');
  const casa = (l, re) => { const m = re.exec(l.n); return m && m.indices.map(i => i ? l.t.slice(i[0], i[1]).trim() : undefined); };
  const UNI = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19 },
    DEZ = { vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90 }, CEM = { cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500 };
  const ou = o => Object.keys(o).join('|'), N = `(?:\\d+(?:[.,]\\d+)?|(?:(?:${ou(CEM)})(?:\\s+e\\s+)?)?(?:${ou(DEZ)})(?:\\s+e\\s+(?:${ou(UNI)}))?\\b|(?:${ou(CEM)})\\b|(?:${ou(UNI)})\\b)`;
  const valor = s => { s = norm(s || '').trim(); if (/^\d/.test(s)) return parseFloat(s.replace(',', '.')); if (s === 'meia') return 30; let v = 0, viu = 0; s.split(/\s+/).forEach(w => { const x = UNI[w] || DEZ[w] || CEM[w]; if (x) { v += x; viu = 1; } }); return viu ? v : NaN; };
  const HO = `(?:(meio[ -]?dia|meia[ -]noite)(?:\\s+e\\s+(meia\\b|${N}))?|(${N})(?:\\s*(?::|h(?:oras?|s)?\\b|h(?=\\d))\\s*(?:e\\s+)?(meia\\b|${N})?|\\s+e\\s+(meia\\b|${N}))?(?:\\s*(?:h|hs|horas?|min|minutos?)\\b)?(?:\\s+(?:da|de)\\s+(manha|tarde|noite|madrugada))?)`;
  const DS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], DSN = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], ME = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const D1 = `(?:${DS.join('|')})(?:[- ]feira)?`;
  function hora(m, i, tarde) {               // grupos do HO a partir de i -> minutos do dia
    let h, mi; const v = x => x === undefined ? 0 : valor(x);
    if (m[i]) { h = /dia/.test(m[i]) ? 12 : 0; mi = v(m[i + 1]); }
    else { h = v(m[i + 2]); mi = v(m[i + 3] ?? m[i + 4]); const per = m[i + 5]; if (/tarde|noite/.test(per || '') && h < 12) h += 12; else if (/noite/.test(per || '') && h === 12) h = 0; else if (/manha|madrugada/.test(per || '') && h === 12) h = 0; else if (!per && tarde && h > 0 && h < 6 && !/^0/.test(m[i + 2])) h += 12; }
    return Number.isInteger(h) && Number.isInteger(mi) && h < 24 && mi < 60 ? h * 60 + mi : null;
  }
  function fatia(t) {                        // tira pedaços já entendidos (data, prioridade) e devolve o resto como a pessoa escreveu
    let w = alinha(t); return { get n() { return w; }, tira(re) { const m = re.exec(w); if (m) w = w.slice(0, m.index) + '\u0001'.repeat(m[0].length) + w.slice(m.index + m[0].length); return m; },
      resto() { let o = ''; for (let i = 0; i < t.length; i++) if (w[i] !== '\u0001') o += t[i]; else if (!/\s$/.test(o)) o += ' '; return limpo(o, 4000).replace(/\s+([,.;:])/g, '$1').replace(/^[\s,;:.-]+|[\s,;:-]+$/g, ''); } };
  }
  const RH = new RegExp(`(?:^|[\\s,])(?:(?:e|,)\\s+)?(?:(?:as|a partir das|pelas|para as|ate as|ao|a)\\s+)${HO}(?![\\w/])`), RH2 = /(?:^|\s)()()(\d{1,2})(?::|h)(\d{2})()()(?!\d)/;
  function recorre(f) {                      // "todo dia às 7", "de segunda a sexta", "toda terça e quinta às 18h", "a cada 2 horas"
    let m, dias = null;
    if ((m = f.tira(new RegExp(`(?:^|\\s)(?:a cada\\s+(?:(${N})\\s*)?|de\\s+(${N})\\s*(?:minutos?|min|horas?|h)?\\s*em\\s+${N}\\s*)(minutos?|min|horas?|h)\\b|(?:^|\\s)de (hora) em hora\\b`)))) {
      const v = valor(m[1] || m[2] || '1'), cada = Math.round(v * (/^m/.test(m[3] || '') ? 1 : 60)), j = f.tira(new RegExp(`(?:^|\\s)(?:entre as|das|de)\\s+${HO}\\s+(?:e as|as|ate as|a)\\s+${HO}`));
      return { cada, ...(j ? { de: hora(j, 1), ate: hora(j, 7) } : {}) };
    }
    if (f.tira(/(?:^|\s)(?:de\s+)?segunda(?:[- ]feira)?\s+a\s+sexta(?:[- ]feira)?\b|(?:^|\s)(?:(?:em|nos|todos os)\s+)?dias (?:uteis|de semana)\b|(?:^|\s)durante a semana\b/)) dias = [1, 2, 3, 4, 5];
    else if (f.tira(/(?:^|\s)(?:(?:todo|aos|nos|todos os)\s+)(?:fim|fins) de semana\b/)) dias = [0, 6];
    else if ((m = f.tira(new RegExp(`(?:^|\\s)(?:tod[oa]s?\\s+(?:as\\s+|os\\s+)?|aos\\s+|as\\s+)${D1}(?:(?:\\s*,\\s*|\\s+e\\s+)(?:as\\s+|aos?\\s+|tod[oa]\\s+)?${D1})*`)))) dias = DS.map((d, i) => m[0].includes(d) ? i : -1).filter(i => i >= 0);
    else if ((m = f.tira(/(?:^|\s)(?:todos os dias|todo (?:santo )?dia|diariamente|toda (?:manha|tarde|noite))\b/))) dias = [0, 1, 2, 3, 4, 5, 6];
    if (!dias) return null;
    const horas = []; while (horas.length < 12 && ((m = f.tira(RH)) || (m = f.tira(RH2)))) { const h = hora(m, 1); if (h === null) return { erro: 'Esse horário não existe.' }; if (!horas.includes(h)) horas.push(h); }
    return { dias, horas: horas.sort((a, b) => a - b) };
  }
  const hm = x => doisD(Math.floor(x / 60)) + ':' + doisD(x % 60), hd = d => doisD(d.getHours()) + ':' + doisD(d.getMinutes()), chave = (d = new Date()) => d.getFullYear() + '-' + doisD(d.getMonth() + 1) + '-' + doisD(d.getDate());
  const zero = d => { d = new Date(d); d.setHours(0, 0, 0, 0); return d; }, maisDias = (d, n) => { d = new Date(d); d.setDate(d.getDate() + n); return d; };
  const entreDias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DIA);
  const recTxt = r => r.cada ? 'a cada ' + (r.cada % 60 ? plural(r.cada, 'minuto', 'minutos') : plural(r.cada / 60, 'hora', 'horas')) + (r.de != null ? ' das ' + hm(r.de) + ' às ' + hm(r.ate) : '')
    : (r.dias.length === 7 ? 'todo dia' : r.dias.join() === '1,2,3,4,5' ? 'de segunda a sexta' : r.dias.join() === '0,6' ? 'no fim de semana' : lista(r.dias.map(i => DSN[i]))) + (r.horas.length ? ' às ' + lista(r.horas.map(hm)) : '');
  function proxima(r, t0) {
    if (r.uma) return r.uma > t0 ? r.uma : null;
    if (r.cada) { const p = r.cada * MIN, b = r.base || t0; for (let q = b + (Math.floor((t0 - b) / p) + 1) * p, i = 0; i < 3000; i++, q += p) { if (r.de == null) return q; const d = new Date(q), x = d.getHours() * 60 + d.getMinutes(); if (r.de <= r.ate ? x >= r.de && x <= r.ate : x >= r.de || x <= r.ate) return q; } return null; }
    for (let i = 0; i < 9; i++) { const d = maisDias(zero(t0), i); if (r.dias.includes(d.getDay())) for (const h of r.horas) { const q = new Date(d); q.setHours(0, h, 0, 0); if (q.getTime() > t0) return q.getTime(); } }
    return null;
  }
  function quando(f, o = {}) {               // data e hora soltas na frase -> { d, temDia, temHora } | { erro } | null
    const ag = new Date(o.agora || Date.now()), pre = '(?:^|\\s)(?:(?:ate|para|pra|em|no|na|n?o proximo|n?a proxima|proxim[oa]|desde)\\s+)?(?:o |a )?'; let d = null, m, mi = null, seg = false;
    if ((m = f.tira(new RegExp(`(?:^|\\s)(?:em|daqui a|daqui|dentro de)\\s+(${N}|meia)\\s*(minutos?|min|horas?|h)\\b`)))) { const v = m[1] === 'meia' ? .5 : valor(m[1]); return { d: new Date(+ag + v * (/^m/.test(m[2]) ? MIN : 60 * MIN)), temDia: true, temHora: true }; }
    if ((m = f.tira(new RegExp(`(?:^|\\s)(?:em|daqui a|daqui|dentro de)\\s+(${N})\\s+(dias?|semanas?|mes(?:es)?)\\b`)))) { const v = valor(m[1]); d = zero(ag); if (/^m/.test(m[2])) d.setMonth(d.getMonth() + v); else d.setDate(d.getDate() + v * (/^s/.test(m[2]) ? 7 : 1)); }
    else if (f.tira(new RegExp(pre + 'depois de amanha\\b'))) d = maisDias(zero(ag), 2);
    else if (f.tira(new RegExp(pre + 'amanha\\b'))) d = maisDias(zero(ag), 1);
    else if (f.tira(new RegExp(pre + 'hoje\\b'))) d = zero(ag);
    else if ((m = f.tira(new RegExp(pre + `(?:dia\\s+)?(\\d{1,2})[/.-](\\d{1,2})(?:[/.-](\\d{4}|\\d{2}))?(?![\\d:])`))) || (m = f.tira(new RegExp(pre + `(?:dia\\s+)?(${N}|primeiro)\\s+de\\s+(${ME.join('|')})(?:\\s+(?:de\\s+)?(\\d{4}))?\\b`)))) {
      const dd = m[1] === 'primeiro' ? 1 : valor(m[1]), mm = ME.includes(m[2]) ? ME.indexOf(m[2]) : +m[2] - 1; let a = m[3] ? +m[3] : ag.getFullYear(); if (a < 100) a += 2000;
      d = new Date(a, mm, dd); if (!m[3] && d < zero(ag)) d = new Date(++a, mm, dd); if (d.getMonth() !== mm || d.getDate() !== dd) return { erro: 'Essa data não existe no calendário.' };
    } else if ((m = f.tira(new RegExp(pre + `dia\\s+(${N}|primeiro)(?!\\w)`)))) { const dd = m[1] === 'primeiro' ? 1 : valor(m[1]); if (!(dd >= 1 && dd <= 31)) return { erro: 'Esse dia não existe.' }; d = new Date(ag.getFullYear(), ag.getMonth(), dd); if (d < zero(ag) || d.getDate() !== dd) for (let i = 1; i < 4; i++) { d = new Date(ag.getFullYear(), ag.getMonth() + i, dd); if (d.getDate() === dd) break; } }
    else if ((m = f.tira(/(?:^|\s)(?:n?a\s+)?semana que vem\b/))) d = maisDias(zero(ag), 7);
    else if ((m = f.tira(new RegExp(pre + `(${DS.join('|')})(?:[- ]feira)?(?: que vem)?\\b`)))) { let k = (DS.indexOf(m[1]) - ag.getDay() + 7) % 7; if (!k && /proxim|que vem/.test(m[0])) k = 7; d = maisDias(zero(ag), k); seg = !k; }
    let fim = null; if ((m = f.tira(new RegExp(`(?:^|\\s)(?:das|de)\\s+${HO}\\s+(?:as|ate as|ate|a)\\s+${HO}(?!\\w)`)))) { mi = hora(m, 1, true); fim = hora(m, 7, true); }
    else if ((m = f.tira(RH) || f.tira(RH2))) { mi = hora(m, 1, o.tarde); if (mi === null) return { erro: 'Esse horário não existe.' }; }
    if (!d && mi === null) return null;
    const temDia = !!d; d = d || zero(ag); if (mi !== null) { d.setHours(0, mi, 0, 0); if ((!temDia || seg) && d <= ag) d.setDate(d.getDate() + (seg ? 7 : 1)); }
    return { d, temDia, temHora: mi !== null, dur: fim !== null && fim > mi ? fim - mi : 0 };
  }
  const diaTxt = (d, ag = new Date()) => { const k = entreDias(ag, d); return k === 0 ? 'hoje' : k === 1 ? 'amanhã' : k === -1 ? 'ontem' : DSN[d.getDay()] + ', ' + doisD(d.getDate()) + '/' + doisD(d.getMonth() + 1) + (d.getFullYear() !== ag.getFullYear() ? '/' + d.getFullYear() : ''); };
  function duracao(f) {                      // "10 minutos", "1 hora e meia", "1h30", "90 segundos" -> ms
    const m = f.tira(new RegExp(`(?:^|\\s)(?:de\\s+|por\\s+|em\\s+|com\\s+|para\\s+)?(${N}|meia)\\s*(segundos?|seg|s|minutos?|min|horas?|h)(?:\\b|(?=\\d))(?:\\s*(?:e\\s+)?(meia\\b|${N})\\s*(segundos?|seg|minutos?|min)?)?`)); if (!m) return 0;
    const u = x => /^s/.test(x) ? 1e3 : /^m/.test(x) ? MIN : 60 * MIN, a = u(m[2]); let t = (m[1] === 'meia' ? .5 : valor(m[1])) * a; if (m[3]) t += m[3] === 'meia' ? a / 2 : valor(m[3]) * (m[4] ? u(m[4]) : a / 60); return t;
  }
  const relogio = ms => { const s = Math.max(0, Math.round(ms / 1e3)), h = Math.floor(s / 3600); return (h ? h + ':' + doisD(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + doisD(s % 60); };
  const separa = s => limpo(s, 3000).replace(/[.!?]+$/, '').split(/\s*[,;]\s*(?:e\s+)?|\s+e\s+(?:tamb[eé]m\s+)?/i).map(x => limpo(x.replace(/^(?:mais|os?|as?|um|uma)\s+(?=\S{3})/i, ''), 80)).filter(Boolean);
  const nomeDe = s => limpo(String(s || '').replace(/^(?:chamad[oa]|de nome|com o nome|d[aeo]s?|[ao]s?)\s+/i, '').replace(/^["'“”‘’]+|["'“”‘’]+$/g, ''), 60);
  function acha(a, s) {                      // por nome: igual, depois começo, depois pedaço, só se não houver dúvida
    const q = norm(nomeDe(s)), k = x => norm(x.nome || x.t || ''); if (!q) return null; const e = a.find(x => k(x) === q); if (e) return e;
    for (const g of [x => k(x).startsWith(q), x => k(x).includes(q), x => k(x).length > 3 && q.includes(k(x))]) { const v = a.filter(g); if (v.length === 1) return v[0]; if (v.length) return null; } return null;
  }
  function noInicio(a, s) { const n = alinha(s.replace(/^\s*(?:[oa]\s+)?["“']?/, x => ' '.repeat(x.length))), i = n.search(/\S/); let b = null; for (const x of a) { const k = norm(x.nome); if (i >= 0 && n.startsWith(k, i) && !/\w/.test(n[i + k.length] || '') && (!b || k.length > norm(b.nome).length)) b = x; } return b ? [b, s.slice(i + norm(b.nome).length).replace(/^["”']?\s*/, '')] : null; }
  function pares(s) {                        // "a=1, b=dois" -> objeto; null se não for isso
    const v = String(s || '').split(/;|\n|,(?=\s*[^\s,=][^,=]{0,40}=)|\s+e\s+(?=[^\s,=]{1,40}\s*=)/).map(x => x.trim()).filter(Boolean), o = Object.create(null); if (!v.length) return null;
    for (const x of v) { const m = /^["']?([^=\n"']{1,41}?)["']?\s*=\s*([\s\S]*)$/.exec(x); if (!m) return null; o[m[1].trim()] = m[2].trim().replace(/^(["'])([\s\S]*)\1$/, '$2'); } return o;
  }

  /* ---- guardar: no `guarda` (cifrado) se existir, senão no navegador. Em modo temporário fica só na memória ---- */
  const ARR = ['rotinas', 'hist', 'ganchos', 'apis', 'mcps', 'skills', 'desligadas', 'listas', 'tarefas', 'habitos', 'contagens', 'timers', 'agenda', 'lembretes', 'diario'];
  const arruma = x => { const e = { v: 1, crono: null, agua: { meta: 0, dias: {} } }; x = x && typeof x === 'object' ? x : {}; ARR.forEach(k => { e[k] = Array.isArray(x[k]) ? x[k].filter(y => y != null) : []; }); if (x.crono && typeof x.crono === 'object') e.crono = x.crono; if (x.agua && x.agua.dias) e.agua = x.agua; return e; };
  const LSK = 'vamia.automacao', LS = (() => { try { return R.localStorage || null; } catch (e) { return null; } })(); let ram = null, cofre = '';
  const loja = {
    async pega() {
      const g = V.usa('guarda'), l = LS ? JSON.parse(LS.getItem(LSK) || 'null') : ram; cofre = g && g.pega ? 'guarda' : LS ? 'navegador' : 'ram';
      if (cofre !== 'guarda') return l; const x = await g.pega('automacao', null); return x || l;                    // se o guarda falhar, o erro sobe: melhor não salvar do que apagar
    },
    async poe(x) { const s = JSON.parse(JSON.stringify(x)); ARR.forEach(k => { s[k] = s[k].filter(y => !y._a); }); const g = V.usa('guarda'); if (g && g.poe) { await g.poe('automacao', s); if (LS) LS.removeItem(LSK); } else if (LS) LS.setItem(LSK, JSON.stringify(s)); else ram = s; },
  };
  let E = arruma(null), fila = Promise.resolve(), pronto = null;
  const tranca = f => nav.locks && nav.locks.request ? nav.locks.request('vamia-automacao', f) : f();
  function junta(novo) { ARR.forEach(k => E[k].forEach(y => { if (y._a && !novo[k].some(z => z.id === y.id)) novo[k].push(y); })); E = novo; }
  function muda(f, ctx) {                    // lê de novo, muda e grava, um de cada vez (também entre abas)
    const r = fila.then(async () => {
      if (ctx && ctx.anonimo) { const ja = new Set(ARR.flatMap(k => E[k].map(y => y.id))), o = await f(E); ARR.forEach(k => E[k].forEach(y => { if (y && typeof y === 'object' && !ja.has(y.id)) y._a = 1; })); return o; }
      return tranca(async () => { const novo = arruma(await loja.pega()); ARR.forEach(k => E[k].forEach(y => { if (y._a) novo[k].push(y); })); const o = await f(novo); await loja.poe(novo); E = novo; return o; });
    }); fila = r.catch(() => {}); return r;
  }
  const carrega = () => (pronto = fila = fila.then(async () => { try { junta(arruma(await loja.pega())); } catch (e) { console.error('automacao: não abri o que estava guardado', e); } }));
  carrega(); V.on('servico', n => { if (n === 'guarda') carrega(); });

  /* ---- cada grupo vira uma habilidade; o comando é [certeza, regex, faz(m, ctx, p), só se(m, p)] ---- */
  const SOS = /\bsocorro\b|\bemergencia\b|\bsamu\b|\bambulancia\b|\bdesmai\w+|\bnao (?:esta |ta |consig\w+ )?respira\w*|\binfart\w+|\bconvuls\w+|\boverdose\b|\bme matar\b|\bsuicid\w+|\bnao quero mais viver\b|\b(?:tirar|acabar com) (?:a )?minha vida\b|\bsangrando\b|\bengasg\w+|\bdor no peito\b|\bpegando fogo\b|\b(?:fui|sendo|estao) (?:me )?assalt\w+|\bladrao\b|\bme (?:batendo|bateu|bate)\b|\b(?:lig\w+|cham\w+) (?:\w+ )?(?:policia|bombeiros?|19[023]|188|180)\b|\btomei (?:muit|tod|demais|\d+ (?:comprim|remed)|varios (?:comprim|remed))/;
  const grupos = {};
  function grupo(id, nome, exemplos, prioridade, C) {
    grupos[id] = C; C.forEach(c => { if (!c[1].hasIndices) c[1] = new RegExp(c[1].source, c[1].flags + 'd'); });
    V.registra({ id: 'auto-' + id, nome, exemplos, prioridade,
      entende(p, ctx) {
        const l = le(p); if (!l.n || SOS.test(l.n) && !/^importa/.test(l.n)) return null;
        for (const [certeza, re, f, se, longo] of C) { if (l.n.length > 1500 && !longo) continue; const m = casa(l, re); if (!m) continue; if (longo && l.c) { const i = m.findLastIndex((v, j) => j && v); if (i > 0 && l.t.endsWith(m[i])) m[i] += l.c; } const x = se ? se(m, p, ctx || {}) : true; if (!x) continue; return { certeza: typeof x === 'number' ? x : certeza, m, f, x }; } return null;
      },
      async faz(p, d, ctx) {
        await pronto; ctx = ctx || {};
        try { const r = await d.f(d.m, ctx, p, d.x); return r && ctx.anonimo && r.muda ? { ...r, texto: r.texto + '\n\nModo temporário: isso some quando você sair dele.' } : r; }
        catch (e) { if (e && e.recusado) throw e; console.error('auto-' + id, e); return ok('Não consegui fazer isso agora' + (e && e.message ? ': ' + md(e.message, 120) : '') + '. Não garanto que tenha sido salvo.', { certeza: .3, hud: ['ERRO'] }); }
      } });
  }
  const naoAchei = (que, s, a) => ok(`Não achei ${que} "${md(s, 60)}".` + (a.length ? ' Tenho: ' + a.map(x => md(x.nome, 40)).slice(0, 12).join(', ') + '.' : ''), { naoSei: false, hud: ['NAO ACHEI'] });
  const desfaz = (rotulo, f, ctx) => ({ rotulo, faz: async () => { await muda(f, ctx); return ok('Desfeito.', { hud: ['DESFEITO'] }); } });
  const VER = '(?:(?:me\\s+)?(?:mostr\\w+|diz|diga|fal[ae]|list[ae]r?|le|leia|ler|ver|veja|abr\\w+)\\s+|quais\\s+(?:sao\\s+)?|qual\\s+(?:e\\s+)?|(?:o\\s+)?que\\s+tem\\s+(?:n))?', AD = '(?:adicion\\w+|acrescent\\w+|coloc\\w+|coloqu\\w+|poe|por|ponha|bot[ae]r?|inclu\\w+|jog[ae]|anot\\w+|cri[ae]r?|cadastr\\w+|registr\\w+|marc\\w+|marqu\\w+)', DEL = '(?:apag\\w+|remov\\w+|exclu\\w+|delet\\w+|tir\\w+|cancel\\w+|esquec\\w+)';

  /* ---- alerta fora da conversa: rotina agendada, timer, lembrete ---- */
  const sosAberto = () => { const s = doc && doc.getElementById('sos'); return !!(s && !s.hidden); };
  function bip() { try { const A = R.AudioContext || R.webkitAudioContext, a = new A(), g = a.createGain(); g.connect(a.destination); [0, .3, .6].forEach(t => { const o = a.createOscillator(); o.frequency.value = 880; o.connect(g); g.gain.setValueAtTime(.2, a.currentTime + t); g.gain.setValueAtTime(0, a.currentTime + t + .18); o.start(a.currentTime + t); o.stop(a.currentTime + t + .2); }); setTimeout(() => a.close(), 1500); } catch (e) {} }
  function alerta(tipo, r) {
    const t = V.usa('tela'), g = V.usa('oculos'), texto = r.fala || r.texto; try { if (t && t.avisa) t.avisa(limpo(texto, 300)); } catch (e) {}
    if (!sosAberto()) { bip(); try { if (nav.vibrate) nav.vibrate([300, 150, 300]); } catch (e) {} try { if (g && g.hud && r.hud) g.hud(r.hud); if (g && g.fala) g.fala(texto); else if (V.usa('voz')) V.usa('voz').fala(texto, {}); } catch (e) {} }   // emergência na tela: não fala por cima
    try { if (doc && doc.hidden && R.Notification && Notification.permission === 'granted' && nav.serviceWorker) nav.serviceWorker.ready.then(s => s.showNotification('VAMIA', { body: limpo(texto, 200), icon: 'icon-192.png', tag: 'vamia-' + tipo })); } catch (e) {}
    V.emite('automacao', { tipo, r });
  }

  /* ================= 1. rotinas ================= */
  const LIM = { passos: 12, cadeia: 30, fundo: 3, cada: 15, espera: 300, passo: 90e3 };
  const CONHECE = /^(?:(?:que |as )?horas?|(?:a |que )?data|(?:o )?clima|(?:o )?tempo|(?:a )?previsao|(?:as |minhas |as minhas )?tarefas|(?:a |minha |a minha )?agenda|(?:os |meus )?(?:habitos|compromissos|lembretes)|(?:a )?bateria|(?:as )?noticias|(?:a |minha )?lista|meu dia|onde estou)\b/;
  function condicao(s) {                     // "se chover, avise" -> { c, ...dados, resto } ; null se não entende a condição
    const n = alinha(s), P = (re, f) => { const m = new RegExp('^(?:e\\s+)?(?:se|caso)\\s+(?:' + re + ')(?=\\s*(?:[,:;]|entao\\b|$)|\\s)').exec(n); return m && { ...f(m), resto: s.slice(m[0].length).replace(/^\s*[,:;]?\s*(?:ent[aã]o\s+)?[,:]?\s*/i, '') }; };
    const T = '(?:\\s+(?:hoje|agora|la fora))?';
    return P('(nao\\s+)?(?:(?:for|estiver|tiver|houver|vai|tiver previsao de|houver previsao de|for)\\s+)?(?:chover|chovendo|chuva)' + '(?:\\s+(hoje|amanha))?', m => ({ c: 'chuva', nao: !!m[1], dia: m[2] || 'hoje' }))
      || P(`(?:(?:a temperatura|estiver|fizer|tiver|for|passar)\\s*)+(?:de\\s+)?(mais|acima|maior|menos|abaixo|menor|passar)?\\s*(?:d[eoa]|que)?\\s*(${N})\\s*(?:graus|°\\s*c?)(?: celsius)?` + T, m => ({ c: 'temp', op: /men|abaixo/.test(m[1] || '') ? '<' : '>', v: valor(m[2]) }))
      || P('(?:estiver|fizer|tiver|for)\\s+(?:muito\\s+)?(frio|calor|quente)' + T, m => m[1] === 'frio' ? { c: 'temp', op: '<', v: 18, padrao: 1 } : { c: 'temp', op: '>', v: 30, padrao: 1 })
      || P(`(nao\\s+)?(?:for|hoje for)\\s+(?:um\\s+)?(${D1}(?:\\s+ou\\s+${D1})*|fim de semana|dia de semana|dia util)`, m => ({ c: 'dia', nao: !!m[1], dias: /fim/.test(m[2]) ? [0, 6] : /dia (?:de|util)/.test(m[2]) ? [1, 2, 3, 4, 5] : DS.map((d, i) => m[2].includes(d) ? i : -1).filter(i => i >= 0) }))
      || P(`(?:for|passar|ainda for)\\s+(antes|depois|mais)\\s+d(?:as|o|a|e)\\s+${HO}`, m => ({ c: 'hora', op: m[1] === 'antes' ? '<' : '>', v: hora(m, 2) }))
      || P('(?:eu\\s+)?(nao\\s+)?(?:tiver|houver|existir|tenho|ha)\\s+(?:algum[a]?\\s+)?(tarefas?|compromissos?|eventos?)(?:\\s+(atrasadas?|para hoje|pra hoje|hoje))?', m => ({ c: /^t/.test(m[2]) ? 'tarefas' : 'agenda', nao: !!m[1], q: /atras/.test(m[3] || '') ? 'atrasadas' : m[3] ? 'hoje' : '' }))
      || P(`(?:a\\s+)?bateria\\s+(?:do celular\\s+)?(?:estiver\\s+|for\\s+|ficar\\s+)?(?:(abaixo|menor|menos|acima|maior|mais)\\s+(?:de|que|do que))\\s+(${N})\\s*(?:%|por cento)?`, m => ({ c: 'bateria', op: /abaixo|men/.test(m[1]) ? '<' : '>', v: valor(m[2]) }))
      || P('(?:a|o)\\s+(?:resposta|resultado)(?:\\s+anterior)?\\s+(nao\\s+)?(?:contiver|conter|tiver|disser)\\s+["“]?([^,:;"”]{1,80}?)["”]?(?=\\s*(?:[,:;]|\\sentao\\b))', m => ({ c: 'texto', nao: !!m[1], v: m[2] }));
  }
  function passosDe(s) {                     // texto -> { passos } ou { erro }
    let v = /[;\n]/.test(s) ? s.split(/[;\n]+/) : s.split(/,\s+|,(?=\D)|\s+(?:e\s+)?(?:depois|em seguida)\s+/i); v = v.map(x => x.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean);
    if (v.length === 1 && !/[;\n]/.test(s)) { const x = v[0], c = [0]; for (const m of alinha(x).matchAll(/(?<!\b(?:[oa]s?|d[aeo]|n[ao]|meus?|minhas?|ver|mostra|diga|sobre|como|qual|quais|esta|se|que|e))\s+(?:e\s+)?(?=(?:que horas|clima|previsao do tempo|noticias|(?:as )?minhas tarefas|minha agenda|meus habitos|meus lembretes|meu dia|lista de compras|bateria|roda a rotina|diga|avisa)\b)/g)) c.push(m.index); v = c.map((i, k) => x.slice(i, c[k + 1]).trim().replace(/^e\s+/i, '')); }     // falado, sem vírgula
    if (!/[;\n]/.test(s)) v = v.flatMap(x => { const a = x.split(/\s+e\s+/i); return a.length > 1 && a.every(y => CONHECE.test(alinha(y))) ? a : [x.replace(/^e\s+/i, '')]; });
    const o = [];
    for (let i = 0; i < v.length; i++) {
      let x = v[i]; const n = alinha(x);
      if (/^(?:e\s+)?(?:se|caso)\s/.test(n)) { let c = condicao(x); while (!(c && c.resto) && v[i + 1] && (!c || c.c === 'texto' || !c.resto) && !/^(?:se|caso)\s/.test(alinha(v[i + 1]))) { x += ', ' + v[++i]; c = condicao(x); if (c) break; } if (!c) return { erro: 'Não entendi a condição "' + md(v[i], 80) + '".' }; if (!c.resto) return { erro: 'Falta dizer o que fazer em "' + md(x, 80) + '".' }; if (v[i + 1] && /^(?:senao|caso contrario)\b/.test(alinha(v[i + 1]))) x += ', ' + v[++i]; }
      x = limpo(x, 1000).replace(/\.+$/, ''); if (SOS.test(alinha(x))) return { erro: 'Pedido de socorro não entra em rotina: em emergência, fale direto comigo ou ligue 192, 190 ou 193.' };
      if (/^(?:cri|apag|agend|import|ativ|desativ|permit|revog|cadastr|edit)\w*\s+(?:\w+\s+){0,3}(?:rotina|skill|webhook|mcp|api|ferramenta)\b/.test(alinha(x))) return { erro: 'Uma rotina não pode mexer em rotinas, skills, webhooks ou permissões ("' + md(x, 60) + '").' };
      o.push(x);
    }
    return !o.length ? { erro: 'Faltam os passos.' } : o.length > LIM.passos ? { erro: `São ${o.length} passos; o limite é ${LIM.passos} por rotina.` } : { passos: o };
  }
  const rodando = new Map();
  const ctxDe = (ctx, est) => ({ mensagens: ctx.mensagens || [], assunto: null, projeto: ctx.projeto || null, regras: ctx.regras || {}, anonimo: !!ctx.anonimo, cadeia: est });
  const comPrazo = (p, ms, sinal) => new Promise((sim, nao) => { const t = setTimeout(() => nao(new Error('demorou demais')), ms); if (sinal) sinal.addEventListener('abort', () => nao(new Error('parado')), { once: true }); p.then(sim, nao).finally(() => clearTimeout(t)); });
  async function climaDe(est, ctx, dia) { est.clima = est.clima || {}; if (est.clima[dia] === undefined) { const r = await V.responde('vai chover ' + dia, { ctx: ctxDe(ctx, est) }); est.clima[dia] = r && !r.naoSei ? String(r.texto || '') : ''; } return est.clima[dia]; }
  async function avalia(c, est, ctx) {       // -> { v: true | false | null (não deu para saber), porque, padrao }
    const nega = (v, porque, padrao) => ({ v: v === null ? null : c.nao ? !v : v, porque, padrao }), ag = new Date();
    if (c.c === 'chuva') { const t = alinha(await climaDe(est, ctx, c.dia)), m = /chance de chuva(?: de| e de|:)?\s*(\d+)\s*%/.exec(t) || /(\d+)\s*% de chance de chuva/.exec(t); if (m) return nega(+m[1] >= 40, 'chance de chuva de ' + m[1] + '%', +m[1] >= 40 ? `Pode chover ${c.dia === 'hoje' ? 'hoje' : 'amanhã'}: chance de ${m[1]}%. Leve guarda-chuva.` : `Chuva pouco provável ${c.dia === 'hoje' ? 'hoje' : 'amanhã'}: ${m[1]}%.`); if (/sem chuva|nao (?:vai |deve )?chov/.test(t)) return nega(false, 'sem chuva', 'Sem previsão de chuva.'); if (/chuva|chov|garoa|temporal|trovoada/.test(t) && !/nao consegui|diga a cidade/.test(t)) return nega(true, 'previsão de chuva', 'Previsão de chuva. Leve guarda-chuva.'); return nega(null, 'não consegui a previsão do tempo'); }
    if (c.c === 'temp') { const m = /(-?\d+)\s*°\s*c?/i.exec(await climaDe(est, ctx, 'hoje')); return m ? nega(c.op === '<' ? +m[1] < c.v : +m[1] > c.v, 'temperatura de ' + m[1] + '°' + (c.padrao ? ', limite ' + c.v + '°' : ''), 'Está fazendo ' + m[1] + '°.') : nega(null, 'não consegui a temperatura'); }
    if (c.c === 'dia') return nega(c.dias.includes(ag.getDay()), 'hoje é ' + DSN[ag.getDay()], 'Hoje é ' + DSN[ag.getDay()] + '.');
    if (c.c === 'hora') { const x = ag.getHours() * 60 + ag.getMinutes(); return nega(c.v === null ? null : c.op === '<' ? x < c.v : x >= c.v, 'são ' + hm(x), 'São ' + hm(x) + '.'); }
    if (c.c === 'tarefas') { const v = tarefasDe(c.q); return nega(v.length > 0, plural(v.length, 'tarefa', 'tarefas'), 'Você tem ' + plural(v.length, 'tarefa', 'tarefas') + (c.q ? ' ' + (c.q === 'hoje' ? 'para hoje' : c.q) : '') + '.'); }
    if (c.c === 'agenda') { const v = eventosDe(ag); return nega(v.length > 0, plural(v.length, 'compromisso', 'compromissos'), 'Você tem ' + plural(v.length, 'compromisso', 'compromissos') + ' hoje.'); }
    if (c.c === 'bateria') { let b = null; try { b = Math.round((await nav.getBattery()).level * 100); } catch (e) {} return b === null ? nega(null, 'este navegador não informa a bateria') : nega(c.op === '<' ? b < c.v : b > c.v, 'bateria do celular em ' + b + '%', 'Bateria do celular em ' + b + '%.'); }
    if (c.c === 'texto') return est.ultimo == null ? nega(null, 'ainda não há resposta anterior') : nega(norm(est.ultimo).includes(norm(c.v)), 'resposta anterior', 'A resposta anterior ' + (c.nao ? 'não tem' : 'tem') + ' "' + md(c.v, 60) + '".');
    return nega(null, 'condição desconhecida');
  }
  async function umPasso(x, est, ctx) {      // -> { nome, texto, fala, hud, falhou?, pulou?, r? }
    if (est.sinal.aborted) throw new Error('parado'); if (++est.n > LIM.cadeia) return { nome: x, texto: 'Parei aqui: passou de ' + LIM.cadeia + ' passos em cadeia.', falhou: true, fim: true };
    const n = alinha(x); let m;
    if (/^(?:e\s+)?(?:se|caso)\s/.test(n)) {
      const c = condicao(x); if (!c) return { nome: x, texto: 'Não entendi a condição.', falhou: true };
      const p = c.resto.split(/\s*[,;]?\s*\b(?:sen[aã]o|caso contr[aá]rio)\b\s*[,:]?\s*/i), a = await avalia(c, est, ctx); if (a.v === null) return { nome: x, texto: 'Não verifiquei: ' + a.porque + '. Não fiz a ação.', falhou: true };
      const f = a.v ? p[0] : p[1]; if (!f) return { nome: x, texto: 'Condição não aconteceu (' + a.porque + ').', pulou: true };
      if (/^(?:me\s+)?avis(?:a|e|ar)(?:\s+me)?$/.test(alinha(f))) return { nome: 'Aviso', texto: a.padrao, fala: a.padrao, hud: [hudl(c.c === 'chuva' ? 'CHUVA' : c.c)] }; return umPasso(f, est, ctx);
    }
    if ((m = /^(?:me\s+)?(?:avis(?:a|e|ar)|dig[ao]|diz|diga|fal[ae]r?)(?:\s+(?:que|para mim|pra mim))?\s*[:,]?\s+(.+)$/s.exec(n)) && !new RegExp(`^(?:em|daqui|as|a cada|todo|quando)\\s`).test(m[1])) { const t = limpo(x.slice(x.length - m[1].length).replace(/^["“]|["”]$/g, ''), 500); return { nome: 'Aviso', texto: md(t, 500), fala: t, hud: [hudl(t)] }; }
    if ((m = new RegExp(`^(?:esper|aguard|paus)\\w*\\s+(?:por\\s+)?(${N}|meia)\\s*(s|seg|segundos?|min|minutos?|horas?)\\b`).exec(n))) { const s = m[1] === 'meia' ? 1800 : valor(m[1]) * (/^s/.test(m[2]) ? 1 : /^m/.test(m[2]) ? 60 : 3600); if (s > LIM.espera) return { nome: x, texto: 'Espera longa demais: o limite é 5 minutos.', falhou: true }; await comPrazo(new Promise(f => setTimeout(f, s * 1e3)), s * 1e3 + 5e3, est.sinal); return { nome: x, texto: 'Esperei ' + plural(s, 'segundo', 'segundos') + '.', pulou: true }; }
    if ((m = lerEnvio({ t: x, n }))) { const g = m.g; if (!g) return { nome: x, texto: 'Não achei esse webhook.', falhou: true }; const d = {}; for (const k in m.d) d[k] = String(m.d[k]).replace(/\{(resultado|tudo)\}/g, (_, q) => q === 'tudo' ? est.tudo.join('\n') : est.ultimo || ''); const r = await enviaGancho(g, d, ctx); return { nome: 'Webhook ' + g.nome, texto: r.texto, fala: r.fala, falhou: !r.enviado, r }; }
    const r = await comPrazo(V.responde(x, { ctx: ctxDe(ctx, est) }), LIM.passo, est.sinal); return { nome: x, texto: r.texto, fala: r.fala, hud: r.hud, falhou: !!r.naoSei, r };
  }
  async function rodaRotina(rt, ctx, modo) {
    const pai = ctx.cadeia, pilha = pai ? pai.pilha : [];
    if (pilha.includes(rt.id)) return ok(`A rotina "${md(rt.nome)}" chamaria a si mesma. Parei para não ficar rodando sem fim.`, { certeza: 1, naoSei: false }); if (pilha.length >= LIM.fundo) return ok('Rotinas demais uma dentro da outra. Parei aqui.');
    if (rodando.has(rt.id)) return ok(`A rotina "${md(rt.nome)}" já está rodando. Para interromper: "para a rotina".`);
    const cont = new AbortController(), est = { pilha: [...pilha, rt.id], n: pai ? pai.n : 0, sinal: cont.signal, ultimo: null, tudo: [] }, L = [], F = [], HU = [], t0 = Date.now(), fontes = [], acoes = [], anexos = []; let falhas = 0, parou = false; rodando.set(rt.id, cont); if (pai) pai.sinal.addEventListener('abort', () => cont.abort(), { once: true });
    try {
      for (const x of rt.passos) {
        let r; try { r = await umPasso(x, est, ctx); } catch (e) { if (cont.signal.aborted) { parou = true; break; } r = { nome: x, texto: 'Falhou: ' + md(e.message, 100), falhou: true }; }
        if (r.falhou) falhas++; else if (!r.pulou) { est.ultimo = r.texto; est.tudo.push(r.texto); }
        L.push('**' + md(r.nome, 80) + '**' + (r.falhou ? ' (não deu certo)' : '') + '\n' + r.texto); if (!r.pulou) { const f = r.fala && r.fala.trim() ? r.fala : String(r.texto).replace(/```[\s\S]*?```/g, '').replace(/[*#`|]/g, ''); F.push(limpo(f, 220)); if (r.hud && r.hud[0]) HU.push(hudl(r.hud[0])); }
        if (r.r) { fontes.push(...(r.r.fontes || [])); acoes.push(...(r.r.acoes || [])); anexos.push(...(r.r.anexos || [])); } if (r.fim) break;
      }
    } finally { rodando.delete(rt.id); if (pai) pai.n = est.n; }
    const h = { id: novoId(), nome: rt.nome, q: t0, modo, passos: L.length, falhas, parou }; if (!ctx.anonimo) await muda(e => { e.hist.push(h); e.hist = e.hist.slice(-60); }).catch(() => {});
    return ok('## ' + md(rt.nome) + '\n\n' + L.join('\n\n') + (parou ? '\n\nInterrompida a pedido.' : '') + (falhas ? '\n\n' + plural(falhas, 'passo não deu', 'passos não deram') + ' certo.' : ''), { fala: F.join('. ').replace(/([.!?])\.\s/g, '$1 ').slice(0, 700), hud: HU.length ? HU.slice(0, 4) : [hudl(rt.nome), 'PRONTO'], fontes: fontes.slice(0, 10), acoes: acoes.slice(0, 6), anexos, falhas, certeza: falhas ? .6 : .95 });
  }
  const agTxt = r => r.rec ? (r.ativa === false ? 'pausada' : r.rec.uma ? diaTxt(new Date(r.rec.uma)) + ' às ' + hd(new Date(r.rec.uma)) : recTxt(r.rec)) : 'sem horário';
  function horarioDe(f) {                    // agenda dentro do nome ou depois: { rec } | { erro } | {}
    const r = recorre(f); if (r) { if (r.erro) return r; if (r.cada) { if (r.cada < LIM.cada) return { erro: `O menor intervalo é de ${LIM.cada} minutos.` }; return { rec: { ...r, base: Date.now() } }; } if (!r.horas.length) return { erro: 'Em que horário? Por exemplo: "todo dia às 7".' }; return { rec: r }; }
    const q = quando(f); if (!q) return {}; if (q.erro) return q; if (!q.temHora) return { erro: 'Em que horário?' }; return q.d > Date.now() ? { rec: { uma: +q.d } } : { erro: 'Esse horário já passou.' };
  }
  const ABERTO = 'Só funciona com o app aberto: sem servidor, ninguém acorda o celular por mim.';
  async function criaRotina(m, ctx) {
    let nomeT = m[1] || '', gat = ''; const g = /\s*,?\s*quando eu (?:disser|falar)\s+["“]?(.+?)["”]?$/i.exec(nomeT); if (g) { gat = norm(g[1]); nomeT = nomeT.slice(0, g.index); }
    const f = fatia(nomeT); let h = horarioDe(f); if (h.erro) return ok(h.erro); const nome = nomeDe(f.resto()); let corpo = m[2] || '';
    if (!nome) return ok('Qual o nome da rotina? Exemplo: "cria uma rotina bom dia: que horas são, clima, minhas tarefas".'); if (!corpo) return ok(`O que a rotina "${md(nome)}" deve fazer? Diga tudo junto, separado por vírgula: "cria uma rotina ${md(nome)}: que horas são, clima, minhas tarefas".`);
    if (!h.rec) { const v = corpo.split(/[,;\n]/), u = fatia(v[v.length - 1]), z = horarioDe(u); if (v.length > 1 && z.rec && !/[^.!?\s]/.test(u.resto())) { h = z; corpo = corpo.slice(0, corpo.length - v[v.length - 1].length - 1); } }
    const ps = passosDe(corpo); if (ps.erro) return ok(ps.erro + ' Não criei a rotina.', { sugestoes: ['ajuda com rotinas'] });
    const ja = E.rotinas.find(r => norm(r.nome) === norm(nome)); if (ja && !await V.confirma(`Já existe a rotina "${nome}" com ${plural(ja.passos.length, 'passo', 'passos')}. Trocar pela nova?`)) return ok('Mantive a rotina antiga.'); if (!ja && E.rotinas.length >= 50) return ok('Já são 50 rotinas. Apague alguma antes.');
    const r = { id: ja ? ja.id : novoId(), nome, gat, passos: ps.passos, ativa: true, ...(h.rec ? { rec: h.rec, prox: proxima(h.rec, Date.now()) } : ja && ja.rec ? { rec: ja.rec, prox: ja.prox, ativa: ja.ativa } : {}) };
    await muda(e => { e.rotinas = e.rotinas.filter(x => x.id !== r.id); e.rotinas.push(r); }, ctx);
    return ok(`Rotina **${md(nome)}** pronta:\n\n` + r.passos.map((x, i) => (i + 1) + '. ' + md(x, 200)).join('\n') + (r.rec ? '\n\nVai rodar ' + agTxt(r) + '. ' + ABERTO : ''), { muda: 1, fala: `Rotina ${nome} pronta, com ${plural(r.passos.length, 'passo', 'passos')}` + (r.rec ? ', ' + agTxt(r) + ', com o app aberto' : ''), hud: ['ROTINA', hudl(nome), 'PRONTA'], sugestoes: ['roda a rotina ' + nome] });
  }
  const comRotina = f => async (m, ctx, p) => { const r = acha(E.rotinas, m[1]); return r ? f(r, m, ctx, p) : naoAchei('a rotina', nomeDe(m[1]), E.rotinas); };
  const RO = '(?:(?:a|minha|essa)\\s+)?rotina\\s+(?:d[aeo]\\s+|chamada\\s+)?';
  grupo('rotinas', 'Rotinas', ['cria uma rotina bom dia: que horas são, clima, minhas tarefas', 'roda a rotina bom dia', 'agenda a rotina bom dia todo dia às 7'], 30, [
    [.97, /^(?:ajuda|como (?:funciona|uso|faco|crio))\s+(?:com |as |uma |de |para )*(?:rotinas?|automacao|automacoes)$|^o que voce (?:consegue|pode) automatizar$/, () => ok('Uma **rotina** faz vários pedidos em cadeia.\n\n- Criar: `cria uma rotina bom dia: que horas são, clima, minhas tarefas`\n- Com condição: `cria uma rotina sair: clima, se chover, avise, senão diga bom passeio`\n- Agendar: `agenda a rotina bom dia de segunda a sexta às 6:40`\n- Rodar, parar, ver: `roda a rotina bom dia`, `para a rotina`, `histórico das rotinas`\n\nCondições: chuva, temperatura, dia da semana, hora, tarefas, compromissos, bateria do celular e texto da resposta anterior.\n\nLimites: ' + LIM.passos + ' passos por rotina, intervalo mínimo de ' + LIM.cada + ' minutos, e uma rotina não chama a si mesma. ' + ABERTO)],
    [.97, rx`^(?:cri|faz|faca|mont|nov|adicion|salv|program)\w*\s+(?:(?:uma|a|minha)\s+)?(?:nova\s+)?rotina\b\s*(?:(?:chamada|de nome|com o nome)\s+)?([^:;\n]*?)\s*(?::|\s(?:com os passos|que faz|que diz|fazendo|com)\s|$)\s*(.*)$`, criaRotina, null, true],
    [.97, rx`^(?:agend|program|marc)\w*\s+${RO}(.+)$`, async (m, ctx) => { const f = fatia(m[1]), h = horarioDe(f); const r = acha(E.rotinas, f.resto()); if (!r) return naoAchei('a rotina', f.resto() || m[1], E.rotinas); if (!h.rec) return ok(h.erro || 'Quando? Por exemplo: "todo dia às 7", "de segunda a sexta às 6:40" ou "a cada 2 horas".'); await muda(e => { const x = e.rotinas.find(y => y.id === r.id); if (x) { x.rec = h.rec; x.ativa = true; x.falhas = 0; x.prox = proxima(h.rec, Date.now()); } }, ctx); return ok(`Rotina **${md(r.nome)}** agendada: ${agTxt({ rec: h.rec })}. ${ABERTO}`, { muda: 1, hud: ['AGENDADA', hudl(r.nome)] }); }],
    [.97, rx`^(?:paus\w+|desativ\w+|desagend\w+|(?:tir|remov|cancel)\w+\s+(?:o\s+)?(?:agendamento|horario)\s+d)\s*${RO}(.+)$`, comRotina(async (r, m, ctx) => { await muda(e => { const x = e.rotinas.find(y => y.id === r.id); if (x) x.ativa = false; }, ctx); return ok(`A rotina **${md(r.nome)}** não roda mais sozinha. Você ainda pode pedir por ela.`, { muda: 1, hud: ['PAUSADA'] }); })],
    [.97, rx`^(?:retom|reativ|ativ|despaus)\w+\s+${RO}(.+)$`, comRotina(async (r, m, ctx) => { if (!r.rec) return ok(`A rotina "${md(r.nome)}" não tem horário. Diga: "agenda a rotina ${md(r.nome)} todo dia às 7".`); const q = proxima(r.rec, Date.now()); if (!q) return ok('O horário dessa rotina já passou. Agende de novo.'); await muda(e => { const x = e.rotinas.find(y => y.id === r.id); if (x) { x.ativa = true; x.falhas = 0; x.prox = q; } }, ctx); return ok(`A rotina **${md(r.nome)}** voltou: ${recTxtSeguro(r)}.`, { muda: 1 }); })],
    [.97, /^(?:par[ae]|parar|cancel\w+|interromp\w+|abort\w+)\s+(?:(?:a|as|essa|essas|todas as)\s+)?rotinas?(?:\s+agora)?$/, () => { const n = rodando.size; rodando.forEach(c => c.abort()); return ok(n ? 'Parei a rotina.' : 'Nenhuma rotina está rodando agora.', { hud: [n ? 'PAREI' : 'NADA'] }); }],
    [.97, rx`^${DEL}\s+${RO}(.+)$`, comRotina(async (r, m, ctx) => { if (!await V.confirma(`Apagar a rotina "${r.nome}"?`)) return ok('Não apaguei.'); await muda(e => { e.rotinas = e.rotinas.filter(x => x.id !== r.id); }, ctx); return ok(`Apaguei a rotina ${md(r.nome)}.`, { muda: 1, hud: ['APAGADA'] }); })],
    [.97, rx`^(?:${VER}(?:o\s+)?)historico\s+(?:d[aeo]s?\s+)?(?:minhas?\s+)?rotinas?$|^quando (?:a rotina|as rotinas) (?:rodou|rodaram)$`, () => ok(E.hist.length ? '**Últimas rotinas**\n\n' + E.hist.slice(-15).reverse().map(h => `- ${diaTxt(new Date(h.q))} ${hd(new Date(h.q))}: ${md(h.nome)}, ` + (h.modo === 'perdida' ? 'perdida (app fechado)' : h.parou ? 'interrompida' : h.falhas ? plural(h.falhas, 'falha', 'falhas') + ' em ' + plural(h.passos, 'passo', 'passos') : 'tudo certo') + (h.modo === 'agenda' ? ', no horário' : '')).join('\n') : 'Nenhuma rotina rodou ainda.')],
    [.96, rx`^(?:${VER})(?:as\s+)?(?:minhas\s+|as\s+)?rotinas$|^que rotinas (?:eu )?tenho$`, () => ok(E.rotinas.length ? '**Suas rotinas**\n\n' + E.rotinas.map(r => `- **${md(r.nome)}**: ${plural(r.passos.length, 'passo', 'passos')}, ${agTxt(r)}`).join('\n') : 'Você ainda não tem rotinas. Experimente: "cria uma rotina bom dia: que horas são, clima, minhas tarefas".', { fala: E.rotinas.length ? 'Suas rotinas: ' + lista(E.rotinas.map(r => r.nome)) : undefined, hud: E.rotinas.length ? E.rotinas.slice(0, 4).map(r => hudl(r.nome)) : ['SEM ROTINA'] })],
    [.96, rx`^(?:mostr\w+|ver|veja|o que (?:tem n|faz)|abr\w+|explic\w+)\s*${RO}(.+)$`, comRotina(r => ok(`**${md(r.nome)}** (${agTxt(r)})\n\n` + r.passos.map((x, i) => (i + 1) + '. ' + md(x, 200)).join('\n') + (r.gat ? '\n\nTambém roda quando você diz "' + md(r.gat) + '".' : '')))],
    [.97, rx`^(?:rod[ae]r?|execut\w+|faz|faca|inici\w+|comec\w+|toc\w+|dispar\w+)?\s*${RO}(.+?)(?:\s+agora)?$`, comRotina((r, m, ctx) => rodaRotina(r, ctx, 'pedido')), m => /^\s*rotina/.test(alinha(m[0])) ? acha(E.rotinas, m[1]) : true],
    [.97, /^(.{2,60})$/, (m, ctx) => { const r = E.rotinas.find(x => x.gat && x.gat === norm(m[1])); return r ? rodaRotina(r, ctx, 'pedido') : null; }, m => E.rotinas.some(x => x.gat && x.gat === norm(m[1]))],
  ]);
  const recTxtSeguro = r => r.rec.uma ? diaTxt(new Date(r.rec.uma)) + ' às ' + hd(new Date(r.rec.uma)) : recTxt(r.rec);

  /* ================= 2. webhooks de saída ================= */
  const endereco = s => { let u; try { u = new URL(String(s).replace(/[.,;)]+$/, '')); } catch (e) { return { erro: 'Esse endereço não é válido.' }; } const casaL = /^(?:localhost|127\.0\.0\.1)$/.test(u.hostname); if (u.protocol !== 'https:' && !(casaL && u.protocol === 'http:')) return { erro: 'Só aceito endereço que começa com https://.' }; if (u.username || u.password) return { erro: 'Não aceito senha dentro do endereço.' }; if (u.href.length > 2000) return { erro: 'Esse endereço é grande demais.' }; return { u }; };
  const tapa = url => { try { const u = new URL(url), r = u.pathname + u.search; return u.host + (r.length < 2 ? r : '/…' + (r.length > 12 ? r.slice(-4) : '')); } catch (e) { return '?'; } };                    // o fim do endereço de um webhook é um segredo
  const ritmo = new Map(), rapido = (id, max = 10) => { const a = (ritmo.get(id) || []).filter(t => t > Date.now() - MIN); ritmo.set(id, a); if (a.length >= max) return false; a.push(Date.now()); return true; };
  const corpoDe = (g, d) => g.fmt === 'json' ? { tipo: g.cego ? 'text/plain' : 'application/json', corpo: JSON.stringify(d) } : { tipo: 'application/x-www-form-urlencoded', corpo: new URLSearchParams(Object.entries(d).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)])).toString() };
  async function texto(r, max = 4000) { const t = await comPrazo(r.text(), 10e3).catch(() => ''); return t.slice(0, max); }
  const aviso = t => { const c = V.usa('confianca'); try { return c && c.suspeito && c.suspeito(t) ? '\n\nAtenção: esse texto parece trazer instruções escondidas. Mostrei só como dado e não obedeci.' : ''; } catch (e) { return ''; } };
  const semRede = () => nav.onLine === false;
  async function enviaGancho(g, d, ctx, o = {}) {
    const dados = { ...d, quando: new Date().toISOString(), origem: 'VAMIA' }, { tipo, corpo } = corpoDe(g, dados); if (corpo.length > 1e5) return ok('Isso é grande demais para um webhook (' + Math.round(corpo.length / 1e3) + ' mil letras). O limite é 100 mil. Não enviei.', { enviado: false });
    if (semRede()) return ok('Sem internet agora. Não enviei.', { enviado: false, hud: ['SEM REDE'] });
    const previa = 'POST para ' + tapa(g.url) + '\nFormato: ' + tipo + '\n\n' + corpo, legivel = Object.entries(dados).map(([k, v]) => k + ': ' + v).join('\n');
    if (!g.sempre && !await V.confirma(`Enviar para o webhook "${g.nome}"?\n\n${previa.length > 3000 ? previa.slice(0, 3000) + '\n… mais ' + (previa.length - 3000) + ' letras' : previa}` + (g.fmt === 'json' ? '' : `\n\nLendo:\n${legivel.slice(0, 1500)}`))) return ok('Certo, não enviei nada.', { enviado: false, hud: ['CANCELADO'] });
    if (!rapido(g.id)) return ok(`Já foram 10 envios para "${md(g.nome)}" no último minuto. Parei para evitar repetição sem fim.`, { enviado: false });
    const foi = '\n\nEnviado:\n' + cerca(previa); let r;
    try { r = await V.rede(g.url, { method: 'POST', headers: { 'content-type': tipo }, body: corpo, mode: g.cego ? 'no-cors' : 'cors', motivo: 'webhook ' + g.nome, confirmado: true, ms: 15000 }); }
    catch (e) {
      if (e.recusado) return ok('A internet não foi autorizada. Não enviei.', { enviado: false }); const st = /^resposta (\d+) /.exec(e.message || '');
      if (st && st[1] === '0') return ok(`Mandei para **${md(g.nome)}** no modo sem resposta: o navegador não deixa ver se chegou. Confira lá.` + foi, { enviado: true, certeza: .7, fala: 'Mandei, mas não dá para ver se chegou. Confira lá.', hud: ['ENVIADO', 'CONFIRA'] });
      if (st) return ok(`O webhook **${md(g.nome)}** recusou: código ${st[1]}.` + ({ 404: ' O endereço pode ter mudado ou o fluxo está desligado.', 410: ' Esse webhook foi apagado.', 429: ' Limite de uso do serviço.', 401: ' Ele exige senha, que eu não guardo.', 403: ' Acesso negado.' }[st[1]] || ''), { enviado: false, hud: ['RECUSADO', st[1]] });
      const m = e.name === 'AbortError' ? 'O webhook demorou demais para responder.' : 'O navegador não me deixou ler a resposta (o serviço não libera páginas da web, o chamado CORS) ou a conexão falhou.';
      return ok(m + ` O pedido **pode ter chegado**: confira em ${md(g.nome)} antes de repetir.\n\nSe chegou, ligue o modo cego (envia sem ver a resposta). Se não chegou, copie os dados e use outro caminho.`, { enviado: false, talvez: true, certeza: .5, fala: 'Não consegui ver a resposta. Pode ter chegado, confira lá antes de repetir.', hud: ['CONFIRA'], acoes: [...(g.cego ? [] : [{ rotulo: 'Ligar modo cego', faz: async () => { await muda(x => { const y = x.ganchos.find(z => z.id === g.id); if (y) y.cego = true; }, ctx); return ok(`Modo cego ligado em ${md(g.nome)}. Os próximos envios vão sem esperar resposta. Não reenviei nada.`); } }]), copiar(corpo, 'Copiar dados')] });
    }
    const t = await texto(r, 600); if (!ctx.anonimo) await muda(e => { const x = e.ganchos.find(y => y.id === g.id); if (x) x.ult = Date.now(); }).catch(() => {});
    return ok(`${o.teste ? 'Teste enviado' : 'Enviei'} para **${md(g.nome)}**. Ele respondeu ${r.status}.` + (t.trim() ? '\n\nResposta:\n' + cerca(t, 600) + aviso(t) : '') + foi, { enviado: true, fala: 'Enviado para ' + g.nome, hud: ['ENVIADO'] });
  }
  function lerEnvio(l) {                     // "envia X para o webhook casa", "manda para o webhook casa: a=1"
    const m = casa(l, rx`^(?:envi|mand|dispar|acion|cham|notifi)\w*\s+(?:(.+?)\s+)?(?:(?:para|pro|pra|ao|no|pelo)\s+)?(?:o\s+|meu\s+)?webhook\s+(.+)$`); if (!m) return null; if (l.c && m[2]) m[2] += l.c;
    const a = noInicio(E.ganchos, nomeSeguro(m[2])); if (!a) return { nome: m[2] }; let r = a[1].replace(/^\s*(?:[:,-]|\b(?:com|dizendo|que|avisando|o texto|a mensagem|os dados)\b)\s*/i, '').replace(/^(?:o texto|a mensagem|os dados|que)\s*:?\s+/i, ''); if (m[1] && !r) r = m[1].replace(/^(?:o texto|a mensagem|isso:?)\s+/i, '').replace(/^["“]|["”]$/g, ''); return { g: a[0], d: pares(r) || { texto: r } };
  }
  const nomeSeguro = s => s.replace(/^(?:chamado|do|da|de)\s+/i, '');
  const comGancho = f => async (m, ctx) => { const g = acha(E.ganchos, m[1]); return g ? f(g, m, ctx) : naoAchei('o webhook', nomeDe(m[1]), E.ganchos); };
  const poeGancho = (g, o, ctx) => muda(e => { const x = e.ganchos.find(y => y.id === g.id); if (x) Object.assign(x, o); }, ctx);
  const WH = '(?:(?:o|meu|esse)\\s+)?webhook\\s+(?:d[aeo]\\s+)?';
  grupo('webhooks', 'Webhooks de saída', ['cadastra o webhook casa https://…', 'envia para o webhook casa: cheguei', 'lista os webhooks'], 30, [
    [.9, rx`^(?:cadastr|adicion|salv|guard|registr|cri|configur|conect|coloc|lig)\w*\s+(?:(?:o|um|meu)\s+)?(?:novo\s+)?webhook\b(?!.*https?:)(?:\s+(?:chamado|d[aeo]|para|pro)?\s*(\S+))?.*$`, m => { const n = m[1] ? nomeDe(m[1]) : 'casa'; return ok(`Falta o **endereço** do webhook. No ${m[1] ? md(n, 30) : 'serviço (Make, Zapier, n8n…)'}, crie um fluxo que comece com "webhook" e copie o endereço que ele mostra. Depois diga:\n\n\`cadastra o webhook ${md(n, 30)} https://…\``, { sugestoes: ['o que é webhook'] }); }],
    [.96, /(?=.*\bwebhooks?\b)(?:^|\s)(?:receber?|recebe|escutar?)\b.*\bwebhooks?\b|webhooks? de entrada/, () => ok('**Receber webhook não dá**: para outro serviço me chamar, precisa existir um endereço ligado 24 horas, ou seja, um servidor. Eu moro só no seu navegador.\n\nO que funciona sem servidor:\n- **Link com pedido pronto**: `cria um link com o pedido minhas tarefas`. Quem abre vê o texto preenchido; nada roda sem você tocar em enviar.\n- **Compartilhar para a VAMIA**: com o app instalado, o menu Compartilhar do Android pode trazer texto para cá.\n- **Eu busco**: `cadastra a api …` e uma rotina que consulta de tempos em tempos, com o app aberto.\n- **O outro serviço avisa por fora**: e-mail ou Telegram, e você me mostra a mensagem.')],
    [.95, /^(?:como (?:eu )?(?:us|conect|integr|lig)\w*|ajuda (?:com|sobre)|o que e)\s+(?:.*\b)?(?:webhooks?|zapier|make\.com|n8n|ifttt)\b/, () => ok('**Webhook** é um endereço que recebe dados e dispara um fluxo em outro serviço.\n\n1. No serviço, crie um fluxo que começa com webhook e copie o endereço. Make: "Custom webhook". Zapier: "Webhooks by Zapier, Catch Hook". n8n: nó "Webhook". IFTTT: serviço "Webhooks".\n2. Aqui: `cadastra o webhook casa https://…`\n3. `testa o webhook casa`\n4. `envia para o webhook casa: cheguei em casa` ou `envia para o webhook casa: sala=1, luz=ligada`\n\nEsses serviços têm limites no plano grátis, e o recurso de webhook pode ser pago em alguns. Isso muda: confira no site deles. O n8n pode rodar no seu próprio computador.\n\nEu mostro o que vai ser enviado e peço confirmação a cada vez, a não ser que você diga `permite sempre o webhook casa`.')],
    [.97, rx`^(?:cadastr|adicion|salv|guard|registr|cri|configur|conect|coloc)\w*\s+(?:(?:o|um|meu)\s+)?(?:novo\s+)?webhook\b\s*(?:(?:chamado|de nome|com o nome)\s+)?(.*?)(?:\s+com)?(?:\s+(?:o|a|no|em))?\s*(?:\b(?:endereco|url|link)\b)?\s*[:=]?\s*(https?:\/\/\S+)(.*)$`, async (m, ctx) => {
      const { u, erro } = endereco(m[2]); if (erro) return ok(erro + ' Não cadastrei.'); const nome = nomeDe(m[1].replace(/[:,=]\s*$/, '')) || (/make\.com$/.test(u.hostname) ? 'make' : /zapier\.com$/.test(u.hostname) ? 'zapier' : /ifttt\.com$/.test(u.hostname) ? 'ifttt' : /n8n/.test(u.hostname) ? 'n8n' : u.hostname);
      const ja = E.ganchos.find(g => norm(g.nome) === norm(nome)); if (ja && !await V.confirma(`Já existe o webhook "${nome}" em ${tapa(ja.url)}. Trocar por ${tapa(u.href)}? A permissão permanente, se houver, é retirada.`)) return ok('Mantive o antigo.');
      const g = { id: ja ? ja.id : novoId(), nome, url: u.href, fmt: /\bjson\b/i.test(m[3]) ? 'json' : 'form', cego: false, sempre: false }; await muda(e => { e.ganchos = e.ganchos.filter(x => x.id !== g.id); e.ganchos.push(g); }, ctx);
      return ok(`Webhook **${md(nome)}** cadastrado em \`${tapa(g.url)}\`. O endereço funciona como senha: não mostro inteiro e não vai para lugar nenhum.\n\nAntes de cada envio eu mostro os dados e pergunto.`, { muda: 1, hud: ['WEBHOOK', 'OK'], sugestoes: ['testa o webhook ' + nome] });
    }],
    [.97, rx`^(?:${VER})(?:os\s+|meus\s+|os meus\s+)?webhooks$`, () => ok(E.ganchos.length ? '**Webhooks**\n\n' + E.ganchos.map(g => `- **${md(g.nome)}**: \`${tapa(g.url)}\`, ${g.fmt === 'json' ? 'JSON' : 'formulário'}${g.cego ? ', sem resposta' : ''}, ${g.sempre ? '**envia sem perguntar**' : 'pergunta sempre'}`).join('\n') : 'Nenhum webhook cadastrado. Diga: "cadastra o webhook casa https://…".')],
    [.97, rx`^(?:test|experiment)\w*\s+${WH}(.+)$`, comGancho((g, m, ctx) => enviaGancho(g, { texto: 'teste da VAMIA' }, ctx, { teste: 1 }))],
    [.97, rx`^(?:permit|autoriz|liber)\w*\s+(?:sempre\s+)?${WH}(.+?)(?:\s+(?:sempre|sem perguntar))?$`, comGancho(async (g, m, ctx) => { if (!await V.confirma(`Permitir que eu envie para "${g.nome}" (${tapa(g.url)}) SEM perguntar, inclusive em rotinas agendadas? Para voltar atrás: "revoga o webhook ${g.nome}".`)) return ok('Continuo perguntando a cada envio.'); await poeGancho(g, { sempre: true }, ctx); return ok(`Agora envio para **${md(g.nome)}** sem perguntar. Para voltar atrás: \`revoga o webhook ${md(g.nome)}\`.`, { muda: 1 }); })],
    [.97, rx`^(?:revog\w+|desautoriz\w+|bloque\w+|pergunt\w+ sempre (?:n|para )|(?:tir|remov)\w+ a permissao d)\s*${WH}(.+)$`, comGancho(async (g, m, ctx) => { await poeGancho(g, { sempre: false }, ctx); return ok(`Permissão retirada: volto a perguntar antes de cada envio para **${md(g.nome)}**.`, { muda: 1 }); })],
    [.97, rx`^(lig|ativ|us|deslig|desativ)\w*\s+(?:o\s+)?modo\s+(?:sem resposta|cego)\s+(?:n|d|para |em )?${WH}(.+)$`, async (m, ctx) => { const g = acha(E.ganchos, m[2]); if (!g) return naoAchei('o webhook', m[2], E.ganchos); const l = !/^des/i.test(m[1]); await poeGancho(g, { cego: l }, ctx); return ok(l ? `Modo cego ligado em ${md(g.nome)}: envio, mas não vejo se chegou.` : `Modo cego desligado em ${md(g.nome)}.`, { muda: 1 }); }],
    [.97, rx`^(?:us\w+|mud\w+|troc\w+|coloc\w+)\s+(?:o\s+)?(?:formato\s+)?(?:para\s+)?(json|formulario)\s+(?:n|d|para |em )?${WH}(.+)$`, async (m, ctx) => { const g = acha(E.ganchos, m[2]); if (!g) return naoAchei('o webhook', m[2], E.ganchos); const f = /json/i.test(m[1]) ? 'json' : 'form'; await poeGancho(g, { fmt: f }, ctx); return ok(`O webhook ${md(g.nome)} agora recebe ${f === 'json' ? 'JSON. Alguns serviços só aceitam JSON de páginas da web se o CORS estiver liberado' : 'formulário, o formato mais compatível'}.`, { muda: 1 }); }],
    [.97, rx`^${DEL}\s+${WH}(.+)$`, comGancho(async (g, m, ctx) => { if (!await V.confirma(`Apagar o webhook "${g.nome}"? O endereço some daqui.`)) return ok('Não apaguei.'); await muda(e => { e.ganchos = e.ganchos.filter(x => x.id !== g.id); }, ctx); return ok(`Apaguei o webhook ${md(g.nome)}.`, { muda: 1 }); })],
    [.96, /^(?:envi|mand|dispar|acion|cham|notifi)\w*\s+.*\bwebhook\s+\S/, (m, ctx, p) => { const x = lerEnvio(le(p)); return !x ? null : x.g ? enviaGancho(x.g, x.d, ctx) : naoAchei('o webhook', x.nome, E.ganchos); }, null, true],
  ]);

  /* ================= 3. APIs da pessoa e servidores MCP ================= */
  function mostraDado(j, t) {                // JSON simples vira tabela; o resto, bloco de código
    const cel = v => md(v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v, 80), linhas = Array.isArray(j) && j.length && j.every(x => x && typeof x === 'object' && !Array.isArray(x)) ? j : null;
    if (linhas) { const k = [...new Set(linhas.slice(0, 20).flatMap(x => Object.keys(x)))].slice(0, 6); return '| ' + k.map(cel).join(' | ') + ' |\n|' + k.map(() => '---|').join('') + '\n' + linhas.slice(0, 20).map(x => '| ' + k.map(c => cel(x[c])).join(' | ') + ' |').join('\n') + (linhas.length > 20 ? `\n\nMostrei 20 de ${linhas.length}.` : ''); }
    if (j && typeof j === 'object' && !Array.isArray(j) && Object.keys(j).length && Object.keys(j).length <= 15 && Object.values(j).every(v => v === null || typeof v !== 'object')) return Object.entries(j).map(([k, v]) => `- ${cel(k)}: ${cel(v)}`).join('\n');
    return cerca(j === undefined ? t : JSON.stringify(j, null, 2));
  }
  const falhaRede = (e, que) => { const st = /^resposta (\d+) /.exec(e.message || ''); return ok(e.recusado ? 'A internet não foi autorizada.' : st ? `${que} respondeu com erro ${st[1]}.` + (/^40[13]$/.test(st[1]) ? ' Ele exige login ou chave, que eu não guardo.' : '') : e.name === 'AbortError' || /demorou/.test(e.message) ? `${que} demorou demais.` : e instanceof TypeError ? `Não consegui falar com ${que}: a conexão falhou ou o serviço não aceita chamadas de páginas da web (CORS). Isso só o dono do serviço pode liberar.` : `${que}: ${md(e.message, 200)}`, { certeza: .5, hud: ['FALHOU'] }); };
  async function usaApi(a, d, ctx) {
    const falta = a.campos.filter(c => !(c in d)); if (falta.length) return ok(`A API **${md(a.nome)}** precisa de: ${falta.map(x => md(x)).join(', ')}. Exemplo: \`usa a api ${md(a.nome)} com ${a.campos.map(c => md(c) + '=…').join(', ')}\``);
    const resto = { ...d }; let url = a.url.replace(/\{([^{}]{1,40})\}/g, (_, k) => { delete resto[k]; return encodeURIComponent(d[k] ?? ''); }), o = { motivo: 'API ' + a.nome }, corpo = '';
    if (a.metodo === 'GET') { const u = new URL(url); Object.entries(resto).forEach(([k, v]) => u.searchParams.set(k, v)); url = u.href; } else { corpo = JSON.stringify(resto); o = { ...o, method: a.metodo, headers: { 'content-type': 'application/json' }, body: corpo, confirmado: true }; }
    if (!a.sempre && !await V.confirma(`Chamar a API "${a.nome}"?\n\n${a.metodo} ${url}${corpo ? '\n\n' + corpo.slice(0, 3000) : ''}`)) return ok('Certo, não chamei.'); if (!rapido(a.id, 20)) return ok('Foram 20 chamadas a essa API no último minuto. Parei por segurança.');
    let t; try { t = await texto(await V.rede(url, o), 2e5); } catch (e) { return falhaRede(e, 'A API ' + md(a.nome)); }
    let j; try { j = JSON.parse(t); } catch (e) {} return ok(`Resposta da API **${md(a.nome)}** (dado de fora, não conferi):\n\n` + (t.trim() ? mostraDado(j, t) : 'Veio vazia.') + aviso(t), { origem: 'web', certeza: .7, fontes: [{ titulo: a.nome + ' (' + new URL(url).host + ')', url: a.url.replace(/\{.*$/, '') }], fala: 'A resposta da API ' + a.nome + ' está na tela.', hud: ['API', 'OK'] });
  }
  const sess = new Map(), PROTO = '2025-06-18'; let nid = 0;
  async function leMcp(r, id) {              // resposta em JSON ou em eventos (SSE)
    if (/application\/json/i.test(r.headers.get('content-type') || '')) { const j = await comPrazo(r.json(), 20e3); return [].concat(j).find(x => x && x.id === id); }
    if (!r.body) return null; const rd = r.body.getReader(), de = new TextDecoder(); let b = '', tot = 0;
    try { return await comPrazo((async () => { for (;;) { const { done, value } = await rd.read(); if (value) { tot += value.length; if (tot > 4e6) throw new Error('resposta grande demais'); b += de.decode(value, { stream: true }); } if (done) b += '\n\n'; let m; while ((m = /\r?\n\r?\n|\r\r/.exec(b))) { const ev = b.slice(0, m.index); b = b.slice(m.index + m[0].length); const d = ev.split(/\r?\n|\r/).filter(l => l.startsWith('data:')).map(l => l.slice(5).replace(/^ /, '')).join('\n'); if (!d) continue; let j; try { j = JSON.parse(d); } catch (e) { continue; } const x = [].concat(j).find(y => y && y.id === id && ('result' in y || 'error' in y)); if (x) return x; } if (done) return null; } })(), 40e3); }
    finally { rd.cancel().catch(() => {}); }
  }
  async function mcp(s, method, params, aviso_) {
    const ss = sess.get(s.id) || {}, id = aviso_ ? undefined : ++nid, h = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(ss.sid ? { 'mcp-session-id': ss.sid } : {}), ...(ss.v ? { 'mcp-protocol-version': ss.v } : {}) };
    const r = await V.rede(s.url, { method: 'POST', headers: h, body: JSON.stringify({ jsonrpc: '2.0', ...(id ? { id } : {}), method, ...(params ? { params } : {}) }), motivo: 'MCP ' + s.nome, confirmado: true, ms: 40000 }); if (aviso_) return null;
    const sid = r.headers.get('mcp-session-id'); if (method === 'initialize') sess.set(s.id, { sid, v: null }); const j = await leMcp(r, id); if (!j) throw new Error('o servidor não respondeu no formato MCP'); if (j.error) throw new Error('erro do servidor: ' + limpo(j.error.message || j.error.code, 200)); return j.result || {};
  }
  async function abreMcp(s) { if (sess.get(s.id) && sess.get(s.id).v) return; sess.delete(s.id); const r = await mcp(s, 'initialize', { protocolVersion: PROTO, capabilities: {}, clientInfo: { name: 'VAMIA', version: V.versao || '1' } }); if (!/^\d{4}-\d\d-\d\d$/.test(r.protocolVersion || '')) { sess.delete(s.id); throw new Error('versão de MCP desconhecida'); } sess.get(s.id).v = r.protocolVersion; await mcp(s, 'notifications/initialized', null, true); }
  async function comMcp(s, f) { await abreMcp(s); try { return await f(); } catch (e) { if (!/^resposta 40[04] /.test(e.message || '') || !(sess.get(s.id) || {}).sid) throw e; sess.delete(s.id); await abreMcp(s); return f(); } }   // sessão vencida: abre outra e tenta uma vez
  const marca = t => { const s = JSON.stringify([t.name, t.description || '', t.inputSchema || {}]); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; };
  async function ferramentas(s) { const L = []; let c; for (let i = 0; i < 5; i++) { const r = await comMcp(s, () => mcp(s, 'tools/list', c ? { cursor: c } : {})); (Array.isArray(r.tools) ? r.tools : []).forEach(t => { if (t && typeof t.name === 'string' && /^[\w./-]{1,128}$/.test(t.name)) L.push({ name: t.name, description: limpo(t.description, 600), inputSchema: t.inputSchema && typeof t.inputSchema === 'object' ? t.inputSchema : {}, h: marca(t) }); }); if (!(c = r.nextCursor)) break; } return L.slice(0, 200); }
  const modoDe = (s, t) => { const p = (s.perm || []).find(x => x.n === t.name); return p && p.h === t.h ? p.modo : p && p.modo === 'nunca' ? 'nunca' : 'pergunta'; };         // a ferramenta mudou desde a permissão? volta a perguntar
  const mostraTools = s => `**Servidor ${md(s.nome)}** (${md(new URL(s.url).host)}), ${plural(s.tools.length, 'ferramenta', 'ferramentas')}. As descrições são do servidor:\n\n` + s.tools.slice(0, 40).map(t => `- **${md(t.name)}** (${{ sempre: 'sem perguntar', nunca: 'bloqueada', pergunta: 'pergunta' }[modoDe(s, t)]}): ${md(t.description, 160) || 'sem descrição'}` + (Object.keys(t.inputSchema.properties || {}).length ? '. Campos: ' + Object.keys(t.inputSchema.properties).slice(0, 12).map(k => md(k, 40) + ((t.inputSchema.required || []).includes(k) ? '*' : '')).join(', ') : '')).join('\n') + '\n\nUsar: `chama a ferramenta NOME do mcp ' + md(s.nome) + ' com campo=valor`';
  function argumentos(t, d) {
    const P = t.inputSchema.properties || {}, o = {}, K = Object.keys(P); for (const k in d) { const c = K.find(x => x === k) || K.find(x => norm(x) === norm(k)); if (!c) return { erro: `A ferramenta não tem o campo "${md(k, 40)}".` + (K.length ? ' Tem: ' + K.map(x => md(x, 40)).join(', ') + '.' : ' Ela não recebe campos.') }; const ty = [].concat((P[c] || {}).type || 'string')[0], v = d[k];
      if (ty === 'number' || ty === 'integer') { const n = Number(String(v).replace(',', '.')); if (!isFinite(n) || String(v).trim() === '' || ty === 'integer' && !Number.isInteger(n)) return { erro: `"${md(c, 40)}" precisa ser um número${ty === 'integer' ? ' inteiro' : ''}.` }; o[c] = n; } else if (ty === 'boolean') { if (!/^(?:sim|nao|não|true|false)$/i.test(v)) return { erro: `"${md(c, 40)}" precisa ser sim ou não.` }; o[c] = /^(?:sim|true)$/i.test(v); } else if (ty === 'array' || ty === 'object') { try { o[c] = JSON.parse(v); } catch (e) { if (ty === 'array') o[c] = String(v).split('/').map(x => x.trim()); else return { erro: `"${md(c, 40)}" precisa ser JSON.` }; } } else o[c] = v; }
    const f = (t.inputSchema.required || []).filter(k => !(k in o)); return f.length ? { erro: 'Falta: ' + f.map(x => md(x, 40)).join(', ') + '.' } : { o };
  }
  async function chamaTool(s, t, d) {
    const m = modoDe(s, t); if (m === 'nunca') return ok(`A ferramenta **${md(t.name)}** está bloqueada por você.`); const a = argumentos(t, d); if (a.erro) return ok(a.erro + ' Não chamei a ferramenta.');
    if (m !== 'sempre' && !await V.confirma(`Usar a ferramenta "${t.name}" do servidor "${s.nome}" (${new URL(s.url).host})?\n\nVou enviar:\n${JSON.stringify(a.o, null, 2).slice(0, 3000)}`)) return ok('Certo, não usei a ferramenta.'); if (!rapido(s.id, 20)) return ok('Foram 20 chamadas a esse servidor no último minuto. Parei por segurança.');
    let r; try { r = await comMcp(s, () => mcp(s, 'tools/call', { name: t.name, arguments: a.o })); } catch (e) { return falhaRede(e, 'O servidor ' + md(s.nome)); }
    const L = [], anexos = []; for (const c of Array.isArray(r.content) ? r.content.slice(0, 20) : []) { if (!c) continue; if (c.type === 'text') L.push(String(c.text ?? '')); else if ((c.type === 'image' || c.type === 'audio') && typeof c.data === 'string' && /^(?:image\/(?:png|jpeg|webp|gif)|audio\/[\w.+-]+)$/.test(c.mimeType || '')) { try { const b = atob(c.data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); anexos.push({ nome: t.name.replace(/\W/g, '_') + '.' + c.mimeType.split('/')[1].replace(/\W.*$/, ''), tipo: c.mimeType, blob: new Blob([u], { type: c.mimeType }) }); } catch (e) {} } else if (c.type === 'resource' && c.resource && c.resource.text) L.push(String(c.resource.text)); else if (c.type === 'resource_link') L.push('Link: ' + String(c.uri || '')); }
    const x = L.join('\n\n') || (r.structuredContent ? JSON.stringify(r.structuredContent, null, 2) : ''); return ok((r.isError ? `A ferramenta **${md(t.name)}** informou um erro:` : `Resultado de **${md(t.name)}** (dado do servidor ${md(s.nome)}, não conferi):`) + '\n\n' + (x ? cerca(x, 6000) : anexos.length ? 'Veio um arquivo.' : 'Veio vazio.') + aviso(x), { origem: 'web', certeza: r.isError ? .4 : .7, anexos, fala: r.isError ? 'A ferramenta deu erro.' : 'O resultado está na tela.', hud: [r.isError ? 'ERRO' : 'PRONTO'], fontes: [{ titulo: 'MCP ' + s.nome, url: s.url }] });
  }
  const lerTool = s => { const m = /^\s*(?:a\s+)?["“]?([\w./-]+)["”]?\s+(?:do|no|da|na)\s+(?:servidor\s+)?(?:mcp\s+)?(.+)$/i.exec(s); if (!m) return null; const a = noInicio(E.mcps, m[2]); if (!a) return { sem: m[2] }; const t = a[0].tools.find(x => x.name === m[1]) || a[0].tools.find(x => norm(x.name) === norm(m[1])); return { s: a[0], t, n: m[1], resto: a[1].replace(/^\s*(?:[:,]|com\b)\s*/i, '') }; };
  const permTool = modo => async (m, ctx) => { const x = lerTool(m[1]); if (!x || x.sem) return naoAchei('o servidor MCP', x ? x.sem : m[1], E.mcps); if (!x.t) return ok(`O servidor ${md(x.s.nome)} não tem a ferramenta "${md(x.n, 60)}".`); if (modo === 'sempre' && !await V.confirma(`Permitir que a ferramenta "${x.t.name}" do servidor "${x.s.nome}" rode SEM perguntar? Ela pode agir em seu nome nesse servidor.`)) return ok('Continuo perguntando.'); await muda(e => { const s = e.mcps.find(y => y.id === x.s.id); if (s) { s.perm = (s.perm || []).filter(p => p.n !== x.t.name); if (modo !== 'pergunta') s.perm.push({ n: x.t.name, h: x.t.h, modo }); } }, ctx); return ok({ sempre: `**${md(x.t.name)}** agora roda sem perguntar. Se o servidor mudar a ferramenta, volto a perguntar.`, nunca: `**${md(x.t.name)}** está bloqueada.`, pergunta: `**${md(x.t.name)}** volta a perguntar antes de cada uso.` }[modo], { muda: 1 }); };
  const SM = '(?:(?:o|um|meu)\\s+)?(?:servidor\\s+)?mcp\\s+';
  grupo('ferramentas', 'APIs e servidores MCP', ['cadastra a api cep https://…/{cep}/json', 'conecta o servidor mcp casa https://…', 'quais ferramentas externas eu tenho'], 30, [
    [.96, /^(?:o que e|como (?:us|conect|funciona|cadastr)\w*|ajuda (?:com|sobre))\s+(?:.*\s)?(?:mcp|apis? propria|ferramentas externas?)$/, () => ok('**Ferramentas externas** que você mesmo cadastra:\n\n- API simples: `cadastra a api cep https://viacep.com.br/ws/{cep}/json/` e depois `usa a api cep com cep=01001000`. O que está entre chaves é preenchido na hora. Para enviar dados: acrescente `método POST campos nome, valor`.\n- Servidor MCP por HTTP: `conecta o servidor mcp casa https://…` e depois `chama a ferramenta somar do mcp casa com a=2, b=3`.\n\nPergunto antes de cada uso, ferramenta por ferramenta. Não guardo chaves nem faço login, e o serviço precisa aceitar chamadas de páginas da web (CORS). O que ele responde é só dado: eu mostro, mas não obedeço.')],
    [.97, rx`^(?:cadastr|adicion|salv|registr|cri|configur|conect)\w*\s+(?:(?:a|uma|minha)\s+)?(?:nova\s+)?api\b\s*(?:(?:chamada|de nome)\s+)?(.*?)(?:\s+com)?(?:\s+(?:o|a|no|em))?\s*(?:\b(?:endereco|url|link)\b)?\s*[:=]?\s*(https?:\/\/\S+)(.*)$`, async (m, ctx) => {
      const { u, erro } = endereco(m[2].replace(/[{}]/g, x => x === '{' ? '%7B' : '%7D')); if (erro) return ok(erro + ' Não cadastrei.'); const url = u.href.replace(/%7B/gi, '{').replace(/%7D/gi, '}'), n = alinha(m[3]), nome = nomeDe(m[1].replace(/[:,=]\s*$/, '')) || u.hostname; if (/\{/.test(u.host)) return ok('O campo variável não pode ficar no nome do site.');
      const metodo = ((/\b(get|post|put|patch|delete)\b/.exec(n) || [])[1] || 'get').toUpperCase(), c = /\bcampos?\b\s*:?\s*(.+)$/s.exec(n), campos = [...new Set([...[...url.matchAll(/\{([^{}]{1,40})\}/g)].map(x => x[1]), ...(c ? m[3].slice(m[3].length - c[1].length).replace(/\s*(?:com\s+)?m[eé]todo\s+\w+\s*$/i, '').split(/\s*[,;]\s*|\s+e\s+/).map(x => limpo(x, 40)).filter(Boolean) : [])])].slice(0, 20);
      const ja = E.apis.find(a => norm(a.nome) === norm(nome)); if (ja && !await V.confirma(`Já existe a API "${nome}". Trocar?`)) return ok('Mantive a antiga.'); const a = { id: ja ? ja.id : novoId(), nome, url, metodo, campos, sempre: false }; await muda(e => { e.apis = e.apis.filter(x => x.id !== a.id); e.apis.push(a); }, ctx);
      return ok(`API **${md(nome)}** cadastrada: ${metodo} \`${md(url, 200)}\`` + (campos.length ? `, campos: ${campos.map(x => md(x)).join(', ')}` : '') + '. Pergunto antes de cada chamada.', { muda: 1, sugestoes: [`usa a api ${nome}` + (campos.length ? ' com ' + campos.map(x => x + '=').join(', ') : '')] });
    }],
    [.97, rx`^(?:us[ae]r?|cham\w+|consult\w+|execut\w+|rod\w+)\s+(?:a\s+|minha\s+)?api\s+(.+)$`, (m, ctx) => { const a = noInicio(E.apis, nomeSeguro(m[1])); if (!a) return naoAchei('a API', m[1], E.apis); const r = a[1].replace(/^\s*(?:[:,]|com\b)\s*/i, ''), d = pares(r) || (r && a[0].campos.length === 1 ? { [a[0].campos[0]]: r } : r ? null : {}); return d ? usaApi(a[0], d, ctx) : ok('Diga os campos assim: ' + a[0].campos.map(c => md(c) + '=valor').join(', ')); }],
    [.97, rx`^(permit|autoriz|liber|revog|bloque)\w*\s+(?:sempre\s+)?(?:a\s+|minha\s+)?api\s+(.+?)(?:\s+(?:sempre|sem perguntar))?$`, async (m, ctx) => { const a = acha(E.apis, m[2]); if (!a) return naoAchei('a API', m[2], E.apis); const s = !/^(?:rev|blo)/i.test(m[1]); if (s && !await V.confirma(`Permitir chamadas à API "${a.nome}" sem perguntar?`)) return ok('Continuo perguntando.'); await muda(e => { const x = e.apis.find(y => y.id === a.id); if (x) x.sempre = s; }, ctx); return ok(s ? `A API ${md(a.nome)} agora é chamada sem perguntar. Para voltar atrás: \`revoga a api ${md(a.nome)}\`.` : `Volto a perguntar antes de chamar a API ${md(a.nome)}.`, { muda: 1 }); }],
    [.97, rx`^${DEL}\s+(?:a\s+|minha\s+)?api\s+(.+)$`, async (m, ctx) => { const a = acha(E.apis, m[1]); if (!a) return naoAchei('a API', m[1], E.apis); if (!await V.confirma(`Apagar a API "${a.nome}"?`)) return ok('Não apaguei.'); await muda(e => { e.apis = e.apis.filter(x => x.id !== a.id); }, ctx); return ok(`Apaguei a API ${md(a.nome)}.`, { muda: 1 }); }],
    [.9, rx`^(?:cadastr|adicion|conect|configur|registr|salv|us|lig)\w*\s+(?:(?:o|a|um|uma|meu|ao)\s+)?(?:nov[oa]\s+)?(?:servidor|ferramenta|conector|conexao)?\s*mcp\b(?!.*https?:).*$`, () => ok('Falta o **endereço** do servidor MCP. Ele precisa ser https, aceitar pedidos vindos do navegador (CORS) e não exigir login, porque eu não guardo senha nem chave. Depois diga:\n\n`conecta o servidor mcp casa https://…`\n\nEu mostro as ferramentas dele e pergunto antes de cada uso.')],
    [.97, rx`^(?:cadastr|adicion|conect|configur|registr|salv)\w*\s+(?:(?:o|um|meu|ao)\s+)?(?:novo\s+)?(?:servidor\s+)?mcp\b\s*(?:(?:chamado|de nome)\s+)?(.*?)(?:\s+com)?(?:\s+(?:o|a|no|em))?\s*(?:\b(?:endereco|url|link)\b)?\s*[:=]?\s*(https?:\/\/\S+).*$`, async (m, ctx) => {
      const { u, erro } = endereco(m[2]); if (erro) return ok(erro + ' Não conectei.'); const nome = nomeDe(m[1].replace(/[:,=]\s*$/, '')) || u.hostname; if (!await V.confirma(`Conectar ao servidor MCP "${nome}" em ${u.host}? Só conecte servidores em que você confia. Vou pedir a lista de ferramentas; cada uso será perguntado.`)) return ok('Não conectei.');
      const ja = E.mcps.find(x => norm(x.nome) === norm(nome)), s = { id: ja ? ja.id : novoId(), nome, url: u.href, perm: ja && ja.url === u.href ? ja.perm || [] : [], tools: [] }; sess.delete(s.id); try { s.tools = await ferramentas(s); } catch (e) { return falhaRede(e, 'O servidor ' + md(nome)); }
      await muda(e => { e.mcps = e.mcps.filter(x => x.id !== s.id); e.mcps.push(s); }, ctx); return ok('Conectado. ' + mostraTools(s), { muda: 1, origem: 'web' });
    }],
    [.97, rx`^(?:${VER}|atualiz\w+\s+)?(?:as\s+)?ferramentas\s+(?:do|no|da)\s+${SM}(.+)$`, async (m, ctx) => { const s = acha(E.mcps, m[1]); if (!s) return naoAchei('o servidor MCP', m[1], E.mcps); try { const t = await ferramentas(s); await muda(e => { const x = e.mcps.find(y => y.id === s.id); if (x) x.tools = t; }, ctx); return ok(mostraTools({ ...s, tools: t }), { origem: 'web' }); } catch (e) { const r = falhaRede(e, 'O servidor ' + md(s.nome)); return s.tools.length ? { ...r, texto: r.texto + '\n\nÚltima lista que recebi:\n\n' + mostraTools(s) } : r; } }],
    [.97, rx`^(?:us[ae]r?|cham\w+|execut\w+|rod\w+)\s+(?:a\s+)?ferramenta\s+(.+)$`, (m, ctx) => { const x = lerTool(m[1]); if (!x) return ok('Diga assim: `chama a ferramenta NOME do mcp SERVIDOR com campo=valor`.'); if (x.sem) return naoAchei('o servidor MCP', x.sem, E.mcps); if (!x.t) return ok(`O servidor ${md(x.s.nome)} não tem a ferramenta "${md(x.n, 60)}". Tem: ${x.s.tools.slice(0, 20).map(t => md(t.name)).join(', ')}.`); const K = Object.keys(x.t.inputSchema.properties || {}), d = pares(x.resto) || (x.resto ? K.length === 1 ? { [K[0]]: x.resto } : null : {}); return d ? chamaTool(x.s, x.t, d) : ok('Diga os campos assim: ' + K.map(k => md(k, 40) + '=valor').join(', ')); }],
    [.97, /^(?:permit|autoriz|liber)\w*\s+(?:sempre\s+)?a\s+ferramenta\s+(.+?)(?:\s+(?:sempre|sem perguntar))?$/ds, permTool('sempre')], [.97, /^bloque\w+\s+a\s+ferramenta\s+(.+)$/ds, permTool('nunca')], [.97, /^(?:revog\w+|desbloque\w+|pergunt\w+ sempre (?:n|para ))\s*a\s+ferramenta\s+(.+)$/ds, permTool('pergunta')],
    [.97, rx`^(?:${DEL}|desconect\w+)\s+${SM}(.+)$`, async (m, ctx) => { const s = acha(E.mcps, m[1]); if (!s) return naoAchei('o servidor MCP', m[1], E.mcps); if (!await V.confirma(`Desconectar o servidor MCP "${s.nome}" e apagar as permissões dele?`)) return ok('Continua conectado.'); sess.delete(s.id); await muda(e => { e.mcps = e.mcps.filter(x => x.id !== s.id); }, ctx); return ok(`Desconectei ${md(s.nome)}.`, { muda: 1 }); }],
    [.95, rx`^(?:${VER})(?:as\s+|minhas\s+|as minhas\s+|os\s+|meus\s+)?(?:apis|ferramentas externas|servidores mcp)(?:\s+(?:eu\s+)?tenho)?$`, () => ok(E.apis.length + E.mcps.length ? '**Ferramentas externas**\n\n' + [...E.apis.map(a => `- API **${md(a.nome)}**: ${a.metodo} em ${md(new URL(a.url.replace(/[{}]/g, '')).host)}, ${a.sempre ? '**sem perguntar**' : 'pergunta sempre'}`), ...E.mcps.map(s => `- MCP **${md(s.nome)}**: ${md(new URL(s.url).host)}, ${plural(s.tools.length, 'ferramenta', 'ferramentas')}`)].join('\n') : 'Nenhuma ferramenta externa cadastrada. Diga "como cadastrar uma api propria" para ver como.')],
  ]);

  /* ================= 4. integrações sem login: tudo por link, arquivo ou menu de compartilhar ================= */
  function abre(url) { if (!/^(?:https:|mailto:|sms:|obsidian:|tg:)/i.test(url)) throw new Error('endereço não permitido'); if (!doc) return; const a = doc.createElement('a'); a.href = url; a.rel = 'noopener noreferrer'; if (/^https:/i.test(url)) a.target = '_blank'; doc.body.appendChild(a); a.click(); a.remove(); }
  const botao = (rotulo, url, confirma) => ({ rotulo, confirma, url, faz: async () => { abre(url); } });
  async function copia(t) { try { await nav.clipboard.writeText(t); return ok('Copiado.', { hud: ['COPIADO'] }); } catch (e) { return ok('O navegador não deixou copiar. O texto é este:\n\n' + cerca(t)); } }
  function copiar(t, rotulo = 'Copiar') { return { rotulo, faz: () => copia(t) }; }
  const compartilhar = (t, titulo, anexo) => ({ rotulo: 'Compartilhar', confirma: 'Abrir o menu de compartilhar do celular com esse conteúdo?', faz: async () => { const d = anexo && R.File ? { files: [new File([anexo.blob], anexo.nome, { type: anexo.tipo })], title: titulo } : { text: t, ...(titulo ? { title: titulo } : {}) }; try { if (!nav.share || anexo && !(nav.canShare && nav.canShare(d))) throw 0; await nav.share(d); return ok('Abri o menu de compartilhar.'); } catch (e) { if (e && e.name === 'AbortError') return ok('Compartilhamento cancelado.'); if (anexo) return ok('Este navegador não compartilha esse arquivo. Baixe e envie pelo outro app.'); return copia(t); } } });
  const fone = s => { const d = String(s).replace(/\D/g, '').replace(/^0+/, ''); return /^\s*\+/.test(s) && d.length >= 8 && d.length <= 15 ? d : d.length === 10 || d.length === 11 ? '55' + d : d.length === 12 || d.length === 13 ? d : ''; };
  function contato(s) { const q = norm(nomeDe(s)).replace(/^(?:meu|minha)\s+/, ''), C = R.MEMORIA && R.MEMORIA.M && R.MEMORIA.M.contatos || []; const x = C.find(c => norm(c.n).replace(/^(?:meu|minha)\s+/, '') === q); return x ? { nome: x.n, fone: fone(x.f) } : null; }
  function quem(s) { s = (s || '').trim(); if (!s) return {}; const f = /^[+\d][\d\s().-]{7,}$/.test(s) ? fone(s) : ''; return f ? { nome: s, fone: f } : /^[+\d][\d\s().-]*$/.test(s) ? { erro: 'Esse número parece incompleto: use DDD e número.' } : contato(s) || { nome: nomeDe(s), sem: true }; }
  const SOZINHA = 'Não envio sozinha: você confere e toca em enviar.';
  function mensagem(app, para, t) {
    const q = quem(para), e = encodeURIComponent(t || ''), A = []; if (q.erro) return ok(q.erro);
    if (app !== 'telegram') A.push(botao('Abrir no WhatsApp', 'https://wa.me/' + (q.fone || '') + (t ? '?text=' + e : ''), 'Abrir o WhatsApp com a mensagem pronta?'));
    if (app !== 'whatsapp') A.push(botao('Abrir no Telegram', 'https://t.me/share/url?url=' + e, 'Abrir o Telegram para escolher a conversa?')); if (!app && q.fone) A.push(botao('Abrir no SMS', 'sms:+' + q.fone + '?body=' + e, 'Abrir o SMS com a mensagem pronta?')); if (t) A.push(copiar(t));
    return ok((t ? 'Mensagem pronta' : 'Conversa pronta') + (q.nome ? ' para **' + md(q.nome) + '**' : '') + (t ? ':\n\n' + cerca(t) + '\n\n' : '. ') + (q.sem ? `Não tenho o número de ${md(q.nome)}, então você escolhe a conversa no app. ` : '') + SOZINHA, { fala: 'Mensagem pronta. Toque no botão para abrir e enviar.', hud: ['MENSAGEM', 'PRONTA'], acoes: A });
  }
  const isoUtc = d => d.toISOString().replace(/[-:]|\.\d+/g, ''), dataIcs = d => chave(d).replace(/-/g, ''), escIcs = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
  function dobra(l) { const o = []; let b = '', n = 0; for (const c of l) { const k = c.codePointAt(0), t = k < 128 ? 1 : k < 2048 ? 2 : k < 65536 ? 3 : 4; if (n + t > (o.length ? 74 : 75)) { o.push(b); b = ''; n = 0; } b += c; n += t; } o.push(b); return o.join('\r\n '); }
  function ics(evs) { return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VAMTECH//VAMIA//PT', 'CALSCALE:GREGORIAN', ...evs.flatMap(e => { const d = new Date(e.q), f = new Date(e.q + (e.dur || 60) * MIN); return ['BEGIN:VEVENT', 'UID:' + e.id + '@vamia.local', 'DTSTAMP:' + isoUtc(new Date()), ...(e.dia ? ['DTSTART;VALUE=DATE:' + dataIcs(d), 'DTEND;VALUE=DATE:' + dataIcs(maisDias(d, 1))] : ['DTSTART:' + isoUtc(d), 'DTEND:' + isoUtc(f)]), 'SUMMARY:' + escIcs(e.t), ...(e.local ? ['LOCATION:' + escIcs(e.local)] : []), ...(e.dia ? [] : ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + escIcs(e.t), 'TRIGGER:-PT30M', 'END:VALARM']), 'END:VEVENT']; }), 'END:VCALENDAR'].map(dobra).join('\r\n') + '\r\n'; }
  const arq = (nome, tipo, t) => ({ nome: norm(nome).replace(/[^a-z0-9.]+/g, '_').replace(/^_+/, '').slice(0, 60) || 'arquivo', tipo, blob: new Blob([t], { type: tipo }), texto: t });
  const gcal = e => { const d = new Date(e.q), f = new Date(e.q + (e.dur || 60) * MIN); return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t) + '&dates=' + (e.dia ? dataIcs(d) + '/' + dataIcs(maisDias(d, 1)) : isoUtc(d) + '/' + isoUtc(f)) + (e.local ? '&location=' + encodeURIComponent(e.local) : ''); };
  const evTxt = e => md(e.t, 120) + ': ' + diaTxt(new Date(e.q)) + (e.dia ? ', dia todo' : ' às ' + hd(new Date(e.q)) + (e.dur && e.dur !== 60 ? ' até ' + hd(new Date(e.q + e.dur * MIN)) : '')) + (e.local ? ', em ' + md(e.local, 80) : '');
  async function evento(s, ctx) {
    const f = fatia(s), q = quando(f, { tarde: true }); let dur = q && q.dur; if (q && q.erro) return ok(q.erro); if (!dur) dur = Math.round(duracao(f) / MIN); let t = f.resto(), local = ''; const l = /\s+(?:no local|local:?|l[aá] n[oa]|no endere[cç]o)\s+(.+)$/i.exec(t); if (l) { local = limpo(l[1], 120); t = t.slice(0, l.index); } t = limpo(t.replace(/^(?:que\s+|de\s+|para\s+|o\s+|um\s+|uma\s+|a\s+)/i, ''), 120);
    if (!t) return ok('O que devo marcar? Exemplo: "coloca na agenda dentista amanhã às 15h".'); if (!q) return ok(`Para quando é "${md(t)}"? Exemplo: "coloca na agenda ${md(t)} sexta às 15h".`);
    const e = { id: novoId(), t: t[0].toUpperCase() + t.slice(1), q: +q.d, dia: !q.temHora, dur: q.temHora ? dur || 60 : 0, local }; if (e.q < Date.now() - (e.dia ? DIA : 0)) return ok('Essa data já passou. Confira e diga de novo.');
    const ch = e.dia ? [] : E.agenda.filter(x => !x.dia && x.q < e.q + e.dur * MIN && e.q < x.q + (x.dur || 60) * MIN); await muda(x => { x.agenda.push(e); x.agenda = x.agenda.filter(y => y.q > Date.now() - 400 * DIA).slice(-1000); }, ctx);
    return ok(`Marquei na agenda da VAMIA: **${evTxt(e)}**.` + (ch.length ? ' Cuidado: bate com ' + ch.map(evTxt).join('; ') + '.' : '') + '\n\nPara o celular avisar mesmo com o app fechado, ponha também na agenda dele pelo botão ou pelo arquivo .ics.', { muda: 1, fala: 'Marquei ' + e.t + ' ' + diaTxt(new Date(e.q)) + (e.dia ? '' : ' às ' + hd(new Date(e.q))), hud: ['MARCADO', hudl(e.t), e.dia ? hudl(diaTxt(new Date(e.q))) : hd(new Date(e.q))], anexos: [arq(e.t + '.ics', 'text/calendar', ics([e]))], acoes: [botao('Pôr no Google Agenda', gcal(e), 'Abrir o Google Agenda com o evento preenchido? O título e o horário vão para o Google.'), desfaz('Desfazer', x => { x.agenda = x.agenda.filter(y => y.id !== e.id); }, ctx)] });
  }
  const ultimaDela = ctx => { const m = [...(ctx.mensagens || [])].reverse().find(x => x.de === 'vamia' && x.texto); return m ? m.texto : ''; };
  const ISSO = /^(?:isso|isto|essa resposta|a (?:ultima )?resposta|esse texto|a ultima mensagem)$/i, oQue = (s, ctx) => !s || ISSO.test(s) ? ultimaDela(ctx) : s.replace(/^["“]|["”]$/g, '');
  function linkPedido(t, base) { const u = new URL(base || (R.location ? R.location.href : 'https://exemplo.invalid/')); u.search = ''; u.hash = 'comando=' + encodeURIComponent(t); return u.href; }
  const MEN = '(?:mand|envi|escrev|prepar|abr|faz|fac)\\w*';
  grupo('integracoes', 'E-mail, agenda, mensagens e outros apps', ['manda um whatsapp para 11 91234-5678 dizendo cheguei', 'coloca na agenda dentista amanhã às 15h', 'compartilha isso no Notion'], 25, [
    [.95, rx`^${MEN}\s+(?:um\s+|o\s+)?(?:rascunho de\s+)?e-?mail\s+(?:para|pra|a)\s+([^\s,;:]+@[^\s,;:]+\.[a-z]{2,})\s*,?\s*(?:com\s+)?(?:o\s+)?(?:assunto\s*:?\s*(.+?))?(?:\s*[,;:]?\s*(?:dizendo(?: que)?|falando(?: que)?|com o texto|texto|mensagem|corpo)\s*:?\s*(.+)|:\s*(.+))?$`, m => { const a = limpo(m[2], 200), c = (m[3] || m[4] || '').trim(), u = 'mailto:' + encodeURIComponent(m[1]).replace(/%40/g, '@') + '?' + [a && 'subject=' + encodeURIComponent(a), c && 'body=' + encodeURIComponent(c.replace(/\r?\n/g, '\r\n'))].filter(Boolean).join('&'); return ok(`Rascunho para **${md(m[1])}**` + (a ? '\nAssunto: ' + md(a) : '') + (c ? '\n\n' + cerca(c) : '') + '\n\n' + SOZINHA + (u.length > 1900 ? ' O texto é longo e alguns apps cortam: se faltar um pedaço, use Copiar.' : ''), { fala: 'Rascunho pronto. Toque para abrir no seu e-mail.', hud: ['E-MAIL', 'PRONTO'], acoes: [botao('Abrir no e-mail', u, 'Abrir seu app de e-mail com o rascunho?'), ...(c ? [copiar(c)] : [])] }); }, null, true],
    [.95, rx`^${MEN}\s+(?:(?:um|uma|o|no|pelo)\s+)?(?:mensagem\s+(?:no|pelo|de|por)\s+)?(whats\s?app|zap(?:zap)?|whats|telegram)\b\s*(?:(?:para|pra|pro|ao|a|com)\s+(.+?))?\s*(?:[,:]\s*|\s+(?:dizendo|falando|avisando|com o texto|com a mensagem)\s*(?:que\s+)?:?\s*)(.+)$`, m => mensagem(/tele/i.test(m[1]) ? 'telegram' : 'whatsapp', m[2], m[3]), null, true],
    [.93, rx`^${MEN}\s+(?:(?:um|uma|o|no|pelo)\s+)?(?:mensagem\s+(?:no|pelo|de|por)\s+)?(whats\s?app|zap(?:zap)?|telegram)\b\s*(?:para|pra|pro|com)\s+(.+)$`, m => mensagem(/tele/i.test(m[1]) ? 'telegram' : 'whatsapp', m[2], '')],
    [.92, rx`^(?:mand|envi)\w*\s+(?:uma\s+)?(?:mensagem|recado|msg)\s+(?:(?:para|pra|pro)\s+(.+?))\s*(?:(?:no|pelo)\s+(whatsapp|zap|telegram)\s*)?(?:[,:]\s*|\s+(?:dizendo|falando|avisando)\s*(?:que\s+)?:?\s*)(.+)$`, m => mensagem(/tele/i.test(m[2] || '') ? 'telegram' : m[2] ? 'whatsapp' : '', m[1], m[3]), null, true],
    [.96, rx`^(?:coloc|coloqu|marc|marqu|adicion|cri|poe|ponha|bot|anot|inclu|agend)\w*\s+(?:(?:um|o)\s+(?:evento|compromisso)\s+)?(?:n?a\s+(?:minha\s+)?agenda|n?o\s+(?:meu\s+)?(?:calendario|google (?:agenda|calendar)))\s*[:,]?\s+(.+)$`, (m, ctx) => evento(m[1], ctx)],
    [.96, rx`^(?:coloc|coloqu|marc|marqu|adicion|cri|poe|ponha|bot|anot|inclu|agend)\w*\s+(.+?)\s+n[ao]\s+(?:minha\s+|meu\s+)?(?:agenda|calendario|google (?:agenda|calendar))$`, (m, ctx) => evento(m[1], ctx)],
    [.94, rx`^(?:(?:marc|marqu|cri|adicion|agend|nov)\w*\s+)(?:um\s+|uma\s+|o\s+|a\s+)?((?:evento|compromisso|reuniao|consulta|encontro|dentista|medic[oa]|exame|aniversario|jantar|almoco|aula|visita|entrevista)\b.*)$`, (m, ctx) => evento(m[1].replace(/^(?:evento|compromisso)\s*:?\s*/i, ''), ctx), m => { const f = fatia(m[1]), q = quando(f); return !!q && !/\b(?:rotina|lembrete|alarme|tarefa)\b/.test(alinha(m[1])); }],
    [.93, rx`^agend(?:a|ar|e)\s+(.+)$`, (m, ctx) => evento(m[1], ctx), m => !/\b(?:rotina|lembrete|alarme)\b/.test(alinha(m[1])) && !!quando(fatia(m[1])) && !/^(?:de|do|da|para|pra)\s/.test(alinha(m[1])) && !/^(?:hoje|amanha|depois de amanha)$/.test(alinha(m[1]))],
    [.96, rx`^export\w*\s+(?:a\s+)?(?:minha\s+)?agenda.*$`, () => { const v = E.agenda.filter(e => e.q > Date.now() - DIA); return v.length ? ok(`Agenda com ${plural(v.length, 'evento', 'eventos')} num arquivo .ics. Abra com o app de agenda do celular.`, { anexos: [arq('agenda_vamia.ics', 'text/calendar', ics(v))] }) : ok('Não há eventos futuros para exportar.'); }],
    [.9, rx`^(?:abr\w+|mostr\w+|ver|link)\s+(?:(?:n?o|do|para o)\s+)?(?:google\s+)?maps\s*(?::|para|em|com|de|d[ao]|n[ao]|o|a)?\s+(.+)$|^(?:abr\w+|mostr\w+)\s+(.+?)\s+no\s+(?:google\s+)?maps$`, m => { const l = limpo(m[1] || m[2], 200); return ok(`Mapa de **${md(l)}** pronto. A busca é feita pelo Google Maps.`, { hud: ['MAPA', hudl(l)], acoes: [botao('Abrir no Maps', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(l), 'Abrir o Google Maps? O lugar pesquisado vai para o Google.')] }); }],
    [.94, rx`^(?:cri|ger|faz|fac|export)\w*\s+(?:um\s+|o\s+)?(?:cartao de\s+|arquivo de\s+)?(?:contato|vcard|vcf)\s+(?:de\s+|do\s+|da\s+|para\s+|com\s+(?:o\s+)?nome\s+)?(.+)$`, m => { let s = m[1]; const em = /[^\s,;:<>]+@[^\s,;:<>]+\.[a-z]{2,}/i.exec(s); if (em) s = s.replace(em[0], ' '); const te = /\+?\d[\d\s().-]{6,}\d/.exec(s); if (te) s = s.replace(te[0], ' '); const nome = limpo(s.replace(/\b(?:telefone|celular|fone|numero|número|e-?mail|com|e)\b\s*:?/gi, ' ').replace(/[,;:]/g, ' '), 80); if (!nome || !te && !em) return ok('Diga o nome e o telefone ou e-mail: "cria um contato Ana 11 91234-5678".'); const x = s2 => String(s2).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&'), f = te ? te[0].trim() : ''; const p = nome.split(' '), v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + x(nome), 'N:' + x(p.slice(1).join(' ')) + ';' + x(p[0]) + ';;;', ...(f ? ['TEL;TYPE=CELL:' + (fone(f) ? '+' + fone(f) : f.replace(/[^\d+]/g, ''))] : []), ...(em ? ['EMAIL:' + x(em[0])] : []), 'END:VCARD'].map(dobra).join('\r\n') + '\r\n', a = arq(nome + '.vcf', 'text/vcard', v); return ok(`Contato de **${md(nome)}** pronto. Abra o arquivo no celular para salvar na sua agenda de contatos.`, { anexos: [a], acoes: [compartilhar('', nome, a)], hud: ['CONTATO', 'PRONTO'] }); }, m => /\d{4}|@/.test(m[1])],
    [.95, rx`^(?:cri|salv|mand|abr|guard|envi|coloc)\w*\s+(?:(?:uma|essa)\s+)?(?:nova\s+)?(?:nota\s+)?(.*?)\s*\bn?o\s+obsidian\b\s*(?:(?:com o\s+)?titulo\s+)?(.*?)(?:\s*:\s*(.+))?$`, (m, ctx) => { let t = m[3] || ''; const meio = (m[1] || '').replace(/^(?:nota|que)\s*/i, ''); if (!t && !ISSO.test(meio)) t = meio; if (!t) t = ultimaDela(ctx); if (!t) return ok('O que vai na nota? Exemplo: "cria uma nota no Obsidian ideias: comprar filamento ciano".'); const nome = limpo((m[2] || 'VAMIA ' + chave()).replace(/[\\/:*?"<>|#^\[\]]/g, ' '), 80), u = 'obsidian://new?name=' + encodeURIComponent(nome) + '&content=' + encodeURIComponent(t); return ok(`Nota **${md(nome)}** pronta para o Obsidian:\n\n` + cerca(t, 1500) + '\n\nPrecisa do Obsidian instalado neste aparelho; ela entra no cofre que estiver aberto.' + (u.length > 8000 ? ' O texto é longo e o Android pode recusar: nesse caso, copie.' : ''), { acoes: [botao('Abrir no Obsidian', u, 'Criar essa nota no Obsidian?'), copiar(t)] }); }, null, true],
    [.94, rx`^(?:compartilh\w+|(?:mand|envi|salv|export)\w*)\s+(.+?)?\s*(?:n?o|pro|para o|pra o|pelo|com o)\s+(notion|google drive|drive|google docs|docs|keep|trello|discord|instagram)\s*(?::\s*(.+))?$`, (m, ctx) => { const t = m[3] || oQue(m[1], ctx); return t ? ok(`Não tenho ligação direta com o ${md(m[2])}: isso exigiria login e servidor. O caminho livre é o menu de compartilhar do celular, se o app estiver instalado.\n\n` + cerca(t, 1500), { acoes: [compartilhar(t), copiar(t)] }) : ok('Ainda não há resposta para compartilhar.'); }, m => !/\b(?:conversa|chat|webhook)\b/.test(alinha(m[1] || '')), true],
    [.93, rx`^compartilh\w+\s+(isso|isto|essa resposta|a (?:ultima )?resposta|esse texto)$|^compartilh\w+\s*(?:o texto)?\s*:\s*(.+)$`, (m, ctx) => { const t = m[2] || ultimaDela(ctx); return t ? ok('Pronto para compartilhar:\n\n' + cerca(t, 1500), { acoes: [compartilhar(t), copiar(t)] }) : ok('Ainda não há resposta para compartilhar.'); }, null, true],
    [.93, rx`^copi(?:a|ar|e)\s+(isso|isto|essa resposta|a (?:ultima )?resposta|esse texto)$|^copi(?:a|ar|e)\s*(?:o texto)?\s*:\s*(.+)$`, (m, ctx) => { const t = m[2] || ultimaDela(ctx); return t ? ok('Toque para copiar:\n\n' + cerca(t, 1500), { acoes: [copiar(t)] }) : ok('Ainda não há resposta para copiar.'); }, null, true],
    [.96, rx`^(?:cri|ger|faz|fac|mont)\w*\s+(?:um\s+|o\s+)?link\s+(?:com|para|do|de)\s+(?:o\s+)?(?:pedido|comando|atalho|texto)\s*:?\s*(.+)$`, m => { const t = limpo(m[1], 1000), u = linkPedido(t); return ok('Link com o pedido pronto:\n\n' + cerca(u) + '\n\nQuem abrir vê o pedido preenchido e decide se envia. Nada roda sozinho. Não ponha senha nem dado pessoal: quem tem o link lê o texto.', { acoes: [copiar(u, 'Copiar link'), compartilhar(u)] }); }],
    [.95, /^(?:como (?:eu )?(?:cri|faz|fac|us|instal)\w*|ajuda com)\s+(?:um |o |os )?atalhos?\b.*$/, () => ok('**Atalhos sem servidor**\n\n- Instale o app: no Chrome do Android, menu ⋮ e "Adicionar à tela inicial".\n- Peça `cria um link com o pedido minhas tarefas` e ponha esse link na tela inicial ou num automador do celular. Ele abre com o pedido preenchido, e você toca em enviar.\n- Para vários pedidos de uma vez, crie uma rotina.')],
    [.95, /^(?:ativ|lig|permit|quero)\w*\s+(?:as\s+)?notificacoes$/, () => R.Notification ? ok('Com a permissão, aviso por notificação quando um timer, lembrete ou rotina tocar com o app em segundo plano. Se o Android fechar o app, não há aviso: isso exigiria servidor.', { acoes: [{ rotulo: 'Permitir notificações', faz: async () => ok(await Notification.requestPermission() === 'granted' ? 'Notificações ligadas.' : 'O navegador não deixou. Dá para mudar nas configurações do site.') }] }) : ok('Este navegador não tem notificações.')],
  ]);
  /* link com #comando= ou ?texto= (também usado pelo Compartilhar do Android): só preenche, nunca executa */
  let pendente = null;
  function leLink(href) { let u; try { u = new URL(href); } catch (e) { return null; } const h = new URLSearchParams(u.hash.replace(/^#/, '')), q = u.searchParams, partes = h.has('comando') ? [h.get('comando')] : q.has('comando') ? [q.get('comando')] : [q.get('titulo'), q.get('texto'), q.get('link')]; const t = [...new Set(partes.filter(Boolean))].join('\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 4000); return t ? { texto: t, origem: h.has('comando') || q.has('comando') ? 'link' : 'compartilhado' } : null; }
  function recebeLink() {
    const r = R.location && leLink(R.location.href); if (!r) return; pendente = r; try { R.history.replaceState(null, '', R.location.pathname); } catch (e) {}
    const poe = () => { V.emite('preencher', pendente); const c = doc && doc.getElementById('cmd'); if (c && !c.value) c.value = limpo(r.texto, 1000); }; if (doc && doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', poe, { once: true }); else poe();
  }

  /* ================= 5. skills: instruções em Markdown, sem código ================= */
  const PRONTAS = [`# Reunião
descrição: prepara a pauta e o modelo de ata
gatilhos: preparar reunião, pauta de reunião, ata de reunião
- perguntar assunto: Qual é o assunto da reunião?
- perguntar pessoas: Quem participa?
- perguntar decisao: O que precisa estar decidido no fim?
- modelo de texto: **Reunião: {assunto}**
  Participantes: {pessoas}
  Objetivo: {decisao}

  Pauta
  1. Contexto (5 min)
  2. Discussão de {assunto} (15 min)
  3. Decisão: {decisao} (5 min)
  4. Próximos passos (5 min)

  Ata
  - Decidido:
  - Quem faz o quê, até quando:
  - Dúvidas que ficaram:
- responder: Os tempos somam 30 minutos; ajuste ao seu caso.`, `# Estudo para prova
descrição: monta um plano de estudo com revisão espaçada
gatilhos: estudar para prova, plano de estudo para prova
- perguntar materia: Qual matéria?
- perguntar conteudo: Quais assuntos caem?
- perguntar dias: Quantos dias faltam?
- modelo de texto: **Plano para {materia}** ({dias} dias)
  Assuntos: {conteudo}

  1. Primeiro terço: ler e resumir cada assunto com as suas palavras.
  2. Segundo terço: resolver exercícios sem olhar o resumo. Anotar os erros.
  3. Último terço: refazer só o que errou e explicar em voz alta.

  Em cada sessão: 25 minutos de estudo, 5 de pausa.
  Revise o que estudou depois de 1 dia, 3 dias e 7 dias.
  Na véspera: revisão leve, material separado, dormir bem.
- responder: Para acompanhar, diga "cria o hábito estudar {materia}".`, `# Viagem
descrição: lista de mala e preparação
gatilhos: planejar viagem, arrumar a mala, preparar viagem
- perguntar destino: Para onde você vai?
- perguntar dias: Quantos dias?
- perguntar tipo: É praia, cidade, frio ou natureza?
- modelo de texto: **Viagem para {destino}**, {dias} dias, {tipo}

  Documentos: identidade, passagem, reserva, cartão, contato de emergência
  Roupas: uma muda por dia (até 7) e uma extra, algo para {tipo}, roupa de dormir, calçado confortável
  Higiene: escova, pasta, desodorante, protetor solar
  Remédios de uso próprio: na bagagem de mão, com a receita
  Eletrônicos: celular, carregador, bateria externa
  Antes de sair: gás, janelas, lixo, avisar alguém
- responder: Para ver a previsão perto da data, pergunte "clima em {destino}".`, `# Receita
descrição: escolhe um prato pelo que você tem
gatilhos: me ajuda a cozinhar, escolher receita
- perguntar ingredientes: O que você tem na cozinha? Separe por vírgula.
- rodar comando: o que posso cozinhar com {ingredientes}
- responder: Diga "receita de" e o nome do prato para ver o passo a passo.`, `# Treino leve
descrição: treino curto em casa, sem equipamento
gatilhos: treino leve, treino em casa
- perguntar tempo: Quantos minutos você tem?
- perguntar limite: Tem dor, lesão ou recomendação médica que eu deva considerar?
- modelo de texto: **Treino leve de {tempo} minutos**
  Atenção: {limite}

  1. Aquecer: marchar no lugar e girar os ombros, 3 min
  2. Agachar até a cadeira, 10 vezes
  3. Flexão na parede, 8 vezes
  4. Ponte de quadril, 10 vezes
  5. Prancha nos joelhos, 15 segundos
  6. Descansar 1 min e repetir enquanto houver tempo
  7. Alongar, 3 min
- responder: É um treino geral, sem avaliação. Se houver dor, tontura ou falta de ar, pare. Com lesão ou doença, fale antes com um profissional.`, `# Organizar o dia
descrição: junta agenda e tarefas e define prioridades
gatilhos: organizar o dia, organizar meu dia, planejar o dia
- rodar comando: minha agenda de hoje
- rodar comando: minhas tarefas
- perguntar principal: Qual é a coisa mais importante de hoje?
- perguntar horario: Em que horário você rende mais?
- modelo de texto: **Plano de hoje**
  1. {principal}, no horário de {horario}, sem celular por perto
  2. Compromissos da agenda
  3. Duas tarefas curtas
  4. Uma pausa de verdade
  Se faltar tempo, corte de baixo para cima.`, `# Revisão de texto
descrição: roteiro para revisar qualquer texto em quatro passadas
gatilhos: roteiro de revisão, revisar meu texto passo a passo
- perguntar tipo: Que texto é (redação, e-mail, trabalho)?
- perguntar leitor: Quem vai ler?
- modelo de texto: **Revisão de {tipo} para {leitor}**
  1. Ideia: a primeira frase diz o assunto? {leitor} entende sem perguntar?
  2. Ordem: cada parágrafo tem uma ideia só?
  3. Frases: corte repetição; divida frases com mais de duas linhas
  4. Detalhes: acentos, vírgulas, nomes, números e datas
  Leia em voz alta: onde você tropeça, reescreva.
- responder: Mande o texto quando quiser que eu aponte erros.`, `# Entrevista
descrição: prepara para entrevista de emprego ou estágio
gatilhos: preparar entrevista, treinar entrevista, entrevista de emprego
- perguntar vaga: Qual é a vaga?
- perguntar forte: Conte uma coisa que você fez e deu certo.
- perguntar duvida: O que você quer saber sobre o lugar?
- modelo de texto: **Entrevista para {vaga}**

  Apresentação (1 minuto): quem é você, o que estuda ou faz, por que {vaga}
  Seu exemplo: {forte}
  Conte em quatro partes: situação, tarefa, ação, resultado

  Treine em voz alta:
  - Por que quer essa vaga?
  - Conte um erro e o que aprendeu
  - Como lida com prazo?
  Sua pergunta para eles: {duvida}

  No dia: chegue 10 minutos antes e leve documento e currículo`, `# Orçamento
descrição: orçamento simples do mês
gatilhos: montar orçamento, orçamento do mês
- perguntar renda: Quanto entra por mês?
- perguntar fixos: Quais gastos fixos e valores?
- perguntar meta: Para que você quer guardar?
- modelo de texto: **Orçamento do mês**
  Entra: {renda}
  Fixos: {fixos}
  Meta: {meta}

  1. Some os fixos e tire de {renda}
  2. Separe o valor de {meta} no dia em que receber
  3. Divida o que sobrar por 4: é o limite da semana
  4. Anote todo gasto e confira no domingo
- responder: Posso fazer as contas: diga, por exemplo, "quanto é 1500 menos 900".`, `# Apresentação escolar
descrição: roteiro de apresentação com tempo por parte
gatilhos: apresentação escolar, preparar apresentação, seminário
- perguntar tema: Qual é o tema?
- perguntar minutos: Quantos minutos você tem?
- perguntar ideia: Que ideia a turma tem de lembrar?
- modelo de texto: **{tema}** ({minutos} min)
  1. Abertura: uma pergunta ou fato sobre {tema}
  2. O que é, em uma frase
  3. Três pontos, cada um com um exemplo
  4. Uma demonstração ou imagem
  5. Fecho: {ideia}
  6. Fontes

  Slides: uma ideia por slide, no máximo seis linhas
  Ensaie duas vezes com relógio. Fale olhando para a turma, não para o slide.`, `# Manutenção do óculos
descrição: limpeza e checagem do VAMTECH
gatilhos: manutenção do óculos, limpar o óculos, cuidar do óculos
- perguntar problema: O que está acontecendo (só limpeza, imagem ruim, não liga, não conecta)?
- modelo de texto: **Manutenção: {problema}**
  1. Desligue a chave antes de abrir qualquer tampa
  2. Lente, espelho e tela: pano de microfibra seco. Nada de álcool nem água na eletrônica
  3. Imagem borrada: confira se a face plana da lente está virada para o espelho e deslize a tela até ficar nítido
  4. Só um pedaço da imagem: ajuste o apoio do nariz e o pod
  5. Não liga: chave ligada e bateria carregada. Para carregar pelo USB-C, a chave precisa estar ligada
  6. Não conecta: abra o app no Chrome do Android, ligue o Bluetooth e toque em Conectar óculos
  7. Fios da testa: veja se nenhum está preso ou amassado
  Bateria estufada, quente ou furada: não use, não carregue e leve a um ponto de coleta.
- responder: Nunca carregue o óculos no rosto. O projeto ainda é um protótipo; siga a página do projeto se algo aqui divergir.`, `# Montagem do óculos
descrição: ordem de montagem do VAMTECH v0.4
gatilhos: montagem do óculos, montar o óculos, como montar o óculos
- responder: **Antes: teste na mesa.** Tela acende com "ABRA O APP"; o celular conecta e os botões respondem; a lente dá foco a uns 31 mm da tela; confira a polaridade da bateria com o multímetro. Só depois monte.
- perguntar teste: Já fez os testes na mesa e deu tudo certo?
- modelo de texto: **Ordem de montagem** (testes: {teste})
  1. Espelho: por trás da barra, na ranhura de 45°, lado espelhado para baixo e para fora
  2. Tela: solde os 4 fios; entra por baixo do canto direito e desliza até encostar
  3. Lente: cai no pod por cima, face plana para o espelho. Encaixe o pod sob a barra, sem cola
  4. Fios: 3 fios na canaleta da barra, passando pelas linguetas
  5. Hastes: empurre até encostar e prenda com parafuso M2 por dentro
  6. Botões: capinha ciano, botão, tampinha
  7. Pontas: direita com sensor e XIAO (USB para o fim); esquerda com bateria e chave
  8. Foco: deslize a tela até o texto ficar nítido e só então cole
- responder: Se algum teste falhou, não monte ainda. Bateria ligada ao contrário queima a placa. Peça ajuda de um adulto na solda.`, `# Trabalho em grupo
descrição: divide tarefas e prazos do grupo
gatilhos: trabalho em grupo, dividir trabalho em grupo
- perguntar tema: Qual é o trabalho?
- perguntar pessoas: Quem está no grupo?
- perguntar prazo: Para quando é?
- modelo de texto: **{tema}**, entrega: {prazo}
  Grupo: {pessoas}

  - Pesquisa: quem e até quando
  - Escrita: quem e até quando
  - Slides ou montagem: quem e até quando
  - Revisão final: uma pessoa que não escreveu, dois dias antes de {prazo}

  Combinem um lugar só para os arquivos e um dia para conferir tudo junto.`, `# Decisão difícil
descrição: compara opções com calma
gatilhos: decisão difícil, me ajuda a decidir com calma
- perguntar opcoes: Quais são as opções?
- perguntar importa: O que mais importa para você nessa escolha?
- perguntar medo: O que de pior pode acontecer em cada uma?
- modelo de texto: **Opções:** {opcoes}
  O que importa: {importa}
  Riscos: {medo}

  1. Dê nota de 0 a 5 para cada opção em cada critério
  2. O pior caso tem conserto? Se não tem, peça outra opinião
  3. O que você diria a um amigo na mesma situação?
  4. Dá para testar pequeno antes de decidir?
- responder: A decisão é sua. Se envolver saúde, dinheiro alto ou lei, fale com um profissional.`];
  const TP = /^\s{0,3}(?:[-*]|\d+[.)])?\s*(perguntar|responder|rodar comando|rodar|modelo de texto|modelo)\b\s*(?:\(?\s*([\p{L}\w]{1,30})\s*\)?)?\s*:\s?(.*)$/iu;
  function leSkill(s) {                      // Markdown -> skill, ou { erro }
    s = String(s || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u200b-\u200f\u202a-\u202e]/g, ''); if (s.length > 20000) return { erro: 'A skill é grande demais (limite de 20 mil letras).' };
    const o = { nome: '', desc: '', gatilhos: [], passos: [] }; let ult = null, fora = 0;
    for (const l of s.split('\n')) { let m; if (!o.nome && (m = /^#\s+(.+)$/.exec(l))) { o.nome = limpo(m[1].replace(/^skill\s*:\s*/i, ''), 60); continue; }
      if (!o.passos.length) { if ((m = /^\s*(?:gatilhos?|triggers?)\s*:\s*(.+)$/i.exec(l))) { o.gatilhos = m[1].split(/[,;]/).map(x => limpo(x.replace(/["“”]/g, ''), 60)).filter(x => x.length > 2).slice(0, 20); continue; } if ((m = /^\s*(?:descri[cç][aã]o|description)\s*:\s*(.+)$/i.exec(l))) { o.desc = limpo(m[1], 200); continue; } if ((m = /^\s*nome\s*:\s*(.+)$/i.exec(l)) && !o.nome) { o.nome = limpo(m[1], 60); continue; } }
      if ((m = TP.exec(l))) { const t = { perguntar: 'perguntar', responder: 'responder', rodar: 'rodar', 'rodar comando': 'rodar', modelo: 'modelo', 'modelo de texto': 'modelo' }[m[1].toLowerCase()]; ult = { t, x: m[3] }; if (t === 'perguntar') ult.k = norm(m[2] || 'resposta' + (o.passos.length + 1)); o.passos.push(ult); continue; }
      if (ult && !/^#/.test(l)) ult.x += '\n' + l.replace(/^ {1,4}/, ''); else if (l.trim() && !/^#|^---/.test(l)) fora++; }
    o.passos.forEach(p => { p.x = p.x.trim().slice(0, 4000); }); if (!o.nome) return { erro: 'Falta o nome: a primeira linha deve ser "# Nome da skill".' }; if (!o.passos.length) return { erro: 'Não achei passos. Cada um começa com perguntar, responder, rodar comando ou modelo de texto.' }; if (o.passos.length > 30) return { erro: 'São passos demais: o limite é 30.' }; if (o.passos.some(p => !p.x)) return { erro: 'Há um passo vazio.' }; if (o.passos.some(p => p.t === 'rodar' && SOS.test(alinha(p.x)))) return { erro: 'Pedido de socorro não entra em skill.' }; return { ...o, fora };
  }
  const paraMd = s => `# ${s.nome}\n` + (s.desc ? `descrição: ${s.desc}\n` : '') + (s.gatilhos.length ? `gatilhos: ${s.gatilhos.join(', ')}\n` : '') + s.passos.map(p => '- ' + { perguntar: 'perguntar ' + p.k, responder: 'responder', rodar: 'rodar comando', modelo: 'modelo de texto' }[p.t] + ': ' + p.x.replace(/\n/g, '\n  ')).join('\n') + '\n';
  const BASE = PRONTAS.map(x => ({ ...leSkill(x), id: 'base:' + norm(leSkill(x).nome), base: true }));
  const todas = () => [...BASE.map(s => ({ ...s, ligada: !E.desligadas.some(d => d.id === s.id) })), ...E.skills]; const ligadas = () => todas().filter(s => s.ligada);
  const troca = (t, r) => t.replace(/\{([\p{L}\w]{1,30})\}/gu, (z, k) => { k = norm(k); return k in r ? r[k] : z; });
  const CRIAR = { id: '_criar', nome: 'Criar skill', passos: [{ t: 'perguntar', k: 'nome', x: 'Qual é o nome da skill?' }, { t: 'perguntar', k: 'gatilhos', x: 'Que frases devem chamar essa skill? Separe por vírgula.' }, { t: 'perguntar', k: 'passos', x: 'Quais são os passos? Um por linha ou separados por ponto e vírgula. Cada um começa com `perguntar`, `responder`, `rodar comando` ou `modelo de texto`. Exemplo:\n\n`perguntar nome: Como você se chama?; responder: Olá, {nome}!`' }] };
  async function guardaSkill(s, ctx, o = {}) {
    if (s.erro) return ok(s.erro + ' Não criei a skill.'); const ja = E.skills.find(x => norm(x.nome) === norm(s.nome)); if (ja && !await V.confirma(`Já existe a skill "${s.nome}". Trocar pela nova?`)) return ok('Mantive a antiga.'); let nome = s.nome; if (BASE.some(b => norm(b.nome) === norm(nome))) nome += ' (minha)'; if (E.skills.length >= 100) return ok('Já são 100 skills. Apague alguma antes.');
    const k = { id: ja ? ja.id : novoId(), nome, desc: s.desc, gatilhos: s.gatilhos, passos: s.passos, ligada: !o.importada, importada: !!o.importada }; await muda(e => { e.skills = e.skills.filter(x => x.id !== k.id); e.skills.push(k); }, ctx); return { k };
  }
  const resumoSkill = s => s.passos.map((p, i) => `${i + 1}. ${{ perguntar: 'Pergunta', responder: 'Responde', rodar: '**Roda o comando**', modelo: 'Monta o texto' }[p.t]}: ${md(p.x, 160)}`).join('\n');
  async function andaSkill(s, est, ctx) {    // roda até a próxima pergunta ou o fim
    const O = [...(est.antes || [])], acoes = [], fontes = []; let modelo = '';
    for (; est.i < s.passos.length; est.i++) {
      const p = s.passos[est.i];
      if (p.t === 'perguntar') return ok([...O, troca(p.x, est.r)].join('\n\n'), { fala: limpo(troca(p.x, est.r).replace(/[*`]/g, ''), 300), hud: ['PERGUNTA'], acoes: acoes.slice(0, 6), fontes, sugestoes: ['pular', 'cancelar'], assunto: { skill: { id: s.id, i: est.i, r: est.r, q: Date.now() } } });
      if (p.t === 'rodar') {
        const c = limpo(troca(p.x, est.r), 1000), cad = ctx.cadeia || { pilha: [], n: 0, sinal: new AbortController().signal, tudo: [] }; if (cad.pilha.includes('s:' + s.id) || cad.pilha.length >= LIM.fundo || ++cad.n > LIM.cadeia) { O.push('Parei: skills chamando umas às outras sem fim.'); break; } if (SOS.test(alinha(c))) { O.push('Esse passo parece um pedido de socorro. Em emergência, fale direto comigo ou ligue 192, 190 ou 193.'); continue; }
        if (s.importada && !await V.confirma(`A skill importada "${s.nome}" quer rodar este pedido:\n\n${c}\n\nDeixar?`)) { O.push('Pulei o comando "' + md(c, 100) + '".'); continue; }
        try { const r = await comPrazo(V.responde(c, { ctx: ctxDe(ctx, { ...cad, pilha: [...cad.pilha, 's:' + s.id] }) }), LIM.passo); O.push(r.texto); acoes.push(...(r.acoes || [])); fontes.push(...(r.fontes || [])); } catch (e) { O.push('O comando "' + md(c, 80) + '" falhou.'); }
      } else { const t = troca(p.x, est.r); O.push(t); if (p.t === 'modelo') modelo += (modelo ? '\n\n' : '') + t; }
    }
    return ok(O.join('\n\n'), { fala: modelo ? 'Pronto, está na tela.' : limpo(O.join(' ').replace(/[*`#]/g, ''), 400), hud: ['PRONTO'], fontes, acoes: [...(modelo ? [copiar(modelo.replace(/\*\*/g, '')), compartilhar(modelo.replace(/\*\*/g, ''), s.nome)] : []), ...acoes].slice(0, 6), assunto: { skillFim: s.id } });
  }
  const emSkill = ctx => { const u = (ctx.mensagens || []).filter(m => m.de === 'vamia').pop(), k = (ctx.assunto || {}).skill || (!ctx.assunto && u && u.r && u.r.assunto || {}).skill; return k && Date.now() - k.q < 30 * MIN ? k : null; };
  const buscaSkill = id => id === '_criar' ? CRIAR : todas().find(s => s.id === id);
  async function respondeSkill(k, p, ctx) {
    const s = buscaSkill(k.id); if (!s) return null; const t = limpo(p.texto, 2000), n = norm(t); if (/^(?:cancelar?|sair|para|parar|chega|deixa pra la|esquece)$/.test(n)) return ok('Certo, parei a skill ' + md(s.nome) + '.', { assunto: { skillFim: s.id }, hud: ['PAREI'] });
    const bruto = String(p.texto).trim().slice(0, 8000), r = { ...k.r, [s.passos[k.i].k]: /^(?:pular?|pula|nao sei|proxima)$/.test(n) ? '(a definir)' : s.id === '_criar' ? bruto : md(t, 2000) };
    if (s.id === '_criar' && k.i === 2) { const x = await guardaSkill(leSkill(`# ${limpo(r.nome, 60)}\ngatilhos: ${limpo(r.gatilhos, 500)}\n${bruto.replace(/;\s*(?=(?:perguntar|responder|rodar|modelo)\b)/gi, '\n')}`), ctx); return x.k ? ok(`Skill **${md(x.k.nome)}** criada:\n\n${resumoSkill(x.k)}`, { muda: 1, assunto: { skillFim: s.id }, sugestoes: ['usa a skill ' + x.k.nome] }) : { ...x, assunto: { skillFim: s.id } }; }
    return andaSkill(s, { i: k.i + 1, r }, ctx);
  }
  const ini = (s, ctx) => andaSkill(s, { i: 0, r: Object.create(null), antes: s.id === '_criar' ? [] : ['**Skill ' + md(s.nome) + '**'] }, ctx), SK = '(?:(?:a|minha|essa|o)\\s+)?(?:skill|pacote de instrucoes)\\s+(?:d[aeo]\\s+|chamada\\s+)?';
  async function textoAnexo(a) { if (a.texto) return a.texto; if (a.blob && a.blob.size < 3e5) return a.blob.text(); const x = V.usa('arquivos'); if (x && x.le) { const r = await x.le(a); return (r && r.texto) || a.texto || ''; } return ''; }
  grupo('skills', 'Skills', ['minhas skills', 'usa a skill viagem', 'cria uma skill'], 30, [
    [.985, /^[^]+$/, (m, ctx, p) => respondeSkill(emSkill(ctx), p, ctx), (m, p, ctx) => { const k = emSkill(ctx); return k && buscaSkill(k.id) && !p.anexos.length && !/^(?:que horas|que dia e hoje|(?:vai|sera que vai) chover|como esta o (?:tempo|clima)|onde (?:eu )?estou|liga(?:r)? para|me (?:avisa|lembra|leva)|(?:usa|roda|cria|abre) (?:a |uma )?(?:skill|rotina))\b/.test(le(p).n); }, true],
    [.97, rx`^(?:${VER})(?:as\s+)?(?:minhas\s+|as\s+)?skills$|^(?:que|quais)(?: sao)?(?: as)?(?: suas)? skills(?: (?:eu |voce |a vamia )?(?:tem|tenho|sabe|existem|ha))?$`, () => { const T = todas(); return ok('**Skills**: pacotes de instruções prontas\n\n' + T.map(s => `- **${md(s.nome)}**${s.ligada ? '' : ' (desligada)'}${s.base ? '' : s.importada ? ' (importada)' : ' (sua)'}: ${md(s.desc || s.gatilhos[0] || '', 100)}`).join('\n') + '\n\nUsar: `usa a skill viagem`. Também dá para criar, exportar e importar.', { fala: 'Tenho ' + T.length + ' skills. A lista está na tela.', hud: ['SKILLS', String(T.length)] }); }],
    [.97, /^(?:cri|faz|fac|nov|mont)\w*\s+(?:uma\s+|minha\s+)?(?:nova\s+)?skill$/, (m, ctx) => ini(CRIAR, ctx)],
    [.97, rx`^(?:cri|faz|fac|mont)\w*\s+(?:uma\s+)?(?:nova\s+)?skill\s+(?:(?:chamada|de nome)\s+)?([^:\n]+?)(?:\s*,?\s*(?:com\s+)?(?:o\s+|os\s+)?gatilhos?\s+([^:\n]+?))?\s*:\s*(.+)$`, async (m, ctx) => { const x = await guardaSkill(leSkill(`# ${m[1]}\n` + (m[2] ? `gatilhos: ${m[2]}\n` : '') + m[3].replace(/;\s*(?=(?:perguntar|responder|rodar|modelo)\b)/gi, '\n')), ctx); return x.k ? ok(`Skill **${md(x.k.nome)}** criada:\n\n${resumoSkill(x.k)}`, { muda: 1, sugestoes: ['usa a skill ' + x.k.nome] }) : x; }, null, true],
    [.97, rx`^import\w*\s+(?:(?:a|as|essa|essas|esta|uma|minhas?)\s+)*skills?(?:\s+(?:do|desse|deste) arquivo)?\s*:?\s*(.*)$`, async (m, ctx, p) => {
      const F = []; for (const a of p.anexos.slice(0, 10)) F.push(await textoAnexo(a)); if (m[1]) F.push(m[1]); if (!F.some(x => x && x.trim())) return ok('Anexe o arquivo .md da skill, ou cole o texto depois de "importa a skill:".'); const L = [];
      for (const x of F.join('\n---\n').split(/\n\s*---\s*\n/).filter(y => y.trim()).slice(0, 20)) { const r = await guardaSkill(leSkill(x), ctx, { importada: true }); L.push(r.k || { erro: r.texto }); } const bons = L.filter(x => x.id);
      return ok(L.map(x => x.id ? `**${md(x.nome)}** importada e **desligada**. O que ela faz:\n\n${resumoSkill(x)}` : x.erro).join('\n\n') + (bons.length ? '\n\nLeia antes de ligar. Comandos de skill importada sempre perguntam antes de rodar.' : ''), { muda: 1, origem: 'arquivo', acoes: bons.slice(0, 6).map(x => ({ rotulo: 'Ligar ' + x.nome, confirma: `Ligar a skill importada "${x.nome}"?`, faz: () => ligaSkill(x, true, ctx) })) });
    }, (m, p) => p.anexos.length > 0 || true, true],
    [.97, rx`^export\w*\s+(?:(?:todas\s+)?(?:as\s+)?(?:minhas\s+)?skills|${SK}(.+))$`, m => { const v = m[1] ? [acha(todas(), m[1])] : E.skills; if (m[1] && !v[0]) return naoAchei('a skill', m[1], todas()); if (!v.length) return ok('Você ainda não criou skills. Para exportar uma pronta: "exporta a skill viagem".'); return ok(`${plural(v.length, 'skill exportada', 'skills exportadas')} em Markdown.`, { anexos: [arq((m[1] ? v[0].nome : 'skills_vamia') + '.md', 'text/markdown', v.map(paraMd).join('\n---\n\n'))] }); }],
    [.97, rx`^(ativ|lig|desativ|deslig)\w*\s+${SK}(.+)$`, async (m, ctx) => { const s = acha(todas(), m[2]); if (!s) return naoAchei('a skill', m[2], todas()); const l = !/^des/i.test(m[1]); if (l && s.importada && !s.ligada && !await V.confirma(`Ligar a skill importada "${s.nome}"?\n\n` + resumoSkill(s).replace(/\*\*/g, '').slice(0, 2500))) return ok('Continua desligada.'); return ligaSkill(s, l, ctx); }],
    [.97, rx`^${DEL}\s+${SK}(.+)$`, async (m, ctx) => { const s = acha(todas(), m[1]); if (!s) return naoAchei('a skill', m[1], todas()); if (s.base) return ok(`"${md(s.nome)}" vem comigo e não pode ser apagada, mas posso desligar: "desativa a skill ${md(s.nome)}".`); if (!await V.confirma(`Apagar a skill "${s.nome}"?`)) return ok('Não apaguei.'); await muda(e => { e.skills = e.skills.filter(x => x.id !== s.id); }, ctx); return ok(`Apaguei a skill ${md(s.nome)}.`, { muda: 1 }); }],
    [.96, rx`^(?:mostr\w+|ver|veja|explic\w+|o que faz)\s+${SK}(.+)$`, m => { const s = acha(todas(), m[1]); return s ? ok(`**${md(s.nome)}**${s.ligada ? '' : ' (desligada)'}\n\n${resumoSkill(s)}` + (s.gatilhos.length ? '\n\nGatilhos: ' + s.gatilhos.map(x => md(x)).join(', ') : '')) : naoAchei('a skill', m[1], todas()); }],
    [.97, rx`^(?:us[ae]r?|abr\w+|inici\w+|rod[ae]r?|comec\w+|execut\w+)\s+${SK}(.+)$`, (m, ctx) => { const s = acha(todas(), m[1]); return !s ? naoAchei('a skill', m[1], todas()) : s.ligada ? ini(s, ctx) : ok(`A skill ${md(s.nome)} está desligada. Diga "ativa a skill ${md(s.nome)}".`); }],
    [.72, /^(.{4,120})$/, (m, ctx, p, x) => ini(x.s, ctx), m => { const n = norm(m[1]).replace(/^(?:me ajuda a |quero |preciso |vamos |modo )/, ''); for (const s of ligadas()) for (const g of s.gatilhos) { const k = norm(g); if (n === k) return { s }; } return null; }],
    [.6, /^(.{8,120})$/, (m, ctx, p, x) => ini(x.s, ctx), m => { const n = ' ' + norm(m[1]) + ' '; for (const s of ligadas()) for (const g of s.gatilhos) if (g.length > 9 && n.includes(' ' + norm(g) + ' ')) return { s }; return null; }],
  ]);
  async function ligaSkill(s, l, ctx) { await muda(e => { if (s.base) { e.desligadas = e.desligadas.filter(x => x.id !== s.id); if (!l) e.desligadas.push({ id: s.id }); } else { const x = e.skills.find(y => y.id === s.id); if (x) x.ligada = l; } }, ctx); return ok(`Skill ${md(s.nome)} ${l ? 'ligada' : 'desligada'}.`, { muda: 1, hud: [l ? 'LIGADA' : 'DESLIGADA'] }); }

  /* ================= 6. vida diária ================= */
  const PR = { alta: 0, media: 1, baixa: 2 }, ordena = a => [...a].sort((x, y) => (x.p ?? 1) - (y.p ?? 1) || (x.q || 9e15) - (y.q || 9e15) || (x.c || 0) - (y.c || 0));
  const vence = t => t.q ? (t.hora ? t.q : +maisDias(zero(t.q), 1)) : 9e15;
  function tarefasDe(q) { const v = ordena(E.tarefas.filter(t => !t.f)), ag = Date.now(), fimHoje = +maisDias(zero(ag), 1); return q === 'atrasadas' ? v.filter(t => vence(t) < ag) : q === 'hoje' ? v.filter(t => t.q && t.q < fimHoje) : q === 'semana' ? v.filter(t => t.q && t.q < fimHoje + 6 * DIA) : v; }
  const tarTxt = t => md(t.t, 160) + (t.p === 0 ? ' **(alta)**' : t.p === 2 ? ' (baixa)' : '') + (t.q ? ', até ' + diaTxt(new Date(t.q)) + (t.hora ? ' às ' + hd(new Date(t.q)) : '') + (vence(t) < Date.now() ? ' **atrasada**' : '') : '');
  async function novaTarefa(s, ctx) {
    const L = /;|\n/.test(s) ? s.split(/[;\n]+/) : [s], N2 = []; for (const x of L.slice(0, 50)) { const f = fatia(x); let p = 1; const m = f.tira(/(?:^|[\s,])(?:com\s+)?prioridade\s+(alta|media|baixa|maxima|urgente)\b|(?:^|[\s,])(urgente|importante)\b/); if (m) p = PR[{ maxima: 'alta', urgente: 'alta' }[m[1]] || m[1] || 'alta']; const q = quando(f, { tarde: true }); if (q && q.erro) return ok(q.erro + ' Não criei a tarefa.'); const t = limpo(f.resto().replace(/^(?:de|para|pra)\s+/i, ''), 200); if (t) N2.push({ id: novoId(), t, p, c: Date.now() + N2.length, ...(q ? { q: +q.d, hora: q.temHora } : {}) }); }
    if (!N2.length) return ok('Qual tarefa? Exemplo: "adiciona a tarefa entregar trabalho até sexta, prioridade alta".'); if (E.tarefas.length + N2.length > 1000) return ok('A lista de tarefas chegou a 1000. Limpe as concluídas: "apaga as tarefas concluídas".'); await muda(e => { e.tarefas.push(...N2); }, ctx);
    return ok((N2.length > 1 ? 'Tarefas anotadas:\n\n' : 'Tarefa anotada:\n\n') + N2.map(t => '- ' + tarTxt(t)).join('\n'), { muda: 1, fala: 'Tarefa anotada: ' + N2.map(t => t.t + (t.q ? ', até ' + diaTxt(new Date(t.q)) : '')).join('; '), hud: ['TAREFA', hudl(N2[0].t)], acoes: [desfaz('Desfazer', e => { e.tarefas = e.tarefas.filter(t => !N2.some(x => x.id === t.id)); }, ctx)] });
  }
  function qualTarefa(s) { const m = /^(?:numero\s+|n[ºo°]\s*)?(\d+)$/.exec(norm(s)) || (UNI[norm(s)] && [0, UNI[norm(s)]]), v = tarefasDe(); return m ? v[+m[1] - 1] || null : acha(v, s); }
  const daLista = s => { const k = norm(nomeDe(s)); return /^(?:super)?mercado$|^feira$/.test(k) ? 'compras' : k; }, achaLista = (e, s) => e.listas.find(l => norm(l.nome) === daLista(s));
  const listaTxt = l => `**Lista de ${md(l.nome)}**\n\n` + (l.itens.length ? l.itens.map(i => '- ' + (i.f ? '~~' + md(i.t) + '~~ (ok)' : md(i.t))).join('\n') : 'Vazia.');
  async function poeNaLista(itens, nome, ctx) {
    if (daLista(nome) === 'tarefas') return novaTarefa(itens, ctx); const v = separa(itens).slice(0, 100), n = daLista(nome); if (!v.length || !n) return ok('O que devo pôr na lista?'); let novos = [], ja = [];
    await muda(e => { let l = achaLista(e, n); if (!l) { if (e.listas.length >= 60) throw new Error('já são 60 listas'); e.listas.push(l = { id: novoId(), nome: norm(nomeDe(nome)) === n ? nomeDe(nome) : n, itens: [] }); } v.forEach(t => { const i = l.itens.find(x => norm(x.t) === norm(t)); if (i && !i.f) ja.push(t); else if (i) { i.f = 0; novos.push(t); } else if (l.itens.length < 300) { l.itens.push({ t, f: 0 }); novos.push(t); } }); }, ctx);
    return ok((novos.length ? `Coloquei ${lista(novos.map(x => '**' + md(x) + '**'))} na lista de ${md(n)}.` : '') + (ja.length ? ` Já estava: ${lista(ja.map(x => md(x)))}.` : ''), { muda: 1, fala: novos.length ? 'Coloquei ' + lista(novos) + ' na lista de ' + n : 'Já estava na lista', hud: ['LISTA', hudl(novos[0] || ja[0])], acoes: novos.length ? [desfaz('Desfazer', e => { const l = achaLista(e, n); if (l) l.itens = l.itens.filter(i => !novos.includes(i.t)); }, ctx)] : [] });
  }
  async function daListaTira(itens, nome, ctx, risca) {
    const v = separa(itens), l = achaLista(E, nome); if (!l) return ok(`Não existe a lista de ${md(nomeDe(nome))}.`); const foi = [], nao = [], cop = l.itens.map(i => ({ ...i }));
    await muda(e => { const x = achaLista(e, nome); if (!x) return; v.forEach(t => { const i = x.itens.find(y => norm(y.t) === norm(t)) || acha(x.itens, t); if (!i) nao.push(t); else { foi.push(i.t); if (risca) i.f = 1; else x.itens = x.itens.filter(y => y !== i); } }); }, ctx); const falta = (achaLista(E, nome) || { itens: [] }).itens.filter(i => !i.f).length;
    return ok((foi.length ? (risca ? 'Risquei ' : 'Tirei ') + lista(foi.map(x => md(x))) + `. ${falta ? 'Faltam ' + falta + '.' : 'A lista está completa.'}` : '') + (nao.length ? ` Não achei ${lista(nao.map(x => md(x)))} na lista.` : ''), { muda: 1, hud: ['LISTA', falta + ' FALTAM'], acoes: foi.length ? [desfaz('Desfazer', e => { const x = achaLista(e, nome); if (x) x.itens = cop; }, ctx)] : [] });
  }
  const NL = '(?:minha\\s+|nossa\\s+)?lista\\s+(?:de|do|da|dos|das|para|pra)\\s+(.{2,40}?)';
  grupo('listas', 'Listas e tarefas', ['põe leite e ovos na lista de compras', 'adiciona a tarefa entregar trabalho até sexta, prioridade alta', 'minhas tarefas'], 28, [
    [.96, rx`^${AD}\s+(?:(?:uma|a|as|umas)\s+)?(?:novas?\s+)?tarefas?\s*[:,]?\s+(.+)$|^nova tarefa\s*[:,]?\s+(.+)$`, (m, ctx) => novaTarefa(m[1] || m[2], ctx), m => !/^(?:.+\s)?como\s+(?:feit|conclu|pront)/.test(alinha(m[1] || m[2]))],
    [.96, rx`^${AD}\s+(.+?)\s+(?:n?as|para as|pras)\s+(?:minhas\s+)?tarefas$`, (m, ctx) => novaTarefa(m[1], ctx)],
    [.96, rx`^(?:conclu\w+|termin\w+|finaliz\w+|complet\w+|risc\w+|marc\w+|marqu\w+|fiz|dei baixa n?a?)\s+(?:a\s+)?tarefa\s+(.+?)(?:\s+(?:como\s+)?(?:feita|concluida|pronta))?$`, async (m, ctx) => { const t = qualTarefa(m[1]); if (!t) return ok(`Não achei a tarefa "${md(m[1], 60)}". Diga "minhas tarefas" e use o número.`); await muda(e => { const x = e.tarefas.find(y => y.id === t.id); if (x) x.f = Date.now(); }, ctx); const n = tarefasDe().length; return ok(`Feito: ${md(t.t)}. ${n ? 'Faltam ' + n + '.' : 'Nenhuma tarefa pendente.'}`, { muda: 1, hud: ['FEITO', n + ' FALTAM'], acoes: [desfaz('Desfazer', e => { const x = e.tarefas.find(y => y.id === t.id); if (x) delete x.f; }, ctx)] }); }],
    [.97, rx`^(?:${DEL}|limp\w+)\s+(?:(?:todas\s+)?as\s+)?tarefas\s+(?:conclu\w+|feitas|prontas)$`, async (m, ctx) => { const n = E.tarefas.filter(t => t.f).length; if (!n) return ok('Não há tarefas concluídas.'); if (!await V.confirma(`Apagar ${plural(n, 'tarefa concluída', 'tarefas concluídas')}?`)) return ok('Não apaguei.'); await muda(e => { e.tarefas = e.tarefas.filter(t => !t.f); }, ctx); return ok('Apaguei as concluídas.', { muda: 1 }); }],
    [.97, rx`^(?:${DEL}|limp\w+)\s+(?:todas\s+)?(?:as\s+)?(?:minhas\s+)?tarefas$`, async (m, ctx) => { if (!E.tarefas.length) return ok('Você não tem tarefas.'); if (!await V.confirma(`Apagar TODAS as ${E.tarefas.length} tarefas?`)) return ok('Não apaguei.'); await muda(e => { e.tarefas = []; }, ctx); return ok('Apaguei todas as tarefas.', { muda: 1 }); }],
    [.96, rx`^${DEL}\s+(?:a\s+)?tarefa\s+(.+)$`, async (m, ctx) => { const t = qualTarefa(m[1]); if (!t) return ok(`Não achei a tarefa "${md(m[1], 60)}".`); if (!await V.confirma(`Apagar a tarefa "${t.t}"?`)) return ok('Não apaguei.'); await muda(e => { e.tarefas = e.tarefas.filter(x => x.id !== t.id); }, ctx); return ok('Apaguei a tarefa.', { muda: 1 }); }],
    [.95, rx`^(?:${VER})(?:as\s+)?(?:minhas\s+)?tarefas(?:\s+(?:pendentes|(atrasadas)|(?:de|para|pra)\s+(hoje)|d[ae]\s+(semana)))?$|^(?:que|quais) tarefas (?:eu )?tenho(?:\s+(?:para|pra)\s+(hoje))?$`, m => { const q = m[1] ? 'atrasadas' : m[2] || m[4] ? 'hoje' : m[3] ? 'semana' : '', v = tarefasDe(q), T = tarefasDe(); return ok(v.length ? '**Tarefas' + (q ? { atrasadas: ' atrasadas', hoje: ' de hoje', semana: ' da semana' }[q] : '') + '**\n\n' + v.slice(0, 60).map(t => (T.indexOf(t) + 1) + '. ' + tarTxt(t)).join('\n') + (v.length > 60 ? `\n\nE mais ${v.length - 60}.` : '') : q ? 'Nenhuma tarefa ' + { atrasadas: 'atrasada', hoje: 'para hoje', semana: 'com prazo nesta semana' }[q] + '.' : 'Nenhuma tarefa pendente.', { fala: v.length ? plural(v.length, 'tarefa', 'tarefas') + ': ' + v.slice(0, 4).map(t => t.t).join('; ') + (v.length > 4 ? ' e outras' : '') : undefined, hud: v.length ? v.slice(0, 4).map(t => hudl(t.t)) : ['SEM TAREFA'] }); }],
    [.96, rx`^${AD}\s+(.+?)\s+(?:n?a|para a|pra|pra a|em)\s+${NL}$`, (m, ctx) => poeNaLista(m[1], m[2], ctx), m => !/^(?:uma?|a|nova)$/.test(alinha(m[1])), true],
    [.95, rx`^(?:cri[ae]r?|nova|faz\w*|faca)\s+(?:uma\s+)?(?:nova\s+)?lista\s+(?:(?:de|chamada|com o nome|do|da|para|pra)\s+)?([^:]{2,40}?)\s*:\s*(.+)$|^lista\s+de\s+([^:]{2,40}?)\s*:\s*(.+)$`, (m, ctx) => poeNaLista(m[2] || m[4], m[1] || m[3], ctx)],
    [.95, rx`^cri[ae]r?\s+(?:uma\s+)?(?:nova\s+)?lista\s+(?:chamada\s+(.{2,40})|de\s+(compras|mercado|farmacia|presentes|desejos|viagem|filmes|livros|series|tarefas))$`, async (m, ctx) => { const n = nomeDe(m[1] || m[2]); if (achaLista(E, n)) return ok(listaTxt(achaLista(E, n))); await muda(e => { e.listas.push({ id: novoId(), nome: daLista(n) === 'compras' ? 'compras' : n, itens: [] }); }, ctx); return ok(`Lista de ${md(n)} criada. Diga "põe … na lista de ${md(n)}".`, { muda: 1 }); }],
    [.96, rx`^(?:${DEL}|risc\w+)\s+(.+?)\s+d[ae]\s+${NL}$`, (m, ctx) => daListaTira(m[1], m[2], ctx, /^risc/i.test(m[0]))],
    [.9, rx`^(?:ja\s+)?(?:comprei|peguei)\s+(.+)$`, (m, ctx) => daListaTira(m[1], 'compras', ctx, true), m => { const l = achaLista(E, 'compras'); return l && separa(m[1]).some(t => l.itens.some(i => !i.f && norm(i.t) === norm(t))); }],
    [.96, rx`^(?:limp\w+|esvazi\w+|${DEL})\s+(?:a\s+|toda a\s+)?${NL}$`, async (m, ctx) => { const l = achaLista(E, m[1]); if (!l) return ok(`Não existe a lista de ${md(nomeDe(m[1]))}.`); if (!await V.confirma(`Apagar a lista de ${l.nome} com ${plural(l.itens.length, 'item', 'itens')}?`)) return ok('Não apaguei.'); await muda(e => { e.listas = e.listas.filter(x => x.id !== l.id); }, ctx); return ok(`Apaguei a lista de ${md(l.nome)}.`, { muda: 1 }); }],
    [.96, rx`^(?:${VER}|(?:o\s+)?que\s+(?:falta|preciso comprar)\s+n?)(?:a\s+)?${NL}$`, m => { const l = achaLista(E, m[1]), f = l ? l.itens.filter(i => !i.f) : []; return l ? ok(listaTxt(l), { fala: f.length ? 'Falta ' + lista(f.map(i => i.t)) : 'A lista está vazia', hud: f.length ? f.slice(0, 4).map(i => hudl(i.t)) : ['VAZIA'] }) : ok(`A lista de ${md(daLista(m[1]))} está vazia.`, { hud: ['VAZIA'] }); }, m => { const k = daLista(m[1]); return k === 'compras' || !!achaLista(E, k); }],
    [.95, rx`^(?:${VER})(?:as\s+)?minhas\s+listas$|^que listas (?:eu )?tenho$`, () => ok(E.listas.length ? '**Suas listas**\n\n' + E.listas.map(l => `- ${md(l.nome)}: ${plural(l.itens.filter(i => !i.f).length, 'item', 'itens')}`).join('\n') : 'Você ainda não tem listas. Diga "põe leite na lista de compras".')],
  ]);

  const TIM = '(?:timers?|temporizador(?:es)?)', faltaTxt = ms => { const s = Math.round(ms / 1e3); return s < 60 ? plural(s, 'segundo', 'segundos') : s < 3600 ? plural(Math.floor(s / 60), 'minuto', 'minutos') + (s % 60 ? ' e ' + plural(s % 60, 'segundo', 'segundos') : '') : plural(Math.floor(s / 3600), 'hora', 'horas') + (Math.floor(s / 60) % 60 ? ' e ' + plural(Math.floor(s / 60) % 60, 'minuto', 'minutos') : ''); };
  function lerTimers(s) {                    // "arroz 10 minutos e ovo 5 minutos" -> [{ nome, ms }]
    const o = []; for (const x of s.split(/\s*[,;]\s*(?:e\s+)?|\s+e\s+(?=(?:(?:outro|um)\s+)?(?:(?:de|d[ao]|para o|para a|pro|pra)\s+)?(?!meia\b)\S+.*?\d*\s*(?:minuto|min\b|hora|segundo))/i)) { const f = fatia(x), ms = duracao(f), nome = limpo(f.resto().replace(/^(?:(?:um|outro|timers?|temporizador|chamado|para|pra|pro|d[aeo]|[ao])\s+)+/i, '').replace(/\s+(?:de|por|em|com|para|pra)$/i, ''), 40); if (!(ms > 0)) return null; o.push({ nome, ms }); } return o;
  }
  const cronoMs = c => c ? c.acum + (c.on ? Date.now() - c.ini : 0) : 0;
  grupo('tempo', 'Timers com nome, cronômetro e contagem regressiva', ['timer do arroz 10 minutos', 'inicia o cronômetro', 'quantos dias faltam para o natal'], 28, [
    [.96, rx`^(?:(?:cri|coloc|coloqu|poe|ponha|bot|marc|inici|lig|faz|fac|quero|program|nov|abr)\w*\s+)?(?:(?:um|uns|dois|tres|\d|o|os)\s+)?${TIM}\s*:?\s*(.+)$`, async (m, ctx) => { const v = lerTimers(m[1]); if (!v) return ok('De quanto tempo? Exemplo: "timer do arroz 10 minutos".'); if (v.some(x => x.ms > DIA)) return ok('Um timer vai até 24 horas. Para mais que isso, use a agenda.'); if (E.timers.length + v.length > 20) return ok('São no máximo 20 timers ao mesmo tempo.'); const ag = Date.now(), T = v.map((x, i) => ({ id: novoId(), nome: x.nome || 'timer ' + (E.timers.length + i + 1), ini: ag, fim: ag + x.ms })); await muda(e => { e.timers.push(...T); }, ctx); return ok(T.map(t => `Timer **${md(t.nome)}**: ${faltaTxt(t.fim - ag)}, toca às ${hd(new Date(t.fim))}.`).join('\n') + '\n\nDeixe o app aberto.', { muda: 1, fala: 'Timer ' + T.map(t => t.nome + ', ' + faltaTxt(t.fim - ag)).join('; ') + '. Deixe o app aberto.', hud: ['TIMER', ...T.slice(0, 3).map(t => hudl(t.nome))] }); },
      m => { const s = alinha(m[1]); if (/^(?:que|restante|e quanto)/.test(s)) return false; const v = lerTimers(m[1]); return !!v && (v.length > 1 || v.some(x => x.nome && !/^(?:em|as|novo|por favor|ai|agora|me avisa|e me avisa|me chama)\b/.test(norm(x.nome)))); }],
    [.96, rx`^(?:${VER}|quanto (?:tempo )?falta (?:n?|para |pra )|como (?:esta|estao) )(?:[oa]s?\s+)?(?:meus?\s+)?${TIM}(?:\s+(?:d[ao]\s+)?(.+))?$`, m => { const v = m[1] ? [acha(E.timers, m[1])].filter(Boolean) : E.timers, ag = Date.now(); if (!v.length) return naoAchei('o timer', m[1], E.timers); return ok(v.map(t => `- **${md(t.nome)}**: faltam ${faltaTxt(t.fim - ag)} (${hd(new Date(t.fim))})`).join('\n'), { fala: v.map(t => t.nome + ', faltam ' + faltaTxt(t.fim - ag)).join('; '), hud: v.slice(0, 4).map(t => (relogio(t.fim - ag) + ' ' + hudl(t.nome)).slice(0, 10)) }); }, m => E.timers.length > 0 && !(m[1] && /\d|\b(?:minutos?|horas?|segundos?)\b/i.test(m[1]))],
    [.96, rx`^(?:${DEL}|par[ae]r?|deslig\w+|encerr\w+)\s+(?:(?:todos\s+)?(?:os\s+)?(?:meus\s+)?(?:timers|temporizadores)|(?:o\s+)?(?:timer|temporizador)\s+(?:d[ao]\s+)?(.+))$`, async (m, ctx) => { const v = m[1] ? [acha(E.timers, m[1])] : [...E.timers]; await muda(e => { e.timers = e.timers.filter(t => !v.some(x => x.id === t.id)); }, ctx); return ok('Cancelei: ' + v.map(t => md(t.nome)).join(', ') + '.', { muda: 1, hud: ['CANCELADO'] }); }, m => m[1] ? !!acha(E.timers, m[1]) : E.timers.length > 0],
    [.96, /^(?:(?:inici|comec|lig|dispar|abr|ativ|retom|continu)\w*\s+(?:o\s+|um\s+)?cronometro|cronometro|cronometra|comeca a cronometrar)$/, async (m, ctx) => { let r; await muda(e => { const c = e.crono; if (c && c.on) r = 'Já está contando: ' + relogio(cronoMs(c)) + '.'; else { r = c && c.acum ? 'Cronômetro retomado em ' + relogio(c.acum) + '.' : 'Cronômetro rodando.'; e.crono = { ini: Date.now(), acum: c ? c.acum : 0, on: true, voltas: c ? c.voltas : [] }; } }, ctx); return ok(r, { muda: 1, hud: ['CRONO', relogio(cronoMs(E.crono))], sugestoes: ['volta', 'para o cronômetro'] }); }],
    [.96, /^(?:par[ae]r?|paus\w+|deslig\w+)\s+(?:o\s+)?cronometro$/, async (m, ctx) => { await muda(e => { const c = e.crono; if (c && c.on) { c.acum = cronoMs(c); c.on = false; } }, ctx); return ok('Cronômetro parado em **' + relogio(cronoMs(E.crono)) + '**.', { muda: 1, hud: ['PAROU', relogio(cronoMs(E.crono))], sugestoes: ['inicia o cronômetro', 'zera o cronômetro'] }); }, () => !!E.crono],
    [.96, /^(?:zer|reinici|reset|limp|apag)\w*\s+(?:o\s+)?cronometro$/, async (m, ctx) => { await muda(e => { e.crono = null; }, ctx); return ok('Cronômetro zerado.', { muda: 1, hud: ['0:00'] }); }],
    [.96, /^(?:(?:marc\w+|nova|mais uma)\s+(?:uma\s+)?)?volta$/, async (m, ctx) => { let v; await muda(e => { const c = e.crono, t = cronoMs(c), a = c.voltas.reduce((s, x) => s + x, 0); c.voltas.push(v = t - a); c.voltas = c.voltas.slice(-100); }, ctx); return ok(`Volta ${E.crono.voltas.length}: **${relogio(v)}** (total ${relogio(cronoMs(E.crono))}).`, { hud: ['VOLTA ' + E.crono.voltas.length, relogio(v)] }); }, () => !!(E.crono && E.crono.on)],
    [.96, /^(?:quanto (?:tempo )?(?:deu|esta|tem|marca|passou)(?: n?o)?|como esta o|ver o|mostr\w+ o|qual o tempo do)\s+cronometro$/, () => ok(E.crono ? `**${relogio(cronoMs(E.crono))}**, ${E.crono.on ? 'contando' : 'parado'}.` + (E.crono.voltas.length ? '\n\n' + E.crono.voltas.map((v, i) => `${i + 1}. ${relogio(v)}`).join('\n') : '') : 'O cronômetro está zerado.', { hud: [relogio(cronoMs(E.crono))] })],
    [.95, rx`^(?:cri|faz|fac|adicion|coloc|inici|marc)\w*\s+(?:uma\s+)?contagem\s+regressiva\s+(?:para\s+|pra\s+|pro\s+|d[aeo]\s+|ate\s+)?(.+)$`, async (m, ctx) => { const f = fatia(m[1]), q = quando(f), nome = nomeDe(f.resto().replace(/^(?:o|a|os|as)\s+|\s+(?:em|no|na|para|dia)$/gi, '')); if (q && q.erro) return ok(q.erro); let d = q && q.d; if (!d) d = festa(norm(nomeDe(nome))); if (!d) return ok('Para que dia? Exemplo: "cria uma contagem regressiva para a viagem 20/01".'); const c = { id: novoId(), nome: nome || diaTxt(d), q: +d }; await muda(e => { e.contagens = e.contagens.filter(x => norm(x.nome) !== norm(c.nome) && x.q > Date.now() - 30 * DIA); e.contagens.push(c); }, ctx); return ok(`Contagem criada. ${faltam(c.nome, d)}`, { muda: 1, hud: [hudl(c.nome), entreDias(new Date(), d) + ' DIAS'] }); }],
    [.95, rx`^(?:${VER})(?:as\s+)?(?:minhas\s+)?contagens(?:\s+regressivas)?$`, () => ok(E.contagens.length ? [...E.contagens].sort((a, b) => a.q - b.q).map(c => '- ' + faltam(c.nome, new Date(c.q))).join('\n') : 'Nenhuma contagem criada.')],
    [.95, rx`^${DEL}\s+(?:a\s+)?contagem(?:\s+regressiva)?\s+(?:d[aeo]\s+|para\s+(?:[oa]\s+)?)?(.+)$`, async (m, ctx) => { const c = acha(E.contagens, m[1]); if (!c) return naoAchei('a contagem', m[1], E.contagens); if (!await V.confirma(`Apagar a contagem "${c.nome}"?`)) return ok('Não apaguei.'); await muda(e => { e.contagens = e.contagens.filter(x => x.id !== c.id); }, ctx); return ok('Apaguei a contagem.', { muda: 1 }); }],
    [.86, rx`^(?:quantos dias\s+(?:faltam?|tem|restam)|quanto (?:tempo )?falta)\s+(?:para|pra|pro|ate)\s+(?:(?:o|a|os|as)\s+)?(.+)$`, (m, c, p, x) => { return ok(faltam(x.nome, x.d), { hud: [hudl(x.nome), entreDias(new Date(), x.d) + ' DIAS'] }); }, m => { const s = acha(E.contagens, m[1]); if (s) return { nome: s.nome, d: new Date(s.q) }; const d = festa(norm(m[1]).replace(/^(?:meu|minha)\s+/, '')); if (d) return { nome: m[1], d }; const f = fatia(m[1]), q = quando(f); return q && !q.erro && q.temDia && !q.temHora && !f.resto().replace(/^(?:o|a|dia)$/i, '') ? { nome: m[1], d: q.d } : null; }],
  ]);
  function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = (19 * b + c - (c >> 2) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30, f = (32 + 2 * (c % 4) + 2 * (d >> 2) - e - d % 4) % 7, g = Math.floor((b + 11 * e + 22 * f) / 451), h = e + f - 7 * g + 114; return new Date(a, Math.floor(h / 31) - 1, h % 31 + 1); }
  function festa(n) { const F = { natal: [11, 25], 'vespera de natal': [11, 24], 'ano novo': [0, 1], reveillon: [11, 31], 'dia dos namorados': [5, 12], 'sao joao': [5, 24], 'independencia': [8, 7], 'dia das criancas': [9, 12], halloween: [9, 31], tiradentes: [3, 21], 'dia do trabalho': [4, 1], 'dia do trabalhador': [4, 1], finados: [10, 2] }, M = { pascoa: 0, carnaval: -47, 'corpus christi': 60, 'sexta feira santa': -2 }, h = zero(Date.now()), y = h.getFullYear(); n = n.replace(/-/g, ' '); if (F[n]) { const d = new Date(y, ...F[n]); return d < h ? new Date(y + 1, ...F[n]) : d; } if (n in M) { const d = maisDias(pascoa(y), M[n]); return d < h ? maisDias(pascoa(y + 1), M[n]) : d; } return null; }
  const faltam = (nome, d) => { const k = entreDias(new Date(), d); return k > 0 ? `${k === 1 ? 'Falta' : 'Faltam'} **${plural(k, 'dia', 'dias')}** para ${md(nome, 60)} (${DSN[d.getDay()]}, ${doisD(d.getDate())}/${doisD(d.getMonth() + 1)}/${d.getFullYear()}).` : k === 0 ? `${md(nome, 60)} é **hoje**.` : `${md(nome, 60)} foi há ${plural(-k, 'dia', 'dias')}.`; };

  const eventosDe = d => { const a = +zero(d), b = +maisDias(zero(d), 1); return E.agenda.filter(e => e.q >= a && e.q < b).sort((x, y) => (y.dia ? 1 : 0) - (x.dia ? 1 : 0) || x.q - y.q); };
  function sequencia(h, hoje = new Date()) { const s = new Set(h.dias), c = i => chave(maisDias(zero(hoje), -i)); let n = 0, i = s.has(c(0)) ? 0 : 1; while (s.has(c(i))) { n++; i++; } let m = 0, k = 0, a = null; [...s].sort().forEach(d => { const x = new Date(d + 'T12:00'); k = a && entreDias(a, x) === 1 ? k + 1 : 1; m = Math.max(m, k); a = x; }); return { n, m, hoje: s.has(c(0)) }; }
  async function marcaHabito(h, dia, ctx) { const k = chave(dia); await muda(e => { const x = e.habitos.find(y => y.id === h.id); if (x && !x.dias.includes(k)) x.dias = [...x.dias, k].sort().slice(-1500); }, ctx); const s = sequencia(E.habitos.find(x => x.id === h.id) || h); return ok(`**${md(h.nome)}** marcado ${diaTxt(dia)}. Sequência: ${plural(s.n, 'dia', 'dias')}${s.m > s.n ? ', recorde ' + s.m : ''}.`, { muda: 1, fala: h.nome + ' marcado. Sequência de ' + plural(s.n, 'dia', 'dias'), hud: [hudl(h.nome), s.n + ' DIAS'], acoes: [desfaz('Desfazer', e => { const x = e.habitos.find(y => y.id === h.id); if (x) x.dias = x.dias.filter(d => d !== k); }, ctx)] }); }
  const mlTxt = v => v >= 1000 ? String(Math.round(v / 10) / 100).replace('.', ',') + ' L' : v + ' ml', aguaHoje = () => E.agua.dias[chave()] || 0;
  const REM = 'Eu só marco o horário. Dose, troca ou esquecimento: pergunte ao médico ou farmacêutico.';
  async function lembrete(tipo, t, rec, ctx) {
    if (rec.erro) return ok(rec.erro); if (rec.cada && rec.cada < LIM.cada) return ok(`O menor intervalo é de ${LIM.cada} minutos.`); if (!rec.cada && !rec.horas.length) return ok('Em que horário? Exemplo: "todo dia às 8 e às 20".'); if (E.lembretes.length >= 60) return ok('Já são 60 lembretes. Apague algum antes.');
    if (rec.cada) { rec.base = Date.now(); if (rec.de == null && tipo === 'agua') { rec.de = 480; rec.ate = 1320; } } const l = { id: novoId(), tipo, t, nome: t, rec, prox: proxima(rec, Date.now()), on: true, tomou: [] }; await muda(e => { e.lembretes = e.lembretes.filter(x => !(x.tipo === tipo && norm(x.t) === norm(t))); e.lembretes.push(l); }, ctx);
    return ok(`Lembrete ${recTxt(rec)}: **${md(t)}**. ${tipo === 'remedio' ? REM + ' ' : ''}${ABERTO}${tipo === 'remedio' ? ' Para remédio importante, use também o alarme do celular. Quando tomar, diga "marca o remédio como tomado".' : ''}`, { muda: 1, fala: 'Combinado: ' + t + ', ' + recTxt(rec) + ', com o app aberto.' + (tipo === 'remedio' ? ' Use também o alarme do celular.' : ''), hud: ['LEMBRETE', hudl(t)] });
  }
  const RECEITAS = [
    ['Omelete', 10, 'ovo', 'queijo,tomate,presunto,cebola', 'Bata 2 ovos com sal. Aqueça a frigideira com um fio de óleo. Despeje, espere firmar embaixo, ponha o recheio e dobre. Cozinhe até o ovo ficar firme.'],
    ['Ovo mexido', 5, 'ovo', 'manteiga,queijo', 'Bata os ovos com sal. Mexa em fogo baixo com manteiga até ficarem firmes e cremosos.'],
    ['Panqueca simples', 20, 'ovo,leite,farinha', 'queijo,frango,carne', 'Bata 1 ovo, 1 xícara de leite, 1 xícara de farinha e sal. Faça discos finos na frigideira untada, 1 minuto de cada lado. Recheie.'],
    ['Panqueca de banana', 10, 'banana,ovo', 'aveia,canela', 'Amasse 1 banana, misture 2 ovos. Faça disquinhos em fogo baixo, vire quando firmar.'],
    ['Macarrão alho e óleo', 15, 'macarrao,alho', 'queijo,salsinha', 'Cozinhe o macarrão em água com sal. Doure o alho fatiado no óleo sem queimar e misture.'],
    ['Macarrão ao molho de tomate', 25, 'macarrao,tomate', 'alho,cebola,queijo', 'Refogue alho e cebola, junte tomate picado e sal, cozinhe 15 min. Misture ao macarrão cozido.'],
    ['Macarrão com atum', 20, 'macarrao,atum', 'tomate,cebola,milho', 'Cozinhe o macarrão. Aqueça o atum com o que tiver de legumes e misture.'],
    ['Arroz branco', 25, 'arroz', 'alho,cebola', 'Refogue 1 xícara de arroz com alho. Junte 2 xícaras de água quente e sal. Fogo baixo, tampado, até secar.'],
    ['Arroz com ovo', 15, 'arroz,ovo', 'cebolinha', 'Aqueça o arroz pronto na frigideira, abra espaço, mexa o ovo até firmar e misture tudo.'],
    ['Arroz de forno', 35, 'arroz,queijo', 'presunto,milho,ovo,tomate', 'Misture arroz pronto com o que tiver, cubra com queijo e leve ao forno médio por 20 min.'],
    ['Feijão tropeiro simples', 25, 'feijao,farinha de mandioca,ovo', 'linguica,couve,bacon', 'Frite a linguiça, mexa os ovos, junte o feijão cozido sem caldo e a farinha aos poucos.'],
    ['Sopa de legumes', 40, 'batata,cenoura', 'cebola,abobrinha,macarrao,frango', 'Pique tudo, cubra com água e sal, cozinhe até ficar macio, uns 30 min.'],
    ['Purê de batata', 30, 'batata,leite', 'manteiga', 'Cozinhe a batata até desmanchar, amasse e misture leite quente, manteiga e sal.'],
    ['Batata assada', 45, 'batata', 'alecrim,alho', 'Corte em gomos, tempere com óleo e sal e asse em forno alto até dourar, uns 40 min.'],
    ['Frango na frigideira', 20, 'frango', 'limao,alho', 'Tempere filés finos com sal e alho. Grelhe cerca de 5 min de cada lado, até não haver parte rosada no centro.'],
    ['Strogonoff de frango', 30, 'frango,creme de leite', 'tomate,cebola,milho,champignon', 'Doure o frango em cubos até cozinhar por dentro, junte molho de tomate, ferva, desligue e misture o creme de leite.'],
    ['Carne moída refogada', 20, 'carne moida', 'cebola,alho,tomate,batata', 'Refogue cebola e alho, junte a carne e cozinhe mexendo até não haver parte rosada. Acerte o sal.'],
    ['Cuscuz de milho', 15, 'flocao de milho', 'ovo,queijo,manteiga', 'Umedeça 1 xícara de flocão com 1/2 de água e sal, espere 10 min e cozinhe no vapor por 8 min.'],
    ['Tapioca', 5, 'goma de tapioca', 'queijo,ovo,coco', 'Espalhe a goma na frigideira quente e seca. Quando unir, recheie e dobre.'],
    ['Misto quente', 5, 'pao,queijo', 'presunto,tomate', 'Monte e toste dos dois lados até o queijo derreter.'],
    ['Pão de frigideira', 20, 'farinha,leite', 'ovo,queijo', 'Misture 1 xícara de farinha, 1/2 de leite, sal e 1 colher de chá de fermento. Asse na frigideira tampada em fogo baixo, 5 min de cada lado.'],
    ['Mingau de aveia', 8, 'aveia,leite', 'banana,canela,mel', 'Cozinhe 3 colheres de aveia em 1 xícara de leite, mexendo, até engrossar.'],
    ['Vitamina de banana', 5, 'banana,leite', 'aveia,mamao', 'Bata tudo no liquidificador e tome na hora.'],
    ['Salada de atum', 10, 'atum,tomate', 'alface,milho,cebola,ovo', 'Escorra o atum, misture os legumes picados e tempere com limão, óleo e sal.'],
    ['Bolo de caneca de chocolate', 6, 'ovo,leite,farinha,chocolate em po', 'acucar', 'Na caneca, misture 1 ovo, 3 colheres de leite, 3 de óleo, 4 de farinha, 3 de açúcar, 2 de chocolate e uma pitada de fermento. Micro-ondas por uns 2 min.'],
    ['Brigadeiro', 15, 'leite condensado,chocolate em po', 'manteiga,granulado', 'Mexa 1 lata de leite condensado, 3 colheres de chocolate e 1 de manteiga em fogo baixo até soltar da panela. Cuidado: queima muito.'],
  ].map(([nome, min, ing, op, modo]) => ({ nome, min, ing: ing.split(','), op: op.split(','), modo }));
  const COMUNS = /^(?:sal|agua|oleo|azeite|acucar|pimenta|temperos?)$/, SIN = { massa: 'macarrao', espaguete: 'macarrao', 'farinha de trigo': 'farinha', trigo: 'farinha', mussarela: 'queijo', muçarela: 'queijo', 'peito de frango': 'frango', 'file de frango': 'frango', galinha: 'frango', carne: 'carne moida', achocolatado: 'chocolate em po', chocolate: 'chocolate em po', nescau: 'chocolate em po', cacau: 'chocolate em po', tapioca: 'goma de tapioca', goma: 'goma de tapioca', flocao: 'flocao de milho', 'molho de tomate': 'tomate', 'extrato de tomate': 'tomate', farofa: 'farinha de mandioca' };
  const ing1 = s => { s = norm(s).replace(/^(?:(?:um pouco|uns|umas|alguns?|algumas?|so|apenas|\d+|um|uma|dois|duas|tres|resto|pedacos?|latas?|de|d[ao]s?)\s+)+/, '').trim(); const f = x => SIN[x] || x; if (f(s) !== s) return f(s); const u = s.replace(/oes\b/g, 'ao').replace(/aes\b/g, 'ao').replace(/([aeiou])s\b/g, '$1'); return f(u); };
  const recTexto = r => `**${r.nome}** (cerca de ${r.min} min)\n\nIngredientes: ${r.ing.join(', ')}. Se tiver: ${r.op.join(', ')}.\n\n${r.modo}`;
  grupo('dia', 'Agenda do dia, hábitos, água, remédios, receitas e diário', ['meu dia', 'fiz o hábito ler', 'bebi um copo de água', 'o que posso cozinhar com ovo e queijo'], 27, [
    [.95, rx`^(?:resumo do (?:meu )?dia|(?:${VER}|como (?:esta|vai ser) )(?:o\s+)?meu dia(?: hoje)?|meu dia)$`, () => { const ag = new Date(), ev = eventosDe(ag), t = tarefasDe('hoje'), h = E.habitos.filter(x => !sequencia(x).hoje), L = E.lembretes.filter(l => l.on && l.prox && l.prox < +maisDias(zero(ag), 1)); const p = ['**Seu dia**, ' + diaTxt(ag) + ' ' + DSN[ag.getDay()], ev.length ? '**Agenda**\n' + ev.map(e => '- ' + evTxt(e)).join('\n') : 'Nada na agenda da VAMIA.', t.length ? '**Tarefas**\n' + t.slice(0, 10).map(x => '- ' + tarTxt(x)).join('\n') : 'Nenhuma tarefa para hoje.', h.length ? '**Hábitos que faltam**: ' + h.map(x => md(x.nome)).join(', ') : '', L.length ? '**Lembretes**\n' + L.sort((a, b) => a.prox - b.prox).map(l => `- ${hd(new Date(l.prox))} ${md(l.t)}`).join('\n') : '', E.agua.meta || aguaHoje() ? 'Água: ' + mlTxt(aguaHoje()) + (E.agua.meta ? ' de ' + mlTxt(E.agua.meta) : '') : ''].filter(Boolean); return ok(p.join('\n\n'), { fala: `Hoje você tem ${plural(ev.length, 'compromisso', 'compromissos')} e ${plural(t.length, 'tarefa', 'tarefas')}.` + (ev[0] ? ' Primeiro: ' + ev[0].t + (ev[0].dia ? '' : ' às ' + hd(new Date(ev[0].q))) + '.' : ''), hud: ['HOJE', ev.length + ' AGENDA', t.length + ' TAREFAS'] }); }],
    [.95, rx`^(?:(?:${VER})(?:a\s+)?(?:minha\s+)?agenda|(?:o\s+)?que (?:eu\s+)?tenho(?:\s+(?:na agenda|marcado|para fazer))?|(?:${VER})?(?:os\s+)?meus (?:compromissos|eventos)|tenho (?:algo|alguma coisa|compromisso)(?: marcad[oa])?)(?:\s+(?:de\s+|para\s+|n?a\s+|d[ae]\s+)?(.+))?$`, (m, c, p, x) => { if (x.sem) { const a = +zero(Date.now()), v = E.agenda.filter(e => e.q >= a && e.q < a + x.sem * DIA).sort((u, w) => u.q - w.q); return ok(v.length ? '**Agenda**\n\n' + v.slice(0, 50).map(e => '- ' + evTxt(e)).join('\n') : 'Nada marcado ' + (x.sem === 7 ? 'nos próximos 7 dias' : 'para frente') + ' na agenda da VAMIA. Não vejo a agenda do Google.', { hud: ['AGENDA', plural(v.length, 'ITEM', 'ITENS')] }); } const v = eventosDe(x.d), d = diaTxt(x.d); return ok(v.length ? `**Agenda, ${d}**\n\n` + v.map(e => '- ' + (e.dia ? 'dia todo' : hd(new Date(e.q))) + ' ' + md(e.t) + (e.local ? ', em ' + md(e.local) : '')).join('\n') : `Nada marcado ${d} na agenda da VAMIA. Não vejo a agenda do Google.`, { fala: v.length ? `${d}: ` + v.map(e => (e.dia ? '' : 'às ' + hd(new Date(e.q)) + ' ') + e.t).join('; ') : 'Nada marcado ' + d, hud: v.length ? v.slice(0, 4).map(e => (e.dia ? '' : hd(new Date(e.q)) + ' ') + hudl(e.t)).map(s => s.slice(0, 10)) : ['NADA', hudl(d)] }); },
      m => { const s = alinha(m[1] || ''), n = alinha(m[0]); if (!s) return /agenda|compromisso|evento|marcad/.test(n) ? { sem: 365 } : null; if (/^(?:semana|esta semana|essa semana|proximos dias|proximos 7 dias)$/.test(s)) return { sem: 7 }; const f = fatia(m[1]), q = quando(f); return q && !q.erro && !q.temHora && !f.resto() ? { d: q.d } : null; }],
    [.95, rx`^${DEL}\s+(?:o\s+|a\s+)?(?:(?:evento|compromisso|reuniao)\s+(.+)|(.+?)\s+da\s+(?:minha\s+)?agenda)$`, async (m, ctx) => { const v = E.agenda.filter(e => e.q > Date.now() - DIA).map(e => ({ ...e, nome: e.t })), e = acha(v, m[1] || m[2]); if (!e) return naoAchei('o evento', m[1] || m[2], v); if (!await V.confirma(`Apagar "${e.t}" (${diaTxt(new Date(e.q))}) da agenda da VAMIA?`)) return ok('Não apaguei.'); await muda(x => { x.agenda = x.agenda.filter(y => y.id !== e.id); }, ctx); return ok('Apaguei da agenda da VAMIA. Se você também pôs na agenda do celular, apague lá.', { muda: 1 }); }],
    [.96, rx`^(?:cri|adicion|coloc|nov|acompanh|comec)\w*\s+(?:o\s+|um\s+|meu\s+)?(?:novo\s+)?habito\s*:?\s*(?:d[aeo]\s+)?(.+)$`, async (m, ctx) => { const n = nomeDe(m[1]); if (!n) return ok('Qual hábito?'); if (E.habitos.some(h => norm(h.nome) === norm(n))) return ok(`O hábito "${md(n)}" já existe.`); if (E.habitos.length >= 50) return ok('Já são 50 hábitos.'); await muda(e => { e.habitos.push({ id: novoId(), nome: n, dias: [] }); }, ctx); return ok(`Hábito **${md(n)}** criado. Quando fizer, diga "fiz o hábito ${md(n)}".`, { muda: 1, hud: ['HABITO', hudl(n)] }); }],
    [.96, rx`^(?:fiz|cumpri|marc\w+|marqu\w+|conclu\w+|complet\w+)\s+(?:o\s+|meu\s+)?habito\s+(?:d[aeo]\s+)?(.+?)(?:\s+(hoje|ontem))?$`, (m, ctx) => { const h = acha(E.habitos, m[1]); return h ? marcaHabito(h, maisDias(new Date(), /ontem/i.test(m[2] || '') ? -1 : 0), ctx) : naoAchei('o hábito', m[1], E.habitos); }],
    [.88, rx`^(?:ja\s+)?fiz\s+(?:o\s+|a\s+|meu\s+|minha\s+)?(.{2,40}?)(?:\s+(hoje|ontem))?$`, (m, ctx, p, x) => marcaHabito(x.h, maisDias(new Date(), /ontem/i.test(m[2] || '') ? -1 : 0), ctx), m => { const h = E.habitos.find(y => norm(y.nome) === norm(m[1])); return h ? { h } : null; }],
    [.96, rx`^(?:${VER}|como (?:estao|vao) )(?:os\s+)?(?:meus\s+)?habitos$`, () => ok(E.habitos.length ? '**Hábitos**\n\n' + E.habitos.map(h => { const s = sequencia(h); return `- **${md(h.nome)}**: ${s.hoje ? 'feito hoje' : 'falta hoje'}, sequência de ${plural(s.n, 'dia', 'dias')}, recorde ${s.m}`; }).join('\n') : 'Nenhum hábito ainda. Diga "cria o hábito ler".', { hud: E.habitos.length ? E.habitos.slice(0, 4).map(h => (sequencia(h).n + ' ' + hudl(h.nome)).slice(0, 10)) : ['SEM HABITO'] })],
    [.96, rx`^${DEL}\s+(?:o\s+|meu\s+)?habito\s+(?:d[aeo]\s+)?(.+)$`, async (m, ctx) => { const h = acha(E.habitos, m[1]); if (!h) return naoAchei('o hábito', m[1], E.habitos); if (!await V.confirma(`Apagar o hábito "${h.nome}" e ${plural(h.dias.length, 'dia marcado', 'dias marcados')}?`)) return ok('Não apaguei.'); await muda(e => { e.habitos = e.habitos.filter(x => x.id !== h.id); }, ctx); return ok('Apaguei o hábito.', { muda: 1 }); }],
    [.95, rx`^(?:eu\s+)?(?:ja\s+)?(?:bebi|tomei)\s+(?:mais\s+)?(?:(${N}|meio|meia)\s*)?(copos?|garrafas?|ml|mililitros?|litros?|l)?\s*(?:d?e?\s*)?agua(?:\s+(?:de\s+)?(${N})\s*(?:ml|mililitros))?$`, async (m, ctx) => { const u = alinha(m[2] || 'copo'), q = m[1] ? /^mei/i.test(m[1]) ? .5 : valor(m[1]) : 1, ml = Math.round(m[3] ? q * valor(m[3]) : q * (/^co/.test(u) ? 250 : /^g/.test(u) ? 500 : /^m/.test(u) ? 1 : 1000)); if (!(ml > 0 && ml <= 5000)) return ok('Essa quantidade não parece certa. Diga, por exemplo, "bebi 300 ml de água".'); const k = chave(); await muda(e => { e.agua.dias[k] = (e.agua.dias[k] || 0) + ml; const d = Object.keys(e.agua.dias).sort(); while (d.length > 90) delete e.agua.dias[d.shift()]; }, ctx); const h = aguaHoje(), M = E.agua.meta; return ok(`Anotei ${mlTxt(ml)}. Hoje: **${mlTxt(h)}**${M ? ' de ' + mlTxt(M) + (h >= M ? ', meta batida' : '') : ''}.` + (m[3] || /^m|^l/.test(u) ? '' : ` Contei ${/^g/.test(u) ? '500 ml por garrafa' : '250 ml por copo'}.`), { muda: 1, hud: ['AGUA', mlTxt(h).toUpperCase()], acoes: [desfaz('Desfazer', e => { e.agua.dias[k] = Math.max(0, (e.agua.dias[k] || 0) - ml); }, ctx)] }); }],
    [.95, /^(?:quanta|quanto de|quantos copos de|quantos litros de)\s+agua\s+(?:eu\s+)?(?:ja\s+)?(?:bebi|tomei)(?: hoje)?$/, () => ok(`Hoje você anotou **${mlTxt(aguaHoje())}** de água${E.agua.meta ? ', de uma meta de ' + mlTxt(E.agua.meta) : ''}.`, { hud: ['AGUA', mlTxt(aguaHoje()).toUpperCase()] })],
    [.95, rx`^(?:(?:minha|define|defina|muda|coloca|cria)\s+)?(?:a\s+|uma\s+|minha\s+)?meta de agua\s+(?:e\s+|para\s+|de\s+|em\s+)?(${N})\s*(ml|mililitros|litros?|l)\b.*$`, async (m, ctx) => { const v = Math.round(valor(m[1]) * (/^m/i.test(m[2]) ? 1 : 1000)); if (!(v >= 200 && v <= 6000)) return ok('Essa meta está fora do que aceito (200 ml a 6 litros). Se tiver dúvida sobre quanto beber, pergunte a um profissional de saúde.'); await muda(e => { e.agua.meta = v; }, ctx); return ok(`Meta de água: ${mlTxt(v)} por dia. É a sua escolha, não uma recomendação minha.`, { muda: 1 }); }],
    [.96, rx`^(?:me\s+)?(?:lembr|avis)\w*\s+(?:(?:de|para|pra|que e hora de)\s+)?(?:beber|tomar)\s+(?:mais\s+)?agua\s+(.+)$|^(?:me\s+)?(?:lembr|avis)\w*\s+(.+?)\s+(?:de|para|pra)\s+(?:beber|tomar)\s+agua$`, (m, ctx, p, x) => lembrete('agua', 'Beber água', x.rec, ctx), m => { const r = recorre(fatia(m[1] || m[2])); return r ? { rec: r } : null; }],
    [.96, rx`^(?:(?:me\s+)?(?:lembr|avis)\w*|(?:cri|cadastr|adicion|coloc|marc)\w*\s+(?:um\s+|o\s+)?lembrete)\s+(.+)$`, (m, ctx, p, x) => lembrete(x.rem ? 'remedio' : 'livre', x.t, x.rec, ctx), m => { const f = fatia(m[1]), rec = recorre(f); if (!rec) return null; let t = f.resto().replace(/^(?:d[eo]\s+|para\s+|pra\s+|que\s+(?:tenho que\s+|eu tenho que\s+)?)/i, ''); if (!t) return null; const rem = /\b(?:remedio|medicament|medicac|comprimido|capsula|antibiotico|insulina|vitamina|pilula|xarope|gotas?)\w*/.test(alinha(t)); return { rec, t: limpo(t[0].toUpperCase() + t.slice(1), 120), rem }; }],
    [.96, rx`^(?:${VER})(?:os\s+)?(?:meus\s+)?(lembretes|remedios|medicamentos)$`, m => { const so = !/lemb/i.test(m[1]), v = E.lembretes.filter(l => !so || l.tipo === 'remedio'); return ok(v.length ? `**${so ? 'Remédios (só horários)' : 'Lembretes que se repetem'}**\n\n` + v.map(l => `- ${md(l.t)}: ${recTxt(l.rec)}` + (l.tipo === 'remedio' && l.tomou.length ? `, último marcado ${diaTxt(new Date(l.tomou[l.tomou.length - 1]))} às ${hd(new Date(l.tomou[l.tomou.length - 1]))}` : '')).join('\n') + (so ? '\n\n' + REM : '') : so ? 'Nenhum remédio cadastrado. Diga "me lembra todo dia às 8 de tomar o remédio".' : 'Nenhum lembrete repetido. Os avisos de uma vez só ficam em Memória e contatos.'); }, m => !/lemb/i.test(m[1]) || E.lembretes.length > 0],
    [.96, rx`^${DEL}\s+(?:o\s+)?lembrete\s+(?:d[aeo]\s+|para\s+)?(.+)$|^(?:para|pare)\s+de\s+me\s+lembrar\s+(?:d[aeo]\s+)?(.+)$`, async (m, ctx) => { const l = acha(E.lembretes, m[1] || m[2]); if (!await V.confirma(`Apagar o lembrete "${l.t}", ${recTxt(l.rec)}?`)) return ok('Não apaguei.'); await muda(e => { e.lembretes = e.lembretes.filter(x => x.id !== l.id); }, ctx); return ok('Apaguei o lembrete.', { muda: 1 }); }, m => !!acha(E.lembretes, m[1] || m[2])],
    [.93, rx`^(?:ja\s+)?tomei\s+(?:o\s+|a\s+|meu\s+|minha\s+)(?:(?:remedio|medicamento|comprimido|vitamina)\b\s*(?:d[aeo]\s+)?)?(.*)$|^(?:marc\w+\s+)?(?:o\s+|meu\s+)?(?:remedio|medicamento)\s*(?:d[aeo]\s+)?(.*?)\s*(?:como\s+)?tomado$`, async (m, ctx, p, x) => { await muda(e => { const l = e.lembretes.find(y => y.id === x.l.id); if (l) l.tomou = [...(l.tomou || []), Date.now()].slice(-200); }, ctx); const d = (x.l.tomou || []).filter(t => chave(new Date(t)) === chave()); return ok(`Marcado: ${md(x.l.t)} às ${hd(new Date())}.` + (d.length ? ` Atenção: hoje você já tinha marcado às ${lista(d.map(t => hd(new Date(t))))}. Na dúvida, fale com o médico ou farmacêutico.` : ''), { muda: 1, hud: ['MARCADO'] }); }, m => { const v = E.lembretes.filter(l => l.tipo === 'remedio'), n = (m[1] || m[2] || '').trim(); if (!v.length) return null; const l = n ? acha(v, n) : /remedio|medicamento|comprimido|vitamina/.test(alinha(m[0])) && v.length === 1 ? v[0] : null; return l ? { l } : null; }],
    [.93, /^(?:eu\s+)?ja tomei\s+(?:o\s+|meu\s+|a\s+)?(?:remedio|medicamento|vitamina)\w*(?:\s+hoje)$/, () => { const v = E.lembretes.filter(l => l.tipo === 'remedio').map(l => [l, (l.tomou || []).filter(t => chave(new Date(t)) === chave())]); return ok(v.map(([l, t]) => `- ${md(l.t)}: ${t.length ? 'marcado às ' + lista(t.map(x => hd(new Date(x)))) : 'nada marcado hoje'}`).join('\n') + '\n\nSó sei o que você me contou. Na dúvida, não repita a dose sem falar com o médico ou farmacêutico.'); }, () => E.lembretes.some(l => l.tipo === 'remedio')],
    [.95, rx`^(?:(?:o\s+)?que\s+(?:eu\s+)?(?:posso|consigo|da para|da pra|dá pra)\s+(?:cozinhar|fazer|preparar)\s+(?:para comer\s+)?com|o que cozinhar com|receitas?\s+(?:com|usando)|(?:me\s+)?(?:sugere|sugira|indica)\s+(?:uma\s+)?receita\s+(?:com|usando)|tenho\s+(?=.+(?:o que (?:eu )?(?:posso )?(?:cozinh|faz))))\s*(.+)$`, m => { const v = separa(m[1].replace(/[,?]?\s*o que (?:eu )?(?:posso )?(?:cozinhar?|fazer|fa[cç]o).*$/i, '').replace(/^(?:s[oó]|apenas)\s+/i, '')).map(ing1).filter(x => x && !COMUNS.test(x)); if (!v.length) return ok('Quais ingredientes você tem?'); const R2 = RECEITAS.map(r => ({ r, falta: r.ing.filter(i => !v.includes(i)), usa: [...r.ing, ...r.op].filter(i => v.includes(i)).length })).filter(x => x.usa && x.falta.length <= 1 && x.r.ing.length > x.falta.length || x.usa && !x.falta.length).sort((a, b) => a.falta.length - b.falta.length || b.usa - a.usa).slice(0, 6); return R2.length ? ok(`Com ${lista(v.map(x => md(x)))}:\n\n` + R2.map(x => `- **${x.r.nome}** (${x.r.min} min)` + (x.falta.length ? ', falta ' + x.falta.join(', ') : '')).join('\n') + `\n\nDiga "receita de ${R2[0].r.nome.toLowerCase()}". Minha base tem só ${RECEITAS.length} receitas simples e supõe sal, óleo, açúcar e fermento em casa.`, { fala: 'Dá para fazer ' + lista(R2.slice(0, 3).map(x => x.r.nome)), hud: R2.slice(0, 4).map(x => hudl(x.r.nome)), sugestoes: R2.slice(0, 3).map(x => 'receita de ' + x.r.nome.toLowerCase()) }) : ok(`Não achei nada com ${lista(v.map(x => md(x)))} na minha base, que tem só ${RECEITAS.length} receitas simples.`, { certeza: .5 }); }],
    [.93, rx`^(?:(?:me\s+)?(?:mostr\w+|abr\w+|d[ae]|pass\w+|ensin\w+|quero|qual)\s+(?:a\s+|uma\s+)?)?receita\s+(?:d[aeo]\s+|para\s+)(.+)$|^como (?:se )?(?:faz\w*|faco|preparo)\s+(?:um\s+|uma\s+|o\s+|a\s+)?(.+)$`, (m, c, p, x) => ok(recTexto(x.r), { hud: [hudl(x.r.nome), x.r.min + ' MIN'], sugestoes: [`timer d${/a$/.test(x.r.nome.split(' ')[0]) ? 'a' : 'o'} ${x.r.nome.toLowerCase()} ${x.r.min} minutos`] }), m => { const v = RECEITAS, q = norm(m[1] || m[2]), r = v.find(y => norm(y.nome) === q) || (q.length > 3 && v.filter(y => norm(y.nome).startsWith(q)).length ? v.find(y => norm(y.nome).startsWith(q)) : null); return r ? { r } : null; }],
    [.95, rx`^(?:${VER})(?:as\s+)?(?:suas\s+|tuas\s+)?receitas$|^que receitas voce (?:tem|sabe)$`, () => ok(`Tenho ${RECEITAS.length} receitas simples: ` + RECEITAS.map(r => r.nome).join(', ') + '.')],
    [.96, rx`^(?:querido diario|diario)\s*[:,]\s*(.+)$|^querido diario\s+(.+)$|^(?:escrev\w+|anot\w+|registr\w+|coloc\w+|poe|adicion\w+)\s+n?o\s+(?:meu\s+)?diario\s*(?:que\s+)?[:,]?\s*(.+)$`, async (m, ctx) => { const t = String(m[1] || m[2] || m[3]).trim().slice(0, 10000), x = { id: novoId(), q: Date.now(), t }; await muda(e => { e.diario.push(x); }, ctx); return ok('Guardei no diário.' + (cofre === 'guarda' || ctx.anonimo ? '' : ' Fica só neste aparelho, sem senha: quem abrir este navegador consegue ler.'), { muda: 1, hud: ['DIARIO', 'OK'], acoes: [desfaz('Desfazer', e => { e.diario = e.diario.filter(y => y.id !== x.id); }, ctx)] }); }, null, true],
    [.95, rx`^(?:mostr\w+|le|leia|ler|ver|abr\w+)\s+(?:o\s+)?(?:meu\s+)?diario(?:\s+(?:d[eo]\s+)?(.+))?$|^meu diario$`, m => { let v = E.diario; if (m[1]) { const q = quandoPassado(m[1]); if (!q) return ok('De que dia? Exemplo: "mostra meu diário de ontem" ou "de 10/12".'); v = v.filter(x => chave(new Date(x.q)) === chave(q)); } v = v.slice(-10); return ok(v.length ? v.map(x => `**${diaTxt(new Date(x.q))} ${hd(new Date(x.q))}**\n${md(x.t, 2000)}`).join('\n\n') : 'Nada escrito' + (m[1] ? ' nesse dia.' : ' no diário ainda.'), { fala: v.length ? 'Seu diário está na tela.' : undefined, hud: ['DIARIO'] }); }],
    [.96, rx`^${DEL}\s+(?:todo\s+)?(?:o\s+)?(?:meu\s+)?diario$|^${DEL}\s+(?:a\s+)?ultima (?:entrada|pagina) do (?:meu\s+)?diario$`, async (m, ctx) => { if (!E.diario.length) return ok('O diário está vazio.'); const so = /ultima/i.test(alinha(m[0])); if (!await V.confirma(so ? 'Apagar a última entrada do diário?' : `Apagar o diário inteiro (${plural(E.diario.length, 'entrada', 'entradas')})? Não dá para desfazer.`)) return ok('Não apaguei.'); await muda(e => { e.diario = so ? e.diario.slice(0, -1) : []; }, ctx); return ok(so ? 'Apaguei a última entrada.' : 'Apaguei o diário.', { muda: 1 }); }],
  ]);
  function quandoPassado(s) { const n = alinha(s); if (/anteontem/.test(n)) return maisDias(new Date(), -2); if (/ontem/.test(n)) return maisDias(new Date(), -1); if (/hoje/.test(n)) return new Date(); const q = quando(fatia(s)); if (!q || q.erro) return null; const d = q.d; if (d > new Date() && !/\d{4}/.test(s)) d.setFullYear(d.getFullYear() - 1); return d; }

  /* ---- relógio: um só, e cada disparo é reservado antes de rodar (duas abas não repetem) ---- */
  let batendo = false, folga = 0;
  async function bate(ag = Date.now()) {
    if (batendo || ag < folga) return; if (!(E.timers.some(t => t.fim <= ag) || E.lembretes.some(l => l.on && l.prox && l.prox <= ag) || E.rotinas.some(r => r.ativa && r.rec && r.prox && r.prox <= ag))) return; batendo = true;
    try {
      const F = []; await muda(e => {
        F.length = 0; e.timers.filter(t => t.fim <= ag).forEach(t => F.push(['timer', t, ag - t.fim])); e.timers = e.timers.filter(t => t.fim > ag);
        e.lembretes.forEach(l => { if (l.on && l.prox && l.prox <= ag) { F.push(['lembrete', l, ag - l.prox]); l.prox = proxima(l.rec, ag); } });
        e.rotinas.forEach(r => { if (r.ativa && r.rec && r.prox && r.prox <= ag) { const a = ag - r.prox; F.push(['rotina', { ...r }, a]); r.prox = proxima(r.rec, ag); if (!r.prox) r.ativa = false; if (a > 5 * MIN) e.hist.push({ id: novoId(), nome: r.nome, q: ag - a, modo: 'perdida', passos: 0, falhas: 0 }); } });
      });
      for (const [k, x, a] of F) {
        if (k === 'timer') alerta('timer', { texto: `Timer ${x.nome}: acabou o tempo${a > 90e3 ? ' às ' + hd(new Date(x.fim)) + ' (app fechado)' : ''}.`, hud: ['TIMER', hudl(x.nome), 'ACABOU'] });
        else if (k === 'lembrete') alerta('lembrete', { texto: (a > 5 * MIN ? 'Lembrete perdido (' + diaTxt(new Date(ag - a)) + ' às ' + hd(new Date(ag - a)) + '): ' : 'Lembrete: ') + x.t, hud: ['LEMBRETE', hudl(x.t)] });
        else if (a > 5 * MIN) alerta('rotina', { texto: `A rotina ${x.nome} não rodou às ${hd(new Date(ag - a))}: o app estava fechado. Para rodar agora, diga "roda a rotina ${x.nome}".`, hud: ['ROTINA', 'PERDIDA'] });
        else rodaRotina(x, { mensagens: [], regras: {} }, 'agenda').then(async r => { alerta('rotina', r); const ruim = r.falhas >= x.passos.length; await muda(e => { const y = e.rotinas.find(z => z.id === x.id); if (y) { y.falhas = ruim ? (y.falhas || 0) + 1 : 0; if (y.falhas >= 3) { y.ativa = false; alerta('rotina', { texto: `Pausei a rotina ${y.nome}: falhou 3 vezes seguidas.`, hud: ['PAUSEI', 'ROTINA'] }); } } }); }).catch(e => console.error('rotina', e));
      }
    } catch (e) { folga = ag + 30e3; console.error('automacao: relógio', e); } finally { batendo = false; }
  }
  if (doc) { pronto.then(() => setInterval(() => bate(), 1000)); doc.addEventListener('visibilitychange', () => { if (!doc.hidden) bate(); }); recebeLink(); if (R.addEventListener) R.addEventListener('hashchange', recebeLink); }

  V.servico('automacao', {
    pronto: () => pronto, pendente: () => { const p = pendente; pendente = null; return p; }, leLink, linkPedido, ics, abre, copia, parar: () => { const n = rodando.size; rodando.forEach(c => c.abort()); return n; },
    async roda(nome, ctx = {}) { await pronto; const r = acha(E.rotinas, nome); return r ? rodaRotina(r, ctx, 'pedido') : null; }, estado: () => JSON.parse(JSON.stringify(E)), recarrega: carrega, bate,
    skills: () => todas().map(s => ({ id: s.id, nome: s.nome, desc: s.desc, ligada: s.ligada, base: !!s.base })), leSkill, paraMd, quando: (t, o) => { const f = fatia(t), r = quando(f, o); return r && { ...r, resto: f.resto() }; }, recorre: t => recorre(fatia(t)), proxima, condicao, passosDe, sequencia,
  });
})(typeof window !== 'undefined' ? window : globalThis);
