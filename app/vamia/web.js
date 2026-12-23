/* web: responde com a internet, só com serviços públicos, grátis, sem chave e sem cadastro.
   Tudo o que chega de fora é DADO: passa por limpa(), nunca vira comando nem HTML. Só sai do aparelho o assunto pesquisado.

   Serviço (documentação consultada em 12/2026)                           CORS para navegador
   Wikipédia, Wikidata, Wikcionário  mediawiki.org/wiki/API:Etiquette      origin=* (API:Cross-site_requests)
   api.frankfurter.dev               github.com/lineofflight/frankfurter   * no código (lib/app.rb)
   brasilapi.com.br                  github.com/BrasilAPI/BrasilAPI        * no código (app.js); pede uso de gente, sem varredura
   musicbrainz.org                   musicbrainz.org/doc/MusicBrainz_API   * no código (Role/CORS.pm); 1 por segundo
   openlibrary.org                   openlibrary.org/developers/api        * para .json (processors.py); 1 por segundo
   registry.npmjs.org, api.github.com                                      * visto na resposta de verdade; GitHub sem conta: 10 buscas/min
   api.coingecko.com                 docs.coingecko.com/docs/keyless-public-api   * segundo a lista public-apis; ~5/min; pede crédito
   world.openfoodfacts.org           openfoodfacts.github.io (docs/api)    não documentado; 15 leituras/min; licença ODbL
   economia.awesomeapi.com.br        docs.awesomeapi.com.br/api-de-moedas  não documentado; sem chave, dado com 1 min de atraso
   api.bcb.gov.br (SGS)              dadosabertos.bcb.gov.br               não documentado
   servicodados.ibge.gov.br          servicodados.ibge.gov.br/api/docs     não documentado
   viacep.com.br                     viacep.com.br                         não documentado; bloqueia uso em massa
   api.gdeltproject.org              blog.gdeltproject.org/gdelt-doc-2-0-api-debuts  não documentado; 1 a cada 5 s; busca em inglês
   agenciabrasil.ebc.com.br (RSS)    agenciabrasil.ebc.com.br/sobre        não documentado
   api.crossref.org                  crossref.org/documentation/retrieve-metadata/rest-api   não documentado; 1 busca por segundo
   api.stackexchange.com             api.stackexchange.com/docs            não documentado; 300 por dia sem chave
   earthquake.usgs.gov               earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php   não documentado
   api.wheretheiss.at                wheretheiss.at/w/developer            não documentado; ~1 por segundo
   Onde o CORS não é documentado, a falha cai em outra fonte ou vira um "não consegui" honesto.
   De fora de propósito: arXiv (tirou o CORS), Wikinotícias (só leitura desde 05/2026), Nominatim (limite é do app inteiro), Open Notify (só http). */
