/* Site por blocos, parte 2: monta a página, cria pela frase, edita pela conversa e empacota em zip. */
(R => {
  const V = R.VAMIA, S = V.usa('codigo'), { quadroPagina } = S._a, U = S._.util, { h, mai, CORES, NCOR, LEIAUTES, NL, RAMOS, GERAL, SEC, nomeSec, arte, pal } = S._.site1, norm = V.norm;
  const SERIFA = new Set(['pao', 'flor', 'coluna', 'sol', 'prato']), LISTAS = ['cardapio', 'produtos', 'servicos', 'precos'], zap = t => { const d = t.replace(/\D/g, ''); return d.length > 11 ? d : '55' + d; };

  const css = e => { const c = pal(e), tit = SERIFA.has(e.des) ? 'Georgia, "Times New Roman", serif' : 'system-ui, "Segoe UI", Roboto, sans-serif'; return `:root {
  --fundo: ${c[0]}; --papel: ${c[1]}; --texto: ${c[2]}; --apagado: ${c[3]};
  --cor: ${c[4]}; --sobre-cor: ${c[5]}; --destaque: ${c[6]};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 72px; }
body { margin: 0; background: var(--fundo); color: var(--texto); font: ${e.letra || 17}px/1.6 system-ui, "Segoe UI", Roboto, sans-serif; }
h1, h2, h3 { font-family: ${tit}; line-height: 1.15; margin: 0 0 .5em; text-wrap: balance; }
h1 { font-size: clamp(2.1rem, 7vw, 3.8rem); letter-spacing: -.02em; }
h2 { font-size: clamp(1.6rem, 4.5vw, 2.3rem); }
h3 { font-size: 1.15rem; margin-bottom: .2em; }
p { margin: 0 0 1em; overflow-wrap: anywhere; }
a { color: var(--cor); }
img, .arte { display: block; width: 100%; height: 100%; object-fit: cover; }
.arte .f { fill: #fff; stroke: none; }
.arte .r, .arte .l { fill: none; stroke: #fff; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
.arte .r { stroke: rgb(0 0 0 / .3); stroke-width: 4; }
.arte .d { fill: rgb(0 0 0 / .25); }
.meio { width: min(1080px, 100% - 40px); margin-inline: auto; }
.topo { position: sticky; top: 0; z-index: 2; background: var(--papel); border-bottom: 1px solid rgb(127 127 127 / .22); }
.topo .meio { display: flex; align-items: center; gap: 20px; min-height: 60px; }
.marca { font: 700 1.1rem ${tit}; color: var(--texto); text-decoration: none; margin-right: auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.topo nav { display: flex; gap: 18px; overflow-x: auto; scrollbar-width: none; }
.topo nav a { color: var(--apagado); text-decoration: none; white-space: nowrap; padding: 12px 0; }
.topo nav a:hover { color: var(--cor); }
.botao { display: inline-block; padding: 13px 24px; border-radius: 999px; background: var(--cor); color: var(--sobre-cor); font-weight: 600; text-decoration: none; }
.botao:hover { filter: brightness(1.1); }
:focus-visible { outline: 3px solid var(--destaque); outline-offset: 3px; }
.abre { padding: clamp(48px, 9vw, 104px) 0; }
.abre p { font-size: 1.2rem; color: var(--apagado); max-width: 34em; }
.abre .quadro { border-radius: 24px; overflow: hidden; aspect-ratio: 4 / 3; }
${{ classico: '.abre .quadro { margin-top: 36px; aspect-ratio: 21 / 9; }', dividido: '@media (min-width: 760px) { .abre .meio { display: grid; grid-template-columns: 1.1fr 1fr; gap: 48px; align-items: center; } }\n@media (max-width: 759px) { .abre .quadro { margin-top: 28px; } }', central: '.abre { text-align: center; }\n.abre p { margin-inline: auto; }\n.abre .quadro { width: 180px; aspect-ratio: 1; border-radius: 50%; margin: 0 auto 28px; }', faixa: '.abre { background: var(--cor); color: var(--sobre-cor); }\n.abre p { color: inherit; }\n.abre .botao { background: var(--sobre-cor); color: var(--cor); }\n.abre .quadro { display: none; }' }[e.lei]}
section { padding: clamp(44px, 7vw, 84px) 0; }
section:nth-of-type(odd) { background: var(--papel); }
.lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px 48px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); }
.lista li { padding: 16px 0; border-bottom: 1px solid rgb(127 127 127 / .22); }
.lista .linha { display: flex; justify-content: space-between; gap: 16px; }
.lista b { color: var(--cor); white-space: nowrap; }
.lista p { margin: 0; color: var(--apagado); }
.grade { display: grid; gap: 18px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); }
.item { background: var(--papel); border: 1px solid rgb(127 127 127 / .22); border-radius: 18px; overflow: hidden; }
.item > div { padding: 18px; }
.item .foto { padding: 0; aspect-ratio: 4 / 3; }
.item p { margin: 0; color: var(--apagado); }
.item b { color: var(--cor); }
.fotos { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr)); }
.fotos figure { margin: 0; aspect-ratio: 1; border-radius: 16px; overflow: hidden; }
table { border-collapse: collapse; min-width: min(100%, 380px); }
td { padding: 11px 28px 11px 0; border-bottom: 1px solid rgb(127 127 127 / .22); }
details { border-bottom: 1px solid rgb(127 127 127 / .22); padding: 14px 0; }
summary { cursor: pointer; font-weight: 600; }
footer { padding: 32px 0; color: var(--apagado); font-size: .9rem; }
@media (max-width: 599px) {
  html { scroll-padding-top: 104px; }
  .topo .meio { flex-wrap: wrap; gap: 0; }
  .marca { width: 100%; padding-top: 12px; }
}
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
`; };
  const JS = `// marca no menu a seção que está na tela
const elos = [...document.querySelectorAll('.topo nav a')];
const olho = new IntersectionObserver(vistos => {
  for (const v of vistos) if (v.isIntersecting) elos.forEach(a => { a.style.color = a.hash === '#' + v.target.id ? 'var(--cor)' : ''; });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => olho.observe(s));
`;
  function blocos(e, src) {
    const foto = (i, alt) => e.fotos[i] ? '<img src="' + h(src(i)) + '" alt="' + h(e.fotos[i].alt || alt) + '" loading="lazy">' : arte(e, i, alt), preco = x => x.p ? '<b>' + h(x.p) + '</b>' : '', desc = x => '<p>' + h(x.d || 'Escreva aqui uma linha sobre este item.') + '</p>';
    const lista = id => (e.itens[id] || []).map(x => '      <li><div class="linha"><h3>' + h(x.n) + '</h3>' + preco(x) + '</div>' + desc(x) + '</li>').join('\n'), grade = (id, f) => '    <div class="grade">\n' + (e.itens[id] || []).map((x, i) => '      <article class="item">' + (f ? '<div class="foto">' + foto(e.fotos.length ? i % e.fotos.length : i, x.n) + '</div>' : '') + '<div><h3>' + h(x.n) + '</h3>' + preco(x) + desc(x) + '</div></article>').join('\n') + '\n    </div>';
    const B = {
      cardapio: () => '    <ul class="lista">\n' + lista('cardapio') + '\n    </ul>', servicos: () => grade('servicos'), produtos: () => grade('produtos', true), precos: () => grade('precos'),
      fotos: () => '    <div class="fotos">\n' + Array.from({ length: e.fotos.length || 6 }, (_, i) => '      <figure>' + foto(i, 'Foto ' + (i + 1)) + '</figure>').join('\n') + '\n    </div>',
      sobre: () => '    <p>' + h(e.sobre || (e.tema ? 'Escreva aqui o texto principal sobre ' + e.tema + '.' : '') || 'Conte aqui a história de ' + e.nome + ': como começou, quem faz e o que torna o trabalho especial.').replace(/\n+/g, '</p>\n    <p>') + '</p>', equipe: () => '    <div class="grade">\n' + ['Nome da pessoa 1', 'Nome da pessoa 2', 'Nome da pessoa 3'].map(n => '      <article class="item"><div><h3>' + n + '</h3><p>Função e uma frase curta.</p></div></article>').join('\n') + '\n    </div>',
      horarios: () => '    <table>\n' + (e.horas || [['Segunda a sexta', 'coloque o horário'], ['Sábado', 'coloque o horário'], ['Domingo', 'coloque o horário']]).map(l => '      <tr><td>' + h(l[0]) + '</td><td>' + h(l[1]) + '</td></tr>').join('\n') + '\n    </table>', depoimentos: () => '    <p>Espaço para comentários reais dos seus clientes, com a autorização deles.</p>',
      perguntas: () => (e.tema ? ['Primeira pergunta sobre ' + e.tema, 'Segunda pergunta', 'Terceira pergunta'] : ['Como faço para falar com vocês?', 'Quais formas de pagamento vocês aceitam?', 'Vocês atendem em quais lugares?']).map(q => '    <details><summary>' + h(q) + '</summary><p>Escreva aqui a resposta.</p></details>').join('\n'),
      contato: () => [e.tel ? '<p>Telefone e WhatsApp: ' + h(e.tel) + '</p><p><a class="botao" href="https://wa.me/' + zap(e.tel) + '">Chamar no WhatsApp</a></p>' : '<p>Coloque aqui o seu telefone ou WhatsApp.</p>', e.end && '<p>Endereço: ' + h(e.end) + '. <a href="https://www.openstreetmap.org/search?query=' + h(encodeURIComponent(e.end)) + '">Ver no mapa</a></p>', e.email && '<p>E-mail: <a href="mailto:' + h(e.email) + '">' + h(e.email) + '</a></p>', e.insta && '<p>Instagram: <a href="https://www.instagram.com/' + h(e.insta) + '/">@' + h(e.insta) + '</a></p>'].filter(Boolean).map(x => '    ' + x).join('\n'),
    };
    const alvo = e.sec.includes('contato') ? 'contato' : e.sec[0], corpo = e.sec.map(s => '<section id="' + s + '">\n  <div class="meio">\n    <h2>' + h(e.tits[s] || nomeSec(s)) + '</h2>\n' + B[s]() + '\n  </div>\n</section>').join('\n');
    return '<header class="topo"><div class="meio"><a class="marca" href="#inicio">' + h(e.nome) + '</a><nav aria-label="Seções">' + e.sec.map(s => '<a href="#' + s + '">' + h(e.tits[s] || nomeSec(s)) + '</a>').join('') + '</nav></div></header>\n<main id="inicio">\n<div class="abre"><div class="meio">' + (e.lei === 'central' ? '<div class="quadro">' + foto(0, e.nome) + '</div>' : '') + '<div><h1>' + h(e.nome) + '</h1><p>' + h(e.frase) + '</p>' + (alvo ? '<a class="botao" href="#' + alvo + '">' + (alvo === 'contato' ? 'Entre em contato' : 'Ver ' + h((e.tits[alvo] || nomeSec(alvo)).toLowerCase())) + '</a>' : '') + '</div>' + (/^(classico|dividido)$/.test(e.lei) ? '<div class="quadro">' + foto(0, e.nome) + '</div>' : '') + '</div></div>\n' + corpo + '\n</main>\n<footer><div class="meio">' + h(e.nome) + '</div></footer>';
  }
  const pagina = (e, junto, src) => '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + h(e.nome) + '</title>\n<meta name="description" content="' + h(e.frase) + '">\n' + (junto ? '<style>\n' + css(e) + '</style>' : '<link rel="stylesheet" href="estilo.css">') + '\n</head>\n<body>\n' + blocos(e, src) + '\n' + (junto ? '<script>\n' + JS + '<\/script>' : '<script src="script.js"><\/script>') + '\n</body>\n</html>\n';
  const inteira = e => pagina(e, true, i => e.fotos[i].src), EXT = t => t.split('/')[1].replace('jpeg', 'jpg'), slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'site';
  const pacote = e => U.zip([{ nome: 'index.html', dados: pagina(e, false, i => 'fotos/foto' + (i + 1) + '.' + EXT(e.fotos[i].tipo)) }, { nome: 'estilo.css', dados: css(e) }, { nome: 'script.js', dados: JS }, ...e.fotos.map((f, i) => ({ nome: 'fotos/foto' + (i + 1) + '.' + EXT(f.tipo), dados: Uint8Array.from(atob(f.src.split(',')[1]), c => c.charCodeAt(0)) }))]);

  async function fotosDe(p, e) {                // só imagem de verdade (PNG, JPEG, WebP, GIF), diminuída para o site ficar leve
    const L = (p.anexos || []).filter(a => a.blob && /^image\/(png|jpeg|webp|gif)$/.test(a.tipo || a.blob.type)).slice(0, 12 - e.fotos.length); let n = 0;
    for (const a of L) { let b = a.blob; try { if (typeof createImageBitmap === 'function' && typeof document !== 'undefined') { const im = await createImageBitmap(b), k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); b = await new Promise(o => c.toBlob(o, 'image/jpeg', .84)); } } catch (x) { continue; } const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); const tipo = b.type || a.tipo; e.fotos.push({ src: 'data:' + tipo + ';base64,' + btoa(s), tipo, alt: '' }); n++; } return n;
  }
  const dinheiro = s => { const m = /(?:R\$\s*)?(\d{1,6}(?:[.,]\d{1,2})?)(?:\s*(?:reais|real|conto\w*))?/i.exec(s); return m ? 'R$ ' + (+m[1].replace(',', '.')).toFixed(2).replace('.', ',') : ''; };
  function item(s) { s = s.trim().replace(/^(?:o|a|um|uma|e)\s+/i, '').replace(/[.;]+$/, ''); const m = /^(.*?)\s*(?:[-–:=]|\bpor\b|\ba\b|\bcusta(?:ndo)?\b|\bde\b)?\s*(R\$\s*\d[\d.,]*|\d+(?:[.,]\d{1,2})?\s*(?:reais|real)|\d+,\d{2})\s*$/i.exec(s); return m && m[1] ? { n: mai(m[1].trim()).slice(0, 80), p: dinheiro(m[2]) } : { n: mai(s).slice(0, 80) }; }
  const itensDe = s => s.split(/\s*[;\n]\s*|,\s+(?!\d{2}\b)|\s+e\s+/).map(item).filter(x => x.n && x.n.length > 1).slice(0, 40);
  function dados(e, t) {                         // telefone, e-mail, endereço, Instagram e horário ditos na frase
    const f = []; let m; if (m = /(?:\+?55\s*)?\(?\b(\d{2})\)?\s*(9?\d{4})[\s-]?(\d{4})\b/.exec(t)) { e.tel = '(' + m[1] + ') ' + m[2] + '-' + m[3]; f.push('telefone'); } if (m = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(t)) { e.email = m[0]; f.push('e-mail'); } if (m = /(?:^|\s)@([\w.]{2,30})|\binstagram\s+(?:é |eh |para |pra |do |: ?)*@?([\w.]{3,30})/i.exec(t)) { e.insta = (m[1] || m[2]).replace(/\.$/, ''); f.push('Instagram'); }
    if (m = /(?:^|[\s,])((?:[Rr]ua|[Aa]venida|[Aa]v\.|[Tt]ravessa|[Pp]ra[çc]a|[Aa]lameda|[Rr]odovia|[Ee]strada)\s+[^\n;]*?\d+(?:\s*[-,]\s*[A-ZÀ-Ü][^,;.\n]{2,40})*)/.exec(t)) { e.end = mai(m[1].trim()); f.push('endereço'); } if (m = /\bdas?\s+(\d{1,2})(?:h|:)?(\d{2})?\s*(?:h|horas)?\s*(?:às|as|a|até|ate)\s+(\d{1,2})(?:h|:)?(\d{2})?/i.exec(t)) { const hh = (a, b) => a + 'h' + (b || ''), dia = /\b(segunda a (?:sexta|sabado|domingo)|terca a (?:sexta|sabado|domingo)|todos os dias|sabados?|domingos?)\b/.exec(norm(t)), D = dia ? mai(dia[1].replace('terca', 'terça').replace('sabado', 'sábado')) : 'Todos os dias'; const l = [D, hh(m[1], m[2]) + ' às ' + hh(m[3], m[4])]; e.horas = e.horas && dia ? [...e.horas.filter(x => x[0] !== D), l] : [l]; f.push('horário'); } return f;
  }
  const corDe = f => { const m = /#([0-9a-f]{6}|[0-9a-f]{3})\b/i.exec(f); if (m) return '#' + (m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1]).toLowerCase(); const c = NCOR.map(([n, r]) => [n, f.search(r)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]; return c && c[0]; }, nCor = c => c[0] === '#' ? '`' + c + '`' : c;
  const limpaNome = s => s.trim().replace(/^["“'‘]|["”'’]$/g, '').replace(/[\s.,;!]+$/, '').slice(0, 60);

  function ficha(t) {
    // "site sobre astronomia": é o tema, não a seção "sobre"
    const tm = /\b(?:site|p[aá]gina|website|landing ?page)\s+(?:\w+\s+)?(?:sobre|a respeito d[aeo]s?)\s+(?!n[oó]s\b|mim\b)(?:o |a |os |as )?([^,.;:\n"]{2,50}?)(?=\s+(?:com|que|em|usando|chamad[ao])\b|[,.;:\n]|$)/i.exec(t), tema = tm && tm[1].trim(); if (tema) t = t.replace(tm[0], 'site');
    const f = norm(t), r = RAMOS.map(x => [x, f.search(x[1])]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0], [id, , np, cor, lei, frase, sec, itens, des] = r ? r[0] : GERAL; const e = { ramo: id, nome: '', frase, cor, lei, des, escuro: /\b(fundo|tema|modo|site) (escuro|preto)\b/.test(f), sec: [], tits: {}, itens: {}, fotos: [], hist: [] }; let m;
    if (m = /\b(?:chamad[ao]|com (?:o )?nome(?: de)?|o nome (?:é|eh|e|sera|será)|que se chama|se chama)\s+["“']?([^"”',.;\n]{2,60}?)["”']?(?=\s+(?:com|que|e |em |na |no |usando|para)\b|[,.;\n"”']|$)/i.exec(t)) e.nome = limpaNome(m[1]); else if (m = /["“]([^"”]{2,60})["”]/.exec(t)) e.nome = limpaNome(m[1]); else if (r) { const w = t.split(/\s+/), i = w.findIndex((x, k) => r[0][1].test(norm(x)) && !/[,.;]$/.test(x) && /^(?:\p{Lu}|d[aeo]s?$)/u.test(w[k + 1] || '') && /^\p{Lu}/u.test((/^d[aeo]s?$/.test(w[k + 1]) ? w[k + 2] : w[k + 1]) || '')); if (i >= 0) { let j = i + 1; const L = [w[i]]; for (; w[j] && (/^\p{Lu}/u.test(w[j]) || /^(d[aeo]s?|e|&)$/.test(w[j]) && /^\p{Lu}/u.test(w[j + 1] || '')); j++) { L.push(w[j]); if (/[,.;:]$/.test(w[j])) break; } e.nome = limpaNome(L.join(' ')); } }
    if (tema) { e.nome = e.nome || tema; e.frase = 'Um site sobre ' + tema + '.'; e.tema = tema; } e.nome = e.nome ? mai(e.nome) : np; e.semNome = e.nome === np; const c = corDe(f.replace(norm(e.nome), ' ')); if (c) e.cor = c; const l = LEIAUTES.find(x => new RegExp('\\b' + x.slice(0, 6) + '\\w*').test(f)); if (l) e.lei = l;
    const semR = [], pedidas = SEC.map(([s, x]) => { const i = f.search(x); if (i < 0) return null; if (/\bsem\s+(?:\w+\s+){0,2}$/.test(f.slice(0, i))) { semR.push(s); return null; } return [s, i]; }).filter(Boolean).filter(([s, i]) => !(r && r[1] === i)).sort((a, b) => a[1] - b[1]).map(x => x[0]); e.sec = (pedidas.length ? pedidas : (tema && !r ? 'sobre fotos perguntas' : sec).split(' ')).filter(s => !semR.includes(s)); if (e.sec.includes('contato')) e.sec = [...e.sec.filter(s => s !== 'contato'), 'contato'];
    if (m = /\b(card[aá]pio|menu|produtos|servi[cç]os|planos)\s*(?::|com os itens|com)\s+([^\n.]{3,1200})/i.exec(t)) { const k = { c: 'cardapio', m: 'cardapio', p: 'produtos', s: 'servicos' }[norm(m[1])[0]], q = /:/.test(m[0].slice(m[1].length, m[1].length + 3)) || /\d/.test(m[2]) ? itensDe(m[2].replace(/\s+e\s+(?:fotos|contato|galeria|hor[aá]rios?)\b.*$/i, '')).filter(x => !SEC.some(s => s[1].test(norm(x.n)) && x.n.length < 14)) : []; if (q.length) { e.itens[k] = q; if (!e.sec.includes(k)) e.sec.unshift(k); } }
    for (const s of LISTAS) if (e.sec.includes(s) && !e.itens[s]) { e.itens[s] = (s === 'precos' ? ['Básico', 'Completo', 'Sob medida'] : itens).map(n => ({ n })); e.exemplo = true; } dados(e, t); return e;
  }
  function resposta(e, texto, fala, mais = {}) { const q = quadroPagina(e.nome, inteira(e)); return { texto, fala, hud: ['SITE', 'PRONTO'], origem: 'propria', certeza: .95, quadro: q, assunto: { tipo: 'site', ficha: e }, acoes: [{ rotulo: 'Baixar em zip', faz: async () => baixa(e) }], ...mais }; }
  const baixa = e => ({ texto: 'Aqui está o site: `index.html`, `estilo.css`, `script.js`' + (e.fotos.length ? ' e as fotos' : '') + '. Abra o `index.html` para ver, ou envie a pasta para uma hospedagem gratuita de páginas.', fala: 'O site está pronto para baixar.', certeza: 1, origem: 'propria', assunto: { tipo: 'site', ficha: e }, anexos: [{ nome: 'site-' + slug(e.nome) + '.zip', tipo: 'application/zip', blob: pacote(e) }] });
  const falta = e => [e.semNome && 'o nome', e.tema && !e.sobre && 'os textos (eu monto a página, não escrevo o conteúdo do tema)', e.sec.includes('contato') && !e.tel && 'o telefone', e.exemplo && 'os itens e preços', e.sec.includes('fotos') && !e.fotos.length && 'as fotos (há desenhos no lugar)', e.sec.includes('horarios') && !e.horas && 'os horários'].filter(Boolean);
  async function cria(p) {
    if (p.texto.length > 6000) p = { ...p, texto: p.texto.slice(0, 6000) }; const e = ficha(p.texto); await fotosDe(p, e); const F = falta(e), fora = [[/\b(carrinho|pagamento|comprar online|checkout|pix)\b/, 'pagamento'], [/\b(login|cadastro|area do cliente|senha)\b/, 'login'], [/\b(formulario|agendamento|reserva online)\b/, 'formulário que envia'], [/\b(banco de dados|painel|administra\w*)\b/, 'painel de administração'], [/\b(chat|video|musica de fundo|animac\w*)\b/, 'chat, vídeo ou animação']].filter(x => x[0].test(p.norm)).map(x => x[1]);
    return resposta(e, 'Fiz o site **' + e.nome.replace(/[*`_<>]/g, '') + '**: leiaute ' + NL[e.lei] + ', cor ' + nCor(e.cor) + ', com ' + e.sec.map(s => nomeSec(s).toLowerCase()).join(', ') + '.' + (F.length ? '\n\nFalta você me passar: ' + F.join(', ') + '. O que está na página é só exemplo.' : '') + (fora.length ? '\n\n**Não incluí:** ' + fora.join(', ') + '. Isso precisa de um servidor.' : '') + '\n\nPode pedir ajustes, como “muda a cor para verde” ou “tira a seção de fotos”.', 'O site está pronto na prévia. Pode pedir ajustes.', { sugestoes: ['Muda a cor para verde', 'Troca o leiaute', 'Deixa o fundo escuro', 'Baixa o site em zip'] });
  }

  /* um ajuste por vez; devolve o que fez, ou null se não entendeu */
  const TIRA = /\b(tira|tire|tirar|remove|remova|remover|apaga|apague|exclui|exclua|sem)\b/, POE = /\b(adiciona|adicione|adicionar|coloca|coloque|colocar|poe|ponha|bota|bote|inclui|inclua|acrescenta|acrescente|quero)\b/, limpaTxt = s => s.trim().replace(/^["“'‘]|["”'’]$/g, '').trim(), secoesDe = f => SEC.map(([s, r]) => [s, f.search(r)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  function um(e, t) {
    const f = norm(t), sx = secoesDe(f), depois = (/(?:\bpara|\bpra|\bpor|:|\bé|\beh|\bser[aá]?)\s+([\s\S]+)$/i.exec(t) || [])[1], q = depois && limpaTxt(depois); let m;
    if (/\bnome\b/.test(f) && q && !/\b(secao|item)\b/.test(f)) { e.nome = mai(limpaNome(q)); e.semNome = false; return 'nome'; } if (/\b(slogan|frase|subtitulo|chamada)\b/.test(f) && q) { e.frase = mai(q).slice(0, 200); return 'frase de abertura'; }
    if (/\btitulo\b/.test(f) && q) { const s = secoesDe(norm(t.slice(0, t.length - depois.length)))[0]; if (s && e.sec.includes(s)) { e.tits[s] = mai(q).slice(0, 60); return 'título de ' + nomeSec(s).toLowerCase(); } e.nome = mai(limpaNome(q)); e.semNome = false; return 'título'; }
    if ((m = /\bsobre\b[^:]{0,30}:\s*([\s\S]+)$/i.exec(t)) || (m = /\bhist[oó]ria\b[^:]{0,30}:\s*([\s\S]+)$/i.exec(t))) { e.sobre = limpaTxt(m[1]).slice(0, 4000); if (!e.sec.includes('sobre')) e.sec.unshift('sobre'); return 'texto da seção sobre'; }
    // preço e itens
    const todos = LISTAS.flatMap(k => (e.itens[k] || []).map(x => [k, x])), achado = todos.filter(([, x]) => f.includes(norm(x.n))).sort((a, b) => b[1].n.length - a[1].n.length)[0]; if (achado && TIRA.test(f)) { e.itens[achado[0]] = e.itens[achado[0]].filter(x => x !== achado[1]); return 'tirei “' + achado[1].n + '”'; } if (achado && /\b(preco|custa|valor|reais)\b|r\$/.test(f) && /\d/.test(depois || t)) { achado[1].p = dinheiro(depois || t); return 'preço de ' + achado[1].n + ': ' + achado[1].p; }
    if (POE.test(f) && !/\bsecao\b/.test(f) && (m = /^\s*(?:e\s+|agora\s+)?\S+\s+([\s\S]+?)\s+(?:no|na|nos|ao|à|em)\s+(card[aá]pio|menu|produtos|servi[cç]os|planos|pre[cç]os)\b[\s.!]*(?:(?:por|a|:)\s*([\s\S]+))?$/i.exec(t))) { const k = { c: 'cardapio', m: 'cardapio', s: 'servicos' }[norm(m[2])[0]] || (/^prod/i.test(m[2]) ? 'produtos' : 'precos'), L = itensDe(m[1] + (m[3] ? ' por ' + m[3] : '')); if (e.exemplo && !e.itens['real_' + k]) { e.itens[k] = []; e.itens['real_' + k] = true; } e.itens[k] = [...(e.itens[k] || []), ...L]; if (!e.sec.includes(k)) e.sec.unshift(k); return 'coloquei ' + L.map(x => x.n + (x.p ? ' (' + x.p + ')' : '')).join(', ') + ' ' + ({ cardapio: 'no cardápio', produtos: 'nos produtos', servicos: 'nos serviços', precos: 'nos planos' })[k]; }
    if ((m = /^[^:]*\b(card[aá]pio|menu|produtos|servi[cç]os|planos)\b[^:]*:\s*([\s\S]+)$/i.exec(t))) { const k = { c: 'cardapio', m: 'cardapio', s: 'servicos' }[norm(m[1])[0]] || (/^prod/i.test(m[1]) ? 'produtos' : 'precos'); e.itens[k] = itensDe(m[2]); e.exemplo = false; if (!e.sec.includes(k)) e.sec.unshift(k); return 'itens de ' + nomeSec(k).toLowerCase(); }
    const d = dados(e, t); if (d.length) { if (!TIRA.test(f)) { if (d.includes('horário') && !e.sec.includes('horarios')) e.sec.splice(-1, 0, 'horarios'); if (!e.sec.includes('contato') && !/^horário$/.test(d.join())) e.sec.push('contato'); } return d.join(', '); }
    if (TIRA.test(f) && (m = /\b(telefone|whats ?app|endereco|instagram|e-?mail)\b/.exec(f))) { delete e[{ t: 'tel', w: 'tel', i: 'insta' }[m[1][0]] || (/^en/.test(m[1]) ? 'end' : 'email')]; return 'tirei ' + m[1]; }
    // seções
    if (sx.length && TIRA.test(f) && !/\b(cor|fundo)\b/.test(f)) { const L = sx.filter(s => e.sec.includes(s)); if (!L.length) return 'a seção ' + nomeSec(sx[0]).toLowerCase() + ' já não estava na página'; e.sec = e.sec.filter(s => !L.includes(s)); return 'tirei ' + L.map(s => nomeSec(s).toLowerCase()).join(' e '); }
    if (sx.length && (m = /\b(antes|depois|acima|abaixo|primeiro|primeira|inicio|topo|final|fim|sobe|suba|desce|desca|move|mova)\b/.exec(f)) && e.sec.includes(sx[0])) { const s = sx[0], i = e.sec.indexOf(s); e.sec.splice(i, 1); const r = sx[1] ? e.sec.indexOf(sx[1]) : -1, k = m[1]; e.sec.splice(r >= 0 ? r + (/\b(depois|abaixo)\b/.test(f) ? 1 : 0) : /prim|inicio|topo/.test(f) ? 0 : /\b(final|fim)\b/.test(f) ? e.sec.length : /^(desc)/.test(k) ? i + 1 : Math.max(0, i - 1), 0, s); return 'mudei ' + nomeSec(s).toLowerCase() + ' de lugar'; }
    if (/\b(escur[oa]|noturno)\b/.test(f) && !/\bmais escur/.test(f)) { e.escuro = !TIRA.test(f); return e.escuro ? 'fundo escuro' : 'fundo claro'; } if (/\b(fundo|tema|modo|site|deixa) (?:\w+ )?clar[oa]\b/.test(f)) { e.escuro = false; return 'fundo claro'; } if (/\bfundo\b/.test(f) && /\bpreto\b/.test(f)) { e.escuro = true; return 'fundo escuro'; }
    if (/\b(leiaute|layout|visual|modelo|disposicao|estilo)\b/.test(f)) { const l = LEIAUTES.find(x => f.includes(x.slice(0, 6))); e.lei = l || LEIAUTES[(LEIAUTES.indexOf(e.lei) + 1) % 4]; return 'leiaute ' + NL[e.lei]; } if (/\b(letra|fonte|texto)s?\b/.test(f) && /\b(maior|menor|aumenta|aumente|diminui|diminua|grande|pequena)\b/.test(f)) { e.letra = Math.max(14, Math.min(24, (e.letra || 17) + (/\b(menor|diminu\w*|pequena)\b/.test(f) ? -2 : 2))); return 'letra de ' + e.letra + ' px'; }
    const c = corDe(depois ? norm(depois) : f) || corDe(f); if (c) { e.cor = c; return 'cor ' + nCor(c); } if (sx.length && (POE.test(f) || /\b(mostra|mostre|faz|faca)\b/.test(f))) { const L = sx.filter(s => !e.sec.includes(s)); if (!L.length) return 'a seção ' + nomeSec(sx[0]).toLowerCase() + ' já está na página'; for (const s of L) { if (LISTAS.includes(s) && !(e.itens[s] || []).length) { e.itens[s] = [1, 2, 3].map(i => ({ n: 'Item ' + i })); e.exemplo = true; } const k = e.sec.indexOf('contato'); if (k >= 0 && s !== 'contato') e.sec.splice(k, 0, s); else e.sec.push(s); } return 'coloquei ' + L.map(s => nomeSec(s).toLowerCase()).join(' e '); }
    return null;
  }
  async function edita(p, ctx, a) {
    const ant = a.ficha, f = p.norm; if (/\b(desfaz|desfaca|desfazer|volta como (?:era|estava))\b/.test(f)) { const v = ant.hist[ant.hist.length - 1]; if (!v) return { texto: 'Não há mudança para desfazer.', fala: 'Não há o que desfazer.', certeza: .95 }; return resposta({ ...JSON.parse(v), fotos: ant.fotos.slice(0, JSON.parse(v).nf), hist: ant.hist.slice(0, -1) }, 'Desfiz a última mudança.', 'Desfiz.'); }
    if (/\b(zip|baixa|baixe|baixar|exporta|exporte)\b/.test(f)) return baixa(ant);
    const e = JSON.parse(JSON.stringify({ ...ant, hist: undefined, fotos: undefined })); e.fotos = [...ant.fotos]; e.hist = [...ant.hist, JSON.stringify({ ...ant, hist: undefined, fotos: undefined, nf: ant.fotos.length })].slice(-15); const n = await fotosDe(p, e), feito = [], nao = []; if (n) { feito.push(n + (n > 1 ? ' fotos suas' : ' foto sua')); if (!e.sec.includes('fotos') && !e.sec.includes('produtos')) e.sec.splice(e.sec.includes('contato') ? e.sec.indexOf('contato') : e.sec.length, 0, 'fotos'); }
    const partes = /:\s/.test(p.texto) ? p.texto.split(/\n+/) : p.texto.split(/\s*[;\n]\s*|[,.]?\s+e\s+(?=(?:tamb[eé]m\s+)?(?:muda|mude|troca|troque|tira|tire|remove|remova|adiciona|adicione|coloca|coloque|p[oõ]e|deixa|deixe|bota|apaga|aumenta|diminui)\b)/i); for (const t of partes.filter(x => x.trim())) { const r = um(e, t); if (n && r && /^a seção fotos já/.test(r)) continue; r ? feito.push(r) : nao.push(t.trim()); }
    if (!feito.length) return { texto: 'Não entendi esse ajuste. Eu sei mudar: cor, fundo claro ou escuro, leiaute, tamanho da letra, nome, frase, telefone, endereço, horário, itens com preço, e colocar, tirar ou mudar seções de lugar. Fotos: é só anexar.', fala: 'Não entendi esse ajuste.', certeza: .7, assunto: { tipo: 'site', ficha: ant } };
    return resposta(e, 'Pronto: ' + feito.map(x => x.replace(/[*<>]/g, '')).join('; ') + '.' + (nao.length && !n ? '\n\nEsta parte eu não entendi: “' + nao.join('”, “').replace(/[*<>`]/g, '').slice(0, 200) + '”.' : ''), 'Pronto. ' + mai(feito[0]) + '.', { sugestoes: ['Desfaz', 'Troca o leiaute', 'Baixa o site em zip'] });
  }
  S._.site = { cria, edita, ficha, um, inteira, pacote, pagina, css };
})(typeof window !== 'undefined' ? window : globalThis);
