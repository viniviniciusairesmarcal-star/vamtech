/* Raciocínio do dia a dia, histórias e conselhos da VAMIA.
   Contas com horas, "se hoje é segunda...", problemas de historinha, comparar números, pegadinhas de peso,
   velocidade, histórias inventadas e conselhos práticos. Tudo por regras próprias, sem internet. */
(R => {
  const V = R.VAMIA; if (!V) return; const { norm } = V;
  const um = l => l[Math.floor(Math.random() * l.length)], maiu = s => s.charAt(0).toUpperCase() + s.slice(1);
  const NUM = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, cem: 100, meia: .5, meio: .5, dezena: 10, duzia: 12 };
  const PAL_NUM = Object.keys(NUM).join('|');
  const num = s => { s = String(s).trim(); if (s in NUM) return NUM[s]; if (/^\d+\/\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); return a / b; } return Number(s.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); };
  const br = (x, casas) => { const r = Math.round(x * 100) / 100; return (casas != null ? r.toFixed(casas) : String(r)).replace('.', ','); };
  const NUMRE = `(\\d+(?:[.,]\\d+)?(?:\\/\\d+)?|${PAL_NUM})`;
  const pronto = (texto, o = {}) => ({ texto, certeza: .95, ...o });

  /* ---------- horas ---------- */
  const hora = s => { let m = /\b(\d{1,2})\s*(?::|h)\s*(\d{2})\b/.exec(s); if (m) return +m[1] * 60 + +m[2]; m = /\b(?:as|das|da|a)\s+(\d{1,2})(?:\s*h(?:oras?)?)?(?:\s+e\s+(meia|\d{1,2}))?\b/.exec(s) || /\b(\d{1,2})\s*h\b/.exec(s); if (m) return +m[1] * 60 + (m[2] === 'meia' ? 30 : m[2] ? +m[2] : 0); return null; };
  const duracao = s => { let t = 0, achou = false; const re = new RegExp(`${NUMRE}\\s*(horas?|h(?![a-z])|minutos?|min\\b)(?:\\s+e\\s+(meia|${NUMRE.slice(1, -1)})(?:\\s*(minutos?|min))?)?`, 'g'); let m; while ((m = re.exec(s))) { const n = num(m[1]), u = m[2][0] === 'h' ? 60 : 1; t += n * u; if (m[3]) t += m[3] === 'meia' ? (u === 60 ? 30 : 0) : num(m[3]) * (u === 60 ? 1 : 0) ; achou = true; } return achou ? t : null; };
  const hhmm = t => { t = ((Math.round(t) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  function contaHora(n) {
    let e = /\b(?:entre|das|de)\s+(\d{1,2}(?:\s*[:h]\s*\d{2}|\s*h(?:oras)?)?)\s+(?:e|as|ate|ate as|a)\s+(?:as\s+)?(\d{1,2}(?:\s*[:h]\s*\d{2}|\s*h(?:oras)?)?)(?![\d%])/.exec(n);
    if (e && /[:h]/.test(e[1] + e[2]) && /\bquant[oa]s?\b.*\b(?:tempo|horas?|minutos?)\b|\bquanto (?:dura|durou|da|deu)\b/.test(n)) { const H = s => { const m = /(\d{1,2})\s*(?:[:h]\s*(\d{2}))?/.exec(s); return +m[1] * 60 + (+m[2] || 0); }; let d = H(e[2]) - H(e[1]); if (d < 0) d += 1440; return { texto: `**${d >= 60 ? Math.floor(d / 60) + ' h' : ''}${d % 60 ? (d >= 60 ? ' ' : '') + d % 60 + ' min' : ''}** (de ${hhmm(H(e[1]))} até ${hhmm(H(e[2]))}).` }; }
    if (!/\bque horas?\b|\bhorario\b|\ba que horas\b/.test(n) || !/\b(?:depois|apos|antes|dura|demora|leva|sai|saiu|comeca|comecou|parte|partiu|chega|termina|acaba)\b/.test(n)) return null;
    const semRelogio = n.replace(/\b\d{1,2}\s*(?::|h)\s*\d{2}\b/g, ' ').replace(/\b(?:as|das|da)\s+\d{1,2}(?:\s*h(?:oras?)?)?(?:\s+e\s+(?:meia|\d{1,2}))?\b/g, ' ').replace(/\b\d{1,2}\s*h\b(?!\s*e)/g, ' ');
    const t = hora(n), d = duracao(semRelogio); if (t == null || d == null) return null;
    const antes = /\bantes\b/.test(n) || /\b(?:comec\w+|iniciar|inicio|sair|saio|parto|partir)\b.*\b(?:para|pra) (?:terminar|chegar|acabar|estar|estar la)\b/.test(n), r = antes ? t - d : t + d;
    return { texto: `**${hhmm(r)}**. ${hhmm(t)} ${antes ? 'menos' : 'mais'} ${d >= 60 ? Math.floor(d / 60) + ' h' + (d % 60 ? ' ' + Math.round(d % 60) + ' min' : '') : Math.round(d) + ' min'} dá ${hhmm(r)}${r >= 1440 ? ', já no dia seguinte' : r < 0 ? ', ainda no dia anterior' : ''}.` };
  }

  /* ---------- dias da semana em hipótese ---------- */
  const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], NOMED = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  function semana(n) {
    const m = /\b(?:se )?(hoje|ontem|anteontem|amanha|depois de amanha) (?:e|for|fosse|foi|era|sera|vai ser)\s+(domingo|segunda|terca|quarta|quinta|sexta|sabado)/.exec(n); if (!m) return null;
    const base = { hoje: 0, ontem: 1, anteontem: 2, amanha: -1, 'depois de amanha': -2 }[m[1]]; let k = null; const q = n.slice(m.index + m[0].length); if (!/\b(?:que|qual) dia\b/.test(q)) return null; m[1] = m[2];
    let x = new RegExp(`(?:daqui a|daqui|em|dentro de|depois de)\\s+${NUMRE}\\s+dias?`).exec(q); if (x) k = num(x[1]);
    if (k == null && (x = new RegExp(`(?:ha|faz)\\s+${NUMRE}\\s+dias?|${NUMRE}\\s+dias?\\s+atras`).exec(q))) k = -num(x[1] || x[2]);
    if (k == null) k = /depois de amanha/.test(q) ? 2 : /anteontem/.test(q) ? -2 : /\bamanha\b/.test(q) ? 1 : /\bontem\b/.test(q) ? -1 : /\bhoje\b/.test(q) ? 0 : null;
    if (k == null) return null; const i = DIAS.indexOf(m[1]), r = (((i + base + k) % 7) + 7) % 7; k += base;
    return { texto: k === 0 ? `**${maiu(NOMED[r])}**.` : `**${maiu(NOMED[r])}**. Contando ${Math.abs(k)} dia${Math.abs(k) === 1 ? '' : 's'} ${k >= 0 ? 'para frente' : 'para trás'} a partir de ${NOMED[i]}.` };
  }

  /* ---------- problema de historinha: tinha, ganhou, gastou, sobrou ---------- */
  const MAIS = /\b(?:ganh\w*|receb\w*|achou|achei|encontr\w*|junt\w*|somou|chegaram|chegou|compr\w* mais|mais)\b/, MENOS = /\b(?:gast\w*|perd\w*|dei|deu|deram|dou|da pra|doou|doei|comi|come|comeu|como|comeram|vend\w*|usou|usei|usa|quebr\w*|tirou|tirei|tira|pagu?\w*|emprest\w*|sairam|saiu|foram embora|bebi|bebeu|jogou fora|joguei fora)\b/;
  function historinha(n) {
    if (/\b(?:metade|dobro|triplo|terco|quarta parte|cada|media|por cento)\b|%/.test(n)) return null;      // essas pedem outra conta: ficam para a rede de contas e para logica.js
    if (!/\b(?:quant[oa]s?|com quant[oa]s)\b.*\b(?:sobr\w*|fic\w*|rest\w*|tem|tenho|tinha|ficou|terminou|ha|existem)\b|\bquanto (?:sobrou|sobra|resta|restou|ficou|fica)\b/.test(n)) return null;
    if (!/\b(?:tenho|tinha|tem|tinham|temos|havia|ha|comprou|comprei|ganhei|ganhou|recebeu|recebi)\b/.test(n)) return null;
    const partes = n.replace(/[?]/g, '.').split(/[.;]|,(?!\d)|\s+e\s+(?=\D)/).map(x => x.trim()).filter(Boolean);
    let total = null, passos = [], dinheiro = /\breais?\b|r\$/.test(n);
    for (const pt of partes) {
      if (/\bquant[oa]s?\b|\bcom quant/.test(pt)) continue;
      const m = new RegExp(`(?:r\\$\\s*)?${NUMRE}\\b`).exec(pt.replace(/\b(?:um|uma)\s+(?=vez|pouco)/, '')); if (!m) continue;
      const v = num(m[1]); if (!isFinite(v)) continue;
      if (total == null) { if (MENOS.test(pt) && !/\b(?:tenho|tinha|tem)\b/.test(pt)) return null; total = v; passos.push(br(v, dinheiro && v % 1 ? 2 : null)); continue; }
      if (MENOS.test(pt)) { total -= v; passos.push('− ' + br(v, dinheiro && v % 1 ? 2 : null)); } else if (MAIS.test(pt)) { total += v; passos.push('+ ' + br(v, dinheiro && v % 1 ? 2 : null)); } else return null;
    }
    if (total == null || passos.length < 2) return null;
    const res = dinheiro ? 'R$ ' + br(total, 2) : br(total);
    return { texto: `${total < 0 ? 'Fica negativo: ' : ''}**${res}**. A conta: ${passos.join(' ')} = ${dinheiro ? br(total, 2) : br(total)}.` };
  }

  /* ---------- pernas e patas ---------- */
  const PATAS = { cachorro: 4, cao: 4, gato: 4, cavalo: 4, vaca: 4, boi: 4, porco: 4, ovelha: 4, cabra: 4, coelho: 4, rato: 4, leao: 4, tigre: 4, elefante: 4, girafa: 4, macaco: 2, galinha: 2, galo: 2, pato: 2, passaro: 2, ave: 2, pinto: 2, peru: 2, pessoa: 2, homem: 2, mulher: 2, crianca: 2, menino: 2, menina: 2, aranha: 8, formiga: 6, inseto: 6, mosca: 6, abelha: 6, barata: 6, borboleta: 6, cobra: 0, peixe: 0, minhoca: 0, polvo: 8, caranguejo: 10 };
  function patas(n) {
    if (!/\bquant[ao]s?\s+(?:pernas|patas)\b/.test(n)) return null;
    const re = new RegExp(`${NUMRE}\\s+([a-z]+?)(?:e?s)?\\b`, 'g'); let m, tot = 0, it = [];
    while ((m = re.exec(n))) { const b = Object.keys(PATAS).find(k => m[2] === k || m[2].startsWith(k) && m[2].length - k.length <= 2 || k.endsWith('ao') && m[2] === k.slice(0, -2) + 'aes'); if (!b) continue; const q = num(m[1]); tot += q * PATAS[b]; it.push(`${br(q)} × ${PATAS[b]} (${b})`); }
    return it.length ? { texto: `**${tot}** ${/patas/.test(n) ? 'patas' : 'pernas'}. ${it.join(' + ')} = ${tot}.` } : null;
  }

  /* ---------- comparar números ---------- */
  function compara(n) {
    const m = new RegExp(`\\b(?:qual|quem|o que)\\s+(?:e|eh|é)?\\s*(?:o\\s+|a\\s+)?(maior|menor|mais (?:alto|baixo)|pesa mais)\\b[,:]?\\s*(?:numero\\s*)?[,:]?\\s*(-?${NUMRE.slice(1, -1)})\\s+ou\\s+(-?${NUMRE.slice(1, -1)})\\b`).exec(n.replace(/\?$/, ''));
    if (!m) return null; const a = num(m[2]), b = num(m[3]); if (!isFinite(a) || !isFinite(b)) return null; const quer = /menor|baixo/.test(m[1]) ? 'menor' : 'maior';
    if (a === b) return { texto: `São iguais: ${m[2]} = ${m[3]}.` };
    const g = (quer === 'maior') === (a > b) ? m[2] : m[3], o = g === m[2] ? m[3] : m[2];
    return { texto: `**${g.replace('.', ',')}** é ${quer} que ${o.replace('.', ',')}.${/[.,]/.test(m[2] + m[3]) && !/\//.test(m[2] + m[3]) ? ' Dica: compare com o mesmo número de casas: ' + [a, b].map(x => x.toFixed(Math.max(...[m[2], m[3]].map(s => (s.split(/[.,]/)[1] || '').length))).replace('.', ',')).join(' e ') + '.' : ''}` };
  }

  /* ---------- pegadinha: um quilo de algodão ou de ferro ---------- */
  const UNID = { quilo: 1000, kg: 1000, quilos: 1000, grama: 1, gramas: 1, g: 1, tonelada: 1e6, toneladas: 1e6, litro: 1000, litros: 1000 };
  function peso(n) {
    const m = new RegExp(`(?:pesa mais|e mais pesado|mais pesad[oa])\\b.*?${NUMRE}\\s+(quilos?|kg|gramas?|g|toneladas?|litros?)\\s+de\\s+([a-z ]+?)\\s+ou\\s+(?:um|uma\\s+)?${NUMRE}?\\s*(quilos?|kg|gramas?|g|toneladas?|litros?)\\s+de\\s+([a-z ]+)`).exec(n);
    if (!m) return null; const qa = num(m[1]) * UNID[m[2]], qb = num(m[4] || '1') * UNID[m[5]];
    if (qa === qb) return { texto: `**Pesam o mesmo.** ${maiu(m[1])} ${m[2]} de ${m[3]} e ${m[4] || 'um'} ${m[5]} de ${m[6].trim()} têm o mesmo peso. O ${m[3]} só ocupa mais ou menos espaço.` };
    return { texto: `**${qa > qb ? maiu(m[3]) : maiu(m[6].trim())}** pesa mais: ${br(Math.max(qa, qb) / 1000)} kg contra ${br(Math.min(qa, qb) / 1000)} kg.` };
  }

  /* ---------- velocidade, distância e tempo ---------- */
  function velocidade(n) {
    const w = new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*(km|quilometros|metros|m)\\b.*?${NUMRE}\\s*(horas?|h\\b|minutos?|min\\b|segundos?)(?:\\s+e\\s+(meia))?`).exec(n);
    if (w && /\b(?:velocidade|ritmo)\b/.test(n) && !/km ?\/ ?h|por hora/.test(n)) { const km = num(w[1]) / (w[2][0] === 'm' ? 1000 : 1), h = (num(w[3]) + (w[5] ? .5 : 0)) / (w[4][0] === 'h' ? 1 : w[4][0] === 'm' ? 60 : 3600); return { texto: `**${br(km / h)} km/h**. Velocidade = distância ÷ tempo = ${br(km)} km ÷ ${br(h)} h.` }; }
    const v = /(\d+(?:[.,]\d+)?)\s*(?:km\/h|km por hora|quilometros por hora|km\s*h)\b/.exec(n) || /(?:anda|corre|viaja|vai|roda)\s+(\d+(?:[.,]\d+)?)\s*(?:km|quilometros)\s+(?:por|a cada)\s+hora/.exec(n); if (!v) return null;
    const vel = num(v[1]), t = new RegExp(`(?:em|durante|por)\\s+${NUMRE}\\s*(horas?|h\\b|minutos?|min)`).exec(n.slice(v.index + v[0].length) + ' ' + n.slice(0, v.index)), d = /(\d+(?:[.,]\d+)?)\s*(?:km|quilometros)(?!\s*(?:\/|por)\s*h)/.exec(n.replace(v[0], ''));
    if (t && /\b(?:quanto|quantos|qual a distancia|anda quanto|percorre)\b/.test(n)) { const h = num(t[1]) / (t[2][0] === 'h' ? 1 : 60), km = vel * h; return { texto: `**${br(km)} km**. Distância = velocidade × tempo = ${br(vel)} km/h × ${br(h)} h = ${br(km)} km.` }; }
    if (d && /\b(?:quanto tempo|quantas horas|demora|leva)\b/.test(n)) { const km = num(d[1]), h = km / vel, H = Math.floor(h), M = Math.round((h - H) * 60); return { texto: `**${H ? H + ' h' : ''}${M ? (H ? ' ' : '') + M + ' min' : ''}**. Tempo = distância ÷ velocidade = ${br(km)} km ÷ ${br(vel)} km/h = ${br(h)} h.` }; }
    return null;
  }

  /* ---------- silogismo com verbo: "todo peixe nada; Nemo é peixe. Nemo nada?" ---------- */
  function silogismo(n) {
    const m = /^(?:se\s+)?(?:tod[oa]s?)\s+(?:os\s+|as\s+)?([a-z]+?)(?:e?s)?\s+(.+?)\s*(?:[;,.]|\be\b)\s*(?:(?:o|a|os|as)\s+)?([a-z]+)\s+(?:e|eh|é)\s+(?:um\s+|uma\s+)?([a-z]+?)(?:e?s)?\s*[.,;]?\s*(?:entao\s+|logo\s+|,\s*)?(?:(?:o|a|os|as)\s+)?\3\s+(.+?)\??$/.exec(n);
    if (!m || /\b(?:e|eh|é)\s/.test(m[2] + ' ') && /^(?:e|eh)\s/.test(m[2])) return null; const [, cls, pred, nome, cls2, pergunta] = m;
    const limpa = s => s.replace(/^(?:e|eh)\s+/, '').replace(/\s+/g, ' ').trim();
    if (cls !== cls2) return { texto: `**Não dá para concluir.** ${maiu(nome)} é ${cls2}, mas a regra fala de ${cls}.` };
    const td = /^(?:se\s+)?toda/.test(n) ? 'toda' : 'todo', N = maiu(nome);
    return limpa(pergunta) === limpa(pred) ? { texto: `**Sim.** Se ${td} ${cls} ${limpa(pred)} e ${N} é ${cls}, então ${N} ${limpa(pred)}.` } : null;
  }
  /* ---------- centavos ---------- */
  function centavos(n) { const m = new RegExp(`${NUMRE}\\s+(reais|real|dolares?|euros?)\\s+(?:em|para|pra|quantos?|sao quantos?|da quantos?)\\s+centavos`).exec(n); if (!m) return null; const v = num(m[1]); return { texto: `**${br(v * 100)} centavos**. Cada ${m[2].replace(/is$/, 'l').replace(/es$/, '').replace(/s$/, '')} tem 100 centavos: ${br(v)} × 100 = ${br(v * 100)}.` }; }
  function duzia(n) { const m = new RegExp(`\\b(meia|uma|${NUMRE.slice(1, -1)})\\s+duzias?(\\s+e meia)?\\b`).exec(n); if (!m || !/\bquant[oa]s?\b/.test(n) || (n.replace(m[0], '').match(/\d|\b(?:dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\b/))) return null; const q = (m[1] === 'meia' ? .5 : num(m[1])) + (m[2] ? .5 : 0); return { texto: `**${br(q * 12)}**. Uma dúzia são 12: ${br(q)} × 12 = ${br(q * 12)}.` }; }
  /* ---------- plural ---------- */
  const PL_AES = 'pao cao alemao capitao capelao charlatao escrivao tabeliao catalao sacristao guardiao', PL_AOS = 'cidadao irmao mao grao cristao orgao orfao bencao sotao acordao chao vao desvao pagao cortesao', PL_IRR = { mal: 'males', consul: 'cônsules', mel: 'méis', fel: 'féis', qualquer: 'quaisquer', carater: 'caracteres', junior: 'juniores', senior: 'seniores', lapis: 'lápis', onibus: 'ônibus', virus: 'vírus', torax: 'tórax', pires: 'pires' };
  function plural(n, texto) {
    const m = /\bplural (?:de|do|da|da palavra)\s+["“]?([a-zà-ú-]+)["”]?\s*\??$/.exec(n); if (!m) return null;
    const orig = (/\bplural (?:de|do|da|da palavra)\s+["“]?([\p{L}-]+)/u.exec(texto) || [])[1] || m[1], w = norm(orig).toLowerCase(), o = orig.toLowerCase(); let r;
    if (PL_IRR[w]) r = PL_IRR[w]; else if (/ao$/.test(w)) r = o.slice(0, -2) + (PL_AES.split(' ').includes(w) ? 'ães' : PL_AOS.split(' ').includes(w) ? 'ãos' : 'ões');
    else if (/il$/.test(w)) r = /[áéíóúâêô]/.test(o.slice(0, -2)) ? o.slice(0, -2) + 'eis' : o.slice(0, -1) + 's';
    else if (/[aeou]l$/.test(w)) r = o.slice(0, -1) + 'is';
    else if (/m$/.test(w)) r = o.slice(0, -1) + 'ns'; else if (/[rz]$/.test(w)) r = o + 'es'; else if (/x$/.test(w)) r = o; else if (/s$/.test(w)) r = /[áéíóúâêô]/.test(o.slice(-3)) || w.length <= 3 ? o + 'es' : o; else r = o + 's';
    if (/el$/.test(w) && !PL_IRR[w]) r = o.slice(0, -2) + (/[áéíóú]/.test(o.slice(0, -2)) ? 'eis' : 'éis'); if (/ol$/.test(w)) r = o.slice(0, -2) + (/[áéíóú]/.test(o.slice(0, -2)) ? 'ois' : 'óis'); if (/al$/.test(w) && !PL_IRR[w]) r = o.slice(0, -1) + 'is';
    return { texto: `O plural de **${o}** é **${r}**.${/ao$/.test(w) ? ' Palavras em "-ão" têm três plurais possíveis (-ões, -ães, -ãos): o certo depende de cada palavra.' : ''}` };
  }
  /* ---------- calendário ---------- */
  function calendario(n) {
    const m = /\bquantos? (dias|semanas|meses|horas|minutos|segundos) (?:tem|tém|possui|existem em|ha em|cabem em)\s+(?:um|uma|o|a)?\s*(ano bissexto|ano|semana|mes|dia|hora|minuto|seculo|decada|fevereiro|janeiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/.exec(n); if (!m) return null;
    const T = { dias: { 'ano bissexto': 366, ano: 365, semana: 7, mes: '28 a 31 (depende do mês)', fevereiro: '28, ou 29 no ano bissexto', janeiro: 31, marco: 31, abril: 30, maio: 31, junho: 30, julho: 31, agosto: 31, setembro: 30, outubro: 31, novembro: 30, dezembro: 31, seculo: 36524, decada: 3652 }, semanas: { ano: 52, mes: 'cerca de 4,3', 'ano bissexto': 52 }, meses: { ano: 12, seculo: 1200, decada: 120 }, horas: { dia: 24, semana: 168, ano: 8760 }, minutos: { hora: 60, dia: 1440 }, segundos: { minuto: 60, hora: 3600, dia: 86400 } };
    const v = (T[m[1]] || {})[m[2]]; return v == null ? null : { texto: `**${v}** ${m[1]}${m[2] === 'ano bissexto' ? '. O dia a mais é 29 de fevereiro, a cada 4 anos.' : '.'}` };
  }
  const RAC = [contaHora, semana, historinha, patas, compara, peso, velocidade, silogismo, centavos, calendario, duzia];
  V.registra({ id: 'mente-raciocinio', nome: 'Raciocínio do dia a dia', prioridade: 30,
    exemplos: ['que horas serão 45 minutos depois das 10:30', 'se hoje é segunda, que dia será daqui a 3 dias', 'tenho 50 reais e gastei 18,50, quanto sobrou?', 'qual é maior, 0,5 ou 0,45?', 'quantas patas têm 3 gatos e 2 galinhas?', 'o que pesa mais, um quilo de algodão ou um quilo de ferro?'],
    entende(p) { if (p.texto.length > 300) return null; const n = p.norm.replace(/[!]/g, ''); for (const f of RAC) { const r = f(n); if (r) return { certeza: .98, r }; } const r = plural(n.replace(/[!]/g, ''), p.texto); return r ? { certeza: .9, r } : null; },
    faz: (p, d) => pronto(d.r.texto, { passos: ['Resolvido por regras de raciocínio próprias, sem internet.'] }) });

  /* ---------- histórias inventadas ---------- */
  const NOMES = ['Pipoca', 'Faísca', 'Tico', 'Luna', 'Bento', 'Nina', 'Zeca', 'Mel', 'Juca', 'Estrela', 'Bolota', 'Theo'];
  const LUGAR = [['no fundo de um quintal', 'quintal'], ['numa cidade pequena perto do mar', 'cidade'], ['numa floresta cheia de vaga-lumes', 'floresta'], ['num prédio alto do centro', 'prédio']];
  function historia(sobre) {
    let s = sobre.replace(/^(?:sobre|de|do|da|com|um|uma|o|a)\s+/i, '').replace(/\s+/g, ' ').trim() || 'um robô curioso';
    const tinha = (/^(?:sobre\s+|de\s+|com\s+)?(um|uma)\s/i.exec(sobre) || [])[1], artigo = tinha ? tinha.toLowerCase() + ' ' : (/(?:a|ade|ção|gem)$/.test(s.split(' ')[0]) ? 'uma ' : 'um ');
    const quem = artigo + s, nome = um(NOMES), espaco = /astronauta|espa[cç]o|foguete|planeta|lua|estrela/i.test(s), mar = /pirata|peixe|sereia|mar|barco|tubar/i.test(s), lugar = espaco ? 'numa base de foguetes no meio do sertão' : mar ? 'numa vila de pescadores perto do mar' : um(LUGAR)[0];
    const sonho = espaco ? 'ver a Terra lá de cima, azul e redonda' : mar ? 'descobrir o que existia no fundo do oceano' : um(['fazer algo que ninguém tinha feito antes', 'encontrar um tesouro de verdade', 'ganhar a grande corrida da cidade']);
    const problema = espaco ? 'no meio da viagem, o painel do foguete apagou e a Lua ficou cada vez mais longe' : mar ? 'uma tempestade virou o barco e tudo ficou escuro' : um(['o caminho estava bloqueado por uma ponte quebrada', 'o mapa voou com o vento e sumiu', 'todos riram e disseram que era impossível']);
    const ajuda = espaco ? 'lembrou do que o avô dizia: "quando tudo apaga, procure a estrela mais forte". Achou a Estrela-d\'Alva, apontou o foguete para ela e religou os motores, botão por botão' : mar ? 'seguiu o brilho de um peixe-lanterna, que mostrou uma passagem entre as pedras' : 'pediu ajuda aos amigos, e cada um trouxe uma ideia diferente, até que a última funcionou';
    const final = espaco ? `pousou devagar, com o rabo abanando dentro do capacete. Na volta, contou para todo mundo que a Terra, vista de longe, parece uma bolinha de gude` : mar ? 'voltou para a praia ao amanhecer, com uma concha brilhante de lembrança' : 'chegou lá no fim da tarde e descobriu que o melhor tesouro era a turma que veio junto';
    const moral = um(['Coragem não é não ter medo: é continuar mesmo com medo.', 'Pedir ajuda também é ser forte.', 'Quem não desiste acaba achando um caminho.']);
    return `**${maiu(quem)}**\n\nEra uma vez ${quem} chamado ${nome}, que morava ${lugar}. ${nome} sonhava em ${sonho}.\n\nUm dia, depois de muito treino, chegou a grande chance. Mas ${problema}. ${nome} sentiu medo, respirou fundo e pensou.\n\nEntão ${ajuda}.\n\nNo fim, ${nome} ${final}.\n\n*${moral}*`;
  }
  V.registra({ id: 'mente-historia', nome: 'Histórias inventadas', prioridade: 25, exemplos: ['inventa uma história de um cachorro astronauta', 'conta uma historinha sobre um peixe pirata'],
    entende(p) { const m = /^(?:(?:me\s+)?(?:inventa|invente|conta|conte|cria|crie|faz|faca|escreve|escreva|bola|imagina)\s+)(?:uma\s+|um\s+)?(?:historia|historinha|estorinha|conto|fabula)(?:\s+(?:curta|pequena|legal|infantil|para dormir|pra dormir))?(?:\s+(?:de|sobre|com|do|da|dum|duma)\s+(.+))?$/.exec(p.norm.replace(/[?!.]+$/, '')); return m ? { certeza: .94, sobre: m[1] ? p.texto.slice(p.norm.lastIndexOf(m[1].split(' ')[0])).replace(/[?!.]+$/, '') : '' } : null; },
    faz: (p, d) => pronto(historia(d.sobre), { passos: ['História montada por partes próprias: começo, problema, ajuda e final.'] }) });

  /* ---------- conselhos práticos ---------- */
  const CONSELHOS = [
    [/\b(?:nervos\w*|ansios\w*|medo|tenso|tensa)\b.*\b(?:prova|teste|vestibular|enem|entrevista|apresenta\w*)\b|\b(?:prova|vestibular|enem)\b.*\b(?:nervos\w*|ansios\w*|medo)\b/, 'É normal ficar nervoso antes de algo importante: é o corpo se preparando.', ['Hoje: revise só os pontos principais, não tente aprender tudo de novo.', 'Durma bem. O sono guarda o que você estudou.', 'Na hora, respire devagar: puxe o ar em 4 segundos e solte em 6, umas 5 vezes.', 'Comece pelas questões que você sabe. Isso acalma e ganha tempo.']],
    [/\b(?:economiz\w*|poupar|guardar dinheiro|juntar dinheiro|sobrar dinheiro|dinheiro (?:nao )?(?:da|sobra|chega))\b/, 'Dá para economizar mesmo ganhando pouco. O segredo é saber para onde o dinheiro vai.', ['Anote todo gasto por 30 dias, até os pequenos. Eu posso guardar isso para você.', 'Separe um valor fixo assim que receber, mesmo que seja R$ 20. Guardar primeiro funciona melhor que guardar o que sobrar.', 'Corte o que você nem usa: assinaturas, taxas do banco, juros de cartão.', 'Faça lista antes do mercado e compare o preço por quilo.', 'Monte uma reserva para emergências antes de pensar em investir.']],
    [/\b(?:nao consigo dormir|insonia|dormir melhor|durmo mal|sono ruim)\b/, 'Dormir bem é treino para o corpo.', ['Deite e acorde no mesmo horário, até no fim de semana.', 'Desligue telas uns 30 minutos antes de deitar.', 'Evite café depois das 16h.', 'Quarto escuro, silencioso e fresco ajuda muito.']],
    [/\b(?:fome|o que (?:eu )?(?:como|comer|posso comer)|lanche|o que fazer (?:de|pra|para) (?:comer|janta\w*|almo\w*))\b/, 'Bora comer algo bom e rápido:', ['Sanduíche de pão com ovo mexido e tomate (10 min).', 'Fruta com aveia e iogurte, se quiser algo leve.', 'Arroz com ovo frito e salada: barato e sustenta.', 'Tapioca com queijo, se tiver a goma em casa.']],
    [/\b(?:presente|presentear)\b/, 'Presente bom é o que mostra que você prestou atenção na pessoa.', null],
    [/\b(?:recomenda|indica|sugere|sugira|indique)\b.*\blivros?\b|\b(?:livro bom|que livro (?:eu )?(?:leio|ler))\b/, 'Alguns livros bons, de vários tipos:', ['*Dom Casmurro*, de Machado de Assis: o ciúme de Bentinho e a dúvida sobre Capitu.', '*Capitães da Areia*, de Jorge Amado: meninos de rua em Salvador.', '*O Pequeno Príncipe*, de Saint-Exupéry: curto e cheio de ideias.', '*Vidas Secas*, de Graciliano Ramos: uma família fugindo da seca.', '*Torto Arado*, de Itamar Vieira Junior: duas irmãs no sertão da Bahia.']],
    [/\b(?:melhor (?:forma|jeito|maneira) de estudar|como (?:eu )?estudo|como estudar|dicas? de estudo)\b/, 'Estudar bem é mais sobre método do que sobre horas.', ['Monte um cronograma simples: poucas matérias por dia, sempre no mesmo horário.', 'Estude 25 minutos e descanse 5. Depois de 4 vezes, uma pausa maior.', 'Em vez de reler, teste-se: faça exercícios e simulados, e revise o que errou.', 'Revise no dia seguinte, depois de uma semana e depois de um mês.', 'Para o ENEM, treine a redação toda semana e faça provas antigas no tempo certo.']],
    [/^(?:me\s+)?(?:da|de|manda|fala|diz)\s+(?:um|uns)\s+conselhos?\b|\bconselho (?:do|para o|pro) dia\b|\bpreciso de um conselho\b/, um(['Conselho para hoje:', 'Um conselho simples:']), [um(['Faça hoje a tarefa que você vem adiando há dias. Só os primeiros 10 minutos: o resto vem.', 'Beba água agora e dê uma volta de 5 minutos. Cabeça descansada decide melhor.', 'Mande uma mensagem para alguém de quem você gosta e não fala faz tempo.', 'Escolha uma coisa só para terminar hoje. Uma coisa feita vale mais que dez começadas.'])]],
  ];
  function presente(n) {
    const quem = (/\b(?:para|pra|pro)\s+(?:a\s+|o\s+)?(?:minha|meu)?\s*(mae|pai|avo|irma|irmao|amig[oa]|namorad[oa]|esposa|marido|professor[a]?|filh[oa]|chefe)/.exec(n) || [])[1] || 'a pessoa';
    const gosta = (/\bgosta de\s+([a-z ]+?)(?:\s+e\s+|[,.?]|$)/.exec(n) || [])[1] || '';
    const ideias = /plant|jardim|flor/.test(gosta) ? ['Uma orquídea ou uma suculenta num vaso bonito.', 'Um kit de jardinagem com luvas, pazinha e sementes.', 'Um vaso autoirrigável para as plantas que ela mais cuida.', 'Um passeio a um jardim botânico ou a uma feira de plantas juntos.']
      : /cozinh|comida|doce|bolo/.test(gosta) ? ['Um avental com o nome bordado.', 'Um livro de receitas de família, escrito por você.', 'Um jantar feito por você, do começo ao fim.']
      : /ler|leitura|livro/.test(gosta) ? ['Um livro do autor favorito, com dedicatória.', 'Uma luminária de leitura.', 'Marcadores de página feitos à mão.']
      : /music|cantar|violao/.test(gosta) ? ['Uma playlist feita por você, com o porquê de cada música.', 'Ingresso para um show.', 'Um fone de ouvido simples e bom.']
      : ['Uma carta escrita à mão contando por que ela é importante.', 'Um álbum com fotos de vocês.', 'Uma experiência juntos: um passeio, um piquenique, um café.'];
    const NOMEQ = { mae: 'sua mãe', pai: 'seu pai', avo: 'sua avó ou seu avô', irma: 'sua irmã', irmao: 'seu irmão', amiga: 'sua amiga', amigo: 'seu amigo', namorada: 'sua namorada', namorado: 'seu namorado', esposa: 'sua esposa', marido: 'seu marido', professora: 'sua professora', professor: 'seu professor', filha: 'sua filha', filho: 'seu filho', chefe: 'seu chefe' };
    return `Ideias de presente para ${NOMEQ[quem] || 'essa pessoa'}${gosta ? ' que gosta de ' + gosta.trim() : ''}:\n\n${ideias.map(x => '- ' + x).join('\n')}\n\nUm bilhete escrito à mão junto vale quase tanto quanto o presente.`;
  }
  V.registra({ id: 'mente-conselho', nome: 'Conselhos práticos', prioridade: 20, exemplos: ['como faço para economizar dinheiro?', 'me dá uma ideia de presente para meu pai que gosta de música', 'me recomenda um livro'],
    entende(p) { if (p.texto.length > 260) return null; const n = p.norm; for (const c of CONSELHOS) if (c[0].test(n)) { if (c[2] == null && !/\b(?:ideia|sugest\w*|o que (?:dar|eu dou|comprar)|qual)\b/.test(n)) continue; return { certeza: .93, c }; } return null; },
    faz(p, d) { const [, intro, L] = d.c; if (!L) return pronto(presente(p.norm)); return pronto(`${intro}\n\n${L.map(x => '- ' + x).join('\n')}`, { passos: ['Conselhos gerais escritos para a VAMIA. Para saúde, dinheiro ou lei, confirme com quem é da área.'] }); } });

  /* ---------- pedidos curtos do dia a dia ---------- */
  const FRASES = ['Você não precisa ver o caminho inteiro. Só o próximo passo.', 'Feito hoje vale mais que perfeito um dia.', 'Quem tenta de novo já não é quem errou antes.', 'Devagar também é indo.', 'Coragem é medo com vontade de seguir.', 'Um pouco por dia vira muito no fim do ano.'], TRAVA = ['O rato roeu a roupa do rei de Roma.', 'Três pratos de trigo para três tigres tristes.', 'O peito do pé de Pedro é preto.', 'A aranha arranha a rã. A rã arranha a aranha.', 'Num ninho de mafagafos há sete mafagafinhos.'];
  const lista = t => t.split(/\s*(?:,|;|\n|\s+e\s+)\s*/).map(x => x.trim().replace(/[.?!]+$/, '')).filter(Boolean);
  function curtos(p) {
    const n = p.norm.replace(/[?!.]+$/, ''), t = p.texto.trim(); let m;
    if (/\b(?:ordem alfabetica|alfabeticamente)\b/.test(n) && (m = /[:]\s*([\s\S]+)$/.exec(t) || /alfab[ée]tica(?:mente)?\s+(?:os nomes\s+|as palavras\s+|essas palavras\s+)?([\s\S]+)$/i.exec(t))) { const L = lista(m[1]); if (L.length > 1) return L.sort((a, b) => a.localeCompare(b, 'pt-BR')).map((x, i) => `${i + 1}. ${x}`).join('\n'); }
    if ((m = /^(?:inverte|inverta|vira|escreve|fala|como fica|le|leia)\s+(?:a palavra\s+|o nome\s+|a frase\s+)?["“]?(.+?)["”]?(?:\s+(?:ao contrario|de tras (?:para|pra) frente|invertid[oa]))?$/.exec(n)) && (/^invert/.test(n) || /ao contrario|tras (?:para|pra) frente|invertid/.test(n)) && m[1].length < 60) { const i = n.indexOf(m[1]), o = (p.norm.length === t.length ? t.slice(i, i + m[1].length) : m[1]); return `**${[...o].reverse().join('').toLowerCase()}**`; }
    if (/\bfrases?\b.*\b(?:motiva\w*|inspira\w*|animo|incentivo|forca|bonita|de efeito)\b/.test(n)) return um(FRASES);
    if (/\btrava[- ]?linguas?\b/.test(n)) return um(TRAVA) + '\n\nAgora fala 3 vezes, bem rápido.';
    return null;
  }
  V.registra({ id: 'mente-curtos', nome: 'Pedidos rápidos', prioridade: 15, exemplos: ['põe em ordem alfabética: uva, banana, abacaxi', 'inverte a palavra amora', 'fala um trava-língua', 'quero uma frase motivadora'], entende(p) { if (p.texto.length > 400) return null; const r = curtos(p); return r ? { certeza: .94, r } : null; }, faz: (p, d) => pronto(d.r) });
  V.servico('mente', { historia, presente, raciocina: n => { for (const f of RAC) { const r = f(norm(n)); if (r) return r; } return null; } });
})(typeof window !== 'undefined' ? window : globalThis);