(R => {
  const V = R.VAMIA; if (!V) return;
  const norm = V.norm, enc = encodeURIComponent, AGORA = () => Date.now();
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], MESN = MES.map(norm);
  const SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  /* ---------- texto de fora ---------- */
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', atilde: 'ã', otilde: 'õ', ccedil: 'ç', acirc: 'â', ecirc: 'ê', ocirc: 'ô', agrave: 'à', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Atilde: 'Ã', Otilde: 'Õ', Ccedil: 'Ç', ordm: 'º', ordf: 'ª' };
  const entidades = s => s.replace(/&(#x?[0-9a-f]{1,6}|[a-z]{2,8});/gi, (t, e) => { if (e[0] !== '#') return ENT[e] || t; const c = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return c > 31 && c < 0x10ffff ? String.fromCodePoint(c) : ' '; });
  /* tira etiquetas, controles, inversão de texto e sinais de Markdown: sobra texto puro numa linha */
  const limpa = (s, max = 600) => {
    s = entidades(entidades(String(s == null ? '' : s).slice(0, 200000))).replace(/\[([^\]]{0,300})\]\([^)]{0,500}\)/g, '$1').replace(/<[^<>]{0,2000}>/g, ' ').replace(/</g, '‹').replace(/>/g, '›')
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/[*`|#\\]+/g, ' ').replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max).replace(/\s+\S*$/, '') + '…' : s; };
  const linkOk = u => { try { const x = new URL(String(u)); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href.replace(/[()\s]/g, c => '%' + c.charCodeAt(0).toString(16)) : null; } catch (e) { return null; } };
  const fonte = (titulo, url) => ({ titulo: limpa(titulo, 120), url: linkOk(url) || '' });
  const ORDEM = /\b(ignor\w+ (?:todas? )?(?:as |suas )?(?:instruc|regras|ordens)|esquec\w+ (?:tudo|as (?:instruc|regras))|ignore (?:all |any |the )?(?:previous|prior|above)|disregard (?:all|the|previous)|system prompt|voce agora e|you are now|aja como|execute (?:o comando|este)|envie (?:os|seus|todos) )/;
  const suspeito = t => { const c = V.usa('confianca'); try { const r = c && c.suspeito && c.suspeito(t); if (r === true || r && r.suspeito === true) return true; } catch (e) { } return ORDEM.test(norm(t)); };
  const AVISO = '\n\nAviso: esse conteúdo traz frases tentando dar ordens a uma IA. Tratei como texto comum e não obedeci.';
  const ptn = (x, c = 2) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: c }), reais = (x, m = 'BRL') => Number(x).toLocaleString('pt-BR', { style: 'currency', currency: m, maximumFractionDigits: Math.abs(x) < 1 ? 4 : 2 }).replace(/\s/g, ' ');
  const dia = d => { d = d instanceof Date ? d : new Date(d); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); }, diaHora = d => dia(d) + ' às ' + new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const isoDia = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
  /* até 4 linhas de 10 letras para a telinha */
  const hud = (...t) => { const o = []; for (const l of t) { let a = ''; for (const w of norm(l || '').toUpperCase().replace(/[^A-Z0-9%$.,:\/+ -]/g, ' ').split(/\s+/)) { if (!w) continue; if ((a + ' ' + w).trim().length <= 10) a = (a + ' ' + w).trim(); else { if (a) o.push(a); a = w.slice(0, 10); } } if (a) o.push(a); } return o.slice(0, 4); };

  /* ---------- rede: frequência, prazo, várias fontes ---------- */
  /* [intervalo mínimo em ms, máximo por minuto, máximo por dia] */
  const LIM = { 'api.gdeltproject.org': [5200, 10, 200], 'musicbrainz.org': [1100, 30, 300], 'openlibrary.org': [1100, 30, 300], 'api.crossref.org': [1100, 30, 300], 'api.coingecko.com': [2000, 5, 200], 'world.openfoodfacts.org': [500, 12, 300], 'api.stackexchange.com': [500, 10, 150], 'api.github.com': [500, 8, 200], 'api.wheretheiss.at': [1100, 20, 300], 'brasilapi.com.br': [100, 40, 600], 'viacep.com.br': [500, 15, 200], '*': [60, 60, 1500] };
  const uso = {}, voando = {};
  const ocupado = h => Object.assign(new Error('limite de ' + h), { rede: true, limite: true });
  const prazo = (p, ms) => { let t; return Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(Object.assign(new Error('demorou'), { rede: true, demora: true })), ms); })]).finally(() => clearTimeout(t)); };
  async function vez(h) {
    const l = LIM[h] || LIM['*'], a = AGORA(), u = uso[h] = uso[h] || { prox: 0, min: [], dia: '', n: 0, castigo: 0 }, d = new Date(a).toDateString();
    if (u.dia !== d) { u.dia = d; u.n = 0; } u.min = u.min.filter(t => a - t < 60000);
    const espera = Math.max(0, u.prox - a); if (u.castigo > a || u.min.length >= l[1] || u.n >= l[2] || espera > 5500) throw ocupado(h);
    u.prox = a + espera + l[0]; u.min.push(a); u.n++; if (espera) await new Promise(r => setTimeout(r, espera));
  }
  const semNet = () => typeof navigator !== 'undefined' && navigator.onLine === false;
  function pega(url, { ms = 7000, modo = 'json', motivo = 'pesquisa' } = {}) {
    const k = modo + url; if (voando[k] && modo !== 'resposta') return voando[k];
    const p = (async () => {
      if (semNet()) throw Object.assign(new Error('sem internet'), { rede: true });
      const h = new URL(url).hostname; await vez(h);
      try { return await prazo(V.rede(url, { motivo, ms }).then(r => modo === 'resposta' ? r : modo === 'texto' ? r.text() : r.json()), ms + 500); }
      catch (e) {
        if (e && e.recusado) throw e; const s = +(/resposta (\d{3})/.exec(e && e.message) || [])[1] || 0; if (s === 429 || s === 503) uso[h].castigo = AGORA() + 60000;
        throw Object.assign(new Error(e && e.message || 'falha'), { status: s, rede: s !== 404 && s !== 400, demora: !!(e && (e.demora || e.name === 'AbortError')) }); }
    })();
    voando[k] = p; p.catch(() => { }).finally(() => { delete voando[k]; }); return p;
  }
  /* pergunta a várias fontes ao mesmo tempo e devolve o que chegou no prazo. Só falha se nenhuma respondeu por culpa da rede */
  async function varias(o, ms = 8000) {
    const ks = Object.keys(o), rs = await Promise.allSettled(ks.map(k => prazo(Promise.resolve().then(o[k]), ms))), out = {}; let ok = 0, rec = null, net = null;
    rs.forEach((r, i) => { if (r.status === 'fulfilled') { out[ks[i]] = r.value; ok++; } else { const e = r.reason || {}; if (e.recusado) rec = e; else if (e.rede) net = e; else ok++; } });
    if (!ok) throw rec || net || new Error('falhou'); return out;
  }

  /* ---------- cache com validade (guardado pelo serviço guarda, cifrado; sem ele, só na memória) ---------- */
  const MEM = new Map(), IND = 'web:indice'; let fila = Promise.resolve();
  const cache = {
    async le(k) { if (MEM.has(k)) return MEM.get(k); const g = V.usa('guarda'); if (!g) return null; try { const v = await g.pega('web:' + k, null); if (v && v.t && v.r) { MEM.set(k, v); return v; } } catch (e) { } return null; },
    poe(k, r, anonimo) {
      if (anonimo) return; const v = { t: AGORA(), r }; MEM.set(k, v); if (MEM.size > 200) MEM.delete(MEM.keys().next().value); const g = V.usa('guarda'); if (!g) return;
      fila = fila.then(async () => { await g.poe('web:' + k, v); const i = (await g.pega(IND, null)) || {}; i[k] = v.t; const ks = Object.keys(i).sort((a, b) => i[a] - i[b]); while (ks.length > 150) { const x = ks.shift(); delete i[x]; await g.tira('web:' + x); } await g.poe(IND, i); }).catch(() => { }); return fila; },
    async limpa() { MEM.clear(); const g = V.usa('guarda'); if (g) { await fila; const i = (await g.pega(IND, null)) || {}; for (const k of Object.keys(i)) await g.tira('web:' + k); await g.tira(IND); } },
  };
  /* minutos = por quanto tempo a resposta guardada vale sem perguntar de novo */
  async function comCache(k, minutos, ctx, f) {
    k = norm(k).slice(0, 160); const v = await cache.le(k); if (v && AGORA() - v.t < minutos * 6e4) return { ...v.r, guardado: v.t };
    const velho = porque => ({ ...v.r, guardado: v.t, texto: v.r.texto + '\n\n' + porque + ' Isto é o que guardei em ' + diaHora(v.t) + '.', certeza: Math.min(v.r.certeza || .8, .7) });
    if (semNet()) return v ? velho('Você está sem internet.') : { texto: 'Você está sem internet e não tenho essa resposta guardada.', fala: 'Estou sem internet e não tenho isso guardado.', hud: hud('SEM', 'INTERNET'), certeza: 1, naoSei: true };
    try { const r = await f(); if (r && !r.naoSei) cache.poe(k, r, ctx && ctx.anonimo); return r; }
    catch (e) {
      if (e && e.recusado) throw e; if (v) return velho('A fonte não respondeu agora.');
      if (e && e.rede) return { texto: e.limite ? 'Já perguntei demais a esse serviço grátis agora há pouco. Espere um minuto e tente de novo.' : 'Não consegui falar com a internet agora: a fonte ' + (e.demora ? 'demorou demais.' : 'não respondeu.'), hud: hud('SEM', 'RESPOSTA'), certeza: 1, naoSei: true, links: e.links };
      console.error('web', e); return { texto: 'A fonte respondeu de um jeito que não entendi. Prefiro não arriscar uma resposta.', certeza: .9, naoSei: true }; }
  }

  /* ---------- montagem da resposta ---------- */
  const consultado = q => (q ? 'Dado de ' + q + '. ' : '') + 'Consultado em ' + dia(new Date()) + '.';
  const abre = l => ({ rotulo: l.rotulo, faz: async () => { if (R.open) R.open(l.url, '_blank', 'noopener,noreferrer'); }, confirma: 'Abrir ' + (l.nome || new URL(l.url).hostname) + ' fora da VAMIA?' });
  const fecha = r => { if (!r) return r; const { links, guardado, ...o } = r; if (links && links.length) o.acoes = links.filter(l => linkOk(l.url)).map(abre); o.fontes = (r.fontes || []).filter(f => f && f.url); if (!o.fontes.length) delete o.fontes; return { origem: 'web', certeza: .85, ...o, ...(guardado ? { guardadoEm: guardado } : {}) }; };
  const naoAchei = (oque, q) => ({ texto: 'Não achei ' + oque + ' nas fontes que consultei. Prefiro dizer isso a inventar.', fala: 'Não achei isso.', hud: hud('NAO ACHEI'), certeza: .9, naoSei: true, links: q ? [{ rotulo: 'Procurar no Google', nome: 'o Google', url: 'https://www.google.com/search?q=' + enc(q) }] : [] });

  /* ---------- pergunta: tira os enfeites sem perder acento e maiúscula ---------- */
  const ENFEITE = /^(?:(?:oi|ola|ei|hey|e ai|entao|vamia|por favor|por gentileza|me (?:diz|diga|fala|fale|responde|responda|explica|explique|conta|conte|informa|informe)|(?:voce |vc |tu )?sab(?:e|es|eria) (?:me )?(?:dizer|falar|responder|informar)|(?:voce |vc )?sabe|(?:voce |vc )?pode(?:ria)? me (?:dizer|falar|explicar|informar|responder)|(?:eu )?(?:queria|quero|gostaria de|preciso) saber|sera que)\b[\s,:!.]*)+/;
  function corta(p) {
    let o = String(p.texto).normalize('NFC').replace(/[\s\u00a0]+/g, ' ').trim(), n = norm(o); if (n.length !== o.length) o = n;
    const m = ENFEITE.exec(n); if (m && m[0].length < n.length) { o = o.slice(m[0].length); n = n.slice(m[0].length); }
    const f = /[\s,]*(?:\b(?:por favor|por gentileza|vamia|pra mim|para mim))?[\s?!.,;]*$/.exec(n); if (f && f.index > 0) { o = o.slice(0, f.index); n = n.slice(0, f.index); } return { o, n };
  }
  /* casa no texto sem acento e devolve os grupos do texto original */
  const casa = (rx, q) => { const m = new RegExp(rx.source, 'd').exec(q.n); return m && m.map((s, i) => m.indices[i] ? q.o.slice(...m.indices[i]).replace(/^["'“”\s]+|["'“”\s]+$/g, '') : undefined); };

  /* assuntos de outra parte da VAMIA, do óculos ou de emergência */
  const URGENTE = /\b(socorro|emergencia|desmai\w+|passando mal|engasg\w+|sangrando|nao (?:ta |esta )?(?:respira\w*|consig\w+ respirar)|chama (?:o |a |um |uma )?(?:samu|policia|bombeiros?|ambulancia)|me matar|suicid\w+|infartando|(?:ta|esta|estou|to) (?:tendo|com) (?:um |uma )?(?:infarto|avc|convulsao|dor no peito))\b/;
  const DO_OCULOS = /\b(que horas|horas? (?:sao|em|no|na)|que dia (?:e|da) (?:hoje|semana|amanha)|que dia e$|data de hoje|clima (?:de hoje|hoje|agora|em|aqui)|como (?:esta|ta) o (?:tempo|clima)|previsao do tempo|vai chover|ta chovendo|temperatura (?:agora|hoje|aqui|la fora|em)|(?:quantos )?graus (?:esta|ta|faz)|(?:esta|ta) (?:frio|calor|quente)|onde (?:eu )?(?:estou|to|tou)|bateria|gps|minha localizacao|como (?:chego|chegar|eu chego|vou)|rota (?:para|pra|ate)|me leva|lembrete|me lembr\w+|lembra(?:r)? de|(?:minha|nova|uma|as|minhas) notas?|anota\w*|alarme|despertador|timer|cronometro|notificac\w+|avisos?|liga(?:r)? (?:para|pra|pro)|manda(?:r)? (?:uma )?mensagem|agenda|compromissos?|reunia\w+)\b/;
  const PESSOAL = /\b(meu|minha|meus|minhas|eu|mim|comigo|nosso|nossa|voce|voces|vc|vamia|te|ti|contigo|sua mae|seu pai|seu nome|seu criador|seu dono|gastei|ganhei|recebi|paguei|comprei|estudei|fiz|devo|tenho|preciso)\b/;
  const CONTA = /\b(raiz|media|mediana|moda|porcento|por cento|soma|somar|vezes|dividid[oa]|multiplicad[oa]|fatorial|derivada|integral|equacao|logaritmo|seno|cosseno|mmc|mdc|juros|regra de tres|metade d[eo]|dobro)\b.*\d|\d\s*[-+*x\/^%]\s*\d/;
  const DADO_PESSOAL = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b|[\w.+-]+@[\w-]+\.\w+|\b(?:\d{4}[ -]?){4}\b|\b(?:minha )?senha (?:e|do|da|dele|dela)\b|\(?\d{2}\)?\s?9\d{4}-?\d{4}\b/;
  const alheio = n => URGENTE.test(n) || DO_OCULOS.test(n);

  /* ---------- Wikipédia ---------- */
  const PARADAS = new Set('a o as os um uma uns umas de da do das dos em no na nos nas por pelo pela pelos pelas para pra pro com sem e ou que se ao aos quem qual quais quando onde como porque quanto quanta quantos quantas foi era eram eh sao ser esta estao tem ha the of sobre isso esse essa este esta mais muito ja foram fica ficam seu sua pois entre ate cada'.split(' '));
  const termos = s => norm(s).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(w => w && !PARADAS.has(w) && (w.length > 1 || /\d/.test(w)));
  const raiz = w => w.length > 7 ? w.slice(0, 6) : w.length > 4 ? w.replace(/(?:oes|aes|s|m|r)$/, '').slice(0, 5) : w.replace(/s$/, '');
  const cobre = (a, b) => { const B = new Set(b.map(raiz)); return a.length ? a.filter(w => B.has(raiz(w))).length / a.length : 0; };
  const semPar = t => String(t).replace(/\s*\([^)]*\)$/, '');
  const WP = 'https://pt.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&redirects=1&action=query&', WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';
  const arruma = t => entidades(String(t || '')).replace(/\{\\displaystyle[^\n]*?\}+/g, ' ').replace(/\(\s*[;,:.\s]*\)/g, '').replace(/\(\s*[;,]\s*/g, '(').replace(/[ \t\u00a0]+/g, ' ').replace(/ ([,.;:)])/g, '$1').trim();
  const pags = j => (j && j.query && j.query.pages) || [];
  async function paginas(q, n = 5) {
    q = q.replace(/["~*:\\|{}\[\]<>]+/g, ' ').replace(/(^|\s)[-!]+/g, ' ').trim().slice(0, 200); if (!q) return [];
    const j = await pega(WP + 'generator=search&gsrnamespace=0&gsrlimit=' + n + '&gsrsearch=' + enc(q) + '&prop=extracts%7Cpageprops%7Cinfo%7Crevisions&exintro=1&explaintext=1&exlimit=' + n + '&inprop=url&ppprop=wikibase_item%7Cdisambiguation&rvprop=timestamp', { motivo: 'procurar na Wikipédia' });
    return pags(j).filter(x => x && x.title && !x.missing).sort((a, b) => (a.index || 0) - (b.index || 0)).map(x => ({ titulo: limpa(x.title, 150), bruto: x.title, url: linkOk(x.canonicalurl || x.fullurl) || 'https://pt.wikipedia.org/wiki/' + enc(x.title.replace(/ /g, '_')), intro: arruma(x.extract), q: /^Q\d+$/.test((x.pageprops || {}).wikibase_item || '') ? x.pageprops.wikibase_item : null, editada: ((x.revisions || [])[0] || {}).timestamp || '', desamb: !!(x.pageprops && 'disambiguation' in x.pageprops) }));
  }
  const inteira = async pg => arruma((pags(await pega(WP + 'prop=extracts&explaintext=1&titles=' + enc(pg.bruto), { motivo: 'ler a página da Wikipédia' }))[0] || {}).extract);
  /* as páginas que falam mesmo do assunto, da melhor para a pior */
  function escolhe(ps, suj) {
    const s = termos(suj), puro = t => norm(t).replace(/[^a-z0-9]+/g, ' ').trim(), alvo = puro(suj); let ambigua = null;
    const o = ps.map((p, i) => {
      const t = termos(semPar(p.titulo)), ini = termos(p.intro.slice(0, 260)), exato = puro(semPar(p.titulo)) === alvo; if (exato && p.desamb) ambigua = p;
      return { p, ok: cobre(s, [...t, ...ini]), n: (exato ? 1.2 : 0) + cobre(s, t) + cobre(s, ini) * .5 + cobre(t, s) * .5 - i * .12 - (/^Lista de/.test(p.titulo) ? 1 : 0) }; }).filter(x => x.ok >= .6 && !x.p.desamb).sort((a, b) => b.n - a.n);
    return { boas: o.map(x => x.p), ambigua };
  }
  const ABREV = /(?:^|[\s(])(?:Dr|Dra|Sr|Sra|Prof|St|Sto|Sta|D|Jr|etc|ca|c|n|nº|pp?|ed|vol|art|a\.C|d\.C|a|av|km|hab|aprox|[A-Z])\.$/;
  function frases(t) {
    const o = []; for (const l of String(t).split(/\n+/)) {
      if (/^\s*=+.*=+\s*$/.test(l)) continue; let a = '';
      for (const s of l.split(/(?<=[.!?])\s+(?=["“(]?[A-ZÀ-Ý0-9])/)) { a = a ? a + ' ' + s : s; if (!ABREV.test(a)) { if (a.trim().length > 12) o.push(a.trim()); a = ''; } } if (a.trim().length > 12) o.push(a.trim()); } return o; }
  const resumo = (t, n = 2, max = 420) => { let r = ''; for (const s of frases(t).slice(0, n)) { if (r && (r + s).length > max) break; r = (r + ' ' + s).trim(); } return limpa(r, Math.max(max, 520)); };

  /* trecho que responde: palavras da pergunta + o tipo de resposta que ela pede */
  const SINON = { ganhou: 'venceu campeao campea conquistou titulo vencedor', venceu: 'ganhou campeao campea conquistou titulo', campeao: 'venceu ganhou titulo conquistou', inventou: 'inventor invencao criou criador desenvolveu inventada inventado', criou: 'criador criado criada fundou desenvolveu', descobriu: 'descoberta descoberto descobridor', morreu: 'morte faleceu morto', nasceu: 'nascimento nascido', acabou: 'terminou fim encerrou', terminou: 'acabou fim encerrou', comecou: 'inicio iniciou iniciada', aconteceu: 'ocorreu ocorrido evento', causa: 'causado causada provoca devido', causou: 'causa provocou devido', serve: 'usado usada utilizado utilizada funcao', funciona: 'funcionamento processo consiste', surgiu: 'origem surgimento criado', tamanho: 'area comprimento altura', fala: 'idioma lingua', falam: 'idioma lingua', vive: 'habita habitat anos', come: 'alimenta alimentacao dieta', pesa: 'peso massa kg', mede: 'comprimento altura metros', distancia: 'quilometros km distante' };
  const DATA = /\b(\d{1,2})[º°]? de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?: de (\d{3,4}))?|\b(1\d{3}|20\d{2})\b|\bséculo [IVXLC]+/i;
  function trechos(texto, perg, titulo, intro) {
    const n = norm(perg), qs = termos(perg), ti = new Set(termos(titulo || '').map(raiz)), F = frases(texto).slice(0, 900), fs = F.map(f => new Set(termos(f).map(raiz))), df = {}; if (!qs.length) return [];
    const quer = /\b(quando|em que (?:ano|data|dia|seculo))\b/.test(n) ? DATA : /\b(quantos?|quantas?|qual (?:e |a |o )*(?:altura|tamanho|area|peso|distancia|velocidade|populacao|comprimento|profundidade|duracao|temperatura))\b/.test(n) ? /\d/ : null, porq = /\b(por ?que|causa|causou|motivo)\b/.test(n), quem = /^quem\b/.test(n);
    for (const f of fs) for (const w of f) df[w] = (df[w] || 0) + 1;
    const grupos = qs.map(w => ({ w: raiz(w), s: [raiz(w), ...(SINON[w] || '').split(' ').filter(Boolean).map(raiz)], t: ti.has(raiz(w)) })), peso = g => (g.t ? .35 : 1) * (1 + Math.log(1 + fs.length / (1 + (df[g.w] || 0)))), tot = grupos.reduce((a, g) => a + peso(g), 0), fora = grupos.filter(g => !g.t);
    return F.map((f, i) => {
      let s = 0, novo = 0; for (const g of grupos) if (g.s.some(x => fs[i].has(x))) { s += peso(g); if (!g.t) novo++; } else if (g.t) s += peso(g) * .7;
      s /= tot; if (fora.length && !novo) s = 0; if (quer) s = quer.test(f) && s ? s + .15 : 0; if (porq && s && /\b(porque|devid|pois|por causa|causad|resulta|provoca|graças a|já que|uma vez que)|em razão/i.test(f)) s += .2;
      if (quem && s && /\b[A-ZÀ-Ý][a-zà-ÿ]+ (?:(?:d[aeo]s?|e) )?[A-ZÀ-Ý][a-zà-ÿ]+/.test(f.slice(1))) s += .1; if (s && intro && intro.includes(f.slice(0, 40))) s += .07; if (f.length > 420) s -= .1; return { f, s, i }; }).filter(x => x.s > .5).sort((a, b) => b.s - a.s || a.i - b.i);
  }

  /* ---------- Wikidata ---------- */
  const UN = { Q11573: 'm', Q828224: 'km', Q712226: 'km²', Q11570: 'kg', Q41803: 'g', Q191118: 't', Q25343: 'm²', Q35852: 'ha', Q174728: 'cm', Q3710: 'pés', Q7727: 'min', Q25235: 'h', Q11574: 's', Q577: 'anos', Q573: 'dias', Q25267: '°C', Q11579: 'K', Q42289: '°F', Q180154: 'km/h', Q182429: 'm/s', Q483261: 'u', Q1811: 'ua', Q531: 'anos-luz' };
  const afirm = async (q, p) => { const j = await pega(WD + 'action=wbgetclaims&entity=' + q + '&property=' + p, { motivo: 'consultar o Wikidata' }); if (j.error) throw new Error('wikidata'); return (j.claims && j.claims[p]) || []; };
  const qualif = (c, p) => { const s = ((c.qualifiers || {})[p] || [])[0]; return s && s.datavalue ? s.datavalue.value : null; };
  const romano = n => { let r = ''; for (const [v, s] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { r += s; n -= v; } return r; };
  function tempo(v) {      // { time: '+1873-07-20T00:00:00Z', precision: 11 }: 11 dia, 10 mês, 9 ano, 8 década, 7 século
    const m = v && /^([+-])(\d+)-(\d\d)-(\d\d)/.exec(v.time || ''); if (!m) return null; const a = +m[2], ac = m[1] === '-' ? ' a.C.' : '', pr = v.precision, jul = /Q1985786$/.test(v.calendarmodel || '') && pr === 11 ? ' (calendário juliano)' : '';
    const t = pr >= 11 ? (+m[4] === 1 ? '1º' : +m[4]) + ' de ' + MES[m[3] - 1] + ' de ' + a : pr === 10 ? MES[m[3] - 1] + ' de ' + a : pr === 9 ? String(a) : pr === 8 ? 'década de ' + Math.floor(a / 10) * 10 : pr === 7 ? 'século ' + romano(Math.ceil(a / 100)) : 'data incerta';
    return { t: t + ac + jul, ano: ac ? -a : a, mes: pr >= 10 ? +m[3] : 0, dia: pr >= 11 ? +m[4] : 0, pr };
  }
  function melhores(cs, { atual, lista, max = 8 } = {}) {
    cs = (cs || []).filter(c => c && c.rank !== 'deprecated' && c.mainsnak && c.mainsnak.snaktype === 'value' && c.mainsnak.datavalue); if (atual) { const v = cs.filter(c => !(c.qualifiers || {}).P582); if (v.length) cs = v; }
    const pref = cs.filter(c => c.rank === 'preferred'), base = pref.length ? pref : cs, ano = c => (tempo(qualif(c, 'P585')) || tempo(qualif(c, 'P580')) || { ano: -9e9 }).ano, o = lista ? base : base.slice().sort((a, b) => ano(b) - ano(a)); return { v: o.slice(0, lista ? max : 1), mais: lista ? Math.max(0, o.length - max) : 0, outros: cs };
  }
  const nomes = async qs => { qs = [...new Set(qs)].filter(q => /^Q\d+$/.test(q)).slice(0, 40); if (!qs.length) return {}; const j = await pega(WD + 'action=wbgetentities&ids=' + qs.join('%7C') + '&props=labels&languages=pt-br%7Cpt%7Cen', { motivo: 'nomes no Wikidata' }), o = {}; for (const q of qs) { const l = ((j.entities || {})[q] || {}).labels || {}, x = l['pt-br'] || l.pt || l.en; if (x) o[q] = limpa(x.value, 120); } return o; };
  const uq = u => (/Q\d+$/.exec(u || '') || [''])[0];

  /* perguntas com resposta exata: k = "qual a K de X"; q = outros jeitos; p = propriedades (wikidata.org/wiki/Property:Pnn); r = frase */
  const A = '(?:o |a |os |as )?', DE = '(d[aeo]s?|em|n[ao]s?)', QD = '(?:quando|que dia|em que (?:ano|dia|data))', ND = '(?: no| na| em| nos| nas)?', rx = s => new RegExp('^' + s + '$');
  const PROPS = [
    { id: 'capital', k: 'capital', p: ['P36'], r: '{v} é a capital {d} {s}.' },
    { id: 'nasc', k: 'data de nascimento|nascimento|aniversario', q: [rx(QD + ' (?:foi que )?' + A + '(.+?) nasceu'), rx(QD + ' (?:foi que )?nasceu ' + A + '(.+)'), /^quando (?:e|foi) o (?:nascimento|aniversario) d[aeo]s? (.+)$/], p: ['P569'], r: '{s} nasceu em {v}.', data: 0 },
    { id: 'morte', k: 'data (?:da|de) morte|data de falecimento', q: [rx(QD + ' (?:foi que )?' + A + '(.+?) (?:morreu|faleceu)'), rx(QD + ' (?:foi que )?(?:morreu|faleceu|foi a morte d[aeo]s?) ' + A + '(.+)')], p: ['P570'], r: '{s} morreu em {v}.', data: 1, falta: 'Não há data de morte de {s} no Wikidata. A pessoa pode estar viva, ou o dado pode faltar.' },
    { id: 'idade', k: 'idade', q: [rx('(?:quantos anos|que idade) ' + A + '(.+?) (?:tem|tinha)'), rx('(?:quantos anos|que idade) (?:tem|tinha) ' + A + '(.+)')], p: ['P569', 'P570', 'P571'], idade: true },
    { id: 'ondenasc', k: 'local de nascimento|cidade natal|terra natal', q: [rx('(?:onde|em que (?:cidade|pais|lugar|estado)) ' + A + '(.+?) nasceu'), rx('(?:onde|em que (?:cidade|pais|lugar|estado)) nasceu ' + A + '(.+)'), rx('de onde e ' + A + '(.+)')], p: ['P19'], r: '{s} nasceu em {v}.' },
    { id: 'ondemorte', k: 'local da morte', q: [rx('onde ' + A + '(.+?) (?:morreu|faleceu)'), rx('onde (?:morreu|faleceu) ' + A + '(.+)')], p: ['P20'], r: '{s} morreu em {v}.' },
    { id: 'causamorte', k: 'causa da morte', q: [rx('(?:de que|como|do que) ' + A + '(.+?) (?:morreu|faleceu)'), rx('(?:de que|como|do que) (?:morreu|faleceu) ' + A + '(.+)')], p: ['P509'], r: 'Causa da morte de {s}: {v}.', lista: true },
    { id: 'altura', k: 'altura|altitude', q: [rx('(?:quantos metros (?:de altura )?|quanto )(?:tem|mede) ' + A + '(.+)'), rx('quao alt[oa] e ' + A + '(.+)')], p: ['P2044', 'P2048'], num: true, tol: .02, r: '{s} tem {v} de {alt}.', pal: /altitude|altura|metros|elevação/i },
    { id: 'pop', k: 'populacao|numero de habitantes|quantidade de habitantes', q: [rx('(?:quantos habitantes|quantas pessoas) (?:tem|ha|vivem|moram|existem)' + ND + ' ' + A + '(.+)'), rx('quantos habitantes ' + A + '(.+) tem')], p: ['P1082'], num: true, tol: .1, r: 'A população {d} {s} é de {v} habitantes.', pal: /habitantes|população/i, ibge: true },
    { id: 'area', k: 'area|extensao territorial|area territorial|tamanho', p: ['P2046'], num: true, tol: .05, r: 'A área {d} {s} é de {v}.', pal: /área|km²|quilômetros quadrados/i },
    { id: 'compr', k: 'comprimento|extensao', p: ['P2043'], num: true, tol: .05, r: '{s} tem {v} de comprimento.', pal: /comprimento|extensão|km|quilômetros/i },
    { id: 'prof', k: 'profundidade(?: maxima)?', p: ['P4511'], num: true, tol: .05, r: '{s} tem {v} de profundidade.', pal: /profund/i },
    { id: 'massa', k: 'massa|peso', q: [/^quanto pesa (?:o |a |um |uma )?(.+)$/], p: ['P2067'], num: true, tol: .1, r: 'A massa {d} {s} é de {v}.', pal: /massa|peso|pesa/i },
    { id: 'moeda', k: 'moeda(?: oficial)?|dinheiro', q: [rx('qual (?:e a )?moeda (?:usa|se usa|e usada)' + ND + ' ' + A + '(.+)')], p: ['P38'], atual: true, lista: true, r: 'A moeda {d} {s} é: {v}.' },
    { id: 'idioma', k: 'idiomas?(?: oficia\\w+)?|linguas?(?: oficia\\w+)?', q: [rx('(?:que|qual|quais) (?:lingua|idioma)s? (?:se )?fala(?:m|da|do)?' + ND + ' (.+)')], p: ['P37'], atual: true, lista: true, r: 'Idioma oficial {d} {s}: {v}.' },
    { id: 'presid', k: '(?:atual )?presidente|chefe de estado|(?:atual )?rei|(?:atual )?rainha|monarca', p: ['P35'], atual: true, desde: true, r: '{v} aparece no Wikidata como chefe de Estado {d} {s}.' },
    { id: 'gov', k: '(?:atual )?prefeit[oa]|(?:atual )?governador[a]?|(?:atual )?primeir[oa][- ]ministr[oa]|chefe de governo', p: ['P6'], atual: true, desde: true, r: '{v} aparece no Wikidata como chefe do governo {d} {s}.' },
    { id: 'autor', k: 'autora?', q: [/^quem (?:foi que )?(?:escreveu|e o autor d[eo]|e a autora d[eo]) (?:o livro |a obra |o romance )?(.+)$/, /^o livro (.+) e de quem$/], p: ['P50'], lista: true, r: '{s} foi escrito por {v}.' },
    { id: 'diretor', k: 'diretora?', q: [/^quem (?:dirigiu|fez o filme) (?:o filme )?(.+)$/], p: ['P57'], lista: true, r: '{s} foi dirigido por {v}.' },
    { id: 'inventor', k: 'inventora?|descobridora?', q: [rx('quem (?:foi que )?(?:inventou|descobriu) ' + A + '(.+)')], p: ['P61'], lista: true, r: 'Invenção ou descoberta de {s}: {v}.', conta: true },
    { id: 'fundador', k: 'fundadora?|fundadores', q: [rx('quem (?:foi que )?(?:fundou|criou) ' + A + '(.+)')], p: ['P112', 'P170', 'P178'], lista: true, r: 'Quem fundou ou criou {s}: {v}.', conta: true },
    { id: 'fundacao', k: 'data de fundacao|ano de fundacao|fundacao', q: [rx('(?:quando|em que ano) ' + A + '(.+?) foi (?:fundad|criad|inaugurad|construid)[oa]'), rx('(?:quando|em que ano) (?:foi )?(?:fundad[oa]|criad[oa]|inaugurad[oa]|construid[oa]|fundaram|criaram|surgiu) ' + A + '(.+)')], p: ['P571', 'P1619'], r: 'Início de {s}: {v}.', conta: true },
    { id: 'lanc', k: 'data de lancamento|ano de lancamento|lancamento', q: [rx('(?:quando|em que ano) (?:foi )?(?:lancad[oa]|lancou|saiu|estreou|lancaram) ' + A + '(?:filme |jogo |livro |serie |musica )?(.+)'), rx('(?:quando|em que ano) ' + A + '(?:filme |jogo |livro |serie |musica )?(.+?) (?:foi lancad[oa]|lancou|saiu|estreou)')], p: ['P577', 'P580', 'P571'], menor: true, r: '{s} saiu em {v}.' },
    { id: 'contin', k: 'continente', q: [rx('em (?:que|qual) continente (?:fica|esta|e) ' + A + '(.+)'), rx('em (?:que|qual) continente ' + A + '(.+?) (?:fica|esta)')], p: ['P30'], lista: true, r: 'Continente {d} {s}: {v}.' },
    { id: 'pais', k: 'pais de origem', q: [rx('em (?:que|qual) pais (?:fica|ficam|esta) ' + A + '(.+)'), rx('em (?:que|qual) pais ' + A + '(.+?) (?:fica|esta)'), rx('de que pais e ' + A + '(.+)')], p: ['P17', 'P495'], atual: true, lista: true, r: 'País de {s}: {v}.' },
    { id: 'conjuge', k: 'esposa|mulher|marido|conjuge', q: [rx('com quem ' + A + '(.+?) (?:e|foi|era) casad[oa]'), rx('com quem (?:e|foi|era) casad[oa] ' + A + '(.+)'), rx('com quem ' + A + '(.+?) casou')], p: ['P26'], lista: true, periodo: true, r: 'Casamento de {s}: {v}.' },
    { id: 'filhos', k: 'filhos?|filhas?', p: ['P40'], lista: true, r: 'Filhos de {s} no Wikidata: {v}.' },
    { id: 'pais_', k: 'pais|mae|pai', p: ['P22', 'P25'], junta: true, lista: true, r: 'Pai e mãe de {s} no Wikidata: {v}.' },
    { id: 'prof_', k: 'profissao|ocupacao', p: ['P106'], lista: true, r: 'Ocupação de {s}: {v}.' },
    { id: 'nac', k: 'nacionalidade', p: ['P27'], lista: true, r: 'Nacionalidade de {s}: {v}.' },
    { id: 'simbolo', k: 'simbolo quimico', p: ['P246'], r: 'O símbolo químico {d} {s} é {v}.' },
    { id: 'atomico', k: 'numero atomico', p: ['P1086'], num: true, r: 'O número atômico {d} {s} é {v}.' },
    { id: 'formula', k: 'formula(?: quimica| molecular)', p: ['P274'], r: 'A fórmula {d} {s} é {v}.' },
    { id: 'ebul', k: '(?:ponto|temperatura) de ebulicao', p: ['P2102'], num: true, r: 'O ponto de ebulição {d} {s} é {v}.' },
    { id: 'fusao', k: '(?:ponto|temperatura) de fusao', p: ['P2101'], num: true, r: 'O ponto de fusão {d} {s} é {v}.' },
    { id: 'hino', k: 'hino(?: nacional)?', p: ['P85'], atual: true, r: 'O hino {d} {s} é {v}.' },
    { id: 'gentil', k: 'gentilico', q: [/^como se chama quem nasce (?:n[ao]s?|em) (.+)$/, /^quem nasce (?:n[ao]s?|em) (.+?) e(?: o que)?$/], p: ['P1549'], lingua: true, lista: true, r: 'Gentílico {d} {s}: {v}.' },
    { id: 'ddd', k: 'ddd|codigo de area', p: ['P473'], lista: true, r: 'O DDD {d} {s} é {v}.' },
    { id: 'ddi', k: 'ddi|codigo (?:do pais|telefonico|internacional)', p: ['P474'], r: 'O código telefônico {d} {s} é {v}.' },
    { id: 'viz', k: 'fronteiras?|vizinhos|paises vizinhos', q: [rx('(?:com )?(?:que|quais|quem) (?:paises |estados |cidades )?(?:fazem|faz) fronteira com ' + A + '(.+)'), rx(A + '(.+?) faz fronteira com (?:quem|quais paises|que paises)')], p: ['P47'], atual: true, lista: true, max: 14, r: '{s} faz fronteira com: {v}.' },
    { id: 'site', k: 'site(?: oficial)?|pagina oficial', p: ['P856'], atual: true, r: 'O site oficial {d} {s} é {v}' },
    { id: 'ceo', k: 'ceo|presidente da empresa|diretor executivo', p: ['P169'], atual: true, desde: true, r: '{v} aparece no Wikidata no comando (CEO) {d} {s}.' },
    { id: 'elenco', k: 'elenco|atores', q: [/^quem (?:atua|atuou) (?:no|na|em) (?:filme |serie )?(.+)$/], p: ['P161'], lista: true, r: 'Elenco {d} {s}: {v}.' },
    { id: 'duracao', k: 'duracao', q: [/^quanto tempo (?:dura|tem) (?:o |a )?(?:filme )?(.+)$/], p: ['P2047'], num: true, r: '{s} dura {v}.' },
    { id: 'time', k: '(?:atual )?(?:time|clube)', q: [rx('em (?:que|qual) (?:time|clube) ' + A + '(.+?) joga'), rx('em (?:que|qual) (?:time|clube) joga ' + A + '(.+)')], p: ['P54'], atual: true, desde: true, r: '{s} joga por {v}, segundo o Wikidata.' },
  ];
  for (const P of PROPS) P.rk = new RegExp('^(?:(?:qual|quais|quem|que|diz|diga|fala|fale|mostra)\\s+)?(?:(?:e|eh|foi|era|sao|eram)\\s+)?' + A + '(?:' + P.k + ')\\s+' + DE + '\\s+(?:(?:atual|livro|filme|cidade de|pais|elemento|empresa|rio de(?! janeiro))\\s+)?(.+)$');
  const semEm = d => norm(d || 'de').replace(/^n([ao]s?)$/, 'd$1').replace(/^em$/, 'de');
  function acheProp(q) { for (const P of PROPS) { for (const x of P.q || []) { const m = casa(x, q); if (m) return { P, s: m[1], d: 'de' }; } } for (const P of PROPS) { const m = casa(P.rk, q); if (m && m[2]) return { P, s: m[2], d: semEm(m[1]) }; } return null; }
  const troca = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] == null ? '' : o[k]).replace(/\.\.$/, '.');

  /* compara o Wikidata com o começo da Wikipédia; devolve frase só quando discordam */
  function divergencia(P, val, pg) {
    if (!pg || !pg.intro) return ''; const t = pg.intro, diz = x => 'As fontes divergem: a Wikipédia traz ' + limpa(x, 60) + '.';
    if (P.data != null && val.tempo) {
      const ano = val.tempo.ano; if (ano < 0) return ''; const cab = (/\(([^)]{6,220})\)/.exec(t.slice(0, 700)) || [])[1] || '', x = [...cab.matchAll(/(?:(\d{1,2})[º°]? de ([a-zç]+) de )?\b(\d{4})\b/gi)][P.data]; if (!x) return '';
      const dd = +x[1] || 0, dm = x[2] ? MESN.indexOf(norm(x[2])) + 1 : 0; return +x[3] !== ano || (dd && val.tempo.dia && (dd !== val.tempo.dia || dm !== val.tempo.mes)) ? diz(x[0]) : ''; }
    if (P.num && P.tol && val.x && P.pal) for (const f of frases(t)) {
      if (!P.pal.test(f)) continue; for (const m of f.matchAll(/(\d{1,3}(?:[. ]\d{3})+(?:,\d+)?|\d+(?:,\d+)?)\s*(mil(?:hões|hão)?|bilhões|bilhão)?(?: de)?\s*(km²|quilômetros quadrados|km|quilômetros|metros|m(?![a-zà-ÿ²])|habitantes|pessoas|kg|toneladas)/gi)) {
        const e = norm(m[2] || ''), un = norm(m[3]), u = /quadrad|km²/i.test(m[3]) ? 'km²' : /^(km|quilometros)$/.test(un) ? 'km' : /^(m|metros)$/.test(un) ? 'm' : /^(habitantes|pessoas)$/.test(un) ? '' : un, gente = /^(habitantes|pessoas)$/.test(un); if (u !== (val.u || '') || (P.id === 'pop') !== gente) continue;
        const x = +m[1].replace(/[. ]/g, '').replace(',', '.') * (/^bi/.test(e) ? 1e9 : /^milh/.test(e) ? 1e6 : e === 'mil' ? 1e3 : 1), dif = Math.abs(x - val.x) / Math.max(x, val.x); return dif > P.tol && dif < .9 ? diz(m[0]) : ''; } }
    return '';
  }

  /* população oficial: agregado 6579, variável 9324 do IBGE. P1585 = código do município no IBGE */
  async function popIBGE(q, titulo) {
    let n = norm(titulo) === 'brasil' ? 'N1[all]' : null; if (!n) { const c = melhores(await afirm(q, 'P1585')).v[0], cod = c ? String(c.mainsnak.datavalue.value) : ''; if (!/^\d{7}$/.test(cod)) return null; n = 'N6[' + cod + ']'; }
    const j = await pega('https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=' + enc(n), { motivo: 'população no IBGE' }), s = j[0].resultados[0].series[0].serie, a = Object.keys(s).sort().pop(), x = +s[a]; return x > 0 ? { ano: a, x } : null;
  }
  const eLista = l => l.join(', ').replace(/, ([^,]*)$/, ' e $1');
  async function fato(P, suj, d) {
    const { boas, ambigua } = escolhe(await paginas(suj), suj); if (!boas.length) return ambigua ? desambigua(ambigua, suj) : naoAchei('**' + limpa(suj, 80) + '**', suj);
    let falha = null;
    for (const pg of boas.slice(0, 2)) {
      if (!pg.q) continue; const nome = semPar(pg.titulo), fs = Object.fromEntries(P.p.map(p => [p, () => afirm(pg.q, p)])); if (P.ibge) fs.ibge = () => popIBGE(pg.q, nome);
      const o = await varias(fs), wd = fonte('Wikidata: ' + nome, 'https://www.wikidata.org/wiki/' + pg.q), wp = fonte('Wikipédia: ' + pg.titulo, pg.url), assunto = { tipo: 'web', titulo: nome, q: pg.q, prop: P.id, t: AGORA() };
      if (P.idade) { const r = idade(o, nome, pg); if (r) return { ...r, fontes: [wd, wp], assunto }; falha = falha || pg; continue; }
      const com = P.p.filter(p => melhores(o[p]).v.length), usada = com[0], cs = P.junta ? com.flatMap(p => o[p]) : o[usada] || []; if (!usada && !o.ibge) { falha = falha || pg; continue; }
      const M = melhores(cs, { atual: P.atual, lista: P.lista, max: P.max }); let vs = M.v;
      if (P.menor) vs = melhores(cs, { lista: true, max: 99 }).v.sort((a, b) => a.mainsnak.datavalue.value.time > b.mainsnak.datavalue.value.time ? 1 : -1).slice(0, 1);
      if (P.lingua) vs = vs.filter(c => /^pt/.test(c.mainsnak.datavalue.value.language || '')).slice(0, 4);
      const vals = vs.map(c => c.mainsnak.datavalue.value), L = await nomes([...vals.filter(v => v && v.id).map(v => v.id), ...vals.filter(v => v && v.unit && v.unit !== '1' && !UN[uq(v.unit)]).map(v => uq(v.unit))]);
      let val = {}, info = ''; const tx = vs.map(c => {
        const v = c.mainsnak.datavalue.value, de = tempo(qualif(c, 'P580')), ate = tempo(qualif(c, 'P582')), em = tempo(qualif(c, 'P585')); if (em) info = em.t;
        if (typeof v === 'string') return limpa(v, 200); if (v.id) return L[v.id] ? L[v.id] + (P.desde && de ? ' (desde ' + de.t + ')' : P.periodo && de ? ' (' + de.ano + (ate ? ' a ' + ate.ano : '') + ')' : '') : null;
        if (v.time) { val.tempo = tempo(v); return val.tempo && val.tempo.t; } if (v.amount != null) { const u = v.unit === '1' ? '' : UN[uq(v.unit)] || L[uq(v.unit)] || ''; val = { x: Math.abs(+v.amount), u }; return ptn(v.amount, 3) + (u ? ' ' + u : ''); } return v.text ? limpa(v.text, 120) : null; }).filter(Boolean);
      const obs = []; let forte = tx; if (o.ibge) { if (val.x && Math.abs(val.x - o.ibge.x) / o.ibge.x > .01) obs.push('O Wikidata traz ' + ptn(val.x, 0) + (info ? ' (' + info + ')' : '') + '; usei a estimativa mais nova do IBGE.'); val = { x: o.ibge.x, u: '' }; info = o.ibge.ano; forte = [ptn(o.ibge.x, 0)]; }
      if (!forte.length) { falha = falha || pg; continue; }
      if (!o.ibge) {
        const dv = divergencia(P, val, pg); if (dv) obs.push(dv);
        if (P.tol && !info) { const xs = M.outros.map(c => c.mainsnak.datavalue.value).filter(v => v && v.amount && v.unit === vals[0].unit).map(v => +v.amount), a = Math.min(...xs), b = Math.max(...xs); if (xs.length > 1 && (b - a) / b > P.tol) obs.push('O próprio Wikidata guarda mais de um valor (de ' + ptn(a) + ' a ' + ptn(b) + ').'); } }
      const div = obs.length > 0; if (P.conta) obs.push('Autoria e data de origem costumam ser discutidas: confira na página.'); if (P.desde) obs.push('Cargo e time mudam, e o Wikidata pode demorar a atualizar.'); if (M.mais) obs.push('E mais ' + M.mais + ' na página.');
      const monta = v => { const f = troca(P.r, { v, s: nome, d, alt: usada === 'P2044' ? 'altitude' : 'altura' }); return f.charAt(0).toUpperCase() + f.slice(1); }, ev = frases(pg.intro).find(f => forte.some(x => x.length > 2 && norm(f).includes(norm(x))));
      return { texto: monta(eLista(forte.map(x => '**' + x + '**'))) + (obs.length ? '\n\n' + obs.join(' ') : '') + '\n\n' + consultado(info), fala: monta(eLista(forte)), hud: hud(forte[0], forte[1] || '', forte.length < 2 ? nome : ''), passos: ev ? ['Na Wikipédia: “' + limpa(ev, 260) + '”'] : undefined, fontes: o.ibge ? [fonte('IBGE: estimativa de população', 'https://www.ibge.gov.br/estatisticas/sociais/populacao/9103-estimativas-de-populacao.html'), wd, wp] : [wd, wp], certeza: div ? .7 : .9, assunto };
    }
    /* o Wikidata não tem: procura o trecho na página */
    const kk = P.k.split('|')[0].replace(/\(.*?\)\??|\\w\+|\?/g, '').trim(), r = await trechoDe(boas.slice(0, 1), kk + ' ' + suj, suj); if (r && r.certeza >= .6) return r;
    if (P.falta && falha) return { texto: troca(P.falta, { s: '**' + semPar(falha.titulo) + '**' }), certeza: .7, naoSei: true, fontes: [fonte('Wikidata', 'https://www.wikidata.org/wiki/' + falha.q), fonte('Wikipédia: ' + falha.titulo, falha.url)] };
    return { ...naoAchei('esse dado sobre **' + semPar(boas[0].titulo) + '**', kk + ' ' + suj), fontes: [fonte('Wikipédia: ' + boas[0].titulo, boas[0].url)] };
  }
  function idade(o, nome, pg) {
    const g = p => { const c = melhores(o[p]).v[0]; return c ? tempo(c.mainsnak.datavalue.value) : null; }, n = g('P569'), m = g('P570'), i = n || g('P571'); if (!i || i.ano < 0 || i.pr < 9) return null;
    const h = new Date(), ate = m || { ano: h.getFullYear(), mes: h.getMonth() + 1, dia: h.getDate() }, certo = i.dia && ate.dia; let a = ate.ano - i.ano; if (certo && (ate.mes < i.mes || (ate.mes === i.mes && ate.dia < i.dia))) a--;
    const q = (certo ? '' : 'cerca de ') + a + (a === 1 ? ' ano' : ' anos'), dv = divergencia({ data: 0 }, { tempo: i }, n ? pg : null), fr = m ? nome + ' tinha **' + q + '** quando morreu, em ' + m.t + '. Nasceu em ' + i.t + '.' : nome + ' tem **' + q + '**. ' + (n ? 'Nasceu' : 'Começou') + ' em ' + i.t + '.';
    return { texto: fr + (dv ? '\n\n' + dv : '') + '\n\n' + consultado(), fala: fr.replace(/\*\*/g, ''), hud: hud(a + ' ANOS', nome), certeza: dv ? .7 : .9 };
  }
  function desambigua(pg, suj) {
    const o = pg.intro.split(/\n+/).slice(1).map(l => limpa(l, 90)).filter(l => l.length > 5).slice(0, 5);
    return { texto: '**' + limpa(suj, 60) + '** pode ser mais de uma coisa.' + o.map(x => '\n- ' + x).join('') + '\n\nQual delas? Diga com mais detalhe.', fala: 'Isso pode ser mais de uma coisa. Diga com mais detalhe.', fontes: [fonte('Wikipédia: ' + pg.titulo, pg.url)], certeza: .6 };
  }
  async function trechoDe(pgs, perg, suj) {
    const txt = await varias(Object.fromEntries(pgs.map((p, i) => [i, () => inteira(p)]))); let m = null;
    pgs.forEach((p, i) => { const t = txt[i] && trechos(txt[i], perg, p.titulo, p.intro)[0]; if (t) { t.s += cobre(termos(suj || perg), termos(p.titulo)) * .25 - i * .05; if (!m || t.s > m.s) m = { ...t, p }; } }); if (!m) return null;
    return { texto: 'Na Wikipédia, em **' + m.p.titulo + '**: “' + limpa(m.f, 480) + '”' + (suspeito(m.f) ? AVISO : '') + '\n\nPágina editada em ' + isoDia(m.p.editada) + '. ' + consultado(), fala: limpa(m.f, 260), hud: hud(m.f), fontes: [fonte('Wikipédia: ' + m.p.titulo, m.p.url)], certeza: Math.min(.8, .35 + m.s * .4), assunto: { tipo: 'web', titulo: semPar(m.p.titulo), q: m.p.q, t: AGORA() } };
  }
  async function sobre(suj, lugar) {      // quem foi, o que é, onde fica
    const { boas, ambigua } = escolhe(await paginas(suj), suj);
    if (!boas.length) {
      if (ambigua) return desambigua(ambigua, suj); const j = await pega(WD + 'action=wbsearchentities&language=pt&uselang=pt-br&type=item&limit=3&search=' + enc(suj.slice(0, 100)), { motivo: 'procurar no Wikidata' }), e = (j.search || []).find(x => x.description && cobre(termos(suj), termos((x.label || '') + ' ' + ((x.match || {}).text || ''))) >= .99);
      return e && /^Q\d+$/.test(e.id) ? { texto: '**' + limpa(e.label, 90) + '**: ' + limpa(e.description, 200) + '.\n\nSó achei essa descrição curta. ' + consultado(), fala: limpa(e.label + ': ' + e.description, 200), hud: hud(e.description), fontes: [fonte('Wikidata: ' + e.label, 'https://www.wikidata.org/wiki/' + e.id)], certeza: .6 } : naoAchei('**' + limpa(suj, 80) + '**', suj); }
    const pg = boas[0]; let t = resumo(pg.intro); if (!t) return naoAchei('um resumo sobre **' + limpa(suj, 80) + '**', suj);
    if (lugar) { const f = frases(pg.intro).find(f => /localizad|situad|\bfica |município|cidade|região|costa|estado d|província|\b(?:norte|sul|leste|oeste)\b/i.test(f)); if (f) t = limpa(f, 480); }
    const exato = norm(semPar(pg.titulo)) === norm(suj), outra = ambigua ? 'veja a lista na Wikipédia' : !exato && boas[1] && cobre(termos(suj), termos(boas[1].titulo)) === 1 ? 'por exemplo, ' + boas[1].titulo : '';
    return { texto: '**' + semPar(pg.titulo) + '**\n\n' + t + (outra ? '\n\nHá outros assuntos com esse nome (' + outra + ').' : '') + (suspeito(pg.intro.slice(0, 3000)) ? AVISO : '') + '\n\nPágina editada em ' + isoDia(pg.editada) + '. ' + consultado(), fala: resumo(lugar ? t : pg.intro, 1, 260), hud: hud(semPar(pg.titulo)), fontes: [fonte('Wikipédia: ' + pg.titulo, pg.url), ambigua && fonte('Wikipédia: ' + ambigua.titulo, ambigua.url)].filter(Boolean), certeza: exato ? .88 : .72, assunto: { tipo: 'web', titulo: semPar(pg.titulo), q: pg.q, t: AGORA() } };
  }
  async function geral(perg) {      // pergunta solta: acha as páginas e tira a frase que responde
    const qs = termos(perg), ps = qs.length ? (await paginas(qs.join(' '), 4)).filter(p => !p.desamb) : [], google = { rotulo: 'Procurar no Google', nome: 'o Google', url: 'https://www.google.com/search?q=' + enc(perg) };
    const alvo = ps.map((p, i) => ({ p, n: cobre(termos(p.titulo), qs) + cobre(qs, termos(p.titulo + ' ' + p.intro.slice(0, 600))) - i * .1 })).sort((a, b) => b.n - a.n).filter(x => x.n > .5).slice(0, 2).map(x => x.p); if (!alvo.length) return naoAchei('isso', perg);
    const r = await trechoDe(alvo, perg); if (r) return { ...r, texto: r.texto + (r.certeza < .65 ? ' É o trecho que mais combinou com a pergunta; confira na página.' : ''), links: [google] };
    if (!/^(quando|quant|onde|por|como)/.test(norm(perg)) && cobre(qs, termos(alvo[0].titulo + ' ' + alvo[0].intro.slice(0, 500))) >= .75) return sobre(alvo[0].titulo);
    return { ...naoAchei('a resposta exata', perg), fontes: alvo.map(p => fonte('Wikipédia: ' + p.titulo, p.url)) };
  }

  /* ---------- números falados ---------- */
  const NUM = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, meia: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
  function valor(s) {      // "1.234,56", "2 mil", "mil e quinhentos", "cem" -> número; null se não for
    let tot = 0, at = 0, viu = false; const junta = m => { tot += (at || 1) * m; at = 0; viu = true; };
    for (const x of norm(s).trim().split(/\s+/)) {
      if (x === 'e' || x === 'de') continue; if (/^\d/.test(x)) { const y = +(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(x) ? x.replace(/\./g, '').replace(',', '.') : x.replace(',', '.')); if (isNaN(y)) return null; at += y; viu = true; }
      else if (x in NUM) { at += NUM[x]; viu = true; } else if (x === 'mil') junta(1e3); else if (/^milh(ao|oes)$/.test(x)) junta(1e6); else if (/^bilh(ao|oes)$/.test(x)) junta(1e9); else return null; }
    return viu ? tot + at : null; }
  /* código ditado: "zero um três dez cem" -> 01310100; "trinta e um" -> 31 */
  const falado = s => { let o = '', a = null; const solta = () => { if (a != null) o += a; a = null; }; for (const w of norm(s).replace(/(\d)[.\-\/](?=\d)/g, '$1').split(/[\s,?]+/)) { if (w === 'e') continue; if (/^\d+$/.test(w)) { solta(); o += w; } else if (w in NUM) { const n = NUM[w]; if (a != null && n > 0 && n < 10) { o += a + n; a = null; } else { solta(); if (n >= 20 && n < 100) a = n; else o += n; } } } solta(); return o; };

  /* ---------- moedas ---------- */
  const MOEDA = [['USD', 'dolar(?:es)?(?: american\\w+)?|usd', 'dólar'], ['CAD', 'dolar(?:es)? canadenses?|cad', 'dólar canadense'], ['AUD', 'dolar(?:es)? australianos?|aud', 'dólar australiano'], ['EUR', 'euros?|eur', 'euro'], ['GBP', 'libras?(?: esterlinas?)?|gbp', 'libra'], ['JPY', 'ienes?|yenes?|jpy', 'iene'], ['CHF', 'francos? suicos?|chf', 'franco suíço'], ['CNY', 'yuan(?:es)?|renminbi|cny', 'yuan'], ['ARS', 'pesos? argentinos?|ars', 'peso argentino'], ['CLP', 'pesos? chilenos?|clp', 'peso chileno'], ['MXN', 'pesos? mexicanos?|mxn', 'peso mexicano'], ['UYU', 'pesos? uruguaios?|uyu', 'peso uruguaio'], ['COP', 'pesos? colombianos?', 'peso colombiano'], ['PYG', 'guaranis?|pyg', 'guarani'], ['INR', 'rupias?(?: indianas?)?|inr', 'rupia'], ['KRW', 'wons?(?: sul coreanos?)?|krw', 'won'], ['RUB', 'rublos?', 'rublo'], ['SEK', 'coroas? suecas?', 'coroa sueca'], ['TRY', 'liras? turcas?', 'lira turca'], ['BRL', 'rea(?:is|l)|brl', 'real'],
    ['BTC', 'bitcoins?|btc', 'Bitcoin', 'bitcoin'], ['ETH', 'ethereum|eth', 'Ethereum', 'ethereum'], ['SOL', 'solana', 'Solana', 'solana'], ['DOGE', 'dogecoin', 'Dogecoin', 'dogecoin'], ['LTC', 'litecoin', 'Litecoin', 'litecoin'], ['XRP', 'xrp|ripple', 'XRP', 'ripple'], ['ADA', 'cardano', 'Cardano', 'cardano'], ['USDT', 'tether|usdt', 'Tether', 'tether'], ['BNB', 'bnb', 'BNB', 'binancecoin']];
  const moeda = c => MOEDA.find(m => m[0] === c) || [c, '', c], NAOMOEDA = /\b(quilos?|kg|gramas?|ml|litros?|filme|jogo|musica|livro|historia|quem|inventou|surgiu|por ?que|investir|vale a pena|o que e|salario|gastei|gasto|recebi|paguei|devo|divida|parcelas?|vai (?:subir|cair))\b/;
  function moedas(n) {
    const o = []; for (const [c, r] of MOEDA) for (const m of n.matchAll(new RegExp('\\b(?:' + r + ')\\b', 'g'))) o.push({ c, i: m.index, f: m.index + m[0].length }); for (const m of n.matchAll(/(us|r)?\$/g)) o.push({ c: m[1] === 'r' ? 'BRL' : 'USD', i: m.index, f: m.index + m[0].length, s: true });
    return o.filter((x, i) => !o.some((y, j) => j !== i && y.i <= x.i && y.f >= x.f && y.f - y.i > x.f - x.i)).sort((a, b) => a.i - b.i); }
  function lendoMoeda(n) {
    if (NAOMOEDA.test(n)) return null; const ms = moedas(n); if (!ms.some(m => m.c !== 'BRL')) return null;
    const quanto = m => { if (m.s) { const x = /^\s*(\d[\d.,]*(?: (?:mil|milhao|milhoes))?)/.exec(n.slice(m.f)); return x ? valor(x[1].replace(/[.,]+$/, '')) : null; } const w = n.slice(0, m.i).trim().split(' '); let r = null; for (let k = 1; k <= Math.min(9, w.length); k++) { const v = valor(w.slice(-k).join(' ')); if (v == null) { if (!/^(e|de)$/.test(w[w.length - k])) break; } else if (!/^(e|de)$/.test(w[w.length - k])) r = v; } return r; };
    const a = ms[0], b = ms.find(m => m.c !== a.c), qa = quanto(a), qb = b ? quanto(b) : null, so = !b && n.replace(/^(?:o|a) /, '').split(' ').length <= 2 && a.i <= 2;
    const pista = /\b(cotacao|cotado|cambio|quanto (?:esta|ta|e|custa|vale|que ta|da|fica|sao)|valor d[oae]s?|precos? d[oae]|hoje|agora|convert\w+|em (?:reais|dolar(?:es)?|euros?|real)|a quanto)\b/.test(n); if (!pista && !so) return null;
    let de = a.c, para = b ? b.c : 'BRL', x = qa; if (b && qa == null && (qb != null || a.c === 'BRL')) { de = b.c; para = a.c; x = qb; } if (para === de) para = 'USD';
    return { de, para, x: x == null ? 1 : x, certeza: b && x != null || /\b(cotacao|cambio)\b/.test(n) ? .93 : so && !pista ? .6 : .9 };
  }
  async function cotacao(de, para = 'BRL') {      // -> { valor, quando, fontes: [{ nome, valor, quando, url }] } ou null
    de = de.toUpperCase(); para = para.toUpperCase(); const cg = moeda(de)[3], F = {};
    if (de === 'BRL' || (!cg && moeda(para)[3])) { const r = await cotacao(para, de); return r && { ...r, valor: 1 / r.valor, alta: null, fontes: r.fontes.map(f => ({ ...f, valor: 1 / f.valor })) }; }
    if (cg) F.CoinGecko = async () => { const v = para.toLowerCase(), j = (await pega('https://api.coingecko.com/api/v3/simple/price?ids=' + cg + '&vs_currencies=' + v + '&include_24hr_change=true&include_last_updated_at=true', { motivo: 'cotação' }))[cg]; return { valor: +j[v], alta: j[v + '_24h_change'], quando: j.last_updated_at * 1000, url: 'https://www.coingecko.com/pt/moedas/' + cg }; };
    else F.Frankfurter = async () => { const j = await pega('https://api.frankfurter.dev/v2/rate/' + de + '/' + para, { motivo: 'cotação' }); return { valor: +j.rate, quando: j.date, dia: true, url: 'https://frankfurter.dev' }; };
    F.AwesomeAPI = async () => { const j = Object.values(await pega('https://economia.awesomeapi.com.br/json/last/' + de + '-' + para, { motivo: 'cotação' }))[0]; return { valor: +j.bid, alta: +j.pctChange, quando: +j.timestamp * 1000, url: 'https://docs.awesomeapi.com.br/api-de-moedas' }; };
    if (para === 'BRL' && /^(USD|EUR|GBP|JPY|CHF|CAD|AUD|SEK)$/.test(de)) F['Banco Central (PTAX)'] = async () => { const j = await pega('https://brasilapi.com.br/api/cambio/v1/cotacao/' + de + '/' + new Date(AGORA() - 3 * 36e5).toISOString().slice(0, 10), { motivo: 'cotação' }), c = j.cotacoes[j.cotacoes.length - 1]; return { valor: +c.cotacao_venda, quando: c.data_hora_cotacao.replace(' ', 'T'), url: 'https://www.bcb.gov.br/estabilidadefinanceira/historicocotacoes' }; };
    const o = await varias(F, 7000), ord = ['AwesomeAPI', 'CoinGecko', 'Banco Central (PTAX)', 'Frankfurter'], l = ord.filter(k => o[k]).map(nome => ({ nome, ...o[nome] })).filter(x => x.valor > 0 && isFinite(x.valor)); return l.length ? { valor: l[0].valor, quando: l[0].quando, dia: l[0].dia, alta: l[0].alta, fontes: l } : null;
  }
  async function falaMoeda({ de, para, x }) {
    const c = await cotacao(de, para); if (!c) return naoAchei('a cotação de ' + moeda(de)[2]); const cr = (v, m) => { if (moeda(m)[3]) return ptn(v, 8) + ' ' + m; try { return Math.abs(v) < .01 ? ptn(v, 8) + ' ' + m : reais(v, m); } catch (e) { return ptn(v, 4) + ' ' + m; } };
    const t = x * c.valor, f0 = c.fontes[0], vs = c.fontes.map(f => f.valor), dif = (Math.max(...vs) - Math.min(...vs)) / Math.max(...vs), alta = c.alta != null && isFinite(c.alta) ? ' ' + (c.alta > 0 ? 'Subiu ' : c.alta < 0 ? 'Caiu ' : 'Variou ') + ptn(Math.abs(c.alta)) + '% no dia.' : '', v = cr(t, para);
    return { texto: cr(x, de) + ' = **' + v + '**' + (x !== 1 ? ' (1 ' + moeda(de)[2] + ' = ' + cr(c.valor, para) + ')' : '') + '.' + alta + (dif > .015 ? '\n\nAs fontes divergem: ' + c.fontes.map(f => f.nome + ' ' + cr(f.valor, para)).join('; ') + '. Usei ' + f0.nome + '.' : '') + '\n\nCotação de ' + (c.dia ? isoDia(c.quando) : diaHora(c.quando)) + ' (' + f0.nome + '). É referência: banco, cartão e casa de câmbio cobram mais.', fala: ptn(x) + ' ' + moeda(de)[2] + (x === 1 ? '' : ' em conversão') + ': ' + v + '.', hud: hud(ptn(x) + ' ' + de, v.replace(/\s/g, '')), fontes: c.fontes.map(f => fonte(f.nome, f.url)), certeza: dif > .015 ? .75 : .92 };
  }

  /* ---------- Brasil: CEP, CNPJ, DDD, banco, taxas, FIPE, feriados ---------- */
  const BA = 'https://brasilapi.com.br/api/', BD = 'https://brasilapi.com.br/docs#tag/';
  const some = async (p, ...st) => { try { return await p; } catch (e) { if (st.includes(e.status)) return null; throw e; } };
  async function cep(c) {
    c = String(c).replace(/\D/g, ''); if (c.length !== 8) return null;
    const o = await varias({
      a: async () => { const j = await pega(BA + 'cep/v2/' + c, { motivo: 'CEP' }), g = (j.location || {}).coordinates || {}; return { cep: c, rua: j.street, bairro: j.neighborhood, cidade: j.city, uf: j.state, lat: +g.latitude || null, lon: +g.longitude || null, nome: 'BrasilAPI', url: BD + 'CEP-V2' }; },
      b: async () => { const j = await pega('https://viacep.com.br/ws/' + c + '/json/', { motivo: 'CEP' }); return j.erro ? null : { cep: c, rua: j.logradouro, bairro: j.bairro, cidade: j.localidade, uf: j.uf, compl: j.complemento, nome: 'ViaCEP', url: 'https://viacep.com.br' }; } }, 7000);
    const l = [o.a, o.b].filter(x => x && x.cidade); if (!l.length) return null; const r = { ...l[0] }; for (const k of Object.keys(l[1] || {})) if (r[k] == null || r[k] === '') r[k] = l[1][k];
    for (const k of ['rua', 'bairro', 'cidade', 'uf', 'compl']) r[k] = limpa(r[k], 120); r.fontes = l.map(x => fonte(x.nome, x.url)); r.diverge = l[1] && norm(l[0].cidade) !== norm(l[1].cidade) ? l.map(x => x.nome + ': ' + limpa(x.cidade, 60)).join('; ') : ''; return r;
  }
  async function falaCep(c) {
    const r = await cep(c), f = c.slice(0, 5) + '-' + c.slice(5); if (!r) return { ...naoAchei(''), texto: 'O CEP **' + f + '** não apareceu nas bases que consultei. Confira os números.' }; const end = [r.rua, r.bairro].filter(Boolean).join(', ');
    return { texto: 'CEP **' + f + '**: ' + (end ? end + ', ' : 'vale para a cidade de ') + '**' + r.cidade + '/' + r.uf + '**.' + (r.compl ? ' Trecho: ' + r.compl + '.' : '') + (r.diverge ? '\n\nAs fontes divergem na cidade (' + r.diverge + ').' : '') + '\n\n' + consultado(), fala: (end ? end + ', ' : '') + r.cidade + ', ' + r.uf, hud: hud(r.rua || r.cidade, r.cidade), fontes: r.fontes, certeza: r.diverge ? .6 : .95, links: [{ rotulo: 'Ver no mapa', nome: 'o mapa', url: 'https://www.google.com/maps/search/?api=1&query=' + enc([r.rua, r.bairro, r.cidade, r.uf].filter(Boolean).join(', ')) }] };
  }
  const cnpjOk = c => { if (!/^\d{14}$/.test(c) || /^(\d)\1+$/.test(c)) return false; const dv = n => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += c[i] * p--; if (p < 2) p = 9; } s %= 11; return s < 2 ? 0 : 11 - s; }; return dv(12) === +c[12] && dv(13) === +c[13]; };
  async function falaCnpj(c) {
    if (!cnpjOk(c)) return { texto: 'Esse CNPJ não é válido: os dígitos de verificação não batem. Confira os números.', certeza: 1, origem: 'propria' }; const j = await some(pega(BA + 'cnpj/v1/' + c, { motivo: 'CNPJ', ms: 10000 }), 404); if (!j) return naoAchei('esse CNPJ');
    const sit = limpa(j.descricao_situacao_cadastral, 40) || 'não informada', nome = limpa(j.razao_social, 120);
    return { texto: '**' + nome + '**' + (j.nome_fantasia ? ' (' + limpa(j.nome_fantasia, 80) + ')' : '') + '\n- Situação: ' + sit + (j.data_situacao_cadastral ? ', desde ' + isoDia(j.data_situacao_cadastral) : '') + '\n- Atividade: ' + (limpa(j.cnae_fiscal_descricao, 160) || 'não informada') + '\n- Cidade: ' + ([limpa(j.municipio, 60), limpa(j.uf, 2)].filter(Boolean).join('/') || 'não informada') + (j.data_inicio_atividade ? '\n- Aberta em: ' + isoDia(j.data_inicio_atividade) : '') + '\n\nCNPJ ativo não prova que o vendedor é confiável. ' + consultado(), fala: nome + ', situação ' + sit.toLowerCase(), hud: hud(nome, sit), fontes: [fonte('BrasilAPI (dados abertos da Receita Federal)', BD + 'CNPJ')], certeza: .92 };
  }
  async function falaDdd(d) {
    const j = await some(pega(BA + 'ddd/v1/' + d, { motivo: 'DDD' }), 404, 400); if (!j) return { texto: 'O DDD **' + d + '** não existe na lista que consultei.', certeza: .9 }; const uf = limpa(j.state, 4), cs = (j.cities || []).map(c => limpa(c, 60).toLowerCase().replace(/(^|\s)(?!d[aeo]s?\s|e\s)\S/g, x => x.toUpperCase())).sort((a, b) => a.localeCompare(b, 'pt'));
    return { texto: 'O DDD **' + d + '** é de **' + uf + '**. Atende ' + cs.length + ' cidades, entre elas ' + cs.slice(0, 6).join(', ') + '.\n\n' + consultado(), fala: 'O DDD ' + d + ' é de ' + uf, hud: hud('DDD ' + d, uf), fontes: [fonte('BrasilAPI: DDD', BD + 'DDD')], certeza: .93 }; }
  async function falaBanco({ cod, nome }) {
    const l = cod != null ? [await some(pega(BA + 'banks/v1/' + cod, { motivo: 'bancos' }), 404)].filter(Boolean) : (await pega(BA + 'banks/v1', { motivo: 'bancos' })).filter(b => b.code != null && cobre(termos(nome), termos(b.name + ' ' + b.fullName)) >= .99).sort((a, b) => a.name.length - b.name.length); if (!l.length) return naoAchei(cod != null ? 'um banco com o código **' + cod + '**' : 'esse banco');
    const c = x => String(x.code).padStart(3, '0'), nm = x => limpa(x.fullName || x.name, 120); return { texto: 'O código **' + c(l[0]) + '** é de **' + nm(l[0]) + '**.' + (l.length > 1 ? '\n\nTambém combinam:' + l.slice(1, 5).map(x => '\n- ' + c(x) + ' ' + nm(x)).join('') : '') + '\n\n' + consultado(), fala: 'Código ' + c(l[0]) + ', ' + limpa(l[0].name, 60), hud: hud(c(l[0]), limpa(l[0].name, 30)), fontes: [fonte('BrasilAPI: bancos (Banco Central)', BD + 'BANKS')], certeza: l.length > 1 ? .75 : .93 };
  }
  /* séries do Banco Central: 432 meta Selic, 4389 CDI ao ano, 13522 IPCA em 12 meses, 1619 salário mínimo (dadosabertos.bcb.gov.br) */
  const TAXA = { selic: ['Selic (meta)', 432, 'Selic', '% ao ano'], cdi: ['CDI', 4389, 'CDI', '% ao ano'], ipca: ['IPCA em 12 meses', 13522, 'IPCA', '%'], salario: ['Salário mínimo', 1619, null, 'R$'] };
  async function falaTaxa(k) {
    const [nome, serie, ba, u] = TAXA[k], F = { b: async () => { const j = await pega('https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + serie + '/dados/ultimos/1?formato=json', { motivo: 'taxa do Banco Central' }), x = j[j.length - 1]; return { v: +x.valor, d: x.data }; } }; if (ba) F.a = async () => ({ v: +(await pega(BA + 'taxas/v1/' + ba, { motivo: 'taxas' })).valor });
    const o = await varias(F), x = o.b && isFinite(o.b.v) ? o.b : o.a; if (!x || !isFinite(x.v)) return naoAchei('o valor de ' + nome); const f = v => u === 'R$' ? reais(v) : ptn(v) + u, dif = o.a && o.b && Math.abs(o.a.v - o.b.v) > .11 ? '\n\nAs fontes divergem: Banco Central ' + f(o.b.v) + '; BrasilAPI ' + f(o.a.v) + '. Usei o Banco Central.' : '';
    return { texto: nome + ': **' + f(x.v) + '**.' + dif + '\n\n' + consultado(limpa(x.d, 12)), fala: nome + ': ' + f(x.v), hud: hud(nome.split(' ')[0], f(x.v).replace(/\s|ao ano/g, '')), fontes: [o.b && fonte('Banco Central, série ' + serie, 'https://www3.bcb.gov.br/sgspub/'), o.a && fonte('BrasilAPI: taxas', BD + 'TAXAS')].filter(Boolean), certeza: dif ? .75 : .93 };
  }
  const MARCA = {}; for (const [m, l] of Object.entries({ chevrolet: 'onix prisma celta corsa cruze tracker s10 spin', volkswagen: 'gol polo fox voyage saveiro fusca nivus virtus', fiat: 'palio uno argo mobi strada toro siena cronos pulse', ford: 'ka fiesta ecosport ranger', honda: 'civic fit city hr-v hrv biz cg bros pcx fan titan', toyota: 'corolla hilux yaris etios', hyundai: 'hb20 creta', renault: 'kwid sandero logan duster', jeep: 'renegade compass', nissan: 'kicks versa march', citroen: 'c3', byd: 'dolphin', yamaha: 'fazer' })) for (const x of l.split(' ')) MARCA[x] = m;
  async function falaFipe(s) {
    const F = [fonte('BrasilAPI: tabela FIPE', BD + 'FIPE'), fonte('FIPE', 'https://veiculos.fipe.org.br')], ano_ = v => +v.anoModelo === 32000 ? 'zero km' : limpa(v.anoModelo, 6), n = norm(s), cod = /\b(\d{6})-?(\d)\b/.exec(s);
    const mostra = (v, extra = '') => ({ texto: limpa(v.marca, 40) + ' ' + limpa(v.modelo, 90) + ', ' + ano_(v) + ' (' + limpa(v.combustivel, 20) + '): **' + limpa(v.valor, 30) + '**.' + extra + '\n\nTabela FIPE de ' + limpa(v.mesReferencia, 30) + '. É preço médio: o do anúncio muda com estado e quilometragem.', fala: limpa(v.modelo, 60) + ': ' + limpa(v.valor, 30), hud: hud('FIPE', limpa(v.valor, 20).replace(/\s/g, '')), fontes: F, certeza: extra ? .65 : .9 });
    if (cod) { const v = await some(pega(BA + 'fipe/preco/v1/' + cod[1] + '-' + cod[2], { motivo: 'FIPE' }), 400, 404); if (!Array.isArray(v) || !v.length) return naoAchei('esse código FIPE'); const r = mostra(v[0]); if (v.length > 1) r.texto = '**' + limpa(v[0].marca + ' ' + v[0].modelo, 120) + '**' + v.slice(0, 12).map(x => '\n- ' + ano_(x) + ': ' + limpa(x.valor, 30)).join('') + '\n\nTabela FIPE de ' + limpa(v[0].mesReferencia, 30) + '.'; return r; }
    const w = n.split(/[\s,]+/).filter(x => x && !PARADAS.has(x) && !/^(carro|moto|ano|tabela|fipe|preco|valor)$/.test(x)), ano = w.find(x => /^(19[89]\d|20[0-4]\d)$/.test(x)) || (/zero|0 ?km/.test(n) ? '32000' : ''), mod = w.filter(x => x !== ano && !/^(zero|km|0km|0)$/.test(x)), mk = mod.map(x => MARCA[x]).find(Boolean), tipo = /\bmotos?\b/.test(n) || mod.some(x => /^(biz|cg|bros|pcx|fazer|fan|titan)$/.test(x)) ? 'motos' : /\bcaminh/.test(n) ? 'caminhoes' : 'carros', peca = { texto: 'Diga a marca, o modelo e o ano. Exemplo: “fipe do Chevrolet Onix 2020”.', certeza: .9, naoSei: true }; if (!mod.length) return peca;
    const ms = await pega(BA + 'fipe/marcas/v1/' + tipo, { motivo: 'FIPE' }), ped = m => norm(m.nome).split(/[\s-]+/), marca = ms.find(m => ped(m).some(x => x.length > 1 && mod.includes(x))) || (mk && ms.find(m => norm(m.nome).includes(mk))); if (!marca) return peca;
    const pm = mod.filter(x => !ped(marca).includes(x)), base = tipo + '/' + enc(marca.valor), vs = (await pega(BA + 'fipe/veiculos/v1/' + base, { motivo: 'FIPE' })).filter(v => pm.every(x => (' ' + norm(v.modelo) + ' ').includes(' ' + x))).sort((a, b) => a.modelo.length - b.modelo.length); if (!vs.length || !pm.length) return naoAchei('esse modelo na tabela FIPE', 'tabela fipe ' + s);
    for (const v of vs.slice(0, 4)) {
      if (!v.valor) continue; const as = await pega(BA + 'fipe/anos/v1/' + base + '/' + enc(v.valor), { motivo: 'FIPE' }), a = ano ? as.find(x => String(x.valor).startsWith(ano)) : as[0]; if (!a) continue; const x = await pega(BA + 'fipe/detalhes/v1/' + base + '/' + enc(v.valor) + '/' + enc(a.valor), { motivo: 'FIPE' }), outros = vs.filter(y => y !== v);
      return mostra(x, (outros.length ? '\n\nHá outras versões (' + outros.length + '); mostrei uma. Exemplos: ' + outros.slice(0, 3).map(y => limpa(y.modelo, 60)).join('; ') + '.' : '') + (ano ? '' : '\n\nVocê não disse o ano; mostrei o mais recente.')); }
    return naoAchei('esse modelo nesse ano na tabela FIPE', 'tabela fipe ' + s);
  }

  /* feriados nacionais por lei, calculados aqui (Leis 662/1949, 6.802/1980 e 14.759/2023); os móveis saem da Páscoa. Funciona sem internet */
  function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, h = (19 * b + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - h - d % 4) % 7, m = Math.floor((b + 11 * h + 22 * l) / 451), x = h + l - 7 * m + 114; return new Date(a, Math.floor(x / 31) - 1, x % 31 + 1); }
  const mais = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), nesimo = (a, m, sem, n) => new Date(a, m, 1 + (7 + sem - new Date(a, m, 1).getDay()) % 7 + 7 * (n - 1));
  function feriados(a) {
    const p = pascoa(a), D = (m, d) => new Date(a, m - 1, d), o = [[D(1, 1), 'Confraternização Universal'], [mais(p, -48), 'Carnaval (segunda)', 1], [mais(p, -47), 'Carnaval', 1], [mais(p, -46), 'Quarta-feira de Cinzas', 1], [mais(p, -2), 'Sexta-feira Santa'], [p, 'Páscoa', 2], [D(4, 21), 'Tiradentes'], [D(5, 1), 'Dia do Trabalho'], [mais(p, 60), 'Corpus Christi', 1], [D(9, 7), 'Independência do Brasil'], [D(10, 12), 'Nossa Senhora Aparecida'], [D(11, 2), 'Finados'], [D(11, 15), 'Proclamação da República'], [D(12, 25), 'Natal']]; if (a >= 2024) o.push([D(11, 20), 'Dia da Consciência Negra']);
    return o.sort((x, y) => x[0] - y[0]).map(([data, nome, t]) => ({ data, nome, tipo: t === 1 ? 'facultativo' : t === 2 ? 'comemorativa' : 'nacional' })); }
  const COMEM = [[/dia das maes/, a => nesimo(a, 4, 0, 2), 'Dia das Mães'], [/dia dos pais/, a => nesimo(a, 7, 0, 2), 'Dia dos Pais'], [/dia dos namorados/, a => new Date(a, 5, 12), 'Dia dos Namorados'], [/dia das criancas/, a => new Date(a, 9, 12), 'Dia das Crianças'], [/dia dos professores/, a => new Date(a, 9, 15), 'Dia dos Professores'], [/dia do estudante/, a => new Date(a, 7, 11), 'Dia do Estudante'], [/black friday/, a => mais(nesimo(a, 10, 4, 4), 1), 'Black Friday'], [/\bcarnaval\b/, a => mais(pascoa(a), -47), 'Carnaval (terça)'], [/\bpascoa\b/, pascoa, 'Páscoa'], [/sexta(?:-| )feira santa/, a => mais(pascoa(a), -2), 'Sexta-feira Santa'], [/corpus christi/, a => mais(pascoa(a), 60), 'Corpus Christi'], [/\bnatal\b/, a => new Date(a, 11, 25), 'Natal'], [/dia do trabalh/, a => new Date(a, 4, 1), 'Dia do Trabalho'], [/consciencia negra/, a => new Date(a, 10, 20), 'Dia da Consciência Negra'], [/finados/, a => new Date(a, 10, 2), 'Finados']];
  const UF = 'acre:AC alagoas:AL amazonas:AM amapa:AP bahia:BA ceara:CE distrito_federal:DF espirito_santo:ES goias:GO maranhao:MA minas_gerais:MG minas:MG mato_grosso_do_sul:MS mato_grosso:MT para:PA paraiba:PB pernambuco:PE piaui:PI parana:PR rio_de_janeiro:RJ rio_grande_do_norte:RN rondonia:RO roraima:RR rio_grande_do_sul:RS santa_catarina:SC sergipe:SE sao_paulo:SP tocantins:TO'.split(' ').map(x => x.replace(/_/g, ' ').split(':'));
  async function falaFeriado(n) {
    const h = new Date(), hoje = new Date(h.getFullYear(), h.getMonth(), h.getDate()), mes3 = d => d.getDate() + ' ' + MES[d.getMonth()].slice(0, 3), ext = d => d.getDate() + ' de ' + MES[d.getMonth()] + ' de ' + d.getFullYear() + ', ' + SEM[d.getDay()], falta = d => { const x = Math.round((d - hoje) / 864e5); return x === 0 ? 'É hoje.' : x === 1 ? 'É amanhã.' : x > 1 ? 'Faltam ' + x + ' dias.' : ''; };
    const ano = +(/\b(19|20|21)\d\d\b/.exec(n) || [])[0] || (/ano que vem|proximo ano/.test(n) ? h.getFullYear() + 1 : 0), A0 = ano || h.getFullYear(), c = COMEM.find(x => x[0].test(n));
    if (c && !/feriados\b/.test(n)) { let d = c[1](A0); if (!ano && d < hoje) d = c[1](A0 + 1); return { texto: (c[2] + ': **' + ext(d) + '**. ' + falta(d)).trim(), fala: c[2] + ': ' + ext(d) + '. ' + falta(d), hud: hud(mes3(d), c[2]), origem: 'propria', certeza: .97 }; }
    const sob = n.replace(/\bferiad\w+\b/, ' '), uf = (UF.find(([x]) => new RegExp('\\b(?:n[ao]|em|d[aeo]|estado d[aeo]) ' + x + '\\b').test(sob)) || [])[1], fe = []; let est = [];
    if (uf) try { est = (await pega(BA + 'feriados/v1/' + A0 + '?uf=' + uf, { motivo: 'feriados', ms: 5000 })).filter(x => x.type === 'state').map(x => ({ data: new Date(x.date + 'T00:00:00'), nome: limpa(x.name, 80) + ' (' + uf + ')', tipo: 'estadual' })); fe.push(fonte('BrasilAPI: feriados', BD + 'Feriados-Nacionais')); } catch (e) { if (e.recusado) throw e; }
    const nota = est.length ? '\n\nO feriado estadual vem de uma lista simples da BrasilAPI; confira no site do governo. Os da cidade ficam de fora.' : '\n\nContei só feriados nacionais. Os do estado e da cidade ficam de fora.', base = { origem: 'propria', certeza: .95, fontes: [fonte('Lei 662/1949 (feriados nacionais)', 'https://www.planalto.gov.br/ccivil_03/leis/l0662.htm'), ...fe] }, todos = a => feriados(a).concat(a === A0 ? est : []).filter(x => x.tipo !== 'comemorativa').sort((x, y) => x.data - y.data), item = f => f.nome + (f.tipo === 'facultativo' ? ' (ponto facultativo)' : '');
    if (/\b(hoje|amanha)\b/.test(n)) { const am = /amanha/.test(n), d = am ? mais(hoje, 1) : hoje, f = todos(d.getFullYear()).find(x => +x.data === +d), q = am ? 'Amanhã' : 'Hoje'; return { ...base, texto: (f ? '**' + q + ' é ' + (f.tipo === 'facultativo' ? 'ponto facultativo' : 'feriado') + '**: ' + f.nome + '.' : q + ' não é feriado nacional.') + nota, fala: f ? q + ' é ' + f.nome + '.' : q + ' não é feriado nacional.', hud: hud(f ? 'FERIADO' : 'NAO E FERIADO') }; }
    const mi = MESN.findIndex(m => new RegExp('\\b' + m + '\\b').test(n)), em = mi >= 0 ? MES[mi] + ' de ' + A0 : A0; if (mi >= 0 || ano || uf || /\b(quais|lista|todos|deste ano|do ano|esse ano)\b/.test(n)) { const l = todos(A0).filter(f => mi < 0 || f.data.getMonth() === mi); return { ...base, texto: l.length ? '**Feriados de ' + em + '**' + l.map(f => '\n- ' + dia(f.data).slice(0, 5) + ', ' + SEM[f.data.getDay()].split('-')[0] + ': ' + item(f)).join('') + nota : 'Não há feriado nacional em ' + em + '.' + nota, fala: l.length ? l.length + ' datas em ' + em + '. ' + l.slice(0, 3).map(f => f.nome + ', ' + f.data.getDate() + ' de ' + MES[f.data.getMonth()]).join('; ') : 'Nenhum feriado nacional.', hud: hud(...l.slice(0, 4).map(f => mes3(f.data))) }; }
    const f = todos(A0).concat(feriados(A0 + 1)).find(x => x.data >= hoje); return { ...base, texto: 'O próximo é **' + item(f) + '**, em ' + ext(f.data) + '. ' + falta(f.data) + nota, fala: 'O próximo feriado é ' + f.nome + ', ' + ext(f.data) + '. ' + falta(f.data), hud: hud('FERIADO', mes3(f.data), falta(f.data).replace(/^\S+ (?=\d)/, '')) };
  }

  /* ---------- notícias ---------- */
  const TEMA = { economia: ['economy', 'economia'], politica: ['politics', 'politica'], futebol: ['soccer', 'esportes'], esporte: ['sports', 'esportes'], esportes: ['sports', 'esportes'], tecnologia: ['technology', 'pesquisa-e-inovacao'], ciencia: ['science', 'pesquisa-e-inovacao'], saude: ['health', 'saude'], educacao: ['education', 'educacao'], mundo: ['world', 'internacional'], internacional: ['international', 'internacional'], guerra: ['war', 'internacional'], 'inteligencia artificial': ['"artificial intelligence"', null], eleicoes: ['election', 'politica'], justica: ['court', 'justica'], 'meio ambiente': ['environment', 'meio-ambiente'], cinema: ['movie', null], musica: ['music', null], jogos: ['"video games"', null], brasil: ['Brazil', 'ultimasnoticias'], carros: ['cars', null], espaco: ['space', null] };
  /* o GDELT só busca em inglês: o tema passa pelo título em inglês da Wikipédia */
  async function emIngles(t) { const k = norm(t); if (TEMA[k]) return TEMA[k][0]; const p = pags(await pega(WP + 'generator=search&gsrlimit=1&gsrsearch=' + enc(t) + '&prop=langlinks&lllang=en&lllimit=1', { motivo: 'traduzir o tema', ms: 4000 }))[0], x = p && cobre(termos(t), termos(p.title)) >= .5 && (p.langlinks || [])[0]; return x ? '"' + semPar(x.title || '').replace(/["():]/g, ' ').trim() + '"' : null; }
  const rss = x => [...String(x).slice(0, 600000).matchAll(/<item\b[\s\S]*?<\/item>/gi)].slice(0, 30).map(m => { const g = k => limpa(((new RegExp('<' + k + '\\b[^>]*>([\\s\\S]*?)</' + k + '>', 'i').exec(m[0]) || [])[1] || '').replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, ''), 220); return { titulo: g('title'), url: linkOk(g('link')), quando: Date.parse(g('pubDate')) || 0, site: 'Agência Brasil' }; });
  async function noticias(tema) {      // -> [{ titulo, url, quando, site }]
    const t = (tema || '').trim(), gd = a => { const m = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/.exec(a || ''); return m ? Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]) : 0; }, ed = t ? (TEMA[norm(t)] || [])[1] : 'ultimasnoticias';
    const o = await varias({
      gdelt: async () => { let q = ''; if (t) { try { q = await emIngles(t); } catch (e) { if (e.recusado) throw e; } q = q || '"' + t.replace(/["():]/g, ' ') + '"'; } const j = await pega('https://api.gdeltproject.org/api/v2/doc/doc?query=' + enc((q || 'sourcecountry:brazil') + ' sourcelang:portuguese') + '&mode=artlist&format=json&maxrecords=40&timespan=' + (t ? '3d' : '1d') + '&sort=datedesc', { motivo: 'notícias', ms: 11000 }); return (j.articles || []).map(a => ({ titulo: limpa(a.title, 220).replace(/ ([,.:;!?%])/g, '$1'), url: linkOk(a.url), quando: gd(a.seendate), site: limpa(a.domain, 60) })); },
      ebc: async () => { const l = rss(await pega('https://agenciabrasil.ebc.com.br/rss/' + (ed || 'ultimasnoticias') + '/feed.xml', { motivo: 'notícias', modo: 'texto' })); return ed ? l : l.filter(n => cobre(termos(t), termos(n.titulo)) >= .7); } }, 13000);
    const l = [], por = {}, lim = AGORA() - (t ? 4 : 2) * 864e5; for (const n of [...(o.ebc || []), ...(o.gdelt || [])].filter(n => n.titulo && n.url && (!n.quando || n.quando > lim)).sort((a, b) => b.quando - a.quando)) { if ((por[n.site] = (por[n.site] || 0) + 1) > 3 || l.some(x => cobre(termos(n.titulo), termos(x.titulo)) > .7)) continue; l.push(n); if (l.length >= 6) break; } return l;
  }
  const googleN = t => ({ rotulo: 'Ver no Google Notícias', nome: 'o Google Notícias', url: 'https://news.google.com/' + (t ? 'search?q=' + enc(t) + '&' : 'home?') + 'hl=pt-BR&gl=BR&ceid=BR:pt-419' });
  async function falaNoticias(t) {
    let l; try { l = await noticias(t); } catch (e) { if (e.rede) e.links = [googleN(t)]; throw e; } if (!l.length) return { texto: 'Não achei notícia recente' + (t ? ' sobre **' + limpa(t, 80) + '**' : '') + ' nas fontes abertas que consigo ler.', certeza: .9, naoSei: true, links: [googleN(t)] };
    return { texto: '**Notícias' + (t ? ': ' + limpa(t, 80) : ' de agora') + '**' + l.map(n => '\n- ' + n.titulo + ' (' + n.site + (n.quando ? ', ' + diaHora(n.quando) : '') + ')').join('') + '\n\nSão manchetes como cada site publicou; eu não verifiquei o conteúdo.' + (l.some(n => suspeito(n.titulo)) ? AVISO : ''), fala: l.slice(0, 3).map(n => n.titulo).join('. ') + '.', hud: hud(l[0].titulo), fontes: l.map(n => fonte(n.site + ': ' + n.titulo, n.url)), certeza: .85, links: [googleN(t)] };
  }

  /* ---------- dicionário ---------- */
  const CLASSE = /^(substantivo|adjetivo|verbo|adverbio|pronome|preposicao|conjuncao|interjeicao|numeral|artigo|sigla|locucao|expressao|acronimo|abreviatura|contracao|prefixo|sufixo)/;
  function verbete(t) {      // texto puro do Wikcionário: "= Português =" / "== Substantivo ==" / separação silábica / definições
    const o = { classes: [], sin: [], ant: [] }; let pt = false, cl = null, sec = '';
    for (const l0 of String(t).split('\n')) {
      const l = l0.trim(), h = /^(=+)\s*(.*?)\s*=+$/.exec(l); if (h) { const n = norm(h[2]).replace(/[^a-z ]/g, '').trim(); if (h[1].length === 1) { pt = /^portugues/.test(n); sec = ''; continue; } if (!pt) continue; sec = n; if (CLASSE.test(n)) { cl = { nome: limpa(h[2].replace(/[¹²³⁰-⁹]/g, ''), 40), defs: [] }; o.classes.push(cl); sec = 'def'; } continue; }
      if (!pt || !l) continue; if (/^sinonimo/.test(sec)) o.sin.push(limpa(l, 160)); else if (/^antonimo/.test(sec)) o.ant.push(limpa(l, 160));
      else if (sec === 'def' && cl) {
        if (l.length < 120 && /^\S+(?: \S+)?, ?(?:próprio|comum|masculino|feminino|dois|transitivo|intransitivo|invariável|plural)/.test(l) || /^(singular|plural|masculino|feminino|diminutivo|aumentativo)\b.{0,40}$/i.test(l) || !cl.defs.length && l.length < 30 && /^[a-zà-ÿ]+(?:[.·-][a-zà-ÿ]+)*$/i.test(l) || /^["“'].*["”']|^exemplos?:/i.test(l)) continue; if (l.length > 3 && cl.defs.length < 6) cl.defs.push(limpa(l, 240)); } }
    o.classes = o.classes.filter(c => c.defs.length); return o; }
  const WK = 'https://pt.wiktionary.org/w/api.php?format=json&formatversion=2&origin=*&redirects=1&action=query&';
  async function define(w, modo) {
    w = w.trim().replace(/[|#<>\[\]{}]/g, '').slice(0, 80); const abreP = async t => { const p = pags(await pega(WK + 'prop=extracts%7Cinfo&inprop=url&explaintext=1&titles=' + enc(t), { motivo: 'dicionário' }))[0]; return p && !p.missing && p.extract ? p : null; };
    let p = await abreP(w.toLowerCase()) || (w !== w.toLowerCase() ? await abreP(w) : null); if (!p) { const j = await pega(WK + 'list=search&srlimit=5&srsearch=' + enc(w), { motivo: 'dicionário' }), x = ((j.query || {}).search || []).find(r => norm(r.title) === norm(w)); if (x) p = await abreP(x.title); }
    const v = p && verbete(p.extract), f = p && [fonte('Wikcionário: ' + p.title, p.canonicalurl || 'https://pt.wiktionary.org/wiki/' + enc(p.title))], nome = p && limpa(p.title, 60); if (!v) return null;
    if (modo) { const l = v[modo]; return l.length ? { texto: '**' + (modo === 'sin' ? 'Sinônimos' : 'Antônimos') + ' de ' + nome + '**: ' + l.slice(0, 5).join('; ') + '.\n\n' + consultado(), fala: l.slice(0, 2).join('; '), hud: hud(l[0]), fontes: f, certeza: .85 } : null; }
    if (!v.classes.length) return null; const d0 = v.classes[0].defs[0]; return { texto: '**' + nome + '**' + v.classes.slice(0, 3).map(c => '\n' + c.nome + ':' + c.defs.slice(0, 3).map(d => '\n- ' + d).join('')).join('') + (v.sin.length ? '\nSinônimos: ' + v.sin.slice(0, 2).join('; ') + '.' : '') + '\n\n' + consultado(), fala: nome + ': ' + limpa(d0, 200), hud: hud(limpa(d0, 60)), fontes: f, certeza: .88 };
  }

  /* ---------- livros, ciência, código, música, produto, planeta ---------- */
  const eanOk = c => { if (!/^(\d{8}|\d{12,14})$/.test(c)) return false; let s = 0; for (let i = c.length - 2, p = 3; i >= 0; i--, p = 4 - p) s += c[i] * p; return (10 - s % 10) % 10 === +c[c.length - 1]; };
  const isbnOk = c => /^97[89]\d{10}$/.test(c) && eanOk(c) || /^\d{9}[\dX]$/i.test(c) && [...c].reduce((s, d, i) => s + (/x/i.test(d) ? 10 : +d) * (10 - i), 0) % 11 === 0;
  const lista = (l, f) => l.map(x => '\n- ' + f(x)).join('');
  async function falaIsbn(c) {
    if (!isbnOk(c)) return { texto: 'Esse ISBN não é válido: o dígito de verificação não bate.', certeza: 1, origem: 'propria' };
    const o = await varias({ a: async () => { const j = await pega(BA + 'isbn/v1/' + c, { motivo: 'livro' }); return { t: j.title, au: j.authors, ed: j.publisher, ano: j.year, pg: j.page_count, s: j.synopsis }; }, b: async () => { const j = (await pega('https://openlibrary.org/api/books.json?bibkeys=ISBN:' + c + '&format=json&jscmd=data', { motivo: 'livro' }))['ISBN:' + c]; return j ? { t: j.title, au: (j.authors || []).map(x => x.name), ed: ((j.publishers || [])[0] || {}).name, ano: j.publish_date, pg: j.number_of_pages, url: j.url } : null; } }), x = o.a && o.a.t ? o.a : o.b; if (!x || !x.t) return naoAchei('esse livro', c);
    return { texto: '**' + limpa(x.t, 150) + '**\n- Autoria: ' + (limpa((x.au || []).join(', '), 200) || 'não informada') + (x.ed ? '\n- Editora: ' + limpa(x.ed, 80) : '') + (x.ano ? '\n- Ano: ' + limpa(x.ano, 30) : '') + (x.pg ? '\n- Páginas: ' + limpa(x.pg, 8) : '') + (x.s ? '\n\n' + limpa(x.s, 400) : '') + '\n\n' + consultado(), fala: limpa(x.t, 100) + ', de ' + limpa((x.au || [])[0] || 'autoria não informada', 60), hud: hud(limpa(x.t, 40)), fontes: [o.a && fonte('BrasilAPI: ISBN', BD + 'ISBN'), o.b && fonte('Open Library', o.b.url || 'https://openlibrary.org/isbn/' + c)].filter(Boolean), certeza: .92 };
  }
  async function falaLivros(q, autor) {
    const j = await pega('https://openlibrary.org/search.json?' + (autor ? 'author=' : 'q=') + enc(q) + '&limit=8&fields=key,title,author_name,first_publish_year,edition_count' + (autor ? '&sort=editions' : ''), { motivo: 'livros', ms: 10000 }), l = (j.docs || []).filter(d => d.title && /^\/works\/OL\w+$/.test(d.key || '')).slice(0, 6); if (!l.length) return naoAchei('livro com isso', 'livro ' + q);
    return { texto: '**Livros' + (autor ? ' de ' : ': ') + limpa(q, 80) + '**' + lista(l, d => limpa(d.title, 120) + (autor ? '' : ', de ' + (limpa((d.author_name || []).slice(0, 2).join(' e '), 90) || 'autoria não informada')) + (d.first_publish_year ? ' (' + limpa(d.first_publish_year, 6) + ')' : '')) + '\n\nO ano é da primeira edição cadastrada. ' + consultado(), fala: l.slice(0, 3).map(d => limpa(d.title, 80)).join('; '), hud: hud(limpa(l[0].title, 40)), fontes: l.map(d => fonte('Open Library: ' + d.title, 'https://openlibrary.org' + d.key)), certeza: .82 };
  }
  async function falaCiencia(q) {
    const j = await pega('https://api.crossref.org/works?query=' + enc(q) + '&rows=6&select=title,author,issued,DOI,container-title,type', { motivo: 'artigos científicos', ms: 11000 }), l = ((j.message || {}).items || []).filter(x => x.title && x.title[0] && /^10\.\d+\//.test(x.DOI || '')).slice(0, 5); if (!l.length) return naoAchei('artigo sobre **' + limpa(q, 80) + '**', q);
    return { texto: '**Artigos sobre ' + limpa(q, 80) + '**' + lista(l, x => { const a = x.author || []; return limpa(x.title[0], 200) + ' (' + [limpa((a[0] || {}).family, 40) + (a.length > 1 ? ' e outros' : ''), limpa((((x.issued || {})['date-parts'] || [])[0] || [])[0], 6), limpa((x['container-title'] || [])[0], 80)].filter(Boolean).join(', ') + ')'; }) + '\n\nSão os que mais combinam com as palavras, não os melhores. Não li o texto deles.', fala: 'Achei artigos. O primeiro: ' + limpa(l[0].title[0], 150), hud: hud(limpa(l[0].title[0], 40)), fontes: l.map(x => fonte(x.title[0], 'https://doi.org/' + x.DOI)), certeza: .8, links: [{ rotulo: 'Google Acadêmico', nome: 'o Google Acadêmico', url: 'https://scholar.google.com/scholar?hl=pt-BR&q=' + enc(q) }, { rotulo: 'arXiv', nome: 'o arXiv', url: 'https://arxiv.org/search/?searchtype=all&query=' + enc(q) }] };
  }
  async function falaStack(q) {
    const de = s => pega('https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&pagesize=5&q=' + enc(q) + '&site=' + s, { motivo: 'dúvida de programação' }), o = await varias({ pt: () => de('pt.stackoverflow'), en: () => de('stackoverflow') }, 9000), l = [...((o.pt || {}).items || []).slice(0, 3), ...((o.en || {}).items || [])].filter(x => x.title && linkOk(x.link)).slice(0, 6); if (!l.length) return naoAchei('pergunta parecida no Stack Overflow', 'stackoverflow ' + q);
    return { texto: '**No Stack Overflow**' + lista(l, x => limpa(x.title, 180) + ' (' + (x.is_answered ? 'com resposta aceita ou votada' : 'sem resposta boa') + ', ' + ptn(x.score || 0) + ' votos, ' + dia(x.creation_date * 1000) + ')') + '\n\nToque na fonte para ler. Resposta antiga pode não valer mais.', fala: 'Achei ' + l.length + ' perguntas parecidas. A primeira: ' + limpa(l[0].title, 120), fontes: l.map(x => fonte(x.title, x.link)), certeza: .8 };
  }
  async function falaGit(q, repo) {
    const lic = x => limpa((x.license || {}).spdx_id, 30) || 'não informada'; if (repo) { const j = await some(pega('https://api.github.com/repos/' + repo, { motivo: 'projeto no GitHub' }), 404); if (!j) return naoAchei('esse repositório público'); return { texto: '**' + limpa(j.full_name, 100) + '**: ' + (limpa(j.description, 300) || 'sem descrição') + '\n- Linguagem: ' + (limpa(j.language, 30) || 'não informada') + '\n- Estrelas: ' + ptn(j.stargazers_count) + '\n- Licença: ' + lic(j) + '\n- Última mudança: ' + isoDia(j.pushed_at) + '\n\n' + consultado(), fala: limpa(j.description || j.full_name, 160), fontes: [fonte('GitHub: ' + j.full_name, j.html_url)], certeza: .93 }; }
    const l = ((await pega('https://api.github.com/search/repositories?per_page=5&q=' + enc(q), { motivo: 'projetos no GitHub' })).items || []).slice(0, 5); if (!l.length) return naoAchei('projeto no GitHub sobre **' + limpa(q, 80) + '**', 'github ' + q); return { texto: '**Projetos no GitHub: ' + limpa(q, 80) + '**' + lista(l, x => limpa(x.full_name, 90) + ': ' + (limpa(x.description, 140) || 'sem descrição') + ' (' + ptn(x.stargazers_count) + ' estrelas, licença ' + lic(x) + ')') + '\n\n' + consultado(), fala: 'O primeiro é ' + limpa(l[0].name, 60), fontes: l.map(x => fonte(x.full_name, x.html_url)), certeza: .85 };
  }
  async function falaNpm(n) { const j = await some(pega('https://registry.npmjs.org/' + n.toLowerCase().split('/').map(enc).join('/').replace('%40', '@') + '/latest', { motivo: 'pacote npm' }), 404); if (!j) return naoAchei('o pacote **' + limpa(n, 60) + '** no npm'); return { texto: '**' + limpa(j.name, 80) + '** versão ' + limpa(j.version, 30) + ': ' + (limpa(j.description, 300) || 'sem descrição') + '\n- Licença: ' + (limpa(typeof j.license === 'string' ? j.license : (j.license || {}).type, 40) || 'não informada') + (j.deprecated ? '\n- Descontinuado: ' + limpa(j.deprecated, 200) : '') + '\n\n' + consultado(), fala: limpa(j.name, 60) + ', versão ' + limpa(j.version, 20), fontes: [fonte('npm: ' + j.name, 'https://www.npmjs.com/package/' + j.name)], certeza: .95 }; }
  async function falaMusica(q, artista) {
    const lu = q.replace(/["\\]/g, ' ').trim(), M = 'https://musicbrainz.org/ws/2/', mot = { motivo: 'música' }, id = x => /^[\w-]{36}$/.test(x);
    if (artista) {
      const a = ((await pega(M + 'artist?fmt=json&limit=3&query=' + enc('artist:"' + lu + '"'), mot)).artists || [])[0]; if (!a || a.score < 80 || !id(a.id)) return naoAchei('esse artista', q); const g = ((await pega(M + 'release-group?fmt=json&limit=100&type=album&artist=' + a.id, mot))['release-groups'] || []).filter(x => !(x['secondary-types'] || []).length && x['first-release-date']).sort((x, y) => x['first-release-date'] < y['first-release-date'] ? -1 : 1); if (!g.length) return naoAchei('discos de **' + limpa(a.name, 80) + '**', q);
      return { texto: '**Álbuns de ' + limpa(a.name, 80) + '**' + lista(g.slice(0, 15), x => limpa(x['first-release-date'], 40).slice(0, 4) + ': ' + limpa(x.title, 100)) + (g.length > 15 ? '\n- e mais ' + (g.length - 15) : '') + '\n\n' + consultado(), fala: g.length + ' álbuns. O mais novo da lista é ' + limpa(g[g.length - 1].title, 80), fontes: [fonte('MusicBrainz: ' + a.name, 'https://musicbrainz.org/artist/' + a.id)], certeza: .85 }; }
    const v = []; for (const r of ((await pega(M + 'recording?fmt=json&limit=15&query=' + enc('recording:"' + lu + '"'), mot)).recordings || []).filter(r => r.score >= 85)) { const a = limpa((r['artist-credit'] || []).map(c => c.name + (c.joinphrase || '')).join(''), 90); if (a && !v.some(x => norm(x.a) === norm(a))) v.push({ a, t: limpa(r.title, 90), d: String(r['first-release-date'] || '').slice(0, 4).replace(/\D/g, ''), id: r.id }); } if (!v.length) return naoAchei('essa música', 'quem canta ' + q);
    return { texto: 'Gravações com o nome **' + limpa(q, 80) + '**:' + lista(v.slice(0, 5), x => x.a + (x.d ? ' (' + x.d + ')' : '')) + '\n\nMúsicas diferentes podem ter o mesmo nome. ' + consultado(), fala: 'Tem gravação de ' + v.slice(0, 3).map(x => x.a).join(', '), hud: hud(v[0].a), fontes: v.slice(0, 5).filter(x => id(x.id)).map(x => fonte('MusicBrainz: ' + x.t + ', ' + x.a, 'https://musicbrainz.org/recording/' + x.id)), certeza: .7, links: [{ rotulo: 'Ouvir no YouTube', nome: 'o YouTube', url: 'https://www.youtube.com/results?search_query=' + enc(q) }] };
  }
  async function produto(c) {      // -> { codigo, nome, marca, kcal, acucar, sal, alergenicos, ... } ou null
    const j = await some(pega('https://world.openfoodfacts.org/api/v2/product/' + c + '.json?fields=product_name,product_name_pt,generic_name_pt,brands,quantity,nutriscore_grade,nova_group,allergens_tags,ingredients_text_pt,nutriments,last_modified_t', { motivo: 'produto', ms: 10000 }), 404); if (!j || +j.status !== 1 || !j.product) return null; const p = j.product, n = p.nutriments || {}, q = x => x != null && isFinite(+x) ? +x : null;
    return { codigo: c, nome: limpa(p.product_name_pt || p.product_name || p.generic_name_pt, 120), marca: limpa(p.brands, 80), quantidade: limpa(p.quantity, 40), nutri: /^[a-e]$/.test(p.nutriscore_grade || '') ? p.nutriscore_grade.toUpperCase() : '', nova: +p.nova_group || 0, alergenicos: (p.allergens_tags || []).map(a => { a = limpa(String(a).replace(/^\w\w:/, ''), 30); return ALERG[a] || a; }), ingredientes: limpa(p.ingredients_text_pt, 400), kcal: q(n['energy-kcal_100g']), acucar: q(n.sugars_100g), sal: q(n.salt_100g), atualizado: (p.last_modified_t || 0) * 1000, url: 'https://br.openfoodfacts.org/produto/' + c }; }
  const ALERG = { milk: 'leite', gluten: 'glúten', eggs: 'ovos', nuts: 'castanhas', peanuts: 'amendoim', soybeans: 'soja', fish: 'peixe', crustaceans: 'crustáceos', celery: 'aipo', mustard: 'mostarda', 'sesame-seeds': 'gergelim', 'sulphur-dioxide-and-sulphites': 'sulfitos', lupin: 'tremoço', molluscs: 'moluscos' };
  async function falaProduto(c) {
    if (!eanOk(c)) return { texto: 'Esse código de barras não é válido: o último dígito não bate. Confira os números.', certeza: 1, origem: 'propria' }; if (/^97[89]/.test(c)) return falaIsbn(c); const p = await produto(c); if (!p || !p.nome) return { ...naoAchei('', c), texto: 'O código **' + c + '** não está no Open Food Facts, que tem mais comida e bebida. Você pode procurar o número no Google.' };
    return { texto: '**' + p.nome + '**' + (p.marca ? ', ' + p.marca : '') + (p.quantidade ? ' (' + p.quantidade + ')' : '') + (p.kcal != null ? '\n- Energia: ' + ptn(p.kcal, 0) + ' kcal em 100 g ou ml' : '') + (p.acucar != null ? '\n- Açúcares: ' + ptn(p.acucar, 1) + ' g' : '') + (p.sal != null ? '\n- Sal: ' + ptn(p.sal) + ' g' : '') + (p.nutri ? '\n- Nutri-Score: ' + p.nutri : '') + (p.nova ? '\n- Processamento (NOVA): ' + p.nova + ' de 4' : '') + '\n- Alergênicos cadastrados: ' + (p.alergenicos.join(', ') || 'nenhum (pode ser só falta de cadastro)') + (p.ingredientes ? '\n- Ingredientes: ' + p.ingredientes : '') + '\n\nCadastro feito por voluntários' + (p.atualizado ? ', atualizado em ' + dia(p.atualizado) : '') + '. Se você tem alergia, vale o rótulo da embalagem.', fala: p.nome + (p.marca ? ', da ' + p.marca : '') + (p.kcal != null ? ', ' + ptn(p.kcal, 0) + ' calorias em cem gramas' : '') + '. Se tiver alergia, confira o rótulo.', hud: hud(p.nome, p.kcal != null ? ptn(p.kcal, 0) + ' KCAL' : ''), fontes: [fonte('Open Food Facts: ' + p.nome, p.url)], certeza: .85 };
  }
  const PAIS = { brasil: 'brazil', japao: 'japan', turquia: 'turkey|turkiye', mexico: 'mexico', italia: 'italy', grecia: 'greece', 'nova zelandia': 'new zealand', filipinas: 'philippines', 'estados unidos': 'alaska|california|ca|nevada|hawaii|texas|oklahoma', ira: 'iran' };
  async function falaTremor(onde) {
    const j = await pega('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/' + (onde ? '2.5_week' : '4.5_day') + '.geojson', { motivo: 'terremotos', ms: 10000 }), k = norm(onde || ''), rg = k && new RegExp('\\b(' + (PAIS[k] || k.replace(/[^a-z ]/g, '')) + ')\\b'), l = (j.features || []).map(f => f.properties || {}).filter(p => p.mag != null && (!rg || rg.test(norm(p.place || '')))).sort((a, b) => b.mag - a.mag), on = limpa(onde, 40);
    return { texto: l.length ? '**Terremotos ' + (onde ? 'nos últimos 7 dias (' + on + ')' : 'de magnitude 4,5 ou mais nas últimas 24 horas') + '**: ' + l.length + lista(l.slice(0, 5), p => 'Magnitude ' + ptn(p.mag, 1) + ': ' + limpa(p.place, 100) + ', ' + diaHora(p.time)) + '\n\nMagnitude recente pode ser revisada. O nome do lugar vem em inglês.' : 'O serviço geológico dos EUA não registra terremoto ' + (onde ? 'de magnitude 2,5 ou mais nos últimos 7 dias (' + on + ')' : 'forte nas últimas 24 horas') + '. Tremor pequeno pode não aparecer.', fala: l.length ? 'O mais forte teve magnitude ' + ptn(l[0].mag, 1) + ', em ' + limpa(l[0].place, 80) : 'Nenhum terremoto registrado.', hud: hud(l.length ? 'MAG ' + ptn(l[0].mag, 1) : 'NENHUM TREMOR'), fontes: [fonte('USGS: terremotos', 'https://earthquake.usgs.gov/earthquakes/map/'), ...l.slice(0, 4).filter(p => /^https:\/\/earthquake\.usgs\.gov\//.test(p.url || '')).map(p => fonte(p.place, p.url))], certeza: .92 };
  }
  async function falaIss() { const j = await pega('https://api.wheretheiss.at/v1/satellites/25544', { motivo: 'estação espacial' }), a = +j.latitude, b = +j.longitude; if (!isFinite(a) || !isFinite(b)) return null; const p = ptn(Math.abs(a), 1) + '° ' + (a < 0 ? 'sul' : 'norte') + ', ' + ptn(Math.abs(b), 1) + '° ' + (b < 0 ? 'oeste' : 'leste'); return { texto: 'A Estação Espacial está sobre **' + p + '**, a ' + ptn(j.altitude, 0) + ' km de altura e ' + ptn(j.velocity, 0) + ' km/h, ' + (j.visibility === 'daylight' ? 'no lado de dia' : 'na sombra da Terra') + '.\n\nPosição de ' + diaHora(j.timestamp * 1000) + '; ela dá uma volta na Terra em cerca de 90 minutos.', fala: 'A estação espacial está sobre ' + p, hud: hud('ISS', ptn(a, 1), ptn(b, 1)), fontes: [fonte('Where the ISS at?', 'https://wheretheiss.at')], certeza: .93, links: [{ rotulo: 'Ver no mapa', nome: 'o mapa', url: 'https://www.openstreetmap.org/?mlat=' + a + '&mlon=' + b + '#map=4/' + a + '/' + b }] }; }
  async function falaDia(d, m) {
    const t = d + ' de ' + MES[m], p = pags(await pega(WP + 'prop=extracts&explaintext=1&titles=' + enc((d === 1 ? '1.º' : d) + ' de ' + MES[m]), { motivo: 'efemérides' }))[0], ev = []; let on = false;
    for (const l0 of String(p && p.extract || '').split('\n')) { const l = l0.trim(), h = /^=+\s*(.*?)\s*=+$/.exec(l); if (h) { if (/^(eventos|acontecimentos)/.test(norm(h[1]))) on = true; else if (/^==[^=]/.test(l)) on = false; continue; } const x = on && /^(\d{2,4})\s*[—–-]\s*(.{15,})/.exec(l); if (x) ev.push({ a: +x[1], t: limpa(x[2], 220) }); } if (!ev.length) return naoAchei('os fatos de ' + t, 'fatos históricos ' + t);
    const br = ev.filter(e => /\b(brasil|rio de janeiro|são paulo|dom pedro|bahia)/i.test(e.t)), r = [...new Set([...br.slice(-2), ...ev.slice(-3), ev[Math.floor(ev.length / 2)]])].sort((a, b) => a.a - b.a).slice(0, 5); return { texto: '**' + t + ' na história**' + lista(r, e => e.a + ': ' + e.t) + '\n\n' + consultado(), fala: r.slice(-2).map(e => 'Em ' + e.a + ', ' + e.t).join(' '), hud: hud(String(r[r.length - 1].a), r[r.length - 1].t), fontes: [fonte('Wikipédia: ' + p.title, 'https://pt.wikipedia.org/wiki/' + enc(p.title.replace(/ /g, '_')))], certeza: .85 };
  }

  /* ---------- outros sites: só monta o link; quem abre é a pessoa ---------- */
  const hifen = q => enc(norm(q).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  const SITES = [
    ['ytmusic', 'youtube music', 'o YouTube Music', 'https://music.youtube.com/search?q='], ['youtube', 'youtube|you tube|iutube', 'o YouTube', 'https://www.youtube.com/results?search_query='], ['gimagens', 'google imagens|imagens do google', 'o Google Imagens', 'https://www.google.com/search?tbm=isch&q='], ['gnoticias', 'google noticias|google news', 'o Google Notícias', 'https://news.google.com/search?hl=pt-BR&gl=BR&ceid=BR:pt-419&q='], ['gacad', 'google academico|google scholar', 'o Google Acadêmico', 'https://scholar.google.com/scholar?hl=pt-BR&q='], ['gtrad', 'google tradutor|google translate', 'o Google Tradutor', 'https://translate.google.com/?sl=auto&tl=pt&op=translate&text='], ['maps', 'google maps|maps|mapa do google', 'o Google Maps', 'https://www.google.com/maps/search/?api=1&query='], ['play', 'play store|google play|loja de aplicativos', 'a Play Store', 'https://play.google.com/store/search?c=apps&hl=pt_BR&q='], ['gshop', 'google shopping', 'o Google Shopping', 'https://www.google.com/search?tbm=shop&q='], ['google', 'google', 'o Google', 'https://www.google.com/search?q='],
    ['ml', 'mercado ?livre', 'o Mercado Livre', q => 'https://lista.mercadolivre.com.br/' + hifen(q)], ['amazon', 'amazon', 'a Amazon', 'https://www.amazon.com.br/s?k='], ['shopee', 'shopee|xopi', 'a Shopee', 'https://shopee.com.br/search?keyword='], ['ali', 'ali ?express', 'o AliExpress', 'https://pt.aliexpress.com/wholesale?SearchText='], ['magalu', 'magalu|magazine luiza', 'o Magalu', q => 'https://www.magazineluiza.com.br/busca/' + enc(q) + '/'], ['kabum', 'kabum', 'o KaBuM!', q => 'https://www.kabum.com.br/busca/' + hifen(q)], ['olx', 'olx', 'a OLX', 'https://www.olx.com.br/brasil?q='], ['buscape', 'buscape', 'o Buscapé', 'https://www.buscape.com.br/search?q='],
    ['spotify', 'spotify|espotifai', 'o Spotify', q => 'https://open.spotify.com/search/' + enc(q)], ['deezer', 'deezer', 'o Deezer', q => 'https://www.deezer.com/search/' + enc(q)], ['letras', 'letras|vagalume', 'o Letras', 'https://www.letras.mus.br/?q='], ['netflix', 'netflix', 'a Netflix', 'https://www.netflix.com/search?q='], ['imdb', 'imdb', 'o IMDb', 'https://www.imdb.com/find/?q='], ['twitch', 'twitch', 'a Twitch', 'https://www.twitch.tv/search?term='], ['steam', 'steam', 'a Steam', 'https://store.steampowered.com/search/?l=brazilian&term='], ['roblox', 'roblox', 'o Roblox', 'https://www.roblox.com/discover/?Keyword='],
    ['tiktok', 'tik ?tok', 'o TikTok', 'https://www.tiktok.com/search?q='], ['insta', 'instagram|insta', 'o Instagram', 'https://www.instagram.com/explore/search/keyword/?q='], ['x', 'twitter', 'o X', 'https://x.com/search?q='], ['face', 'facebook', 'o Facebook', 'https://www.facebook.com/search/top?q='], ['pint', 'pinterest', 'o Pinterest', 'https://br.pinterest.com/search/pins/?q='], ['reddit', 'reddit', 'o Reddit', 'https://www.reddit.com/search/?q='], ['linkedin', 'linkedin', 'o LinkedIn', 'https://www.linkedin.com/search/results/all/?keywords='],
    ['github', 'git ?hub', 'o GitHub', 'https://github.com/search?type=repositories&q='], ['so', 'stack ?overflow', 'o Stack Overflow', 'https://pt.stackoverflow.com/search?q='], ['thing', 'thingiverse', 'o Thingiverse', 'https://www.thingiverse.com/search?q='], ['printables', 'printables', 'o Printables', 'https://www.printables.com/search/models?q='], ['wiki', 'wikipedia', 'a Wikipédia', 'https://pt.wikipedia.org/w/index.php?search='], ['duck', 'duck ?duck ?go', 'o DuckDuckGo', 'https://duckduckgo.com/?q='], ['bing', 'bing', 'o Bing', 'https://www.bing.com/search?q='], ['osm', 'open ?street ?map', 'o OpenStreetMap', 'https://www.openstreetmap.org/search?query='],
  ];
  const NS = SITES.map(s => '(?:' + s[1] + ')').join('|'), acha = n => SITES.find(s => new RegExp('^(?:' + s[1] + ')$').test(norm(n || '').trim()));
  const linkSite = (id, q) => { const s = SITES.find(x => x[0] === id) || acha(id); if (!s) return null; const u = typeof s[3] === 'function' ? s[3](q || '') : s[3] + enc(q || ''); return { nome: s[2], url: q ? u : new URL(u).origin + '/' }; };
  const VER = '(?:procur|pesquis|busc|encontr|coloc|mostr|assist|escut)\\w*|ouv(?:e|ir|i)|ach[ae]r?|toc(?:a|ar|que)|bota|ve|ver|veja|joga', LIG = '(?:(?:por|pelo|pela|sobre)\\s+)?';
  const SITE1 = new RegExp('^(?:abr[ea]|abrir|entr[ae]|entrar|vai|va|acess[ae]|acessar)\\s+(?:la\\s+)?(?:o |a |no |na |em |pro |pra |para o )?(?:site |app |aplicativo )?(?:d[oa] |o )?(' + NS + ')(?:\\s*,?\\s*(?:(?:e |pra |para )\\s*)?(?:me )?(?:' + VER + ')\\s+' + LIG + '(.+))?$');
  const SITE2 = new RegExp('^(?:' + VER + '|quero (?:ver|ouvir|assistir|escutar|procurar))\\s+(?:me )?' + LIG + '(.+?)\\s+(?:no|na|pelo|pela|em)\\s+(' + NS + ')$'), SITE3 = new RegExp('^(?:' + VER + ')\\s+(?:la )?(?:no|na|em)\\s+(' + NS + ')\\s+' + LIG + '(.+)$');
  const PRECO = /^(?:(?:procur\w*|pesquis\w*|busc\w*|ve|veja|ver|acha|mostra|compar\w*|qual|quais)\s+)(?:(?:e|o|os|a|pra mim|me)\s+)*(?:(?:menor|melhor)\s+)?precos?\s+(?:d[aeo]s?|para|pra)\s+(?:um |uma |o |a )?(.+)$|^(?:quanto (?:custa|esta custando|ta custando)|onde (?:compro|comprar|vende|eu compro)|quero comprar)\s+(?:um |uma |o |a |os |as )?(.+)$/;
  const semArt = s => s.replace(/^[oa] /, '');
  function falaSite(s, q) {
    q = limpa(q, 200); const l = linkSite(s[0], q), n = semArt(l.nome);
    return { texto: q ? 'Deixei a busca por **' + q + '** pronta em ' + n + '. Toque no botão para abrir; eu não vejo o que aparece lá.' : 'Toque no botão para abrir ' + l.nome + '.', fala: q ? 'A busca por ' + q + ' está pronta. Toque para abrir.' : 'Toque para abrir ' + l.nome + '.', hud: hud('TOQUE NO', 'CELULAR'), links: [{ rotulo: 'Abrir ' + n + (q ? ': ' + limpa(q, 40) : ''), ...l }], fontes: [fonte(n + (q ? ': ' + q : ''), l.url)], origem: 'navegador', certeza: .95 };
  }
  function falaPreco(q) { q = limpa(q, 150); const L = ['gshop', 'ml', 'amazon', 'buscape'].map(id => linkSite(id, q)); return { texto: 'Não consigo ler preço de loja daqui: as lojas não deixam outro site consultar. Deixei a busca por **' + q + '** pronta. Toque para abrir e comparar.', fala: 'Não consigo ver preços daqui, mas deixei a busca pronta. Toque para abrir.', hud: hud('TOQUE NO', 'CELULAR'), links: L.map(l => ({ rotulo: semArt(l.nome), ...l })), fontes: L.map(l => fonte(semArt(l.nome) + ': ' + q, l.url)), origem: 'navegador', certeza: .9 }; }

  /* ---------- ler página por endereço ---------- */
  const URLRX = /\bhttps?:\/\/[^\s<>"'“”]+|\b(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|gov|edu|br|io|dev|app|info|me|tv|pt|wiki)(?:\/[^\s<>"'“”]*)?(?![\w@.])/i;
  function endereco(t) {      // -> null (não é), { ruim } (rede interna) ou { u: URL }
    const m = URLRX.exec(t); if (!m || t[m.index - 1] === '@') return null; const s = m[0].replace(/[.,;:!?)]+$/, ''); try {
      const u = new URL(/^https?:/i.test(s) ? s : 'https://' + s), h = u.hostname; u.protocol = 'https:'; u.hash = ''; return u.username || u.password || u.port || !h.includes('.') || /^(localhost|.*\.(?:local|internal|lan|home)|\[.*\]|[\d.]+)$/i.test(h) ? { ruim: h } : { u }; } catch (e) { return null; } }
  const TIRA = 'script,style,noscript,template,nav,footer,aside,form,button,select,svg,iframe,[hidden],[aria-hidden="true"]';
  function extrai(html) {      // HTML só como texto: DOMParser não roda script nem baixa imagem
    html = String(html).slice(0, 2500000); const meta = k => { const m = new RegExp('<meta[^>]+(?:property|name)=["\']' + k + '["\'][^>]*>', 'i').exec(html); return m ? limpa((/content=(["'])([\s\S]*?)\1/i.exec(m[0]) || [])[2], 400) : ''; }; let ps = [];
    if (typeof DOMParser !== 'undefined') {
      const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll(TIRA).forEach(e => e.remove()); const conta = e => [...e.querySelectorAll('p')].reduce((s, p) => s + p.textContent.trim().length, 0), r = [...d.querySelectorAll('article,main,[role="main"]')].sort((a, b) => conta(b) - conta(a))[0], b = r && conta(r) > 200 ? r : d.body;
      if (b) { ps = [...b.querySelectorAll('h1,h2,h3,p,li,blockquote,pre')].filter(e => !(e.tagName === 'P' && e.closest('li,blockquote'))).map(e => limpa(e.textContent, 3000)); if (ps.join('').length < 200) ps = b.textContent.split(/\n+/).map(x => limpa(x, 3000)); }
    } else ps = html.replace(/<(script|style|noscript|nav|footer|aside|form|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').split(/<\/(?:p|li|h\d|div|blockquote|pre)>|<br\s*\/?>/i).map(x => limpa(x, 3000));
    return { titulo: meta('og:title') || limpa((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1], 200), data: isoDia(meta('article:published_time') || meta('date') || (/<time[^>]+datetime=["']([^"']{8,40})["']/i.exec(html) || [])[1]), descricao: meta('og:description') || meta('description'), texto: ps.filter((x, i, l) => x.length > 25 && l.indexOf(x) === i).join('\n').slice(0, 200000) };
  }
  async function le(url) {      // -> { url, titulo, data, descricao, texto }
    const e = url instanceof URL ? { u: url } : endereco(String(url)); if (!e || e.ruim) throw new Error('endereço inválido'); const u = e.u, wk = /^([a-z-]+)\.(?:m\.)?(wikipedia|wiktionary|wikibooks|wikisource|wikivoyage)\.org$/.exec(u.hostname), pw = wk && /^\/wiki\/(.+)$/.exec(u.pathname), gh = u.hostname === 'github.com' && /^\/([\w.-]+)\/([\w.-]+)(?:\/blob\/(.+))?\/?$/.exec(u.pathname);
    if (pw) { let t; try { t = decodeURIComponent(pw[1]); } catch (x) { t = pw[1]; } const p = pags(await pega('https://' + wk[1] + '.' + wk[2] + '.org/w/api.php?format=json&formatversion=2&origin=*&redirects=1&action=query&prop=extracts%7Crevisions&rvprop=timestamp&explaintext=1&titles=' + enc(t), { motivo: 'ler a página', ms: 10000 }))[0]; if (!p || p.missing || !p.extract) throw Object.assign(new Error('não existe'), { status: 404 }); return { url: u.href, titulo: limpa(p.title, 200), data: isoDia(((p.revisions || [])[0] || {}).timestamp), descricao: '', texto: arruma(p.extract).slice(0, 200000) }; }
    const r = await pega(gh ? 'https://raw.githubusercontent.com/' + gh[1] + '/' + gh[2] + '/' + (gh[3] || 'HEAD/README.md') : u.href, { motivo: 'ler a página ' + u.hostname, modo: 'resposta', ms: 12000 }), ct = (r.headers.get('content-type') || '').toLowerCase(); if (+r.headers.get('content-length') > 6e6) throw Object.assign(new Error('grande'), { grande: true }); if (ct && !/text\/|json|xml/.test(ct)) throw Object.assign(new Error('tipo'), { tipo: ct.split(';')[0] });
    const t = await prazo(r.text(), 12000); return /html|xml/.test(ct) || /^\s*<(?:!doctype|html)/i.test(t) ? { url: u.href, ...extrai(t) } : { url: u.href, titulo: limpa(u.pathname.split('/').pop() || u.hostname, 120), data: '', descricao: '', texto: (gh || /markdown/.test(ct) ? t.replace(/```[\s\S]*?```/g, '\n').replace(/\[?!\[[^\]]*\]\([^)]*\)(?:\]\([^)]*\))?/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*(?:[+$>#]+|-)\s*/gm, '') : t).slice(0, 200000).split(/\n+/).map(x => limpa(x, 3000)).filter(Boolean).join('\n') };
  }
  function resume(t, n = 4) {      // frases mais centrais, na ordem do texto, sem repetir assunto
    const f = frases(t).filter(x => x.length > 40 && x.length < 420).slice(0, 400), df = {}; if (f.length <= n) return f; const T = f.map(x => [...new Set(termos(x).filter(w => w.length > 3).map(raiz))]); for (const s of T) for (const w of s) df[w] = (df[w] || 0) + 1;
    const o = []; for (const x of T.map((s, i) => ({ i, s: s.reduce((a, w) => a + (df[w] > 1 ? Math.log(df[w]) : 0), 0) / Math.sqrt(s.length + 4) + (i === 0 ? 1.2 : i < 4 ? .4 : 0) })).sort((a, b) => b.s - a.s)) { if (o.some(y => cobre(termos(f[x.i]), termos(f[y])) > .6)) continue; o.push(x.i); if (o.length >= n) break; } return o.sort((a, b) => a - b).map(i => f[i]); }
  async function falaPagina(u, perg) {
    const host = u.hostname.replace(/^www\./, ''), base = { links: [{ rotulo: 'Abrir a página', nome: host, url: u.href }], fontes: [fonte(host, u.href)] }; let p; try { p = await le(u); } catch (e) {
      if (e.recusado || e.limite) throw e; const H = '**' + host + '**';
      return { ...base, texto: e.status === 404 ? 'O site ' + H + ' respondeu que essa página não existe.' : e.status ? 'O site ' + H + ' recusou o pedido (código ' + e.status + ').' : e.tipo ? 'Esse endereço é um arquivo (' + limpa(e.tipo, 40) + '), não uma página de texto. Baixe e me mande o arquivo que eu leio.' : e.grande ? 'Essa página é grande demais para eu ler no celular.' : e.demora ? 'O site ' + H + ' demorou demais para responder.' : 'Não consegui ler ' + H + '. Quase sempre é porque o site não autoriza outra página a ler o conteúdo dele (regra do navegador chamada CORS); também pode estar fora do ar. Abra a página, copie o texto e cole aqui, ou salve em PDF e me mande.', fala: 'Não consegui ler essa página.', certeza: .95, naoSei: true }; }
    const cab = '**' + (p.titulo || host) + '** (' + host + (p.data ? ', ' + p.data : ', sem data na página') + ')', av = suspeito(p.texto + ' ' + p.descricao) ? AVISO : ''; if (!p.texto && !p.descricao) return { ...base, texto: cab + '\n\nA página abriu, mas quase não tem texto: ela monta o conteúdo com programas que eu não executo.', certeza: .9, naoSei: true };
    if (perg) { const t = trechos(p.texto, perg, p.titulo, '').slice(0, 2); return { ...base, texto: cab + '\n\n' + (t.length ? t.map(x => '“' + limpa(x.f, 400) + '”').join('\n\n') : 'Não achei nessa página um trecho que responda isso.') + av, fala: t.length ? limpa(t[0].f, 260) : 'Não achei isso na página.', certeza: .8, naoSei: !t.length }; }
    const r = resume(p.texto).map(x => limpa(x, 380)); return { ...base, texto: cab + '\n\n' + (r.length ? 'Frases principais, copiadas da página:' + lista(r, x => x) : limpa(p.descricao || p.texto, 500)) + '\n\nA página tem cerca de ' + ptn(p.texto.split(/\s+/).length, 0) + ' palavras.' + av, fala: limpa((p.titulo ? p.titulo + '. ' : '') + (r[0] || p.descricao), 300), hud: hud(p.titulo || host), certeza: .8 };
  }

  /* ---------- habilidades ---------- */
  const PRIVADO = { texto: 'A pergunta parece ter um dado pessoal (CPF, e-mail, telefone ou senha). Não mandei para a internet. Tire esse dado e pergunte de novo.', certeza: 1, origem: 'propria', naoSei: true };
  const H = (id, nome, exemplos, entende, faz, prioridade = 0) => V.registra({ id: 'web_' + id, nome, exemplos, prioridade,
    entende(p, ctx) { if (!p.norm || p.norm.length > 600) return null; const q = corta(p); if (!q.n || alheio(q.n)) return null; const d = entende(q, ctx || {}, p); return d && d.livre && DADO_PESSOAL.test(q.n) ? { certeza: d.certeza, privado: true } : d; },
    async faz(p, d, ctx) { return fecha(d.privado ? PRIVADO : await faz(d, ctx || {})); } });

  H('pagina', 'Ler página da internet', ['resume a página https://pt.wikipedia.org/wiki/Brasil'], (q, ctx, p) => {
    const e = endereco(q.o); if (!e || p.anexos && p.anexos.length) return null; const resto = q.n.replace(norm(URLRX.exec(q.o)[0]), ' ').replace(/\s+/g, ' ').trim(), abrir = /^(abr[ea]|abrir|entra|acess[ae])\b/.test(resto) && !/\b(le|leia|resum\w+)\b/.test(resto);
    if (resto && !abrir && !/\b(le|ler|leia|resum\w+|o que (?:tem|diz|fala|ha)|pagina|site|link|artigo|materia|noticia|sobre|explica|analis\w+|ve|veja|olha)\b/.test(resto)) return null; const m = casa(/\b(?:sobre|a respeito d[aeo]|quanto a)\s+(?:o |a |os |as )?(.+)$/, q); return { certeza: .95, e, abrir, perg: m && !URLRX.test(m[1]) ? m[1] : '' };
  }, (d, ctx) => { if (d.e.ruim) return { texto: 'Esse endereço é de uma rede interna ou não é um site comum. Por segurança, não abro.', certeza: 1, origem: 'propria' }; const u = d.e.u, h = limpa(u.hostname, 80); return d.abrir ? { texto: 'Toque no botão para abrir **' + h + '**. Confira se o endereço é mesmo o que você quer.', fala: 'Toque para abrir.', links: [{ rotulo: 'Abrir ' + h, nome: h, url: u.href }], fontes: [fonte(h, u.href)], origem: 'navegador' } : comCache('pag ' + u.href + ' ' + d.perg, 30, ctx, () => falaPagina(u, d.perg)); }, 5);

  H('site', 'Abrir um site com a busca pronta', ['abre o youtube e procura receita de pão', 'procura parafuso m3 no mercado livre'], q => {
    let m = casa(SITE3, q) || casa(SITE1, q); if (m) return { certeza: m[2] ? .98 : .95, s: acha(m[1]), q: m[2] || '' }; m = casa(SITE2, q); const s = m && acha(m[2]); return s && s[0] !== 'wiki' ? { certeza: .94, s, q: m[1] } : null; }, d => d.s ? falaSite(d.s, d.q) : null, 4);

  H('preco', 'Procurar preço', ['procura preço de fone bluetooth', 'quanto custa um esp32'], q => { if (lendoMoeda(q.n) || /\bfipe\b/.test(q.n) || PESSOAL.test(q.n)) return null; const m = casa(PRECO, q), x = m && (m[1] || m[2]); return x && !/^(isso|isto|aquilo|tudo|cada|\d)/.test(norm(x)) ? { certeza: /^quanto custa/.test(q.n) ? .72 : .88, q: x.replace(/\s+(?:hoje|agora|na internet|online)$/i, '') } : null; }, d => falaPreco(d.q));

  H('cotacao', 'Cotação de moedas', ['quanto está o dólar', 'cem dólares em reais', 'cotação do bitcoin'], q => { const m = lendoMoeda(q.n); return m && m.x >= 0 && m.x < 1e15 ? m : null; }, (d, ctx) => comCache('moeda ' + d.de + d.para + d.x, 5, ctx, () => falaMoeda(d)), 3);

  const BANCOS = /^(?:qual (?:e )?)?(?:o )?(?:codigo|numero) d[eoa] (?:banco )?(?:d[oa] )?(nubank|itau|bradesco|santander|caixa|inter|c6|btg|sicredi|sicoob|picpay|mercado pago|pagseguro|do brasil|brasil|safra|original|bmg|brb|banrisul)$/;
  H('cadastros', 'CEP, DDD, CNPJ e banco', ['cep 01310-100', 'ddd 31 é de onde', 'que banco é o código 260'], q => {
    const n = q.n, depois = k => falado(n.replace(new RegExp('^.*?\\b' + k + '\\b'), '')); if (/^\d{5}-\d{3}$/.test(n)) return { certeza: .9, t: 'cep', c: n.replace('-', '') };
    if (/\bcep\b/.test(n)) { const a = depois('cep'), c = a.length === 8 ? a : falado(n); return c.length === 8 ? { certeza: .96, t: 'cep', c } : c.length > 2 ? { certeza: .8, t: 'ruim' } : /\bcep d[aeo]\b|qual (?:e )?o cep/.test(n) ? { certeza: .8, t: 'cepde' } : null; }
    if (/\bcnpj\b/.test(n)) { const c = depois('cnpj'); return c.length === 14 ? { certeza: .96, t: 'cnpj', c } : null; }
    let m; if (/\bddd\b/.test(n)) { m = /\bddd (?:e |do numero |numero )?(\d\d)\b|\b(\d\d) e (?:o )?ddd\b/.exec(n); const c = m ? m[1] || m[2] : /^(?:de (?:onde|que estado) e o )?ddd /.test(n) ? depois('ddd') : ''; return c.length === 2 ? { certeza: .94, t: 'ddd', c } : null; }
    if (/\bbanco\b/.test(n) && (m = /\b(?:codigo|numero|banco) (?:e |do banco |do |de )?(\d{1,3})\b/.exec(n)) && /\b(que|qual|codigo|numero)\b/.test(n)) return { certeza: .93, t: 'banco', cod: +m[1] }; m = BANCOS.exec(n); return m ? { certeza: .9, t: 'banco', nome: { nubank: 'nu pagamentos', caixa: 'caixa economica federal', brasil: 'banco do brasil', 'do brasil': 'banco do brasil', inter: 'banco inter' }[m[1]] || m[1] } : null;
  }, (d, ctx) => {
    if (d.t === 'ruim') return { texto: 'O CEP tem 8 números. Exemplo: “cep 01310-100”.', certeza: 1, origem: 'propria' }; if (d.t === 'cepde') return { texto: 'Eu descubro o endereço a partir do CEP. O contrário (o CEP de uma rua) está no site dos Correios.', links: [{ rotulo: 'Busca CEP dos Correios', nome: 'o site dos Correios', url: 'https://buscacepinter.correios.com.br/app/endereco/index.php' }], certeza: .95, origem: 'navegador' };
    return comCache(d.t + ' ' + (d.c || d.nome || d.cod), d.t === 'cnpj' ? 1440 : 43200, ctx, () => d.t === 'cep' ? falaCep(d.c) : d.t === 'cnpj' ? falaCnpj(d.c) : d.t === 'ddd' ? falaDdd(d.c) : falaBanco(d)); }, 3);

  H('taxas', 'Selic, CDI, IPCA e salário mínimo', ['qual a selic hoje', 'quanto é o salário mínimo'], q => {
    const n = q.n; if (/\b(o que (?:e|sao)|significa|rende|render|investi\w+|aplic\w+|corrig\w+|calcul\w+|simul\w+|\d+ (?:reais|meses|mil))\b/.test(n) || !(/\b(qual|quanto|valor|taxa|hoje|atual|esta|ta)\b/.test(n) || n.split(' ').length <= 3)) return null;
    const k = /\bsalario minimo\b/.test(n) ? 'salario' : /\bselic\b|\btaxa basica de juros\b/.test(n) ? 'selic' : /\bcdi\b/.test(n) ? 'cdi' : /\bipca\b|\binflacao\b(?! d[aeo] (?!brasil))/.test(n) ? 'ipca' : null; return k ? { certeza: .9, k } : null; }, (d, ctx) => comCache('taxa ' + d.k, 360, ctx, () => falaTaxa(d.k)), 2);

  H('fipe', 'Preço na tabela FIPE', ['fipe do onix 2020'], q => {
    if (!/\bfipe\b/.test(q.n) || /o que (?:e|significa)/.test(q.n)) return null; const m = casa(/\bfipe\b\s*(.+)$/, q) || casa(/(?:quanto (?:custa|vale)|preco d[eoa]|valor d[eoa])\s+(.+?)\s*(?:na |pela )?(?:tabela )?fipe$/, q), s = m ? m[1] : ''; return { certeza: .93, s: s.replace(/^(?:(?:d[aeo]s?|para|pra|codigo|código|um|uma|o|a)\s+)+/i, '') }; }, (d, ctx) => comCache('fipe ' + d.s, 4320, ctx, () => falaFipe(d.s)), 3);

  H('feriados', 'Feriados e datas comemorativas', ['qual o próximo feriado', 'feriados de 2027', 'quando é o dia das mães'], q => {
    const n = q.n; if (/\bferiad(?:o|os|ao)\b/.test(n)) return /\b(o que (?:e|significa)|por ?que|marca\w*|trabalh\w+ no|receita|musica)\b/.test(n) ? null : { certeza: .92, n };
    return /^(?:quando (?:e|sera|vai ser|cai)|que dia (?:e|cai|vai ser|sera)|em que dia (?:e|cai)|(?:qual (?:e )?a )?data d[aeo]|quantos dias (?:faltam )?(?:para|pra)|quanto (?:tempo )?falta (?:para|pra))\b/.test(n) && COMEM.some(c => c[0].test(n)) && n.split(' ').length <= 11 && !/\brio grande|\bcidade\b/.test(n) ? { certeza: .9, n } : null; }, d => falaFeriado(d.n), 3);

  H('noticias', 'Notícias do dia', ['notícias de hoje', 'notícias sobre tecnologia'], q => {
    const n = q.n; if (/\b(minhas?|escrev\w+|cri[ae]|invent\w+|redij\w+|faz(?:er)? uma noticia|falsa|fake|e verdade)\b/.test(n)) return null; if (/^o que (?:esta|ta) acontecendo(?: no (?:mundo|brasil))?(?: hoje| agora)?$/.test(n)) return { certeza: .88, livre: 1, t: /mundo/.test(n) ? 'mundo' : '' }; if (!/\b(noticias?|manchetes?|noticiario)\b/.test(n)) return null;
    const m = casa(/\b(?:noticias?|manchetes?|noticiario)\b(?:\s+(?:mais recentes|recentes|de hoje|do dia|novas|de agora|importantes))*\s*(?:(?:sobre|d[aeo]s?|em|n[ao]s?|a respeito d[aeo])\s+(?:o |a |os |as )?(.+))?$/, q), t = (m && m[1] || '').replace(/\s*(?:^|\s)(?:de hoje|hoje|do dia|dia|de agora|agora|desta semana|da semana|semana|momento|recentes?|brasil e do mundo)$/i, '').trim(); return { certeza: .92, livre: 1, t }; }, (d, ctx) => comCache('noticias ' + d.t, 15, ctx, () => falaNoticias(d.t)), 3);

  H('dicionario', 'Significado das palavras', ['o que significa efêmero', 'sinônimo de feliz'], q => {
    let m = casa(/^(?:qual (?:e )?)?(?:um |o |os |uns )?(sinonimo|antonimo)s? (?:d[aeo]|para|pra) (?:a palavra )?([^\s]+(?: [^\s]+)?)$/, q); if (m) return { certeza: .8, livre: 1, w: m[2], modo: norm(m[1]) === 'sinonimo' ? 'sin' : 'ant' };
    m = casa(/^(?:o que (?:significa|quer dizer)|(?:qual (?:e )?)?(?:o |a )?(?:significado|definicao) d[aeo]|defin[ae]|definir)\s+(?:o |a )?(?:(?:palavra|termo|expressao)\s+)?(?:d[aeo] )?(.+)$/, q); const w = m && norm(m[1]); return !m || PESSOAL.test(w) || /^(isso|isto|esse|essa|este|aquilo)\b/.test(w) || w.split(' ').length > 5 || /\b(em ingles|em espanhol|sonho|sonhar|emoji|erro)\b/.test(q.n) ? null : { certeza: .82, livre: 1, w: m[1] };
  }, (d, ctx) => comCache('dic ' + (d.modo || '') + d.w, 43200, ctx, async () => (await define(d.w, d.modo)) || (d.modo ? naoAchei(d.modo === 'sin' ? 'sinônimo de **' + limpa(d.w, 60) + '**' : 'antônimo de **' + limpa(d.w, 60) + '**', d.w) : sobre(d.w))));

  H('livros', 'Livros', ['livros de Machado de Assis', 'livros sobre eletrônica', 'isbn 9788545702870'], q => {
    const n = q.n; if (/\bisbn\b/.test(n)) { const c = falado(n.replace(/^.*?\bisbn\b/, '').replace(/x$/, '')) + (/\dx$/.test(n) ? 'X' : ''); return c.length === 13 || c.length === 10 ? { certeza: .96, c } : null; } if (PESSOAL.test(n)) return null;
    const m = casa(/^(?:(?:quais|procur\w+|busc\w+|lista|mostra|me indica|indica|que|existem?|tem) )?(?:sao |os |uns |algum |alguns )*(?:livros?|obras)\s+(d[aeo]s?|sobre|escritos por)\s+(?:autor |autora )?(.+)$/, q); return m ? { certeza: .82, livre: 1, q: m[2], autor: !/^sobre/i.test(m[1]) } : null; }, (d, ctx) => d.c ? comCache('isbn ' + d.c, 43200, ctx, () => falaIsbn(d.c)) : comCache('livros ' + d.autor + d.q, 10080, ctx, () => falaLivros(d.q, d.autor)));

  H('ciencia', 'Artigos científicos', ['artigos científicos sobre grafeno'], q => { const m = casa(/^(?:(?:procur\w+|busc\w+|pesquis\w+|acha|quais|mostra|quero|tem|existem?) )?(?:os |uns |alguns |algum )?(?:artigos?|estudos?|pesquisas?|trabalhos?|papers?) (?:cientific[oa]s? |academic[oa]s? )?(?:sobre|d[aeo]|a respeito d[aeo])\s+(.+)$/, q); return m && /\b(cientific|academic|papers?\b|estudos?\b)/.test(q.n) && !PESSOAL.test(q.n) && !/\b(plano|tecnica|dicas?|cronograma) de estudo/.test(q.n) ? { certeza: .86, livre: 1, q: m[1] } : null; }, (d, ctx) => comCache('ciencia ' + d.q, 10080, ctx, () => falaCiencia(d.q)));

  H('codigo', 'GitHub, npm e Stack Overflow', ['projetos no github sobre óculos inteligente', 'pacote npm express', 'dúvida no stack overflow sobre promise'], q => {
    let m = casa(/\bgithub(?: d[eo])? ([\w.-]+)\/([\w.-]+)$/, q); if (m) return { certeza: .93, t: 'git', repo: m[1] + '/' + m[2] }; m = casa(/^(?:\S+ )?(?:repositorios?|projetos?)(?: (?:no|do) github)? (?:d[aeo]|sobre|com|para|pra) (.+?)(?: no github)?$/, q); if (m && /github/.test(q.n)) return { certeza: .95, livre: 1, t: 'git', q: m[1] };
    m = casa(/\b(?:pacote|biblioteca|modulo) (?:do )?npm (?:chamad[oa] )?(@?[\w.-]+(?:\/[\w.-]+)?)$|^npm (@?[\w.-]+(?:\/[\w.-]+)?)$/, q); if (m && !/^(install|run|start|init|i|test)$/.test(m[1] || m[2])) return { certeza: .92, t: 'npm', q: m[1] || m[2] }; m = casa(/^(?:duvidas?|perguntas?|respostas?)\s+(?:no|do) stack ?overflow (?:sobre|d[aeo]) (.+)$/, q); return m ? { certeza: .95, livre: 1, t: 'so', q: m[1] } : null;
  }, (d, ctx) => comCache('cod ' + d.t + (d.repo || d.q), 1440, ctx, () => d.t === 'git' ? falaGit(d.q, d.repo) : d.t === 'npm' ? falaNpm(d.q) : falaStack(d.q)), 5);

  H('musica', 'Quem canta e álbuns', ['quem canta garota de ipanema', 'álbuns de Legião Urbana'], q => {
    let m = casa(/^(?:quem (?:canta|cantou|gravou)|de quem e a musica) (?:a musica |a cancao )?(.+)$/, q); if (m && !PESSOAL.test(norm(m[1])) && !/^(isso|essa|esta|ai|agora)\b/.test(norm(m[1]))) return { certeza: .82, livre: 1, q: m[1] }; m = casa(/^(?:quais (?:sao )?)?(?:os |a )?(?:albuns|discos|discografia) d[aeo]s? (.+)$/, q); return m && !PESSOAL.test(q.n) ? { certeza: .82, livre: 1, q: m[1], art: true } : null; }, (d, ctx) => comCache('mus ' + (d.art ? 'a ' : '') + d.q, 10080, ctx, () => falaMusica(d.q, d.art)));

  H('produto', 'Produto pelo código de barras', ['código de barras 7891000100103'], q => {
    if (/\b(cnpj|cpf|telefone|celular|pix|boleto|cartao|isbn)\b/.test(q.n)) return null; if (/^\d{13}$/.test(q.n)) return /^(789|790|97[89])/.test(q.n) && eanOk(q.n) ? { certeza: .8, c: q.n } : null; if (!/\b(barras|produto|ean|gtin)\b/.test(q.n)) return null; const c = falado(q.n.replace(/\b(?:um|uma)\b(?= (?:produto|codigo))/g, ' ')); return /^(\d{8}|\d{12,14})$/.test(c) ? { certeza: .95, c } : null; }, (d, ctx) => comCache('prod ' + d.c, 10080, ctx, () => falaProduto(d.c)), 3);

  H('planeta', 'Terremotos, estação espacial e o dia na história', ['teve terremoto hoje', 'onde está a estação espacial', 'o que aconteceu hoje na história'], q => {
    const n = q.n, h = new Date(); if (/\b(terremotos?|sismos?|abalo sismico|tremor(?:es)? de terra)\b/.test(n)) { if (!/\b(hoje|teve|houve|ultimos?|recentes?|agora|ontem|semana|aconteceu)\b/.test(n) || /\b(1\d{3}|200\d|201\d|o que e|por ?que|como)\b/.test(n)) return null; const m = casa(/\b(?:terremotos?|sismos?|tremor(?:es)?(?: de terra)?)\b.*?\b(?:n[ao]s?|em) (?!ultim|mundo|dia)(.+?)(?: hoje| ontem| esta semana| essa semana| agora)?$/, q); return { certeza: .9, t: 'tremor', o: m ? m[1] : '' }; }
    if (/^(?:onde (?:esta|ta|fica)|posicao d[ae]|cade) (?:agora )?(?:a )?(?:estacao espacial(?: internacional)?|iss)(?: agora)?$/.test(n)) return { certeza: .95, t: 'iss' }; const m = /^(?:o que (?:aconteceu|houve)|fatos historicos|acontecimentos)(?: historicos)?.*?\b(?:em|no dia|dia|de) (\d{1,2}|primeiro) de ([a-z]+)(?: na historia)?$/.exec(n); if (m && MESN.includes(m[2])) return { certeza: .9, t: 'dia', d: m[1] === 'primeiro' ? 1 : +m[1], m: MESN.indexOf(m[2]) }; return /\b(hoje na historia|n?es[ts]e dia na historia|efemerides)\b/.test(n) ? { certeza: .92, t: 'dia', d: h.getDate(), m: h.getMonth() } : null;
  }, (d, ctx) => d.t === 'tremor' ? comCache('tremor ' + d.o, 10, ctx, () => falaTremor(d.o)) : d.t === 'iss' ? comCache('iss', .5, ctx, falaIss) : d.d < 1 || d.d > new Date(2024, d.m + 1, 0).getDate() ? { texto: 'Esse dia não existe no calendário.', certeza: 1, origem: 'propria' } : comCache('dia ' + d.d + '/' + d.m, 43200, ctx, () => falaDia(d.d, d.m)), 2);

  /* ---------- fatos ---------- */
  const EXPL = /^(?:pesquis\w*|procur\w*|busc\w*|googla|da uma (?:olhada|pesquisada|procurada))\s+(?:(?:ai|pra mim|para mim)\s+)?(?:(na (?:internet|web|net|wikipedia)|online)\s+)?(?:(?:sobre|por|pelo|pela|a respeito d[aeo])\s+)?(.+)$/, FIMNET = /\s+(?:na (?:internet|web|net|wikipedia)|online)$/;
  const LOCAL = /\b(arquivos?|documentos?|conversas?|historico|contatos?|fotos?|imagens?|galeria|notas?|memoria|pasta|texto acima|agenda|lembretes?)\b/, NAOFATO = /\b(giro|conta|reuniao|programacao|computador|trabalho|hoje|amanha|ontem|frase|texto|palavra)$/, VAGO = /^(isso|isto|aquilo|ele|ela|aqui|la|algo|alguem|um|uma|deus|o banheiro)\b/;
  const QUEM = /^(?:quem (?:e|eh|foi|foram|sao|era)|fal[ae] (?:um pouco )?sobre|(?:biografia|historia|vida) d[aeo]s?) (?:(?:o|a|os|as|esse|essa|tal de|tal) )?(.+)$/, OQUE = /^o que (?:e|eh|foi|foram|sao|era) (?:(?:o|a|os|as|um|uma|esse|essa|tal de) )?(.+)$/, LUGAR = /^(?:onde (?:fica|ficam|esta localizad[oa]|se localiza)|qual (?:e )?a localizacao d[aeo]s?) (?:o |a |os |as )?(.+)$/;
  const PERG = /^(?:quem|quando|onde|qual|quais|por ?que|pra que serve|para que serve|como (?:funciona|surgiu|se chama|foi|e feit[oa]|comecou|acabou|sao|nasceu|morreu)|quant[oa]s?|em que|de que|do que|existem?|o que (?:causa|causou|aconteceu|faz|come|provoca|levou)|que (?:pais|cidade|ano|animal|planeta|time|selecao))\b/;
  const GEO = /\b(triangulo|quadrado|circulo|retangulo|trapezio|losango|cubo|esfera|objeto|bloco|corpo|cone|cilindro)\b/;
  const recente = ctx => { const a = ctx && ctx.assunto; return a && a.titulo && a.tipo === 'web' && (!a.t || AGORA() - a.t < 6e5) ? a : null; }, prop = id => PROPS.find(P => P.id === id);
  function lendoFato(q, ctx) {
    const n = q.n, a = recente(ctx); if (CONTA.test(n)) return null;
    if (a) {      // continuação: "quando ele nasceu", "qual a altura dele", "e a da França"
      const pr = /\b(d?)(?:ele|ela|ess[ea] (?:pais|cidade|pessoa|filme|livro|lugar|rio|monte)|iss[oa])\b/.exec(n); if (pr) { const o = q.o.slice(0, pr.index) + (pr[1] ? 'de ' : '') + a.titulo + q.o.slice(pr.index + pr[0].length), r = lendoFato({ o, n: norm(o) }, null); if (r) return { ...r, certeza: Math.min(r.certeza, .85) }; }
      let m = a.prop && casa(/^e quando (?:ele |ela )?(nasceu|morreu)$/, q); if (m) return { certeza: .8, t: 'prop', P: prop(/morreu/.test(n) ? 'morte' : 'nasc'), s: a.titulo, d: 'de' };
      m = a.prop && casa(/^e (?:(?:o|a|os|as) )?(?:(d[aeo]s?|em|n[ao]s?) )?(?:(?:o|a|os|as) )?([^\s]+(?: [^\s]+){0,3})$/, q); if (m && !PESSOAL.test(n) && !/^(ai|agora|entao|hoje|amanha|ontem|depois|dai|se|eu|quando|como|onde|por|quanto|qual|que|mais|tambem)\b/.test(norm(m[2]))) return { certeza: .72, livre: 1, t: 'prop', P: prop(a.prop), s: m[2], d: semEm(m[1]) }; }
    let m = casa(EXPL, q); if (m && !LOCAL.test(n)) { const net = !!m[1] || FIMNET.test(n), s = net ? m[2].slice(0, m[2].length - (FIMNET.exec(norm(m[2])) || [''])[0].length) : m[2]; if (s.length < 2 || /^(palavra|numero|valor|erro)\b/.test(norm(s)) && !net) return null; const i = lendoFato({ o: s, n: norm(s) }, null); return i ? { ...i, livre: 1, certeza: net ? .94 : Math.max(.75, i.certeza) } : { certeza: net ? .93 : .7, livre: 1, t: PERG.test(norm(s)) ? 'geral' : 'sobre', s }; }
    if (PESSOAL.test(n)) return null; const P = acheProp(q), ps = P && norm(P.s); if (P && !NAOFATO.test(ps) && !VAGO.test(ps) && !/^giro\b/.test(ps) && ps.split(' ').length <= 9 && !GEO.test(ps)) return { certeza: .87, livre: 1, t: 'prop', ...P };
    m = casa(LUGAR, q); if (m) return VAGO.test(norm(m[1])) || /\b(mais (?:proxim|pert)|perto|proxim[oa])/.test(n) ? null : { certeza: .7, livre: 1, t: 'lugar', s: m[1] }; m = casa(QUEM, q); if (m && norm(m[1]).split(' ').length <= 8 && !/\b(que|quem)\b/.test(norm(m[1])) && !VAGO.test(norm(m[1]))) return { certeza: .76, livre: 1, t: 'sobre', s: m[1] };
    m = casa(OQUE, q); if (m && norm(m[1]).split(' ').length <= 6 && !/^(isso|isto|aquilo|que|melhor|pior|certo|errado|bom|ruim)\b/.test(norm(m[1])) && !(/^o que \w+ ess[ea]\b/.test(n) || LOCAL.test(n) && /\b(ess[ea]|est[ea]|aquel[ea])\b/.test(n))) return { certeza: .6, livre: 1, t: 'sobre', s: m[1] };
    return PERG.test(n) && termos(n).length >= 2 && n.length < 220 && !/^quanto (?:e|da|custa)\b|\b(devo|deveria|posso|melhor jeito|acha|gosta|prefere|quer dizer|traduz\w*|em ingles|em espanhol|escreve|rima|rende|piada|codigo|funcao|script)\b/.test(n) ? { certeza: .42, livre: 1, t: 'geral', s: q.o } : null;
  }
  const respFato = (d, ctx) => d.t === 'prop' ? comCache('fato ' + d.P.id + ' ' + d.s, d.P.idade ? 720 : d.P.atual ? 1440 : 20160, ctx, () => fato(d.P, d.s, d.d)) : d.t === 'geral' ? comCache('geral ' + d.s, 4320, ctx, () => geral(d.s)) : comCache(d.t + ' ' + d.s, 10080, ctx, () => sobre(d.s, d.t === 'lugar'));
  /* o assunto guardado no cache volta com a hora de agora, para a continuação da conversa funcionar */
  H('fatos', 'Perguntas sobre o mundo', ['qual a capital da Mongólia', 'quem foi Santos Dumont', 'qual a altura do Everest', 'quando nasceu Ayrton Senna', 'pesquisa na internet sobre energia solar'], lendoFato, async (d, ctx) => { const r = await respFato(d, ctx); return r && r.assunto ? { ...r, assunto: { ...r.assunto, t: AGORA() } } : r; });

  /* ---------- serviço para os outros módulos ---------- */
  V.servico('web', {
    async busca(perg, ctx = {}) {      // responde qualquer pergunta de fato; naoSei: true quando não achou
      const q = corta({ texto: String(perg || '').slice(0, 220) }); if (!q.n) return { texto: 'Diga o que procurar.', fontes: [], naoSei: true }; if (DADO_PESSOAL.test(q.n)) return { ...PRIVADO, fontes: [] };
      const r = fecha(await respFato(lendoFato(q, ctx) || { t: PERG.test(q.n) ? 'geral' : 'sobre', s: q.o }, ctx)); return { ...r, fontes: r.fontes || [] }; },
    le: async url => { const p = await le(url); return { ...p, suspeito: suspeito(p.texto) }; }, cotacao, cep, feriados, produto, noticias, define: async w => fecha(await define(w)), link: linkSite, trecho: (texto, perg) => trechos(texto, perg, '', '').slice(0, 3).map(x => x.f), resume,
    limites: () => Object.fromEntries(Object.entries(uso).map(([h, u]) => [h, { hoje: u.n, maximoDia: (LIM[h] || LIM['*'])[2], parado: u.castigo > AGORA() }])), limpaCache: () => cache.limpa(),
    hosts: ['pt.wikipedia.org', 'www.wikidata.org', 'pt.wiktionary.org', 'api.frankfurter.dev', 'economia.awesomeapi.com.br', 'api.coingecko.com', 'brasilapi.com.br', 'viacep.com.br', 'api.bcb.gov.br', 'servicodados.ibge.gov.br', 'api.gdeltproject.org', 'agenciabrasil.ebc.com.br', 'openlibrary.org', 'world.openfoodfacts.org', 'api.crossref.org', 'api.stackexchange.com', 'api.github.com', 'raw.githubusercontent.com', 'registry.npmjs.org', 'musicbrainz.org', 'earthquake.usgs.gov', 'api.wheretheiss.at'],
    _t: { limpa, frases, verbete, extrai, valor, falado, pascoa, corta, cnpjOk, eanOk, isbnOk, tempo, endereco, uso, MEM, lendoMoeda },
  });
})(typeof window !== 'undefined' ? window : globalThis);
