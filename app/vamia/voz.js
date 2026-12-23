/* Voz da VAMIA: fala bonita com a voz do aparelho, um sintetizador próprio de reserva, conversa em tempo real e ditado.
   Nada sai do aparelho: voz de rede só entra se a pessoa permitir. */
(R => {
  const V = R.VAMIA; if (!V) return;
  const norm = V.norm, W = R.window || R, agora = () => (R.performance || Date).now(), espera = ms => new Promise(r => setTimeout(r, ms));

  /* ================= 1. números por extenso ================= */
  const N1 = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete dezoito dezenove'.split(' '), N10 = ',,vinte,trinta,quarenta,cinquenta,sessenta,setenta,oitenta,noventa'.split(','), N100 = ',cento,duzentos,trezentos,quatrocentos,quinhentos,seiscentos,setecentos,oitocentos,novecentos'.split(',');
  const G = [['', ''], ['mil', 'mil'], ['milhão', 'milhões'], ['bilhão', 'bilhões'], ['trilhão', 'trilhões']];
  const ate999 = (n, f) => { if (n === 100) return 'cem'; const o = []; let c = n / 100 | 0, r = n % 100; if (c) o.push(f && c > 1 ? N100[c].replace(/os$/, 'as') : N100[c]); if (r > 19) { o.push(N10[r / 10 | 0]); r %= 10; } if (r) o.push(f && r < 3 ? ['', 'uma', 'duas'][r] : N1[r]); return o.join(' e '); };
  const digitos = s => [...String(s)].filter(c => /\d/.test(c)).map(c => N1[+c]).join(' ');
  function extenso(n, f) {                   // n inteiro (número ou texto só com algarismos)
    let s = String(n).replace(/^-/, ''); const neg = String(n)[0] === '-'; if (!/^\d+$/.test(s)) return String(n); s = s.replace(/^0+(?=\d)/, ''); if (s.length > 15) return digitos(s); if (s === '0') return 'zero';
    const p = []; for (let i = s.length, k = 0; i > 0; i -= 3, k++) p.push([+s.slice(Math.max(0, i - 3), i), k]);
    const q = p.reverse().filter(x => x[0]); let o = '';
    q.forEach(([v, k], i) => { const t = k === 1 ? (v === 1 ? 'mil' : ate999(v, f) + ' mil') : ate999(v, f && !k) + (k ? ' ' + G[k][v === 1 ? 0 : 1] : ''); o += !i ? t : (i === q.length - 1 && (v < 101 || v % 100 === 0) ? ' e ' : ' ') + t; });
    return (neg ? 'menos ' : '') + o;
  }
  const O1 = ',primeiro,segundo,terceiro,quarto,quinto,sexto,sétimo,oitavo,nono'.split(','), O10 = ',décimo,vigésimo,trigésimo,quadragésimo,quinquagésimo,sexagésimo,septuagésimo,octogésimo,nonagésimo'.split(','), O100 = ',centésimo,ducentésimo,trecentésimo,quadringentésimo,quingentésimo,sexcentésimo,septingentésimo,octingentésimo,nongentésimo'.split(',');
  const ordinal = (n, f) => { if (n < 1 || n > 999) return extenso(n, f); const t = [O100[n / 100 | 0], O10[n % 100 / 10 | 0], O1[n % 10]].filter(Boolean).join(' '); return f ? t.replace(/o\b/g, 'a') : t; };
  const NUM = '(?:\\d{1,3}(?:\\.\\d{3})+(?!\\d)(?:,\\d+)?|\\d+(?:,\\d+)?)';      // 1.234,56 ou 1234,5
  const valor = s => parseFloat(s.replace(/\./g, '').replace(',', '.'));
  function numero(s, f) {                    // "1.234,05" -> palavras
    const [i, d] = s.replace(/\./g, '').split(','); let o = extenso(i, f); if (d === undefined) return o; const z = d.match(/^0*/)[0].length, r = d.slice(z);
    return o + ' vírgula ' + (d.length > 4 ? digitos(d) : [...Array(z).fill('zero'), ...(r ? [extenso(r, f)] : [])].join(' '));
  }
  const romano = s => { const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let t = 0; for (let i = 0; i < s.length; i++) t += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]]; return t; };
  /* a palavra depois do número é feminina? (2 pessoas -> duas) */
  const MASC = /^(dia|mapa|problema|sistema|programa|tema|poema|grama|quilograma|miligrama|planeta|cometa|idioma|drama|telegrama|diploma|clima|cinema|esquema|teorema|atleta|sofa|pijama|cha|gorila|colega|motorista|artista|turista|centena de milhar)s?$/, FEM = /^(vez|vezes|cidades?|noites?|partes?|mulher|mulheres|fontes?|chaves?|flor|flores|cores|cor|maes?|voz|vozes|aves?|redes?|frases?|classes?|series?|bases?|superficies?|especies?|mortes?|sedes?|leis?|luz|luzes|cruz|cruzes|maos|mao|fases?|metades?|tardes?|carnes?|pontes?|gentes?|nuvens?|ordens?|imagens?|viagens?|mensagens?|paginas?|unidades?|calorias?)$/;
  const feminino = w => { w = norm(w); return !MASC.test(w) && (FEM.test(w) || /(as?|[cs]ao|[cs]oes|dades?|gens?)$/.test(w) && !/^(mas|a|as|da|das|na|nas|para|e|ou|ja|la|fora|agora|ainda|apenas|cada)$/.test(w)); };

  /* ================= 2. texto escrito -> texto falado ================= */
  const MES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '), MD = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const UN = { 'km/h': ['quilômetro por hora', 'quilômetros por hora'], 'm/s²': ['metro por segundo ao quadrado', 'metros por segundo ao quadrado'], 'm/s': ['metro por segundo', 'metros por segundo'], 'km²': ['quilômetro quadrado', 'quilômetros quadrados'], 'm²': ['metro quadrado', 'metros quadrados'], m2: ['metro quadrado', 'metros quadrados'], 'cm²': ['centímetro quadrado', 'centímetros quadrados'], 'm³': ['metro cúbico', 'metros cúbicos'], m3: ['metro cúbico', 'metros cúbicos'], 'cm³': ['centímetro cúbico', 'centímetros cúbicos'], km: ['quilômetro', 'quilômetros'], cm: ['centímetro', 'centímetros'], mm: ['milímetro', 'milímetros'], nm: ['nanômetro', 'nanômetros'], m: ['metro', 'metros'],
    kg: ['quilo', 'quilos'], mg: ['miligrama', 'miligramas'], g: ['grama', 'gramas'], ml: ['mililitro', 'mililitros'], mL: ['mililitro', 'mililitros'], L: ['litro', 'litros'], l: ['litro', 'litros'], kWh: ['quilowatt-hora', 'quilowatts-hora'], mAh: ['miliampère-hora', 'miliampères-hora'], mA: ['miliampère', 'miliampères'], kW: ['quilowatt', 'quilowatts'], W: ['watt', 'watts'], V: ['volt', 'volts'], GHz: ['giga-hertz', 'giga-hertz'], MHz: ['mega-hertz', 'mega-hertz'], kHz: ['quilo-hertz', 'quilo-hertz'], Hz: ['hertz', 'hertz'],
    TB: ['terabaite', 'terabaites'], GB: ['gigabaite', 'gigabaites'], MB: ['megabaite', 'megabaites'], KB: ['quilobaite', 'quilobaites'], kB: ['quilobaite', 'quilobaites'], Mbps: ['megabit por segundo', 'megabits por segundo'], kcal: ['quilocaloria', 'quilocalorias', 1], cal: ['caloria', 'calorias', 1], ha: ['hectare', 'hectares'], bpm: ['batimento por minuto', 'batimentos por minuto'], dB: ['decibel', 'decibéis'], px: ['pixel', 'pixels'],
    '°C': ['grau', 'graus'], 'ºC': ['grau', 'graus'], '°F': ['grau Fahrenheit', 'graus Fahrenheit'], '°': ['grau', 'graus'], h: ['hora', 'horas', 1], hs: ['hora', 'horas', 1], hrs: ['hora', 'horas', 1], min: ['minuto', 'minutos'], ms: ['milissegundo', 'milissegundos'], s: ['segundo', 'segundos'], seg: ['segundo', 'segundos'], '%': ['por cento', 'por cento'], '‰': ['por mil', 'por mil'], x: ['vez', 'vezes', 1] };
  const reUN = new RegExp('(^|[^\\p{L}\\d,.])(' + NUM + ')(\\s?)(' + Object.keys(UN).sort((a, b) => b.length - a.length).map(k => k.replace('/', '\\/')).join('|') + ')(?![\\p{L}\\d²³])', 'gu');
  const DIN = { 'R$': ['real', 'reais', 'centavo', 'centavos'], 'US$': ['dólar', 'dólares', 'centavo', 'centavos'], 'U$': ['dólar', 'dólares', 'centavo', 'centavos'], $: ['dólar', 'dólares', 'centavo', 'centavos'], '€': ['euro', 'euros', 'centavo', 'centavos'], '£': ['libra', 'libras', 'centavo', 'centavos', 1] };
  const ESC = { mil: 1e3, mi: 1e6, milhao: 1e6, milhoes: 1e6, bi: 1e9, bilhao: 1e9, bilhoes: 1e9, tri: 1e12, trilhao: 1e12, trilhoes: 1e12 };
  const LETRA = { a: 'á', b: 'bê', c: 'cê', d: 'dê', e: 'é', f: 'éfe', g: 'gê', h: 'agá', i: 'i', j: 'jota', k: 'cá', l: 'éle', m: 'ême', n: 'êne', o: 'ó', p: 'pê', q: 'quê', r: 'érre', s: 'ésse', t: 'tê', u: 'u', v: 'vê', w: 'dáblio', x: 'xis', y: 'ípsilon', z: 'zê' }, soletra = s => [...norm(s)].map(c => LETRA[c] || (/\d/.test(c) ? N1[+c] : '')).filter(Boolean).join(' ');
  const SIGLA = { EUA: 'Estados Unidos', IA: 'i á', VAMIA: 'Vâmia', VAMTECH: 'Vam téc', HUD: 'râdi', OK: 'oquei', SOS: 'ésse ó ésse', USB: 'u ésse bê', 'Wi-Fi': 'uai fai', WiFi: 'uai fai', GPS: 'gê pê ésse', PDF: 'pê dê éfe', CEO: 'cê i ô', FAQ: 'perguntas frequentes', LED: 'léd', SAMU: 'Sâmu', SUS: 'Sús', USP: 'Úspi', COVID: 'Côvid', RAM: 'rân', PIX: 'Pix', CEP: 'Cépi', IBGE: 'i bê gê é', IDEB: 'Idéb', ENEM: 'Enêm', PIB: 'Píbi', PIS: 'Pis', MEC: 'Méc', INSS: 'i êne ésse ésse', AM: 'á eme', PM: 'pê ême', UE: 'u é', ID: 'i dê', TI: 'tê i', OAB: 'ó á bê', IOF: 'i ó éfe' }, LIDA = /^(ONU|NASA|OTAN|FIFA|UEFA|ANVISA|DETRAN|PROCON|SENAI|SENAC|SESI|SESC|FUNAI|IBAMA|INEP|AIDS|FUVEST|UNICAMP|UNESP|UNICEF|UNESCO|PETROBRAS|EMBRAPA|LIBRAS|IMAX|COPOM|SELIC|CAPES|FIES|PROUNI|SISU|MERCOSUL|OPEP|SIM|CAPS|BID|BIC)$/;
  const ABR = [[/\bSr\.ª|\bSra\./g, 'senhora'], [/\bSr\./g, 'senhor'], [/\bDra\./g, 'doutora'], [/\bDr\./g, 'doutor'], [/\bProfa\.|\bProf\.ª/g, 'professora'], [/\bProf\./g, 'professor'], [/\bAv\./g, 'Avenida'], [/\bR\.\s(?=[A-ZÀ-Ú][a-zà-ú])/g, 'Rua '], [/\bTrav\./g, 'Travessa'], [/\bp\.\s?ex\./gi, 'por exemplo'], [/\bex\.:/gi, 'exemplo:'], [/\bpágs?\.\s?(?=\d)/gi, 'página '], [/\bp\.\s?(?=\d)/g, 'página '], [/\bcap\.\s?(?=\d)/gi, 'capítulo '], [/\bséc\.\s?/gi, 'século '], [/\btel\.:?/gi, 'telefone'], [/\bobs\.:?/gi, 'observação:'], [/\b[Ee]tc\b(\.?)(?=(\s+\p{Lu}|\s*$)?)/gu, (m, p, s) => 'etcétera' + (s !== undefined ? p : '')], [/\bvs\.?(?=\s)/gi, 'versus'], [/\bs\/\s?(?=\p{L})/giu, 'sem '], [/\bc\/\s?(?=\p{L})/giu, 'com '], [/\b(?:n[º°.]|nº|núm\.)\s?(?=\d)/gi, 'número '], [/\baprox\.\s?/gi, 'aproximadamente '], [/\bmáx\.\s?/gi, 'máximo '], [/\bmín\.\s?/gi, 'mínimo '], [/\bCia\./g, 'Companhia'], [/\bLtda\.?/g, 'Limitada'], [/\bvc\b/gi, 'você'], [/\bpq\b/gi, 'porque'], [/\btb\b/gi, 'também'], [/\bblz\b/gi, 'beleza'], [/\bobg\b/gi, 'obrigado']];
  const UF = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
  const EMO = { '👍': 'joia', '👎': 'não gostei', '❤': 'coração', '😂': 'rindo muito', '😀': 'sorriso', '😊': 'sorriso', '😢': 'chorando', '😭': 'chorando muito', '😡': 'com raiva', '😮': 'surpresa', '😍': 'apaixonado', '😉': 'piscadinha', '🤔': 'pensando', '🙏': 'mãos juntas', '👏': 'palmas', '🎉': 'festa', '🔥': 'fogo', '⚠': 'atenção', '✅': 'certo', '❌': 'errado', '☀': 'sol', '🌧': 'chuva', '⭐': 'estrela', '🚗': 'carro', '🏠': 'casa', '📞': 'telefone', '🎂': 'bolo de aniversário', '🐶': 'cachorro', '🐱': 'gato', '💙': 'coração azul', '🇧🇷': 'bandeira do Brasil' };
  const reEmo = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}[\uFE0F\u200D\u20E3\p{Emoji_Modifier}\p{Extended_Pictographic}]*)/gu;
  const url = u => { const m = u.replace(/^https?:\/\//i, '').replace(/^www\./i, '').match(/^([^/?#:]+)(.*)$/); if (!m) return 'link'; const resto = m[2].replace(/^[:/?#]+|\/$/g, ''); return m[1].split('.').map(x => /^(br|tv|io)$/.test(x) ? x === 'br' ? 'bê érre' : soletra(x) : x === 'org' ? 'órgui' : x).join(' ponto ') + (resto ? resto.length < 18 && /^[a-zà-ú/-]+$/i.test(resto) ? ' barra ' + resto.replace(/\//g, ' barra ').replace(/-/g, ' ') : ', e o resto do endereço' : ''); };
  const correio = e => e.replace(/@/g, ' arroba ').replace(/\./g, ' ponto ').replace(/_/g, ' sublinhado ').replace(/-/g, ' hífen ').replace(/\+/g, ' mais ').replace(/\d+/g, m => ' ' + (m.length > 3 ? digitos(m) : extenso(m)) + ' ').replace(/\bbr\b/g, 'bê érre');
  const horaDita = (h, m, s, pre) => {      // devolve com a preposição certa: "às 12:00" -> "ao meio-dia"
    h = +h; m = +m; let a = h === 0 ? 'meia-noite' : h === 12 ? 'meio-dia' : null; const p = (pre || '').trim().toLowerCase(), r = m === 30 && h < 13 && !s ? ' e meia' : m ? ' e ' + extenso(m) : '';
    if (a) return (p ? ({ 'às': h ? 'ao ' : 'à ', as: h ? 'ao ' : 'à ', das: h ? 'do ' : 'da ' })[p] || pre : '') + a + r + (s && +s ? ' e ' + extenso(s) + ' segundos' : '');
    if (h === 1 && p) pre = ({ 'às': 'à ', as: 'à ', das: 'da ' })[p] || pre;
    return (pre || '') + extenso(h, 1) + (m && h !== 1 && !(s && +s) ? r : (h === 1 ? ' hora' : ' horas') + r) + (s && +s ? ' minutos e ' + extenso(s) + ' segundos' : '');
  };
  const DUR = (m, h, n) => extenso(h, 1) + (+h === 1 ? ' hora e ' : ' horas e ') + extenso(n) + (+n === 1 ? ' minuto' : ' minutos');
  const grupos = s => s.split(/\D+/).filter(Boolean).map(g => digitos(g)).join(', ');
  const FR = [, , ['meio', 'meios'], ['terço', 'terços'], ['quarto', 'quartos'], ['quinto', 'quintos'], ['sexto', 'sextos'], ['sétimo', 'sétimos'], ['oitavo', 'oitavos'], ['nono', 'nonos'], ['décimo', 'décimos']];
  const dataOk = (d, m) => m > 0 && m < 13 && d > 0 && d <= MD[m - 1], diaMes = (d, m) => (+d === 1 ? 'primeiro' : extenso(+d)) + ' de ' + MES[m - 1];
  const cru = s => String(s).replace(/<\/?[a-z!][^<>]{0,400}>/gi, ' ').replace(/[\u0000-\u0008\u000b-\u001f\u200b\u2060\ufeff]/g, '');
  /* deixa um parágrafo pronto para ser dito em português */
  function leitura(s, o = {}) {
    s = String(s); if (s.length > 1500) { const p = []; while (s.length) { let k = s.length; if (k > 1200) { k = s.lastIndexOf('. ', 1200) + 1; if (k < 300) k = s.lastIndexOf(' ', 1200); if (k < 1) k = 1200; } p.push(leitura(s.slice(0, k), o)); s = s.slice(k); } return p.filter(Boolean).join(' '); }      // em pedaços: o tempo cresce junto com o texto, não ao quadrado
    s = ' ' + cru(s).replace(/\u00a0/g, ' ') + ' ';
    s = s.replace(/!?\[([^\]\n]{0,300})\]\((?:[^()\s]|\([^()\s]*\))*(?:\s"[^"]*")?\)/g, '$1').replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, m => ' ' + correio(m.replace(/[.-]+$/, '')) + (/[.]$/.test(m) ? '.' : ' ')).replace(/\bhttps?:\/\/[^\s<>"')]+|\bwww\.[^\s<>"')]+/gi, m => { const f = m.match(/[.,;:!?]+$/); return ' ' + url(f ? m.slice(0, -f[0].length) : m) + (f ? f[0] : ''); }).replace(/(^|[\s(])((?:[a-z0-9-]+\.)+(?:com|org|net|gov|edu|io|dev|app)(?:\.br)?)((?:\/[^\s)]*)?)(?=[\s,.;:!?)]|$)/gi, (m, a, d, r) => a + url(d + r));
    s = s.replace(/\*\*|__|~~|`/g, '').replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,;:!?])/g, '$1$2').replace(/#(?=\p{L})/gu, 'hashtag ');
    const so = !s.replace(reEmo, '').trim(); s = s.replace(reEmo, m => { const e = EMO[m] || EMO[m.replace(/[\uFE0F\p{Emoji_Modifier}]/gu, '')]; return so || o.emojis ? ' ' + (e || (so ? 'figurinha' : '')) + ' ' : ' '; }).replace(/[\uFE0F\u200D]/g, '');
    for (const [r, t] of ABR) s = s.replace(r, t);
    /* documentos, telefones, datas, horas */
    s = s.replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b|\b\d{5}-\d{3}\b/g, m => grupos(m)).replace(/(\+\d{1,3}\s?)?(\(\d{2}\)\s?|\b\d{2}\s)?\b(9?\d{4})[-\s](\d{4})\b(?!-)/g, (m, p, d, a, b) => !d && !p && (!/-/.test(m) || /^(19|20)\d\d$/.test(a) && /^(19|20)\d\d$/.test(b)) ? m : (p ? 'mais ' + extenso(p.replace(/\D/g, '')) + ', ' : '') + (d ? grupos(d) + ', ' : '') + digitos(a) + ', ' + digitos(b)).replace(/\b0800[\s-]?\d{3}[\s-]?\d{3,4}\b/g, m => 'zero oitocentos, ' + grupos(m.slice(4).trim())).replace(/\b((?:ligu?e|ligar|disque|discar|telefone|número|chame|chamar)(?:\s(?:para|pro|pra|o|do|no|de|é))*\s)(1\d\d)\b/gi, (m, a, n) => a + digitos(n));
    s = s.replace(/\b(\d{4})-(\d{2})-(\d{2})(?:T(\d\d):(\d\d)\S*)?\b/g, (m, a, k, d, h, n) => dataOk(+d, +k) ? diaMes(d, k) + ' de ' + extenso(a) + (h ? ', ' + horaDita(h, n, 0, 'às ') : '') : m).replace(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{4}|\d{2})\b/g, (m, d, k, a) => dataOk(+d, +k) ? diaMes(d, k) + ' de ' + extenso(a.length === 2 ? (+a < 70 ? '20' : '19') + a : a) : m)
      .replace(/(\b(?:dia|em|até|desde|no|do|de|para|pra|a|e)\s)?\b(\d{1,2})\/(\d{1,2})\b(?!\s*[=\d/])/gi, (m, p, d, k) => dataOk(+d, +k) && (d.length + k.length > 2 && k.length === 2 || /^(dia|até|desde|em)\s/i.test(p || '')) ? (p || '') + diaMes(d, k) : m).replace(/\b1[º°o](?=\s+de\s+\p{L})/gu, 'primeiro');
    s = s.replace(/(^|[^\d:])(?<!(?:às|as|das|à)\s)(\d+)\s?h\s?(\d+)\s?min\b/gi, (m, a, h, n) => a + DUR(m, h, n)).replace(/(^|[^\d:])((?:às|as|das|à)\s)?([01]?\d|2[0-3])(?::([0-5]\d)(?::([0-5]\d))?|h([0-5]\d))(?:\s?(?:h|hs|hrs|min))?(?![\d:\p{L}])/giu, (m, a, p, h, n, g, n2) => a + horaDita(h, n || n2, g, p)).replace(/\b(\d+)\s?h\s?(\d+)\s?min\b/g, DUR).replace(/((?:^|\s)(?:às|as|das)\s)(0?[01]|12)\s?(?:h|hs|hrs|horas)\b/gi, (m, p, h) => p.match(/^\s*/)[0] + horaDita(h, 0, 0, p.trim() + ' '));
    /* dinheiro, medidas, contas */
    s = s.replace(new RegExp('([-−–]\\s?)?(R\\$|US\\$|U\\$|\\$|€|£)\\s?([-−])?(' + NUM + ')(?:\\s?(mil(?:h(?:ão|ões))?|bilh(?:ão|ões)|trilh(?:ão|ões)|mi|bi|tri)\\b)?', 'g'), (m, n1, c, n2, n, e) => {
      const D = DIN[c], f = !!D[4], me = n1 || n2 ? 'menos ' : ''; if (e) { const k = norm(e), x = valor(n), g = { mil: 'mil', mi: x < 2 ? 'milhão' : 'milhões', bi: x < 2 ? 'bilhão' : 'bilhões', tri: x < 2 ? 'trilhão' : 'trilhões' }[k] || e; return me + numero(n, f && k === 'mil') + ' ' + g + (k === 'mil' ? ' ' : ' de ') + D[1]; }
      let [i, d = ''] = n.replace(/\./g, '').split(','); if (d.length > 2) return me + numero(n) + ' ' + D[1]; const ce = +((d + '00').slice(0, 2)), v = +i, a = v || !ce ? extenso(i, f) + (v >= 1e6 && v % 1e6 === 0 ? ' de ' : ' ') + D[v === 1 ? 0 : 1] : ''; return me + a + (ce ? (a ? ' e ' : '') + extenso(ce) + ' ' + D[ce === 1 ? 2 : 3] : ''); });
    s = s.replace(/\bv?(\d+)\.(\d+)\.(\d+)(?!\d|\.\d)/g, (m, a, b, c) => /^\d{1,3}(\.\d{3})+$/.test(m) ? m : [a, b, c].map(x => extenso(x)).join(' ponto ')).replace(/\b(\d+)\.(\d+)\b/g, (m, a, b) => b.length === 3 && a.length < 4 && a !== '0' ? m : a + ',' + b);
    s = s.replace(/(^|[\s(=])[-−](?=\d)/g, '$1menos ').replace(new RegExp('(' + NUM + ')\\s?[-–—]\\s?(' + NUM + ')(?=\\s?(?:%|°|\\p{L}|[.,;)]|\\s|$))', 'gu'), (m, a, b) => /\s[-–]\s/.test(m) || valor(b) <= valor(a) ? a + ' menos ' + b : a + ' a ' + b).replace(/\b(\d+)[x×](\d+)\b/g, (m, a, b) => a.length > 1 && b.length > 1 ? a + ' por ' + b : a + ' vezes ' + b).replace(/(\d|\))\s?[x×*·]\s?(?=[\d(])/g, '$1 vezes ').replace(/(\d|\))\s?÷\s?(?=[\d(])/g, '$1 dividido por ').replace(/\b(\d)\/(\d|10)\b(?!\s*[=/\d])/g, (m, a, b) => +b > 1 && +a ? extenso(a) + ' ' + FR[+b][+a > 1 ? 1 : 0] : m).replace(/(\d|\))\s?\/\s?(?=[\d(])/g, '$1 dividido por ').replace(/(\d)\s?\+\s?(?=[\d(])/g, '$1 mais ').replace(/(\d|\p{L})\^(\d+)/gu, (m, a, b) => a + ' elevado a ' + extenso(b)).replace(/√\s?/g, 'raiz de ').replace(/([\d\p{L})])²(?![\p{L}])/gu, (m, a, i, t) => /(?:k|c|m)?m$/.test(t.slice(Math.max(0, i - 2), i + 1)) && /\d\s?[kc]?m$/.test(t.slice(Math.max(0, i - 6), i + 1)) ? m : a + ' ao quadrado').replace(/([\d\p{L})])³/gu, (m, a, i, t) => /\d\s?[kc]?m$/.test(t.slice(Math.max(0, i - 6), i + 1)) ? m : a + ' ao cubo');
    s = s.replace(/(\d+)\s?a\s(\d+)\s?(%|°C|ºC|km\/h|km|kg|cm|mm|m|g|h|min|anos)(?!\p{L})/gu, (m, a, b, u) => { const U = UN[u]; return extenso(a, U && U[2]) + ' a ' + extenso(b, U && U[2]) + ' ' + (U ? U[1] : u); });
    s = s.replace(reUN, (m, a, n, sp, u) => { const U = UN[u], v = valor(n); if ((u === 'm' || u === 's' || u === 'g' || u === 'l' || u === 'x' || u === 'h') && sp === ' ' && u === 'x') return m; return a + numero(n, U[2]) + ' ' + U[v < 2 && v !== 0 || v === 0 && u !== '%' ? 0 : 1]; });
    s = s.replace(/(\d+)([ºª°])(?!\p{L})/gu, (m, n, g) => ordinal(+n, g === 'ª')).replace(/\b((?:século|capítulo|volume|ato|título|artigo|tomo|parte|fase|guerra mundial|rei|rainha|papa|dom|luís|joão|pedro|henrique|carlos|bento|elizabeth|isabel|paulo|pio)(?:\s[A-ZÀ-Ú][a-zà-ú]+)?)\s([IVXLC]+)\b/gi, (m, a, r) => { if (r !== r.toUpperCase()) return m; const n = romano(r), p = norm(a), ord = n < 11 && !/^(capitulo|volume|ato|titulo|artigo|tomo|parte|fase)/.test(p); return a + ' ' + (ord ? ordinal(n, /^(rainha|elizabeth|isabel|guerra)/.test(p)) : extenso(n)); });
    s = s.replace(new RegExp('(^|[^\\p{L}\\d])(' + NUM + ')(?=(\\s+(?:mil\\s+)?)([\\p{L}]+)?)', 'gu'), (m, a, n, sp, w) => a + (/^0\d/.test(n) && !/,/.test(n) ? digitos(n) : numero(n, w && !/,/.test(n) && feminino(w)))).replace(new RegExp(NUM, 'g'), m => ' ' + (/^0\d/.test(m) && !/,/.test(m) ? digitos(m) : numero(m)) + ' ');
    /* sinais e siglas */
    s = s.replace(/(^|\s)(km\/h|m\/s|km|cm|mm|kg|m²|km²|ml|°C)(?=[\s,.;:!?)])/g, (m, a, u) => a + UN[u][1]);
    s = s.replace(/\s?(?:->|→|⇒|=>)\s?/g, ', ').replace(/≈|~(?=\s?\p{L})/gu, ' cerca de ').replace(/≠/g, ' diferente de ').replace(/≤|<=/g, ' menor ou igual a ').replace(/≥|>=/g, ' maior ou igual a ').replace(/=/g, ' igual a ').replace(/\s<\s/g, ' menor que ').replace(/\s>\s/g, ' maior que ').replace(/[<>|\\{}[\]^~]/g, ' ').replace(/±/g, ' mais ou menos ').replace(/π/g, ' pi ').replace(/∞/g, ' infinito ').replace(/\+/g, ' mais ').replace(/&/g, ' e ').replace(/@/g, ' arroba ').replace(/%/g, ' por cento ').replace(/§/g, ' parágrafo ').replace(/©|®|™/g, ' ').replace(/€/g, ' euros ').replace(/\$/g, ' cifrão ').replace(/°/g, ' graus ').replace(/#/g, ' número ').replace(/\be\/ou\b/gi, 'e ou').replace(/(\p{L})\/(\p{L})/gu, '$1 ou $2').replace(/[*_]+/g, ' ').replace(/["“”«»]/g, '').replace(/\s?\(\s?([^()]*)\s?\)/g, ', $1,').replace(/[()]/g, ' ').replace(/\s[-–—]+\s/g, ', ').replace(/[•·]/g, ' ');
    s = s.replace(/\b(\p{Lu}{3,})(\s\p{Lu}{3,})+\b/gu, m => m.split(' ').some(w => SIGLA[w]) ? m : m.toLowerCase()).replace(/(?<![\p{L}-])(Wi-?Fi|\p{Lu}{2,}s?)(?![\p{L}])/gu, m => { const w = m.replace(/s$/, ''); if (SIGLA[m] || SIGLA[w]) return SIGLA[m] || SIGLA[w]; if (UF[m]) return UF[m]; if (LIDA.test(w) || w.length > 5) return w[0] + w.slice(1).toLowerCase(); return soletra(w); });
    return s.replace(/,(\s*,)+/g, ',').replace(/,\s*([.;:!?])/g, '$1').replace(/([:;.!?])\s*,/g, '$1').replace(/\s+([,.;:!?])/g, '$1').replace(/^[\s,;:.]+/, '').replace(/\s+/g, ' ').trim();
  }

  /* ================= 3. frases, pausas e entonação ================= */
  const TOM = { normal: { v: 1, g: 1, a: 1 }, calmo: { v: .88, g: .94, a: .9 }, animado: { v: 1.08, g: 1.16, a: 1 }, serio: { v: .94, g: .86, a: 1 }, sussurrado: { v: .86, g: .8, a: .3 } };
  function* blocos(txt) {                    // Markdown -> pedaços com função; preguiçoso: texto enorme não trava
    const L = String(txt).replace(/\r/g, '').split('\n'); let par = []; const fim = function* () { if (par.length) { yield { q: 'p', t: par.join(' ') }; par = []; } };
    for (let i = 0; i < L.length; i++) {
      const l = L[i].trim(); let m;
      if (/^(```|~~~)/.test(l)) { yield* fim(); let n = 0; const f = l.slice(0, 3); while (++i < L.length && !L[i].trim().startsWith(f)) n++; yield { q: 'fala', t: n ? 'Aqui tem um código de ' + extenso(n, 1) + (n === 1 ? ' linha' : ' linhas') + ', que está na tela.' : '' }; continue; }
      if (!l) { yield* fim(); continue; } if (/^([-*_]\s?){3,}$/.test(l)) { yield* fim(); continue; }
      if (/^\|.*\|$/.test(l) && /^\|?[\s:|-]+\|?$/.test((L[i + 1] || '').trim()) && /-/.test(L[i + 1])) { yield* fim(); const cel = x => x.trim().replace(/^\||\|$/g, '').split('|').map(y => y.trim()), c = cel(l); i += 2; let n = 0; for (; i < L.length && /^\s*\|/.test(L[i]); i++) if (++n <= 8) yield { q: 'item', t: cel(L[i]).map((x, k) => x && (c[k] ? c[k] + ': ' + x : x)).filter(Boolean).join('; ') + '.' }; i--; if (n > 8) yield { q: 'fala', t: 'E mais ' + extenso(n - 8, 1) + (n === 9 ? ' linha' : ' linhas') + ' na tela.' }; continue; }
      if (m = l.match(/^#{1,6}\s+(.*?)\s*#*$/)) { yield* fim(); yield { q: 'titulo', t: m[1] }; continue; }
      if (m = l.match(/^(?:[-*+•]|(\d+)[.)])\s+(?:\[[ xX]\]\s*)?(.*)$/)) { yield* fim(); yield { q: 'item', t: (m[1] ? m[1] + ': ' : '') + m[2] }; continue; }
      par.push(l.replace(/^>\s?/, ''));
    }
    yield* fim();
  }
  const NAOFIM = /(?:^|\s)(?:\p{Lu}|art|fig|vol|ed)\.$/u;
  function parte(t, max = 170) {             // corta em frases e, se longas, em vírgulas: é o que evita o corte do Chrome aos 15 s
    const F = []; let a = ''; for (const x of t.match(/[^.!?…;:]+(?:[.!?…;:]+(?=\s|$)|[.!?…;:]+|$)/g) || []) { a += x; if (/[.!?…;:]$/.test(a) && !NAOFIM.test(a) && !(/[:;]$/.test(a) && a.length < 40)) { F.push(a.trim()); a = ''; } } if (a.trim()) F.push(a.trim());
    return F.flatMap(f => { const o = []; while (f.length > max) { let k = f.lastIndexOf(', ', max); if (k < max / 3) k = f.lastIndexOf(' ', max); if (k < 1) k = max; o.push(f.slice(0, k + 1).trim()); f = f.slice(k + 1).trim(); } if (f) o.push(f); return o; });
  }
  const QU = /^(?:e |mas |entao )*(?:o que|que|quem|qual|quais|quando|onde|aonde|como|quanto|quantos|quantas|por que|porque|pra que|para que|cade)\b/;
  function* frases(txt, o = {}) {            // [{ t, pausa (ms), v (velocidade), g (altura), q }]
    const pt = !o.lang || /^pt/i.test(o.lang);
    for (const b of blocos(txt)) {
      const t = pt ? leitura(b.t, o) : cru(b.t).replace(reEmo, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#|]/g, ' ').replace(/\s+/g, ' ').trim(); if (!/[\p{L}\d]/u.test(t)) continue;
      const P = parte(t, o.max); for (let i = 0; i < P.length; i++) {
        let f = P[i], v = 1, g = 1, pausa = 320; const c = f.slice(-1), fim = i === P.length - 1;
        if (c === '?') { g = QU.test(norm(f)) ? 1.04 : 1.1; pausa = 420; } else if (c === '!') { g = 1.07; v = 1.03; } else if (c === '…') { v = .93; pausa = 550; } else if (c === ':' || c === ';') pausa = 240; else if (!/[.]/.test(c)) pausa = fim ? 320 : 120;
        if (b.q === 'titulo') { v *= .95; pausa = 520; if (!/[.!?:]$/.test(f)) f += '.'; } else if (b.q === 'item') { pausa = Math.max(pausa, 300); if (!/[.!?:;,]$/.test(f)) f += '.'; } else if (fim) pausa = Math.max(pausa, 480);
        yield { t: f, pausa, v, g, q: b.q };
      }
    }
  }

  /* ================= 4. letras -> sons (regras do português do Brasil) ================= */
  const VOG = /[aeiouáéíóúâêôãõàüy]/, AC = /[áéíóúâêô]/, UFALA = /^(lingui|linguí|tranqu|frequ|cinqu|pingui|pinguim|sequ[eê]n|consequ[eê]|aguent|delinqu|bilíngue|equin|eloqu|quinqu|sequestr|ungui|ubiqu)/;
  function unidades(w) {
    const U = [], uf = UFALA.test(w); for (let i = 0; i < w.length; i++) { const d = w.substr(i, 2), p = w[i + 2] || '';
      if (/^(ch|lh|nh)$/.test(d) && VOG.test(p)) { U.push({ c: d }); i++; } else if (/^(qu|gu)$/.test(d) && /[eéêií]/.test(p)) { U.push({ c: uf ? d[0] + 'w' : d, o: d }); i++; } else if (/^[qg]ü$/.test(d)) { U.push({ c: d[0] + 'w', o: d }); i++; } else if (/^(qu|gu)$/.test(d) && /[aoáóãâôõ]/.test(p)) { U.push({ c: d[0] + 'w', o: d }); i++; }
      else if (VOG.test(w[i]) && !(w[i] === 'y' && VOG.test(p) && i === 0)) U.push({ c: w[i] === 'y' ? 'i' : w[i], o: w[i], v: 1 }); else U.push({ c: w[i] }); }
    return U;
  }
  function silabas(w) {                      // -> [{ on, nu, co, txt }] pela escrita
    w = w.toLowerCase().replace(/[^a-zà-ÿ]/g, ''); const U = unidades(w), S = []; let cons = [], ac = false;
    for (let i = 0; i < U.length;) {
      if (!U[i].v) { cons.push(U[i++]); continue; } let j = i; while (j < U.length && U[j].v) j++; const seq = U.slice(i, j), q1 = U[j], q2 = U[j + 1], quebra = q1 && (q1.c === 'nh' || /^[lmnrz]$/.test(q1.c) && (!q2 || !q2.v)), fim = j === U.length || j === U.length - 1 && U[j].c === 's';
      for (let k = 0; k < seq.length;) {
        const a = seq[k].c, b = seq[k + 1] && seq[k + 1].c, c = seq[k + 2] && seq[k + 2].c; let n = 1;
        if (b && /^(ão|ãe|õe|ãi)$/.test(a + b)) n = 2; else if (b && /[iu]/.test(b) && a !== b && !(c === undefined && quebra) && !(b === 'i' && c === 'u') && !(/[íú]/.test(a))) n = 2; else if (b && k + 2 === seq.length && fim && ac && /[iu]/.test(a) && /[aeo]/.test(b)) n = 2;
        const nu = seq.slice(k, k + n), s = { on: [], nu, co: [] };
        if (cons.length) { let m = cons.length - 1; const L = cons; if (S.length) { if (m > 0 && /^[lr]$/.test(L[m].c) && /^[pbtdkgcfv]$/.test(L[m - 1].c)) m--; S[S.length - 1].co.push(...L.slice(0, m)); s.on = L.slice(m); } else s.on = L.slice(); cons = []; }
        if (nu.some(x => AC.test(x.c))) ac = true; S.push(s); k += n;
      }
      i = j;
    }
    if (S.length) S[S.length - 1].co.push(...cons); else if (cons.length) S.push({ on: cons, nu: [], co: [] });
    S.forEach(s => { s.txt = [...s.on, ...s.nu, ...s.co].map(x => x.o || x.c).join(''); }); return S;
  }
  function tonica(S) {                       // posição da sílaba forte
    let i = S.findIndex(s => s.nu.some(x => AC.test(x.c))); if (i >= 0) return i; i = S.findIndex(s => s.nu.some(x => /[ãõ]/.test(x.c))); if (i >= 0) return i;
    const u = S[S.length - 1], nu = u.nu.map(x => x.c).join(''), co = u.co.map(x => x.c).join(''); if (S.length < 2) return 0; return /^[aeo]$/.test(nu) && /^s?$/.test(co) || /^[ae]$/.test(nu) && /^(m|ns)$/.test(co) ? S.length - 2 : S.length - 1;
  }
  const FRACAS = new Set('o a os as um uma de do da dos das em no na nos nas que se me te lhe e ou por para pra com mas ao aos à às seu sua meu minha'.split(' '));
  const JEITO = { vamia: 'vâmia', whatsapp: 'uótizápi', bluetooth: 'blutúfi', site: 'sáiti', sites: 'sáitis', google: 'gúgou', chrome: 'crômi', internet: 'internéti', email: 'imêiu', 'e-mail': 'imêiu', youtube: 'iutúbi', app: 'épi', online: 'onláini', software: 'sófituér', download: 'daunlôudi', show: 'chôu', link: 'línqui', links: 'línquis', chat: 'chéti', tv: 'tevê', obrigado: 'obrigádu', ok: 'oquêi', kilo: 'quilo', yes: 'iés', pc: 'pecê', feedback: 'fidibéqui', designer: 'dizáiner', smartphone: 'ismartifôni', notebook: 'nôtibúqui', wifi: 'uaifai' };
  /* e/o fortes sem acento: aberto ou fechado (regra geral + listas; não há como acertar sempre) */
  const ABE = /^(ela|elas|ele[bv]|dela|dela?s|nela|pela|janela|panela|cela|vela|tela|bela|belo|velh[oa]s?|cert[oa]s?|pert[oa]|abert[oa]s?|terra|guerra|serra|festas?|testa|leste|oeste|neste|sete|dez|mulher|quer|qualquer|colher|papel|hotel|pastel|mel|fiel|anel|quartel|inferno|inverno|moderno|governo|eterno|caderno|externo|interno|terno|processo|sucesso|acesso|progresso|congresso|expresso|excesso|completo|direto|objeto|projeto|neto|teto|afeto|concreto|correto|deserto|concerto|exerce|pede|perde|serve|deve|leve|breve|neve|greve|remédio|era|espera|primavera|acontece|parece|esquece|conhece|merece|resto|gesto|protesto|hoteis|ferro|zero|severo|quero|erro|espero|mero|velocidade|metro|metros|quilometro)$/,
    FEC = /^(preço|cabel[oa]|gel[oa]|pel[oa]s?|cer[ae]ja|verde|este|estes|esse|esses|ele|eles|aquele|aqueles|dele|deles|nele|deste|desse|mesm[oa]s?|mes[ae]s?|teve|esteve|fez|vez|vezes|três|mês|segred[oa]|medo|cedo|dedo|azedo|seco|pret[oa]s?|espelh[oa]|vermelh[oa]s?|conselho|joelho|orelha|ovelha|abelha|cerveja|igreja|bandeja|desejo|beijo|queij[oa]|começo|endereço|terço|berço|seda|moeda|rede|sede|parede|treze|quinze|onze|doze|hoje|boca|boba|bolo|todo|toda|todos|todas|senhor|amor|cor|dor|flor|professor|doutor|calor|valor|favor|motor|setor|computador|telefone|nome|fome|como|dono|sono|gosto|agosto|rosto|posto|moço|pescoço|almoço|esforço|corpo|porto|morto|torto|forno|torno|jogo|fogo|povo|novo|ovo|polvo|troco|pouco|oco|bolsa|folha|bolha|escolha|rolha|força|forma|gota|esposo|logro|lobo|globo|sopro|gostoso)$/;
  function aberta(v, w, S, i) {
    const n = S[i + 1], s = S[i], co = s.co.map(x => x.c).join(''), x = norm(n ? n.txt : ''), fv = n ? norm(n.nu.map(z => z.c).join('')) : '', on = n ? norm(n.on.map(z => z.c).join('')) : ''; if (FEC.test(w)) return false; if (ABE.test(w)) return true;
    if (v === 'e') { if (!n) return /^(l)$/.test(co); if (/^(j|z|d)/.test(on) && !/^de/.test(x) || on === 's' && !co && fv === 'a' || /^(lh|nh|ch|ç)/.test(n.on[0] && n.on[0].c)) return false; if (fv === 'o' && /^(t|c|l|g)$/.test(on) && !co) return on !== 't'; return true; }
    if (!n) return /^(l|z)$/.test(co) || co === 'r' && /^(melhor|pior|maior|menor|redor)$/.test(w); return fv !== 'o' && fv !== 'os' || co === 'r' && false;
  }
  const XKS = /^(tax|fix|sex|nex|anex|conex|complex|reflex|toxi|toxic|oxig|oxi|crucifix|box|flex|lexic|ortodox|flux|axil|prefix|sufix|saxof|convex|perplex|paradox|maxi|intoxic|asfix|clímax|inflex|afix|látex|durex|hexa|proxi(?!m)|lux)/, XS = /^(proxim|aproxim|maxim|auxil|trouxe|sintax)/;
  function sons(w, o = {}) {                 // -> [{ f: som, t: força (2 forte, 1 média, 0 fraca), s: sílaba }]
    w = w.toLowerCase().replace(/[^a-zà-ÿ-]/g, ''); if (JEITO[w]) { w = JEITO[w]; } if (/-/.test(w)) return w.split('-').filter(Boolean).flatMap(x => sons(x)); if (!w) return [];
    if (/^muit[oa]s?$/.test(w)) return [['m', 0, 0], ['u~', 2, 0], ['j~', 0, 0], ['t', 0, 1], [w[4] === 'o' ? 'u' : 'a', 0, 1], ...(w[5] ? [['s', 0, 1]] : [])].map(([f, t, s]) => ({ f, t, s }));
    const n0 = norm(w), S = silabas(w), T = tonica(S), P = [], fraca = FRACAS.has(w), ul = S.length - 1; const poe = (f, i, t = 0) => P.push({ f, t, s: i });
    if (w === 'e') return [{ f: 'i', t: 0, s: 0 }]; if (/^[bcdfghjklmnpqrstvwxz]$/.test(w)) return sons(LETRA[w]);
    S.forEach((s, i) => {
      const st = i === T && !fraca ? 2 : i === T ? 1 : 0, prox = S[i + 1], v0 = s.nu[0] ? s.nu[0].c : '', cg = s.co.map(x => x.c).join(''), eF = i === ul && i > T || fraca && S.length === 1, on = s.on;
      on.forEach((u, k) => {                 // consoantes antes da vogal
        const c = u.c, p = on[k + 1] ? on[k + 1].c : v0, ant = k ? on[k - 1].c : i ? (S[i - 1].co.length ? S[i - 1].co[S[i - 1].co.length - 1].c : 'V') : '', br = /[eiéêíü]/.test(p); let f;
        if (c === 'c') f = br ? 's' : 'k'; else if (c === 'ç') f = 's'; else if (c === 'ch') f = 'S'; else if (c === 'g') f = br ? 'Z' : 'g'; else if (c === 'gu') f = 'g'; else if (c === 'qu' || c === 'q') f = 'k'; else if (c === 'h') return; else if (c === 'j') f = 'Z'; else if (c === 'lh') f = 'L'; else if (c === 'nh') f = 'N';
        else if (c === 'r') f = !k && (ant === '' || /^[rnls]$/.test(ant)) ? 'R' : 'r'; else if (c === 's') f = ant === 'V' ? 'z' : ant === 'n' && /^tran/.test(n0) && i === 1 ? 'z' : 's'; else if (c === 'x') f = !i ? 'S' : XKS.test(n0) ? 'ks' : XS.test(n0) ? 's' : ant === 'V' && i === 1 && /^[eê]x/.test(w) ? 'z' : 'S'; else if (c === 'kw' || c === 'qw') f = 'kw'; else if (c === 'gw') f = 'gw'; else if (c === 'w') f = 'w'; else if (c === 'y') f = 'j'; else f = c;
        for (const z of f) poe(z, i); if (k < on.length - 1 && !/^[lr]$/.test(on[k + 1].c) && /[pbtdkgfm]/.test(f) && !/w/.test(f)) poe('i', i);      // pneu -> pineu
      });
      const nas = /^[mn]/.test(cg), pn = prox && prox.on[0] && /^(m|n|nh)$/.test(prox.on[0].c), N = s.nu.map(x => x.c); let cd = s.co.map(x => x.c);
      if (N.length === 2 && /[iu]/.test(N[0]) && /[aeo]/.test(N[1])) { poe(N[0] === 'i' ? 'j' : 'w', i); N.shift(); }
      const a = N[0] || '', b = N[1]; let V1 = { á: 'a', à: 'a', â: 'a', é: 'E', ê: 'e', í: 'i', ó: 'O', ô: 'o', ú: 'u', ü: 'u', ã: 'a~', õ: 'o~' }[a] || a;
      if (a === 'e' || a === 'o') { if (eF && !nas && !b) V1 = a === 'e' ? 'i' : 'u'; else if (st === 2 && !nas && !pn && !b) V1 = aberta(a, w, S, i) ? a.toUpperCase() : a; }
      if (nas) { if (V1 === 'E') V1 = 'e'; if (V1 === 'O') V1 = 'o'; V1 = V1.replace('~', '') + '~'; cd = cd.slice(1); } else if (pn && st && !b && /^[aeo]$/.test(V1) && V1 === 'a') V1 = 'a~';
      if (V1) poe(V1, i, st); if (b) poe((/[iíe]/.test(b) ? 'j' : 'w') + (/~/.test(V1) || nas ? '~' : ''), i); else if (nas && i === ul && !b) { if (V1 === 'e~') poe('j~', i); else if (V1 === 'a~' && cg[0] === 'm') poe('w~', i); }
      else if (nas && cg.length === 1 && prox && prox.on[0] && /^[ptkbdgcq]/.test(prox.on[0].c)) poe(/^[pb]/.test(prox.on[0].c) ? 'm' : /^[td]/.test(prox.on[0].c) ? 'n' : 'G', i);
      cd.forEach((c, k) => { if (c === 'l') poe('w', i); else if (c === 'r') poe('H', i); else if (c === 's' || c === 'z' || c === 'x' && (prox || !XKS.test(n0))) poe('s', i); else if (c === 'x') { poe('k', i); poe('s', i); } else if (c === 'c' || c === 'q') { poe('k', i); if (!prox || !/^[sc]/.test(prox.on[0] && prox.on[0].c)) poe('i', i); } else if (c === 'n' || c === 'm') { if (P.length) P[P.length - 1].f = P[P.length - 1].f.replace(/^([aeiou])$/, '$1~'); } else if (/[pbtdkgfvj]/.test(c)) { poe(c === 'j' ? 'Z' : c, i); poe('i', i); } });
    });
    return junta(P);
  }
  const SURDA = /^[ptkfsSTR]$/;
  function junta(P) {                        // encontros entre sons vizinhos: ti -> tchi, rr, ss, s sonoro
    const o = []; P.forEach((p, i) => { p = { ...p }; const n = P[i + 1], a = o[o.length - 1]; if (/^[td]$/.test(p.f) && n && /^(i|j)/.test(n.f)) p.f = p.f === 't' ? 'T' : 'D'; if (p.f === 'H' && n && /^[rR]$/.test(n.f)) return; if (p.f === 's' && n && /^[sSzZ]$/.test(n.f)) return; if (p.f === 's' && n && /^[bdgvmnlLNDrR]$/.test(n.f)) p.f = 'z'; if (a && a.f === p.f && !/[aeiouEO]/.test(p.f)) return; o.push(p); }); return o;
  }
  const IPA = { E: 'ɛ', O: 'ɔ', T: 'tʃ', D: 'dʒ', S: 'ʃ', Z: 'ʒ', N: 'ɲ', L: 'ʎ', r: 'ɾ', R: 'h', H: 'ɾ', 'a~': 'ɐ̃', 'e~': 'ẽ', 'i~': 'ĩ', 'o~': 'õ', 'u~': 'ũ', 'j~': 'j̃', 'w~': 'w̃', G: 'ŋ' };
  function divide(w) {                       // utilidade: sílabas, sílaba forte, classificação e som
    w = String(w).toLowerCase().replace(/[^a-zà-ÿ]/g, ''); if (!w || !/[aeiouyà-ÿ]/.test(w)) return null; const S = silabas(w), t = tonica(S), n = S.length, P = sons(w); let ip = '', s = -1; P.forEach(p => { if (p.s !== s) { ip += (s >= 0 ? '.' : '') + (p.s === t && n > 1 ? 'ˈ' : ''); s = p.s; } ip += IPA[p.f] || p.f; });
    /* na escrita, rr, ss, sc e xc se separam; aqui já saem separados */
    return { silabas: S.map(x => x.txt), tonica: t, tipo: n === 1 ? 'monossílaba' : ['oxítona', 'paroxítona', 'proparoxítona'][n - 1 - t] || 'proparoxítona', tamanho: ['', 'monossílaba', 'dissílaba', 'trissílaba'][n] || 'polissílaba', som: ip };
  }

  /* ================= 5. sintetizador próprio (formantes, do zero) ================= */
  const SR = 16000, Q = 80;                  // 5 ms por quadro
  const AJ = { f0: 120, corpo: 1.18, vel: .87, sopro: .032, trans: 12.2, chia: 1.22, estalo: .4, nasal: .57, tilt: .46, r: 0, durV: 126, durv: 67 };      // afinado com o ouvido próprio em 38 frases; conferido em outras 50
  const F = { a: [760, 1300, 2550], E: [560, 1850, 2600], e: [390, 2100, 2650], i: [285, 2280, 3000], O: [560, 930, 2450], o: [400, 820, 2400], u: [310, 720, 2300], 'a~': [560, 1300, 2500], 'e~': [400, 2050, 2650], 'i~': [300, 2200, 2950], 'o~': [430, 800, 2400], 'u~': [330, 730, 2300], j: [270, 2250, 2950], w: [320, 700, 2300], m: [270, 1000, 2200], n: [270, 1550, 2550], N: [270, 2050, 2800], G: [280, 1900, 2400], l: [340, 1150, 2650], L: [280, 2050, 2800], r: [400, 1450, 2300], H: [480, 1450, 2300] };
  const LOC = { p: [280, 850, 2250], b: [220, 850, 2250], t: [280, 1750, 2700], d: [220, 1750, 2700], k: [280, 0, 2350], g: [220, 0, 2350], T: [280, 1950, 2700], D: [220, 1950, 2700], f: [300, 1100, 2300], v: [260, 1100, 2300], s: [300, 1650, 2650], z: [260, 1650, 2650], S: [300, 1900, 2550], Z: [260, 1900, 2550], R: [500, 0, 2500] };
  /* chiado: [frequência, largura, força] */
  const CH = { s: [[4700, 900, .5], [6100, 1500, 1], [7300, 900, .7]], S: [[2550, 420, .75], [3600, 900, .8], [5200, 1500, .45]], f: [[1500, 1800, .10], [4200, 2600, .15], [7000, 1500, .20]], p: [[700, 700, .8], [1700, 1500, .35], [4000, 2500, .12]], t: [[2900, 1300, .5], [4300, 1500, .9], [6300, 2000, .6]], k: [[0, 420, 1.1], [3600, 1500, .28], [5000, 1000, .08]], h: [[900, 700, .16], [1700, 800, .13], [2700, 1000, .09]] }; CH.z = CH.s; CH.Z = CH.S; CH.v = CH.f; CH.d = CH.t; CH.b = CH.p; CH.g = CH.k;
  function plano(P, X) {                     // sons -> quadros de 5 ms
    const seg = [], ehV = f => /^[aeiouEO]/.test(f), viz = (i, d) => { for (let k = i + d; P[k] && P[k].f !== '_' && Math.abs(k - i) < 4; k += d) if (F[P[k].f] && !/[mnNGrH]/.test(P[k].f[0])) return F[P[k].f]; return null; };
    P.forEach((p, i) => {
      const f = p.f, n = P[i + 1], fimF = !n || n.f === '_' || P[i + 2] && P[i + 2].f === '_' && !ehV(n.f), k = (fimF ? 1.35 : 1) / X.vel, vz = viz(i, 1) || viz(i, -1) || F.a, va = viz(i, -1) || vz; const add = (ms, o) => seg.push({ n: Math.max(1, Math.round(ms * k / 5)), F: vz, av: 0, ah: 0, af: 0, ch: null, nz: 0, p, ...o });
      if (f === '_') { seg.push({ n: Math.round(p.d / 5), F: va, av: 0, ah: 0, af: 0, nz: 0, p, sil: 1 }); return; }
      if (F[f] || /^[jw]~$/.test(f)) {
        if (ehV(f)) { const nz = /~/.test(f) ? X.nasal : n && /^[mnN]$/.test(n.f) ? X.nasal * .4 : 0; add(p.t === 2 ? X.durV * (/[iu]/.test(f) ? .85 : 1) : p.t === 1 ? X.durv * 1.05 : X.durv * (/[iu]/.test(f) ? .85 : 1), { F: F[f], av: p.t ? 1 : .82, nz, v: 1 }); }
        else if (/[jw]/.test(f)) add(58, { F: F[f[0]], av: .8, nz: /~/.test(f) ? X.nasal : 0 }); else if (/[mnNG]/.test(f)) add(f === 'G' ? 38 : i && P[i - 1].f.endsWith('~') && /[mn]/.test(f) && n && !ehV(n.f) ? 38 : 68, { F: F[f], av: .42, nz: 1, dura: 1 }); else if (f === 'r') add(24, { F: F.r, av: .3 }); else if (f === 'H') { if (X.r) add(75, { F: vz, av: .25, ah: .5, ch: 'h', af: .8 }); else { add(26, { F: F.H, av: .35 }); add(22, { F: F.H, av: .6 }); } } else add(62, { F: F[f], av: .55 });
        return;
      }
      const L = LOC[f] || LOC.t, son = !SURDA.test(f), mist = b => [L[0], L[1] ? L[1] * .6 + b[1] * .4 : b[1] * (b[1] > 1500 ? 1.08 : 1.18), L[2] * .7 + b[2] * .3];
      if (/[fvsSzZR]/.test(f)) { if (f === 'R') add(78, { F: vz, av: .06, ah: .55, ch: 'h', af: 1.1 * X.chia }); else add({ f: 88, v: 62, s: 104, z: 78, S: 104, Z: 78 }[f], { F: mist(vz), av: son ? .3 : 0, af: (son ? .5 : .85) * X.chia, ch: f, son }); return; }
      const b = { T: 't', D: 'd' }[f] || f, ini = !i || P[i - 1].f === '_'; add(son ? (ini ? 45 : 52) : 68, { F: mist(va), av: son ? .16 : 0, barra: 1, seco: 1 });
      const ck = vz[1] > 1500 ? Math.min(2900, vz[1] * 1.12) : Math.max(950, vz[1] * 1.35); add(b === 'k' || b === 'g' ? 16 : 9, { F: mist(vz), av: son ? .25 : 0, af: X.estalo * (son ? .7 : 1.05), ch: b, ck, seco: 1 });
      if (/[TD]/.test(f)) add(son ? 48 : 66, { F: mist(vz), av: son ? .28 : 0, af: (son ? .55 : .85) * X.chia, ch: 'S', son }); else if (!son) add(f === 'k' ? 24 : 14, { F: vz, av: .12, ah: .6, seco: 1 });
    });
    return seg;
  }
  function sintetiza(P, o = {}) {            // [{ f, t }] -> Float32Array em 16 kHz
    const X = { ...AJ, ...o }, seg = plano(P, X), n = seg.reduce((a, s) => a + s.n, 0); if (!n) return new Float32Array(0); if (n > 24000) throw new Error('frase longa demais');
    const T = Array.from({ length: 7 }, () => new Float32Array(n)), Seg = new Array(n), f0 = new Float32Array(n); let k = 0; seg.forEach(s => { s.i = k; for (let j = 0; j < s.n; j++, k++) { Seg[k] = s; T[0][k] = s.F[0]; T[1][k] = s.F[1]; T[2][k] = s.F[2]; T[3][k] = s.av; T[4][k] = s.ah; T[5][k] = s.af; T[6][k] = s.nz; } });
    const alisa = (x, r) => { const y = new Float32Array(n); let a = 0, c = 0; for (let i = -r; i < n; i++) { if (i + r < n) { a += x[i + r]; c++; } if (i - r - 1 >= 0) { a -= x[i - r - 1]; c--; } if (i >= 0) y[i] = a / c; } return y; }, tr = Math.max(1, Math.round(X.trans / 2 / Math.sqrt(X.vel)));
    for (let q = 0; q < 3; q++) T[q] = alisa(alisa(T[q], tr), Math.max(1, tr >> 1)); T[3] = alisa(T[3], 1); T[4] = alisa(T[4], 1); T[6] = alisa(T[6], 3); { const c = T[5], y = alisa(c, 1); for (let i = 0; i < n; i++) if (!(Seg[i].seco)) c[i] = y[i]; }
    /* melodia: cai ao longo da frase, sobe nas sílabas fortes; pergunta sobe na última forte */
    const fr = []; { let a = 0; for (let i = 0; i <= n; i++) if (i === n || Seg[i].sil) { if (i > a) fr.push([a, i]); a = i + 1; } } const per = X.pergunta; fr.forEach(([a, b], z) => { const ult = z === fr.length - 1, fo = seg.filter(s => s.v && s.p.t === 2 && s.i >= a && s.i < b); for (let i = a; i < b; i++) f0[i] = 1.1 - .2 * (i - a) / Math.max(60, b - a); fo.forEach((s, q) => { const ul = q === fo.length - 1, alt = ul && ult ? (per ? .34 : -.05) : ul ? .13 : .11 - .012 * Math.min(q, 5), c = s.i + s.n * .55; for (let i = Math.max(a, s.i - 14); i < Math.min(b, s.i + s.n + 16); i++) f0[i] += alt * Math.exp(-(((i - c) / (s.n * .6 + 5)) ** 2)); if (ul && ult && !per) for (let i = Math.round(c); i < b; i++) f0[i] -= .1 * Math.min(1, (i - c) / 20); }); }); const F0 = alisa(f0, 3);
    const y = new Float32Array(n * Q), m = new Float32Array(15); let fase = 0, per0 = 1, ga = 0, sem = 12345, tl = 0, ur = 0; const al = () => { sem = (sem * 1103515245 + 12345) & 0x7fffffff; return sem / 0x40000000 - 1; };
    const coef = (f, b) => { const r = Math.exp(-Math.PI * b / SR), B = 2 * r * Math.cos(2 * Math.PI * f / SR), C = -r * r; return [1 - B - C, B, C]; }, R5 = coef(4600, 320), z = Array.from({ length: 6 }, () => [0, 0]), za = [0, 0], fz = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; let bp = null, bch = '';
    const sop = X.sussurro ? 0 : 1;
    for (let i = 0; i < n; i++) {
      const s = Seg[i], c = X.corpo, dV = T[6][i], C = [coef(T[0][i] * c, 65 + dV * 70), coef(T[1][i] * c, 95 + dV * 50), coef(T[2][i] * c, 160), coef(3550 * c > 7000 ? 3550 : 3550 * c, 260), R5], NP = coef(270, 90), NZ = coef(270 + 330 * dV, 90 + 40 * dV), av = T[3][i] * sop, ah = T[4][i] + (sop ? 0 : T[3][i] * .5), af = T[5][i];
      if (s.ch) { const key = s.ch + (s.ck || ''); if (key !== bch) { bch = key; bp = CH[s.ch].map(([f, b, g]) => { const w = 2 * Math.PI * Math.min(7600, f || s.ck) / SR, a = Math.sin(w) * Math.min(.95, b / (2 * (f || s.ck))) * 1, d = 1 + a; return [a / d * g, 2 * Math.cos(w) / d, -(1 - a) / d]; }); } }
      const pr = SR / (X.f0 * Math.max(.6, F0[i] || 1)), tilt = X.tilt + (s.barra ? .3 : 0);
      for (let j = 0; j < Q; j++) {
        fase++; if (fase >= per0) { fase -= per0; per0 = pr * (1 + al() * .008); ga = av; } const fr0 = fase / per0, OQ = .62; let g = fr0 < OQ ? (2 * fr0 / OQ - 3 * fr0 * fr0 / OQ / OQ) : 0; g *= ga; tl = g * (1 - tilt) + tl * tilt; const ru = al(); let x = tl * 1.6 + ru * (ah * .22 + av * X.sopro * (fr0 < OQ ? 1 : .4));
        { const w = NP[0] * x + NP[1] * z[5][0] + NP[2] * z[5][1]; z[5][1] = z[5][0]; z[5][0] = w; const v = (w - NZ[1] * za[0] - NZ[2] * za[1]) / NZ[0]; za[1] = za[0]; za[0] = w; x = v; }
        for (let q = 4; q >= 0; q--) { const v = C[q][0] * x + C[q][1] * z[q][0] + C[q][2] * z[q][1]; z[q][1] = z[q][0]; z[q][0] = v; x = v; }
        let fv = 0; if (bp) { const e = ru * af * (s.son ? (fr0 < OQ ? 1 : .45) : 1); for (let q = 0; q < 3; q++) { const [b0, a1, a2] = bp[q], u = fz[q], v = b0 * (e - u[1]) + a1 * u[2] + a2 * u[3]; u[1] = u[0]; u[0] = e; u[3] = u[2]; u[2] = v; fv += v; } }
        const s1 = x * (s.barra ? 1.3 : 1); y[i * Q + j] = (s1 - .35 * ur) * 1.2 + fv * .75; ur = s1;
      }
    }
    let mx = 0; for (const v of y) mx = Math.max(mx, Math.abs(v)); if (mx > 0) for (let i = 0; i < y.length; i++) y[i] *= .8 / mx; for (let i = 0; i < 80 && i < y.length; i++) { y[i] *= i / 80; y[y.length - 1 - i] *= i / 80; } return y;
  }
  function fonemas(t) {                      // frase pronta -> sons, com pausas e ligações entre palavras
    const P = [{ f: '_', d: 60 }]; for (const mt of String(t).toLowerCase().matchAll(/[a-zà-ÿ]+(?:-[a-zà-ÿ]+)*|[,.;:!?…]+/g)) { const pd = mt[0]; if (/^[,.;:!?…]/.test(pd)) { if (P[P.length - 1].f !== '_') P.push({ f: '_', d: /[,;:]/.test(pd) ? 170 : 300 }); continue; } const S = sons(pd), a = P[P.length - 1]; if (S.length && a.f === 's' && /^[aeiouEO]/.test(S[0].f)) a.f = 'z'; if (S.length && a.f === 'H' && /^[aeiouEO]/.test(S[0].f)) a.f = 'r'; if (S.length) S[0].c = mt.index; P.push(...S); }
    P.push({ f: '_', d: 90 }); return junta(P);
  }
  /* para a boca do corpo: que som acontece em que segundo, e em que letra cada palavra começa */
  function trilho(t, vel) { const o = []; let q = 0; for (const s of plano(fonemas(t), { ...AJ, vel })) { const u = o[o.length - 1], d = s.n * Q / SR; if (u && u.p === s.p) u.d += d; else o.push({ f: s.p.f, t: q, d, forte: s.p.t || 0, c: s.p.c, p: s.p }); q += d; } o.forEach(x => delete x.p); return o; }
  const falado = (t, o = {}) => sintetiza(fonemas(t), { pergunta: /\?\s*$/.test(t) && !QU.test(norm(t)), ...o });

  /* ================= 6. fala: escolhe a voz, faz fila, corta e retoma ================= */
  const CH_PREF = 'vamia.voz', P0 = { uri: null, rede: false, vel: 1, vol: 1, tom: 'normal', fone: false, motor: 'auto', avisos: false, silencio: 600 }; let pref = { ...P0 };
  try { pref = { ...P0, ...JSON.parse(W.localStorage.getItem(CH_PREF) || '{}') }; } catch (e) {}
  const guardaPref = o => { Object.assign(pref, o); try { W.localStorage.setItem(CH_PREF, JSON.stringify(pref)); } catch (e) {} };
  const SS = () => W.speechSynthesis && W.SpeechSynthesisUtterance ? W.speechSynthesis : null, limita = (x, a, b) => Math.min(b, Math.max(a, x));
  const IDI = { ingles: 'en-US', espanhol: 'es-ES', frances: 'fr-FR', italiano: 'it-IT', alemao: 'de-DE', japones: 'ja-JP', chines: 'zh-CN', coreano: 'ko-KR', russo: 'ru-RU', arabe: 'ar-SA', holandes: 'nl-NL', hindi: 'hi-IN', portugues: 'pt-BR' };
  const raiz = l => String(l || '').toLowerCase().split(/[-_]/)[0];
  function notaVoz(v, lang) {                // maior = melhor; null = não pode usar
    if (raiz(v.lang) !== raiz(lang)) return null; if (v.localService === false && !pref.rede) return null; const n = norm(v.name);
    return (v.voiceURI === pref.uri ? 1000 : 0) + (v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase() ? 50 : 20) + (/natural|neural|premium|enhanced|aprimorad/.test(n) ? 20 : 0) + (/google/.test(n) ? 8 : 0) + (/luciana|francisca|maria|fernanda/.test(n) ? 4 : 0) - (/espeak|compact|eloquence|robo/.test(n) ? 30 : 0) + (v.default ? 1 : 0);
  }
  const vozes = (lang = 'pt-BR') => { const s = SS(); return s ? s.getVoices().map(v => ({ v, n: notaVoz(v, lang) })).filter(x => x.n !== null).sort((a, b) => b.n - a.n).map(x => x.v) : []; };
  let vozesProntas = null; const esperaVozes = () => vozesProntas = vozesProntas || (async () => { const s = SS(); for (let i = 0; s && i < 12 && !s.getVoices().length; i++) await espera(100); })();      // o Chrome entrega a lista atrasada
  const escuta = () => W.ESCUTA || null;
  let fila = [], atual = null, corta = null, parado = null, ultima = null, rodando = false, vezes = 0, mudos = [], ctxSom = null, avisosFila = [], vivas = new Set();
  const avisaEstado = (estado, o = {}) => V.emite('voz', { estado, modo: modo ? modo.tipo : null, ...o }); let modo = null;      // modo: conversa ou ditado ligados
  function comAparelho(f, voz, o) {          // uma frase na voz do aparelho -> 'fim' | 'corte' | 'bloqueado' | 'erro'
    return new Promise(ok => {
      const s = SS(), u = new W.SpeechSynthesisUtterance(f.t); let t = 0, comecou = false, feito = false; vivas.add(u);      // segura a referência: sem isso o Chrome às vezes some com o fim
      const fim = r => { if (feito) return; feito = true; clearTimeout(t); vivas.delete(u); V.emite('boca', { fim: true }); if (corta === cx) corta = null; ok(r); }, cx = () => { try { s.cancel(); } catch (e) {} fim('corte'); }; corta = cx;
      u.lang = voz.lang || o.lang; u.voice = voz; u.rate = limita(o.v * f.v, .4, 2.2); u.pitch = limita(o.g * f.g, .1, 2); u.volume = limita(o.a, 0, 1);
      const dura = f.t.length * 95 / u.rate + 3000, vigia = () => { if (!comecou) { try { s.cancel(); } catch (e) {} fim('erro'); return; } if (s.speaking && !s.paused) { t = setTimeout(() => { try { s.cancel(); } catch (e) {} fim('fim'); }, dura * 1.5); } else fim('fim'); };
      u.onstart = () => { comecou = true; if (raiz(o.lang) === 'pt') { const tr = trilho(f.t, 1), dur = f.t.length * .068 / u.rate, k = tr.length ? dur / (tr[tr.length - 1].t + tr[tr.length - 1].d) : 1; tr.forEach(x => { x.t *= k; x.d *= k; }); V.emite('boca', { trilho: tr, texto: f.t }); } clearTimeout(t); t = setTimeout(vigia, dura); if (o.aoComecar) { o.aoComecar(); o.aoComecar = null; } }; u.onboundary = e => { if (e.name !== 'sentence' && e.charIndex >= 0) V.emite('boca', { marca: e.charIndex }); }; u.onend = () => fim('fim'); u.onerror = e => fim(/interrupt|cancel/.test(e.error) ? 'corte' : e.error === 'not-allowed' ? 'bloqueado' : 'erro');
      t = setTimeout(vigia, 5000); try { if (s.paused) s.resume(); s.speak(u); } catch (e) { fim('erro'); }
    });
  }
  const contexto = () => { const A = W.AudioContext || W.webkitAudioContext; if (!A) return null; ctxSom = ctxSom && ctxSom.state !== 'closed' ? ctxSom : new A(); return ctxSom; };
  async function comPropria(f, o) {          // a mesma frase no sintetizador próprio
    const c = contexto(); if (!c) return 'erro'; if (c.state === 'suspended') await Promise.race([c.resume().catch(() => {}), espera(400)]); if (c.state !== 'running') return 'bloqueado';
    const vb = AJ.vel * limita(o.v * f.v, .5, 2), x = falado(f.t, { vel: vb, f0: AJ.f0 * o.g * f.g, sussurro: o.sussurro }), b = c.createBuffer(1, x.length, SR); b.copyToChannel(x, 0);
    return new Promise(ok => { const n = c.createBufferSource(), g = c.createGain(); g.gain.value = limita(o.a, 0, 1); n.buffer = b; n.connect(g); g.connect(c.destination); const cx = () => { try { n.stop(); } catch (e) {} fim('corte'); }; let feito = false; const fim = r => { if (feito) return; feito = true; V.emite('boca', { fim: true }); if (corta === cx) corta = null; ok(r); }; corta = cx; n.onended = () => fim('fim'); n.start(); V.emite('boca', { trilho: trilho(f.t, vb), texto: f.t, ini: W.performance.now() + ((c.outputLatency || c.baseLatency || .02) * 1000) }); if (o.aoComecar) { o.aoComecar(); o.aoComecar = null; } });
  }
  async function dizFrase(f, it) {
    const o = it.o, pt = raiz(o.lang) === 'pt'; if (it.motor === 'aparelho') { const r = await comAparelho(f, it.voz, o); if (r !== 'erro' || !pt) return r; it.motor = 'propria'; }
    return comPropria(f, o);
  }
  async function roda() {
    if (rodando) return; rodando = true; const E = escuta(), pausei = !modo && E && E.ligado; if (pausei) E.pausa();      // a escuta de ativação não pode ouvir a própria VAMIA
    try { while (fila.length) {
      const it = atual = fila.shift(); let r = 'fim', n = 0; it.dito = it.dito || [];
      if (!it.motor) { await esperaVozes(); it.voz = pref.motor === 'propria' && raiz(it.o.lang) === 'pt' && !it.o.aparelho ? null : vozes(it.o.lang)[0] || null; it.motor = it.voz ? 'aparelho' : raiz(it.o.lang) === 'pt' ? 'propria' : null; }
      if (!it.motor) { atual = null; it.ok({ falou: false, motivo: 'sem voz para ' + it.o.lang }); continue; }
      avisaEstado('falando', { texto: it.texto.slice(0, 300), motor: it.motor });
      while (!it.corte) {
        const av = avisosFila.shift(); if (av) { await dizFrase(av, it); if (it.corte) break; }
        const f = it.volta || it.it.next().value; it.volta = null; if (!f) break; it.frase = f; it.dito.push(norm(f.t)); r = await dizFrase(f, it);
        if (r === 'corte') it.corte = true; if (it.corte || r === 'bloqueado' || r === 'erro') break; n++; it.frase = null; const pa = f.pausa / it.o.v * (it.motor === 'aparelho' ? .45 : .5); if (pa > 30) await Promise.race([espera(pa), new Promise(x => { corta = x; })]); corta = null;
      }
      if (it.corte) { parado = { ...it, volta: it.frase, corte: false }; await espera(40); }      // o Chrome precisa de um respiro depois do cancelamento
      atual = null; fimFala = agora();
      it.ok({ falou: n > 0 || !!it.corte, interrompida: !!it.corte, motor: it.motor, motivo: r === 'bloqueado' ? 'o navegador só libera a voz depois de um toque na tela' : r === 'erro' ? 'a voz do aparelho falhou' : undefined });
    } } finally { rodando = false; atual = null; if (pausei) setTimeout(() => { if (!rodando && !modo && E.ligado) E.volta(); }, 250); if (!modo) avisaEstado('parada'); }
  }
  let fimFala = 0;
  function calaJa(tudo = true) { if (tudo) { fila.forEach(i => i.ok({ falou: false, interrompida: true })); fila = []; avisosFila = []; } if (atual) atual.corte = true; const c = corta; corta = null; if (c) c(); else if (atual && SS()) try { SS().cancel(); } catch (e) {} }
  const nivelTom = (t, o) => { const T = TOM[norm(o.tom || pref.tom)] || TOM.normal; return { ...o, lang: o.lang || 'pt-BR', v: limita(T.v * (o.vel || pref.vel), .4, 2.2), g: T.g * (o.alt || 1), a: T.a * pref.vol, sussurro: norm(o.tom || pref.tom) === 'sussurrado' }; };
  function fala(texto, o = {}) {
    texto = String(texto === undefined || texto === null ? '' : texto).slice(0, 4e5); mudos = mudos.filter(m => m.ate > agora()); if (mudos.some(m => m.t === texto)) return Promise.resolve({ falou: false, motivo: 'já dito' }); if (!texto.trim()) return Promise.resolve({ falou: false, motivo: 'vazio' });
    const p = nivelTom(texto, o); return new Promise(ok => {
      const it = { texto, o: p, ok, it: frases(texto, { lang: p.lang, emojis: o.emojis, max: Math.round(170 * Math.min(1, p.v)) }), id: ++vezes }; if (!o.aviso) { ultima = { texto, o: { tom: o.tom, lang: o.lang } }; parado = null; }
      if (o.fila || atual && atual.o.urgente && !o.urgente) fila.push(it); else { calaJa(); fila = [it]; } roda();
    });
  }
  const continua = () => { if (!parado) return null; const it = parado; parado = null; return new Promise(ok => { fila.unshift({ ...it, ok, it: it.it, volta: it.volta, corte: false }); roda(); }); };
  const repete = o => ultima ? fala(ultima.texto, { ...ultima.o, ...o }) : null;
  /* aviso: entra entre duas frases do que está sendo dito, sem perder o fio */
  function avisa(d, o = {}) { const t = (typeof d === 'string' ? d : [d && d.titulo, d && (d.texto || d.corpo)].filter(Boolean).join('. ')).slice(0, 600); if (!t.trim()) return Promise.resolve({ falou: false }); lista.push({ t, q: Date.now() }); if (lista.length > 50) lista.shift(); if (o.so) return Promise.resolve({ falou: false }); if (modo && modo.diz && modo.estado === 'ouvindo') return modo.diz('Aviso: ' + t, { aviso: true }); if ((atual || modo && modo.estado === 'pensando') && !o.urgente) { avisosFila.push(...frases('Aviso: ' + t)); return Promise.resolve({ falou: true, encaixado: true }); } return fala('Aviso: ' + t, { ...o, aviso: true }); }
  const lista = []; for (const e of ['aviso', 'notificacao']) V.on(e, d => { avisa(d, { so: !(pref.avisos || modo && modo.tipo === 'conversa' || d && d.urgente), urgente: !!(d && d.urgente) }); });

  /* ================= 7. microfone da conversa: turno por silêncio e interrupção ================= */
  function orelha(H, X = {}) {               // recebe quadros de 20 ms (320 amostras a 16 kHz); H: aoInicio, aoTrecho(x, info), aoInterrompe(info)
    const Qd = 320, FIM = Math.round((X.silencio || 600) / 20), hist = [], anel = []; let piso = .002, fala = null, quieto = 0, fortes = 0, pico = 0, n = 0, falando = false, nf = 0, eco = 0, surdo = 0, ruim = 1, longo = 0;
    const junta = L => { const o = new Float32Array(L.length * Qd); L.forEach((q, i) => o.set(q, i * Qd)); return o; };
    return {
      passa(q) {
        let m = 0, e = 0; for (const v of q) m += v; m /= q.length; for (const v of q) e += (v - m) * (v - m); e = Math.sqrt(e / q.length); n++;
        hist.push(e); if (hist.length > 100) hist.shift(); if (n % 5 === 0) piso = Math.min(.05, [...hist].sort((a, b) => a - b)[hist.length * .1 | 0]); anel.push(q); if (anel.length > 22) anel.shift(); if (H.aoNivel && n % 5 === 0) H.aoNivel(Math.min(1, e * 8));
        if (falando) {                       // a VAMIA está falando: só procura alguém falando por cima
          nf++; if (!X.fone() && nf < 20) { eco = Math.max(eco * .995, e); fortes = 0; return; }      // no começo mede quanto da própria voz volta pelo microfone
          const forte = e > Math.max(piso * 3, .006, X.fone() ? 0 : eco * 2 * ruim); if (!forte) eco = Math.max(eco * .999, e); fortes = forte ? fortes + 1 : Math.max(0, fortes - 1);
          if (fortes >= 5) { falando = false; fala = anel.slice(); quieto = 0; pico = e; const k = fortes; fortes = 0; H.aoInterrompe({ ms: k * 20 }); } return;
        }
        if (surdo > 0) { surdo--; fortes = 0; return; }
        const forte = e > Math.max(piso * 3, .0035, fala ? pico * .06 : 0);
        if (!fala) { fortes = forte ? fortes + 1 : Math.max(0, fortes - 1); if (fortes >= 4 && n > 10) { fala = anel.slice(); quieto = 0; pico = e; fortes = 0; H.aoInicio && H.aoInicio(); } return; }
        fala.push(q); pico = Math.max(pico * .999, e); quieto = forte ? 0 : quieto + 1; longo = fala.length > 400 ? 1 : 0;      // fala comprida: corta na primeira pausinha
        if (quieto >= (longo ? 8 : FIM) || fala.length >= 600) { const f = fala; fala = null; const bons = f.length - quieto - 18; if (bons >= 4) H.aoTrecho(junta(f.slice(0, Math.max(10, f.length - Math.max(0, quieto - 12)))), { silencio: quieto * 20, longo: !!longo }); else H.aoNada && H.aoNada(); }
      },
      fala(sim) { falando = sim; nf = 0; fortes = 0; fala = null; if (!sim && !X.fone()) surdo = 8; }, engano() { ruim = Math.min(4, ruim * 1.5); }, acerto() { ruim = Math.max(1, ruim * .8); }, get piso() { return piso; }, get eco() { return eco; },
    };
  }
  async function abreMic(H) {                // microfone só da conversa: não rouba o da escuta de ativação
    const N = W.navigator, E = escuta(); if (!E || !E.pode()) throw new Error('sem ouvido'); E.acorda(); const fluxo = await N.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    let c = null; const fecha = () => { fluxo.getTracks().forEach(t => t.stop()); if (c) c.close().catch(() => {}); };
    try {
      for (let i = 0; i < 480 && E.estado !== 'pronto'; i++) { if (E.estado === 'falhou') throw new Error('ouvido falhou'); await espera(125); } if (E.estado !== 'pronto') throw new Error('ouvido falhou');
      c = new AudioContext({ sampleRate: SR }); if (c.state === 'suspended') await c.resume(); const u = URL.createObjectURL(new Blob(["registerProcessor('orelha-viva', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(320); this.n = 0; } process(e) { const x = e[0][0]; if (x) for (const v of x) { this.b[this.n++] = v; if (this.n === 320) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } });"], { type: 'text/javascript' }));
      await c.audioWorklet.addModule(u); URL.revokeObjectURL(u); const o = orelha(H, { fone: () => pref.fone, silencio: pref.silencio }), no = new AudioWorkletNode(c, 'orelha-viva', { numberOfOutputs: 0 }), fo = c.createMediaStreamSource(fluxo); no.port.onmessage = e => o.passa(e.data); fo.connect(no); o.fecha = () => { no.port.onmessage = null; fo.disconnect(); fecha(); }; o.vivo = () => fluxo.getTracks().every(t => t.readyState === 'live'); return o;
    } catch (e) { fecha(); throw e; }
  }
  /* a tela principal também escuta: ela fica quieta enquanto a conversa dura e volta depois */
  function empresta() {
    const E = escuta(), m = W.__vamtech, st = m && m.st, queria = !!(st && st.want), chrome = queria && !E.ligado, bt = W.document && W.document.getElementById('mic'); let mudou = false; if (chrome && bt) bt.click(); else if (E.ligado) E.pausa(); const base = !!(st && st.want);
    return { confere() { if (st && !!st.want !== base) { mudou = true; return false; } if (E.ligado) E.pausa(); return true; }, devolve() { if (E.ligado) setTimeout(() => { if (!modo) E.volta(); }, 300); if (chrome && bt && !mudou && !st.want) bt.click(); } };
  }
  const troca = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q.push(Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]))); p = q; } return p[b.length]; };
  function limpaEco(ouvido, dito) {          // tira do que foi ouvido o que era a própria VAMIA falando
    const A = norm(ouvido).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean), orig = String(ouvido).trim().split(/\s+/), D = norm(dito).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).slice(-60); if (!A.length || !D.length) return { texto: ouvido, eco: false };
    const igual = (a, b) => a === b || a.length > 3 && b.length > 3 && troca(a, b) <= Math.max(a.length, b.length) * .34; let j = -1, ini = 0, bons = 0;
    const marca = A.map(a => { let k = -1; for (let i = j + 1; i < Math.min(D.length, j < 0 ? D.length : j + 6); i++) if (igual(a, D[i])) { k = i; break; } if (k >= 0) { j = k; bons++; return 1; } return 0; });
    if (A.length > 1 && bons / A.length >= .6 && marca.slice(-3).filter(Boolean).length >= Math.min(2, A.length - 1)) return { texto: '', eco: true };
    while (ini < marca.length && marca[ini] && (marca[ini + 1] || ini)) ini++; return { texto: ini > 1 && orig.length === A.length ? orig.slice(ini).join(' ') : ouvido, eco: false };
  }

  /* ================= 8. conversa em tempo real ================= */
  const TCHAU = /^(?:(?:ta bom|entao|obrigad[oa]|valeu|ok|certo|beleza|e isso|por hoje e so) )*(?:tchau|tchau tchau|ate (?:logo|mais|amanha|depois)|adeus|encerrar?|(?:encerra|termina|fecha|acaba|para|parar|desliga|sai da?) (?:a |com a |o modo )?conversa|para de (?:me )?ouvir|pode parar de ouvir|chega de conversa)(?: vamia| obrigad[oa]| por hoje)*$/, CALE = /^(?:para|pare|parou|chega|silencio|cala(?: a)? boca|quiet[oa]|fica quiet[oa]|para de falar|ja (?:entendi|chega|deu)|ta bom|pode parar)$/, ESPERE = /^(?:espera|espere|pera|perai|pera ai|calma|um (?:momento|minuto|segundo|instante)|so um (?:momento|minuto|segundo|instante)|aguenta ai)(?: ai)?$/, SEGUE = /^(?:continua|continue|pode continuar|segue|siga|prossiga|pode falar|vai|continua falando|desculpa)$/, FALTA = /\b(?:e|ou|mas|que|de|do|da|dos|das|em|no|na|nos|nas|para|pra|pro|com|por|porque|o|a|os|as|um|uma|se|meu|minha|quanto e|qual e|entre|sobre)$/;
  const ouve1 = async x => { const r = await escuta().ouve(x), a = r && r.alts && r.alts[0]; return { texto: a ? String(a.bonito || a.texto || '').trim() : '', confia: r && r.confia !== undefined ? r.confia : 0, ms: r && r.ms, alts: (r && r.alts || []).map(z => z.bonito || z.texto) }; };
  async function conversa(liga = true, op = {}) {
    if (!liga) { if (modo) await modo.fim(op.motivo || 'pedido'); return { ligada: false }; } if (modo) { if (modo.tipo === 'conversa') return { ligada: true }; await modo.fim('troca'); }
    const C = modo = { tipo: 'conversa', lat: [], cortes: [], turnos: 0 }, ctx = op.ctx || { mensagens: [], assunto: null, projeto: null, regras: {}, anonimo: false }; let o = null, mic = null, vez = 0, estado = '', pend = '', tp = 0, relogio = 0, ultimoSom = agora(), interrompeu = null, confusa = 0, trava = null, tv = 0, acabou = false;
    const E1 = (e, d) => { estado = e; C.estado = e; avisaEstado(e, d); }; C.fim = async motivo => { if (acabou) return; acabou = true; vez++; clearTimeout(tp); clearTimeout(tv); clearInterval(relogio); if (o && o.fecha) o.fecha(); calaJa(); modo = null; if (mic) mic.devolve(); try { if (trava) trava.release(); } catch (e) {} avisaEstado('parada', { motivo }); V.emite('conversa-voz', { fim: true, motivo, turnos: C.turnos }); };
    const ouvindo = () => { if (acabou) return; ultimoSom = agora(); E1('ouvindo'); }, diz = async (t, x = {}) => { const eu = vez; E1('falando', { texto: String(t).slice(0, 300) }); o.fala(true); const r = await fala(t, { ...x }); if (acabou || eu !== vez) return r; if (!r.interrompida) { o.fala(false); ouvindo(); } return r; };
    const retoma = async () => { const p = continua(); if (!p) { ouvindo(); return; } const eu = ++vez; E1('falando', { retomada: true }); o.fala(true); const r = await p; if (!acabou && eu === vez && !r.interrompida) { o.fala(false); ouvindo(); } };
    async function pergunta(t, inf = {}) {
      const eu = ++vez, t0 = agora(); pend = ''; clearTimeout(tp); E1('pensando', { ouvido: t }); const oc = V.usa('oculos');
      try { if (oc && oc.emergencia && oc.emergencia(t)) { await C.fim('emergencia'); return; } } catch (e) { console.error(e); }      // emergência passa na frente e fica com a tela
      const n = norm(t).replace(/[^a-z0-9 ]/g, '').replace(/^(?:vamia|vamtech) /, '').trim(); if (TCHAU.test(n)) { o.fala(true); await fala('Tchau! Quando quiser, é só chamar.'); await C.fim('tchau'); return; }
      let r; try { const q = t.replace(/^\s*(?:vam+ia|vamtech)\b[\s,.:!-]*/i, ''); r = await (op.pergunta ? op.pergunta(q) : V.responde(q, { voz: true, ctx })); } catch (e) { console.error(e); r = { texto: 'Algo deu errado. Tente de novo.' }; } if (acabou) return; C.turnos++;
      ctx.mensagens.push({ de: 'eu', texto: t, q: Date.now() }, { de: 'vamia', texto: r.texto, r, q: Date.now() }); V.emite('conversa-voz', { eu: t, r }); if (eu !== vez) return; const t1 = agora(); try { if (r.hud && oc && oc.hud) oc.hud(r.hud); } catch (e) {}
      if (r.jaFalou) { o.fala(true); E1('falando', {}); while (!acabou && eu === vez && (rodando || fila.length)) await espera(80); if (!acabou && eu === vez) { o.fala(false); ouvindo(); } return; }
      let f = r.fala || String(r.texto || ''); if (!r.fala && f.length > 600) f = f.slice(0, 600).replace(/[^.!?\n]*$/, '') + ' O resto está na tela.'; if ((r.acoes || []).some(a => a.confirma)) f += ' Para confirmar, toque na tela.';
      await diz(f, { aoComecar: () => { const L = { silencio: inf.silencio || 0, ouvir: Math.round(inf.ouvir || 0), pensar: Math.round(t1 - t0), falar: Math.round(agora() - t1) }; L.total = L.silencio + L.ouvir + L.pensar + L.falar; C.lat.push(L); V.emite('voz-latencia', L); } });
    }
    async function trecho(x, inf) {
      const eu = ++vez, cortou = interrompeu; interrompeu = null; ultimoSom = agora(); clearTimeout(tv); clearTimeout(tp); if (estado !== 'falando') E1('pensando'); const t0 = agora(), r = await ouve1(x); if (acabou || eu !== vez) return; const ms = agora() - t0; let t = r.texto;
      if (cortou || agora() - fimFala < 1500 + x.length / 16) { const l = limpaEco(t, cortou ? cortou.dito : ultima ? leitura(ultima.texto.slice(-1500)) : ''); if (l.eco || cortou && !l.texto.trim()) { if (cortou) { C.enganos = (C.enganos || 0) + 1; o.engano(); await retoma(); } else ouvindo(); return; } t = l.texto; }      // era eco ou barulho: volta a falar de onde parou
      const n = norm(t).replace(/[^a-z0-9 ]/g, '').trim(); if (cortou) { o.acerto(); if (CALE.test(n)) { ouvindo(); return; } if (ESPERE.test(n)) { ouvindo(); return; } } if (SEGUE.test(n) && parado) { await retoma(); return; } if (!n) { ouvindo(); return; }
      if (r.confia < .3 && n.split(' ').length < 9 && !TCHAU.test(n)) { const oc = V.usa('oculos'); if (!(oc && oc.sabe && oc.sabe(t))) { if (confusa++ < 1) await diz('Não entendi direito. Pode repetir?'); else ouvindo(); return; } } confusa = 0;
      if (pend) t = pend + ' ' + t; if ((FALTA.test(norm(t)) || inf.longo) && t.length < 600) { pend = t; ouvindo(); tp = setTimeout(() => { if (!acabou && pend) pergunta(pend, { silencio: inf.silencio + 1500, ouvir: ms }); }, 1500); return; }      // "e", "para"...: a pessoa ainda não terminou
      await pergunta(t, { silencio: inf.silencio, ouvir: ms });
    }
    try {
      E1('carregando'); mic = empresta(); o = await abreMic({
        aoNivel: v => V.emite('voz-nivel', v), aoInicio() { ultimoSom = agora(); clearTimeout(tp); if (estado === 'ouvindo') avisaEstado('ouvindo', { voz: true }); }, aoTrecho: (x, i) => { trecho(x, i).catch(e => { console.error(e); ouvindo(); }); }, aoNada() { if (interrompeu) { interrompeu = null; o.engano(); retoma(); } else if (pend) { clearTimeout(tp); tp = setTimeout(() => pend && pergunta(pend), 900); } },
        aoInterrompe(i) { const t = agora(), dito = atual ? atual.dito.join(' ') : ''; vez++; calaJa(); interrompeu = { dito }; C.cortes.push(Math.round(i.ms + agora() - t)); V.emite('voz-interrompida', { ms: C.cortes[C.cortes.length - 1] }); E1('ouvindo', { interrompida: true }); ultimoSom = agora(); },
      }); if (acabou) { o.fecha(); return { ligada: false }; }
      C.diz = diz; try { trava = W.navigator.wakeLock ? await W.navigator.wakeLock.request('screen') : null; } catch (e) {}
      relogio = setInterval(() => { if (!mic.confere()) { C.fim('tela'); return; } if (!o.vivo()) { C.fim('microfone'); return; } if (estado === 'ouvindo' && agora() - ultimoSom > (op.espera || 45000)) { ultimoSom = 1e15; fala('Vou parar de ouvir. É só chamar.').then(() => C.fim('tempo')); } }, 300);
      if (op.oi !== false) diz(op.oi || 'Pode falar.'); else ouvindo(); return { ligada: true };
    } catch (e) { await C.fim('erro'); return { ligada: false, erro: e && e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere nas permissões do navegador.' : /ouvido/.test(e && e.message) ? 'Meu ouvido próprio não funciona neste navegador ou não carregou.' : 'Não consegui abrir o microfone.' }; }
  }

  /* ================= 9. ditado com comandos ================= */
  const SINAL = [[/ponto de interrogacao|interrogacao/, '?'], [/ponto de exclamacao|exclamacao/, '!'], [/ponto e virgula/, ';'], [/dois pontos/, ':'], [/ponto final/, '.'], [/virgula/, ','], [/reticencias|tres pontinhos/, '…'], [/travessao/, ' — '], [/abre? parenteses?/, ' ('], [/fecha parenteses?/, ')'], [/abre? aspas/, ' “'], [/fecha aspas/, '”'], [/novo paragrafo|outro paragrafo/, '\n\n'], [/(?:nova|outra|proxima) linha|pula(?:r)? (?:a )?linha|quebra de linha/, '\n']], RS = new RegExp('\\b(?:' + SINAL.map(([r]) => '(' + r.source + ')').join('|') + ')\\b', 'g');
  const ORDEM = [[/^(?:apaga|apague|apagar|remove|tira|exclui)(?: a)? (?:ultima )?(?:frase|sentenca)$/, 'frase'], [/^(?:apaga|apague|apagar|remove|tira|exclui)(?: a)? (?:ultima )?palavra$/, 'palavra'], [/^(?:apaga|apague|apagar|remove|tira|exclui)(?: a)? (?:ultima )?linha$/, 'linha'], [/^(?:apaga|apague|apagar|limpa|limpar)(?: o texto)?(?: tudo| inteiro)$|^comeca(?:r)? de novo$/, 'tudo'], [/^(?:desfaz|desfazer|desfaca|volta atras)(?: isso)?$/, 'desfaz'], [/^(?:le|leia|ler)(?: de novo)?(?: o texto| tudo| o que (?:eu )?(?:escrevi|ditei|falei|esta escrito)| o ditado)?$/, 'le'], [/^(?:(?:para|pare|parar|termina|terminar|terminei|encerra|encerrar|acaba|acabar|acabei|fim|finaliza|finalizar|sai|sair)(?: d?o| de| com o| o modo)? ?(?:ditado|ditar))$|^(?:fim do texto|pronto terminei|vamia para)$/, 'fim'], [/^(?:tudo )?(?:em )?maiusculas?$|^letra maiuscula$/, 'maius']];
  const FRASES_O = ['nova linha', 'novo paragrafo', 'ponto final', 'apaga a ultima frase', 'apaga a ultima palavra', 'apaga tudo', 'terminar ditado', 'parar ditado', 'ponto de interrogacao', 'le o que eu escrevi'];
  const novoDitado = (t = '') => ({ t, antes: [], maius: false, frases: [] });
  function dita(D, dito) {                   // aplica uma fala ao texto; devolve o que aconteceu: 'texto' ou o nome da ordem
    let n = norm(dito).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); if (!n) return null; const perto = FRASES_O.find(f => f !== n && Math.abs(f.length - n.length) < 3 && troca(f, n) <= (f.length > 11 ? 2 : 1)); if (perto) { n = perto; dito = perto; }      // o ouvido erra letras: "nova lina"
    const od = ORDEM.find(([r]) => r.test(n)); const guarda = () => { D.antes.push(D.t); if (D.antes.length > 60) D.antes.shift(); };
    if (od) { const k = od[1]; if (k === 'le' || k === 'fim') return k; if (k === 'maius') { D.maius = true; return k; } if (k === 'desfaz') { if (D.antes.length) D.t = D.antes.pop(); return k; } guarda();
      if (k === 'tudo') D.t = ''; else if (k === 'palavra') D.t = D.t.replace(/\s*\S+\s*$/, ''); else if (k === 'linha') D.t = D.t.replace(/\n?[^\n]*$/, ''); else { const x = D.t.replace(/\s+$/, ''), m = x.slice(0, -1).match(/^[\s\S]*(?:[.!?…](?=\s)|\n)/); D.t = m ? m[0].replace(/[ ]+$/, '') : ''; } return k; }
    guarda(); let P = String(dito).trim().split(/\s+/), s = P.join(' '), L = norm(s); if (L.length !== s.length) L = s.toLowerCase();
    /* troca os sinais ditos; "a palavra vírgula" e "ponto de ônibus" ficam como texto */
    const pe = []; let u = 0, m; RS.lastIndex = 0; while (m = RS.exec(L)) { const antes = L.slice(0, m.index); if (/\b(?:a palavra|o sinal|uma|um|de|a|o) $/.test(antes) && !/^(?:nova|novo|outr|prox|abre|fech|pula)/.test(m[0]) && /(?:palavra|sinal|uma|um) $/.test(antes)) continue; pe.push(s.slice(u, m.index), SINAL[m.slice(1).findIndex(x => x !== undefined)][1]); u = m.index + m[0].length; } let fim = s.slice(u); if (/(?:^|\s)ponto$/i.test(fim) && !/\b(?:o|um|no|do|ao|que|esse|este|este|cada|certo|qual|de|em) ponto$/.test(norm(fim))) { pe.push(fim.replace(/\s*ponto$/i, ''), '.'); fim = ''; } pe.push(fim);
    for (let x of pe) { if (/^[.,;:?!…)”]$/.test(x)) D.t = D.t.replace(/[ ]+$/, '').replace(/[.,;:]$/, y => x === y || /[.?!…]/.test(x) ? '' : y) + x; else if (/^\n+$/.test(x)) D.t = D.t.replace(/[ ]+$/, '') + x; else if (/^ (\(|“|— )$/.test(x)) D.t = D.t.replace(/[ ]+$/, '') + (D.t && !/\n$/.test(D.t) ? x : x.trimStart()); else { x = x.trim(); if (!x) continue; if (D.maius) { x = x[0].toUpperCase() + x.slice(1); D.maius = false; } if (!D.t || /(?:[.!?…]["”)]?\s*|\n)$/.test(D.t)) x = x[0].toUpperCase() + x.slice(1); D.t += (D.t && !/[\s(“]$/.test(D.t) ? ' ' : '') + x; } } return 'texto';
  }
  async function ditado(liga = true, op = {}) {
    if (!liga) { const t = modo && modo.tipo === 'ditado' ? modo.D.t : ''; if (modo) await modo.fim('pedido'); return { ligado: false, texto: t }; } if (modo) await modo.fim('troca');
    const C = modo = { tipo: 'ditado', D: novoDitado(op.texto || '') }; let o = null, mic = null, relogio = 0, acabou = false, corrente = Promise.resolve(), ultimo = agora(); const mostra = k => { V.emite('ditado', { texto: C.D.t, ordem: k }); if (op.aoTexto) op.aoTexto(C.D.t, k); };
    C.fim = async motivo => { if (acabou) return; acabou = true; clearInterval(relogio); if (o && o.fecha) o.fecha(); calaJa(); modo = null; if (mic) mic.devolve(); avisaEstado('parada', { motivo }); const t = C.D.t; V.emite('ditado', { texto: t, fim: true, motivo }); if (op.aoFim) op.aoFim(t, motivo); else if (t && V.usa('tela') && V.usa('tela').mostraQuadro) try { V.usa('tela').mostraQuadro({ tipo: 'texto', titulo: 'Ditado', conteudo: t }); } catch (e) {} };
    try {
      avisaEstado('carregando'); mic = empresta(); const H = { aoNivel: v => V.emite('voz-nivel', v), aoInicio() { ultimo = agora(); avisaEstado('ouvindo', { voz: true }); }, aoInterrompe() { calaJa(); }, aoTrecho(x) { ultimo = agora(); corrente = corrente.then(async () => { const r = await ouve1(x); if (acabou || !r.texto) return; const k = dita(C.D, r.texto); if (!k) return; mostra(k); if (k === 'fim') { await C.fim('pedido'); return; } if (k === 'le') { o.fala(true); avisaEstado('falando'); await fala(C.D.t || 'O texto está vazio.'); if (!acabou) o.fala(false); } if (!acabou) avisaEstado('ouvindo'); }).catch(e => console.error(e)); } };
      o = await abreMic(H); if (acabou) { o.fecha(); return { ligado: false }; } relogio = setInterval(() => { if (!mic.confere()) C.fim('tela'); else if (!o.vivo()) C.fim('microfone'); else if (!rodando && agora() - ultimo > (op.espera || 90000)) C.fim('tempo'); }, 300); avisaEstado('ouvindo'); mostra('inicio'); return { ligado: true };
    } catch (e) { await C.fim('erro'); return { ligado: false, erro: e && e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere nas permissões do navegador.' : 'Meu ouvido próprio não abriu neste navegador.' }; }
  }

  /* ================= 10. o que a pessoa pode pedir ================= */
  const limpa = p => norm(p.texto).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:oi|ei|ola|vamia|vamtech|por favor|agora|entao) )+/, '').replace(/^(?:(?:voce )?(?:pode|consegue|poderia|quero que (?:voce )?|da (?:pra|para)(?: voce)?) )/, '').replace(/ (?:por favor|vamia|vamtech|ai|agora|pfv)$/g, '').trim();
  const calado = (texto, x = {}) => { mudos.push({ t: texto, ate: agora() + 4000 }, { t: x.fala || texto, ate: agora() + 4000 }); return { texto, jaFalou: true, certeza: 1, ...x }; };      // já está falando: a tela não pode falar por cima
  const vel = x => (Math.round(x * 100) + '%'), nomeV = v => v.name + (v.localService === false ? ' (de rede)' : '');
  const falaOk = async (t, x) => ({ texto: t, fala: t, certeza: 1, ...x });
  const ORD = [
    [/^(?:para|pare|parar) (?:de )?(?:falar|ler|a leitura|a fala)$|^(?:cala|cale)(?: a)?(?: sua)? boca$|^(?:fica|fique) (?:quieta|quieto|em silencio|calada)$|^(?:silencio|cala|cale se|shh+|quieta)$|^chega de (?:falar|ler)$/, () => { calaJa(); return calado('Parei. Diga "continua a leitura" se quiser que eu siga de onde parei.', { hud: ['SILENCIO'] }); }],
    [/^(?:continua|continue|continuar|retoma|retome|volta|volte)(?: a| de| com a)? (?:ler|leitura|falar|falando|lendo|fala|de onde (?:voce )?parou)$|^(?:continua|continue) (?:lendo|falando) de onde parou$/, () => continua() ? calado('Continuando de onde parei.') : falaOk('Não tenho nada parado no meio.')],
    [/^(?:fala|fale|falar|le|leia|ler|repete|repita)(?: isso)?(?: (?:um pouco|um pouquinho|bem|muito|mais))* (?:devagar|lento|lentamente|pausad[oa]|devagarinho)$|^(?:mais|muito) devagar$|^(?:voce )?(?:ta|esta) falando (?:muito )?rapido(?: demais)?$/, (m, n) => { guardaPref({ vel: limita(pref.vel - (/muito|bem/.test(n) ? .3 : .15), .5, 2) }); if (ultima && /^repet|^le/.test(n)) { repete(); return calado('Repetindo mais devagar.'); } return falaOk('Pronto, vou falar mais devagar. Assim está bom?', { sugestoes: ['fala mais devagar', 'velocidade normal'] }); }],
    [/^(?:fala|fale|falar|le|leia|ler|repete|repita)(?: isso)?(?: (?:um pouco|um pouquinho|bem|muito|mais))* (?:rapido|depressa|ligeiro|rapidinho)$|^(?:voce )?(?:ta|esta) falando (?:muito )?devagar(?: demais)?$/, () => { guardaPref({ vel: limita(pref.vel + .15, .5, 2) }); return falaOk('Pronto, vou falar mais rápido.', { sugestoes: ['fala mais rápido', 'velocidade normal'] }); }],
    [/^(?:fala|fale|voltar?|volta)?(?: a| na| em| com a)? ?(?:velocidade|voz) normal$|^(?:fala|fale) (?:normal|normalmente)$/, () => { guardaPref({ vel: 1, tom: 'normal', vol: 1 }); return falaOk('Voltei à fala normal.'); }],
    [/^(?:fala|fale)(?: (?:um pouco|bem|mais))* (baixo|baixinho|alto)$/, m => { guardaPref({ vol: limita(pref.vol + (m[1] === 'alto' ? .25 : -.25), .15, 1) }); return falaOk(m[1] === 'alto' ? pref.vol >= 1 ? 'Já estou no meu volume máximo. Aumente o volume do aparelho.' : 'Falando mais alto.' : 'Falando mais baixo.'); }],
    [/^(?:fala|fale|usa|use|muda|mude|fica|responde|responda)(?: (?:com|em|num|para|pra|para um|a|o|um|uma|de|voz|tom|modo|jeito|forma|mais))* (calm[oa]|animad[oa]|seri[oa]|sussurrad[oa]|sussurrando|normal)$|^(sussurra|sussurre)$/, m => { const t = (m[1] || 'sussurrado').replace(/a$/, 'o').replace(/sussurr.*/, 'sussurrado'); guardaPref({ tom: t }); return falaOk('Pronto, tom ' + ({ serio: 'sério' }[t] || t) + '.' + (t === 'sussurrado' ? ' É aproximado: falo mais baixo, grave e devagar.' : '')); }],
    [/^(?:repete|repita|repetir|fala de novo|fale de novo|diz de novo|diga de novo|o que voce (?:disse|falou)|nao (?:ouvi|escutei)(?: direito)?|como e que e|pode repetir)(?: isso| de novo| a resposta| a ultima (?:frase|resposta)| o que voce (?:disse|falou))?$/, (m, n, ctx) => { if (ultima) { repete(); return calado(ultima.texto); } const u = [...(ctx && ctx.mensagens || [])].reverse().find(x => x.de === 'vamia'); return u ? { texto: u.texto, fala: (u.r && u.r.fala) || u.texto } : falaOk('Ainda não falei nada.'); }],
    [/^(?:eu )?(?:estou|to|tou|coloquei|botei|pus|uso|estou usando|to usando|conectei)(?: d?[eo]| com(?: o)?| um| meu| os| meus)* (?:fones?|headset|fone de ouvido|fones de ouvido|earbuds?)(?: de ouvido)?$/, () => { guardaPref({ fone: true }); return falaOk('Certo, com fone eu paro de falar assim que você começar.'); }],
    [/^(?:eu )?(?:tirei|sem|estou sem|to sem|nao estou (?:de|com)|desconectei)(?: o| os| meu| meus)* (?:fones?)(?: de ouvido)?$/, () => { guardaPref({ fone: false }); return falaOk('Certo, sem fone. Vou separar a sua voz do eco da minha.'); }],
    [/^(?:usa|use|fala com|fale com|quero|testa|testar|ouvir) (?:a )?(?:sua )?voz (?:propria|robotica|de robo|robo|da vamia)$/, () => { guardaPref({ motor: 'propria' }); return falaOk('Esta é a minha voz própria, feita do zero. Ela é robótica, mas não depende do aparelho.', { sugestoes: ['usa a voz do aparelho'] }); }],
    [/^(?:usa|use|fala com|fale com|volta(?: para)?) (?:a |pra )?voz (?:do aparelho|do celular|do android|do sistema|bonita|natural)$/, () => { guardaPref({ motor: 'auto' }); return falaOk(vozes()[0] ? 'Voltei à voz do aparelho.' : 'Este aparelho não tem voz em português. Continuo com a minha própria.'); }],
    [/^(?:permite|permitir|libera|liberar|pode usar|usa|use|usar|ativa|ativar) (?:as |a )?voz(?:es)? (?:de|da) (?:rede|internet|nuvem)$/, async () => { if (!await V.confirma('Vozes de rede são mais naturais, mas o texto falado é enviado ao dono da voz (por exemplo, o Google). Permitir?')) return falaOk('Continuo só com vozes do aparelho.'); guardaPref({ rede: true }); return falaOk('Vozes de rede liberadas. Diga "só vozes do aparelho" para desligar.'); }],
    [/^(?:so|somente|apenas|usa so|use so) (?:as )?voz(?:es)? (?:do aparelho|do celular|locais|local)$|^(?:proibe|bloqueia|desliga|desativa) (?:as |a )?voz(?:es)? (?:de|da) (?:rede|internet|nuvem)$/, () => { guardaPref({ rede: false }); return falaOk('Só vozes do aparelho: o texto falado não sai daqui.'); }],
    [/^(?:que|qual|quais)(?: e| sao| a| as| sua)* voz(?:es)?(?: que)?(?: (?:voce|vc))?(?: (?:usa|esta usando|tem|existem|disponiveis|posso (?:usar|escolher)))?$|^(?:lista|listar|mostra|mostrar|ver)(?: as)? vozes(?: disponiveis)?$|^(?:troca|trocar|muda|mudar|escolhe|escolher)(?: de| a| sua)* voz$/, async () => { await esperaVozes(); const L = vozes(), s = SS(), rede = s ? s.getVoices().filter(v => raiz(v.lang) === 'pt' && v.localService === false).length : 0, uso = pref.motor === 'propria' || !L.length ? 'a minha voz própria (robótica, feita do zero)' : nomeV(L[0]); return { texto: 'Estou usando **' + uso + '**.' + (L.length > 1 ? '\n\nVozes em português neste aparelho:\n' + L.slice(0, 12).map(v => '- ' + nomeV(v)).join('\n') : '') + (rede && !pref.rede ? '\n\nHá ' + rede + ' de rede, desligadas por privacidade: com elas, o texto falado sai do aparelho.' : ''), fala: 'Estou usando ' + uso.replace(/\(.*/, '') + '.', certeza: 1, acoes: L.slice(0, 6).filter((v, i) => i || pref.motor === 'propria').map(v => ({ rotulo: 'Usar ' + v.name.slice(0, 30), faz: async () => { guardaPref({ uri: v.voiceURI, motor: 'auto' }); return falaOk('Agora eu falo assim.'); } })), sugestoes: ['fala mais devagar', 'fala com tom calmo', 'usa sua voz própria'] }; }],
    [/^(?:le|leia|ler|mostra)(?: em voz alta)? (?:as |os |meus |minhas )*(?:ultimas? |ultimos? )?(?:notificac(?:oes|ao)|avisos recebidos)$|^(?:tenho|tem) (?:alguma )?notificac(?:ao|oes)(?: novas?)?$/, () => lista.length ? falaOk(lista.slice(-5).map(x => x.t).join('.\n').slice(0, 1500), { origem: 'propria' }) : falaOk('Nenhuma notificação da VAMIA desde que o app abriu. As de outros apps eu não consigo ver: o navegador não deixa.')],
    [/^(?:(le|leia|fala|fale|ativa|liga)|(nao le(?:ia)?|para de ler|desativa|desliga))(?: (?:as|os|a|leitura|de|das|dos))* (?:avisos|notificacoes)(?: em voz alta)?(?: quando chegar(?:em)?| sempre| automaticamente| em voz alta)+$/, m => { guardaPref({ avisos: !!m[1] }); return falaOk(m[1] ? 'Vou ler as minhas notificações em voz alta quando chegarem.' : 'Não leio mais as notificações sozinha.'); }],
  ];
  const acha = p => { if (p.texto.length > 120 || p.anexos.length) return null; const n = limpa(p); if (!n) return null; for (const [r, f] of ORD) { const m = n.match(r); if (m) return { m, f, n }; } return null; };
  V.registra({ id: 'voz-ajuste', nome: 'Minha voz', exemplos: ['fala mais devagar', 'repete', 'para de falar', 'que voz você usa', 'estou de fone'], prioridade: 60, entende: p => { const a = acha(p); return a ? { certeza: .97, a } : (atual || parado) && /^(?:para|pare|chega|quieta)$/.test(limpa(p)) && atual ? { certeza: .97, a: { f: ORD[0][1] } } : null; }, faz: (p, d, ctx) => d.a.f(d.a.m, d.a.n, ctx) });
  const RID = Object.keys(IDI).join('|'), LER = new RegExp('^(?:le|leia|ler|fala|fale|diz|diga|narra|narre)\\b(?=.*(?:\\bem voz alta\\b|\\b(?:resposta|mensagem)\\b|:| em (?:' + RID + ')\\b|com (?:voz|tom)\\b))');
  V.registra({ id: 'voz-ler', nome: 'Ler em voz alta', exemplos: ['lê em voz alta', 'leia em voz alta: bom dia, pessoal', 'leia em inglês: good morning'], prioridade: 40,
    entende(p) { const n = p.norm.replace(/^(?:(?:vamia|por favor|voce pode|pode)[ ,]+)+/, ''); if (/^(?:le|leia|ler)(?: (?:isso|isto|esse texto|este texto|o texto|a resposta|a ultima resposta|sua resposta|o arquivo|o documento|o anexo|tudo|pra mim|para mim|em voz alta|de novo))+[.!?]*$/.test(n) && (p.anexos.length || /voz alta|resposta|isso|isto|texto/.test(n))) return { certeza: .95 }; const cab = n.slice(0, 120); if (/^(?:como se )/.test(n) || !LER.test(cab)) return null; if (/voz alta/.test(cab)) return { certeza: .93 }; return /^[^:]{2,60}:\s*\S/.test(n) && !/\b(?:nota|lembrete|horas?|clima|avisos?)\b/.test(n.split(':')[0]) ? { certeza: .82 } : null; },
    async faz(p, d, ctx) {
      let t = '', o = {}; const dp = p.texto.indexOf(':'), cab = norm(dp > 0 ? p.texto.slice(0, dp) : p.texto.slice(0, 200)), id = cab.match(new RegExp('\\bem (' + RID + ')\\b')), tm = cab.match(/\b(calm|animad|seri|sussurrad)/); if (id) o.lang = IDI[id[1]]; if (tm) o.tom = tm[1] + 'o';
      if (p.anexos.length) { const A = p.anexos[0], s = V.usa('arquivos'); if (!A.texto && s && s.le) try { await s.le(A); } catch (e) {} t = A.texto || ''; if (!t) return { texto: 'Não consegui tirar texto de **' + String(A.nome || 'arquivo').replace(/[*`|]/g, '') + '** para ler.', certeza: 1 }; }
      else if (dp > 0 && dp < 90) t = p.texto.slice(dp + 1).trim(); else { const m = p.texto.match(/em voz alta[\s,]+(?:o seguinte|isso|isto)?[\s,]*(.{3,})$/is) || p.texto.match(/^\s*\S+\s+(?!isso|isto|a resposta|o texto|esse|este|tudo|pra mim|para mim)(.{3,}?)\s+em voz alta\s*[.!?]*$/is); t = m ? m[1].trim() : ''; if (norm(t).match(/^(?:pra|para) mim$|^por favor$|^de novo$/)) t = ''; }
      if (!t) { const u = [...(ctx && ctx.mensagens || [])].reverse().find(x => x.de === 'vamia' && x.texto); t = u ? u.texto : ultima ? ultima.texto : ''; } if (!t) return { texto: 'O que eu devo ler? Mande assim: **leia em voz alta:** e o texto.', fala: 'O que eu devo ler?', certeza: 1 };
      if (o.lang && raiz(o.lang) !== 'pt') { await esperaVozes(); if (!vozes(o.lang).length) { const s = SS(), r = s && s.getVoices().some(v => raiz(v.lang) === raiz(o.lang)); return falaOk('Este aparelho não tem voz desse idioma.', { texto: 'Este aparelho não tem voz desse idioma' + (r ? ' sem usar a internet. Diga "permitir vozes de rede" se quiser liberar.' : '. Dá para instalar uma nas configurações do aparelho, em conversão de texto em voz.') }); } }
      const r = fala(t, o); r.then(x => { if (!x.falou && x.motivo && x.motivo !== 'já dito') V.emite('voz', { estado: 'parada', erro: x.motivo }); }); const w = t.split(/\s+/).length; return calado('Lendo em voz alta' + (w > 60 ? ' (cerca de ' + Math.max(1, Math.round(w / 150 / pref.vel)) + ' min)' : '') + '. Diga "para de falar" quando quiser.', { hud: ['LENDO'], sugestoes: ['para de falar', 'fala mais devagar'] });
    } });
  const deu = (r, sim, nome) => r.erro ? falaOk(r.erro) : calado(sim, { hud: [nome] });
  V.registra({ id: 'voz-conversa', nome: 'Conversa por voz', exemplos: ['vamos conversar por voz', 'encerra a conversa'], prioridade: 45,
    entende(p) { if (p.texto.length > 80 || p.anexos.length) return null; const n = limpa(p); if (/^(?:vamos |quero |bora |liga(?:r)? (?:o |a )?|ativa(?:r)? (?:o |a )?|abre (?:o |a )?|comeca(?:r)? (?:o |a |uma )?|entra(?:r)? (?:no |na |em )?|inicia(?:r)? (?:o |a |uma )?)?(?:conversar? (?:por|de|em|com) voz|modo (?:de )?conversa(?: por voz)?|conversa por voz|falar por voz|bater papo por voz|conversar falando|conversa em tempo real)$/.test(n)) return { certeza: .97, liga: true }; return /^(?:encerrar?|termina(?:r)?|para(?:r)?|desliga(?:r)?|sair?(?: d)?|fecha(?:r)?|acaba(?:r)?) ?(?:a |o |da |do |com a )?(?:modo )?(?:de )?conversa(?: por voz)?$/.test(n) ? { certeza: .97, liga: false } : null; },
    async faz(p, d, ctx) { if (!d.liga) { const h = !!modo; await conversa(false); return falaOk(h ? 'Conversa encerrada.' : 'A conversa por voz já estava desligada.'); } const c = conversa(true, { ctx: ctx && ctx.mensagens ? ctx : undefined }), r = await c; return deu(r, 'Estou ouvindo. Fale à vontade, pode me interromper. Para sair, diga "tchau".', 'OUVINDO'); } });
  V.registra({ id: 'voz-ditado', nome: 'Ditado', exemplos: ['começar ditado', 'terminar ditado'], prioridade: 45,
    entende(p) { if (p.texto.length > 80 || p.anexos.length) return null; const n = limpa(p); if (/^(?:(?:vamos |quero |vou |comeca(?:r)? |inicia(?:r)? |liga(?:r)? |ativa(?:r)? |abre |abrir |entra(?:r)? |deixa eu )(?:o |um |a |no |em )?(?:modo )?(?:de )?|modo (?:de )?)(?:ditado|ditar)(?: (?:um|o) texto)?$|^ditado$/.test(n)) return { certeza: .97, liga: true }; return /^(?:para|parar|termina|terminar|encerra|encerrar|desliga|desligar|fecha|sai do|sair do) (?:o |de )?(?:modo )?(?:ditado|ditar)$/.test(n) ? { certeza: .97, liga: false } : null; },
    async faz(p, d) { if (!d.liga) { const r = await ditado(false); return r.texto ? { texto: 'Ditado encerrado.', fala: 'Ditado encerrado.', quadro: { tipo: 'texto', titulo: 'Ditado', conteudo: r.texto }, certeza: 1 } : falaOk('O ditado está desligado.'); } return deu(await ditado(true), 'Pode ditar. Comandos: "nova linha", "vírgula", "ponto final", "apaga a última frase", "lê o que eu escrevi" e "terminar ditado". Eu erro palavras, então confira o texto no fim.', 'DITADO'); } });
  V.registra({ id: 'voz-silabas', nome: 'Sílabas e pronúncia', exemplos: ['separa as sílabas de paralelepípedo', 'qual a sílaba tônica de café', 'como se pronuncia exceção'], prioridade: 30,
    entende(p) { if (p.texto.length > 120) return null; const n = p.norm.replace(/["'“”?!.]/g, '').trim(), m = n.match(/(?:separ\w+|divid\w+|divis\w+|quantas|quais).{0,16}\bsilabas?\b.{0,24}?\b(?:de|da|do|em|a palavra|palavra|tem|:)\s*:?\s*(?:a |o )?(?:palavra )?([a-z-]{1,40})$/) || n.match(/\b(?:silaba (?:tonica|forte)|tonica)\b.{0,8}?\b(?:de|da|do|em)\s+(?:palavra )?([a-z-]{1,40})$/) || n.match(/^(?:separ\w+|divid\w+)\s+(?:a palavra )?([a-z-]{2,40}) em silabas$/); if (m) return { certeza: .94, w: m[1] }; const q = n.match(/^(?:como (?:se |que se |e que se )?(?:pronuncia|fala|le)|(?:qual )?a pronuncia (?:de|da))\s+(?:a palavra |palavra )?([a-z-]{2,40})$/); return q && !/^(?:isso|isto|assim|com)$/.test(q[1]) ? { certeza: /pronunc/.test(n) ? .84 : .62, w: q[1] } : null; },
    async faz(p, d) { const w = (p.texto.match(/[\p{L}-]+/gu) || []).filter(x => norm(x) === d.w).pop() || d.w, r = divide(w); if (!r) return null; const s = r.silabas.map((x, i) => i === r.tonica && r.silabas.length > 1 ? '**' + x + '**' : x).join('-'), n = r.silabas.length; return { texto: s + '\n\n- ' + n + (n === 1 ? ' sílaba' : ' sílabas') + ' (' + r.tamanho + ')\n- ' + (n > 1 ? 'Sílaba forte: **' + r.silabas[r.tonica] + '** (' + r.tipo + ')' : 'Uma sílaba só') + '\n- Som aproximado: /' + r.som + '/\n\nCalculei por regras de escrita: palavra estrangeira pode sair errada, e o som muda com o sotaque.', fala: w + '. ' + (n > 1 ? extenso(n, 1) + ' sílabas: ' + r.silabas.join(', ') + '. A forte é ' + r.silabas[r.tonica] + '.' : 'Uma sílaba só.'), hud: [r.silabas.join('-').toUpperCase().slice(0, 40)], certeza: .85 }; } });

  V.servico('voz', {
    fala, cala: () => calaJa(), get falando() { return !!atual; }, conversa, ditado, continua, repete, avisa, get modo() { return modo && modo.tipo; }, get estado() { return modo ? modo.estado || modo.tipo : atual ? 'falando' : 'parada'; }, get medidas() { return modo && modo.lat ? { latencia: modo.lat, cortes: modo.cortes, enganos: modo.enganos || 0 } : null; },
    leitura, frases: (t, o) => [...frases(t, o)], extenso, silabas: divide, sons: fonemas, trilho, sintetiza: (t, o) => falado(leitura(t), o), taxa: SR, vozes, get ajustes() { return { ...pref }; }, ajusta: guardaPref, notificacoes: () => lista.slice(), _: { orelha, limpaEco, dita, novoDitado, parte, tonica, silabas, AJ },
  });
  if (SS() && SS().getVoices) SS().getVoices();      // pede a lista cedo
})(typeof window !== 'undefined' ? window : globalThis);
