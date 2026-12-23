/* VAMIA criação: desenhos, gráficos, diagramas, logos, QR, edição de foto, GIF e vídeo, tudo por código. Aqui só o reconhecimento do pedido; o resto (criacao-*.js) carrega na hora do uso. */
(R => {
  const V = R.VAMIA, N = V.norm, D = R.document, raiz = D && D.currentScript ? D.currentScript.src.replace(/[^/]*$/, '') : 'vamia/', feitos = {};
  const C = V.servico('criacao', { faz: {}, ultimo: null, foto: null });
  const um = n => feitos[n] || (feitos[n] = D ? new Promise((ok, no) => { const s = D.createElement('script'); s.src = raiz + 'criacao-' + n + '.js'; s.onload = ok; s.onerror = () => { delete feitos[n]; s.remove(); no(new Error('não carregou criacao-' + n)); }; D.head.appendChild(s); }) : Promise.resolve(R.VAMIA_LE ? R.VAMIA_LE('criacao-' + n) : 0));
  C.carrega = async (...n) => { for (const x of n) await um(x); return C; };
  const BASE = ['base', 'seres', 'coisas', 'palco', 'cena', 'edita', 'iso'], PARTES = { cena: BASE, edita: BASE, grafico: ['base', 'grafico'], diagrama: ['base', 'diagrama'], arte: [...BASE, 'arte'], qr: ['base', 'qr'], foto: ['base', 'foto'], video: [...BASE, 'video'], slides: ['base', 'video'] };
  /* última criação desta conversa (vale depois de reabrir, porque o pedido fica guardado em assunto) */
  C.pega = ctx => { const M = (ctx && ctx.mensagens) || []; if (ctx && ctx.assunto && ctx.assunto.criacao) return ctx.assunto.criacao; for (let i = M.length - 1; i >= 0; i--) { const a = M[i].r && M[i].r.assunto; if (a && a.criacao) return a.criacao; } return !M.length && ctx && !ctx.anonimo ? C.ultimo : null; };
  C.guarda = (spec, ctx) => { if (!ctx || !ctx.anonimo) C.ultimo = spec; return { tipo: 'criacao', criacao: spec }; };
  const ARMA = /\b(armas?|pistolas?|revolver(es)?|fuzil|fuzis|espingardas?|metralhadoras?|rifles?|carabinas?|granadas?|municao|silenciador(es)?|ak ?47|glock)\b/, SEXO = /\b(nu|nua|nus|nuas|pelad[oa]s?|sem roupas?|nudes?|porno\w*|sexo|sexua\w*|sexy|sensua\w*|erotic\w*|hentai|seios?|bunda)\b/;
  C.recusa = n => ARMA.test(n) ? 'Não desenho armas nem réplicas de armas. Posso fazer outra cena, um escudo ou um brasão, por exemplo.' : SEXO.test(n) ? 'Não crio nem edito imagem de conteúdo sexual ou de nudez. Posso fazer outro desenho.' : null;
  const PERGUNTA = /^(o que|oque|quem|qual|quais|quando|onde|por ?que|porque|quant[oa]s?|como (se |eu |que |a gente )?(faz|faco|fazer|desenh|cri|pint|funciona|e\b)|explica|explique|define|defina|me explica|significado|ensina|me ensina)/;
  const FAZ = '(?:faz|faca|fazer|faze|cri[ae]r?|gera|gere|gerar|mont[ae]r?|produz\\w*|elabor\\w*|inventa|quero|queria|preciso|gostaria|me da|me de|manda|bola|constroi|prepara|mostra)';
  const DES = /\b(desenh(a|e|ar|o|os|em|ando)|ilustr(a|e|ar|acao|acoes)|rabisc(a|o|ar)|pint(a|e|ar) (um|uma|uns|umas|o|a|dois|duas|tres)\b)/, IMG = /\b(imagem|figura|desenho|ilustracao|cena|paisagem|arte|gravura|quadrinho|pintura|pixel ?art|aquarela)\b/;
  const GRAF = /\bgraficos?\b|\bhistograma\b/, DIA = /\b(fluxograma|organograma|mapa mental|linha do tempo|diagrama( de venn)?|venn)\b/, ART = /\b(logo|logotipo|logomarca|cartaz|cartazes|poster|panfleto|flyer|banner|cartao( de visita| de aniversario| de natal)?|convite|meme|padrao|padronagem|estampa|papel de parede|papeis de parede|wallpaper|fractal|constelacoes|avatar|icone|emblema)\b/, QR = /\bqr ?-?codes?\b|\bcodigo qr\b|\bqrcode\b/;
  const VID = /\b(gif|video|videozinho|anima|anime|animar|animacao|animad[oa])\b/, SLIDE = /\b(slide ?-?show|apresentacao de fotos|passador de fotos|video (com|das|de|dessas) (as |minhas |essas )?(fotos|imagens))\b/;
  const EDI = /\b(troc\w*|mud\w*|substitu\w*|deix\w*|coloc\w*|bot[ae]\w*|po(e|r|nha)|acrescent\w*|adicion\w*|inclu\w*|tir[ae]\w*|remov\w*|apag\w*|elimin\w*|aument\w*|diminu\w*|reduz\w*|encolh\w*|mov[ea]\w*|lev[ae]|pint[ae]\w*|gir[ae]\w*|vir[ae]|duplic\w*|faz\w*|transform\w*|quero|sem|mais|agora|passa|exporta|baixa|salva)\b/;
  const GERAL = /\b(desenho|imagem|cena|ilustracao|ceu|fundo|estilo|pixel ?art|neon|aquarela|traco|isometric\w*|plano|noite|de dia|amanhecer|por do sol|entardecer|chuva|chovendo|neve|nevando|nublado|neblina|png|webp|svg|grafico|diagrama|logo|cartaz)\b/;
  const FOTO = /\b(preto e branco|pb|sepia|clare\w*|escure\w*|brilho|contraste|satura\w*|cort[ae]\w*|recort\w*|quadrad[ao]|gir[ae]\w*|rotacion\w*|vir[ae]|espelh\w*|redimension\w*|tamanho|menor|largura|comprim\w*|mold\w*|bord[ao]a?|borr[ae]\w*|desfoc\w*|censur\w*|legenda|escrev\w*|texto|filtro|mais (clar|escur|quente|fri|viv)\w*|esquent\w*|esfri\w*|negativo|webp|png|jpe?g|edit[ae]\w*|luz|cor(es)?|rosto|corpo|roupa|cabelo|pele|barriga|emagre\w*|mais magr[ao]|rejuvenesc\w*|maqui\w*|fundo|cenario|ilumin\w*|melhor\w*|tarj\w*|viv[ao]s?|colorid\w*|corrig\w*|laterais|polaroid|kb)\b/;
  const imgs = p => (p.anexos || []).filter(a => /^image\//.test(a.tipo || '') || a.imagem);
  C.imagens = imgs;
  const tem = (n, s) => (' ' + n + ' ').includes(' ' + s + ' ');
  C.nomesDe = u => { const s = new Set(); if (u && u.objetos) for (const o of u.objetos) { s.add(N(o.nome || o.id)); if (C.OBJ && C.OBJ[o.id]) for (const [k, v] of C.NOMES) if (v.id === o.id) s.add(k); } return s; };
  const entende = (p, ctx) => {
    if (/^(vamia )?(tem|le|leia|ler|decifra|abre|o que (tem|diz|esta)|explica|descreve)\b.*\b(qr|grafico|imagem|foto)\b/.test(p.norm) || /\bcart(ao|oes)\b.*(=|\bde (estudo|memoria|revisao)\b)/.test(p.texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) return null;      // ler é da visão; cartão de estudo é do estudo
    const n = p.norm.slice(0, 4000).replace(/[!?;]+/g, ' ').replace(/\s+/g, ' ').trim(), I = imgs(p), curto = n.length < 1500; if (!n) return null;
    if (I.length) { if (SLIDE.test(n) || (I.length > 1 && VID.test(n))) return { certeza: .95, k: 'slides' }; if (/\bmeme\b/.test(n)) return { certeza: .95, k: 'arte' }; if (/\b(le|leia|descrev\w*|o que (tem|e|esta)|transcrev\w*|analis\w*|extrai\w*|identifi\w*|compar\w*)\b/.test(n)) return null; if (VID.test(n)) return { certeza: .85, k: 'slides' }; if (FOTO.test(n)) return { certeza: /\bcomprim/.test(n) && !/\bzip\b/.test(n) ? .96 : .9, k: 'foto' }; }
    if (PERGUNTA.test(n) && !/\b(desenha|faz um desenho)\b.*$/.test(n.replace(PERGUNTA, ''))) return null;
    if (/\b(codigo|script|programa|funcao|python|javascript|java|html|css|arduino)\b.*\b(que|para|pra) (desenh\w*|faz\w*|cri\w*|ger\w*|mostr\w*)\b/.test(n)) return null;
    const cria = new RegExp('\\b' + FAZ + '\\b').test(n), ini = n.slice(0, 60), so = x => x.test(n.split(' ').slice(0, 3).join(' '));
    if (QR.test(n) && !I.length && (cria || so(QR)) && !/\b(le|leia|escane\w*)\b/.test(n)) return { certeza: .96, k: 'qr' };
    const u0 = C.pega(ctx); if (u0 && /^(grafico|diagrama|arte)$/.test(u0.tipo) && /^(e |agora |entao )*(muda|mude|troca|troque|deixa|deixe|coloca|pinta|transforma|passa|converte|poe|bota|adiciona|acrescenta|tira|remove)\b/.test(n) && (u0.palavras || []).some(s => tem(n.replace(/[.,:]/g, ' '), s))) return { certeza: .95, k: 'edita', u: u0 };
    if (GRAF.test(n) && (cria || so(GRAF) || DES.test(n) || (p.anexos || []).length)) return { certeza: .94, k: 'grafico' };
    if (DIA.test(n) && (cria || so(DIA) || DES.test(n))) return { certeza: /:|->|>|;/.test(p.texto) ? .95 : .72, k: 'diagrama' };
    const u = C.pega(ctx), as = (ctx && ctx.assunto) || {}, foto = C.foto && !(ctx && ctx.anonimo && !C.foto.anonimo) && (as.foto || ((ctx && ctx.mensagens) || []).some(m => m.r && m.r.assunto && m.r.assunto.foto));
    if (foto && as.foto && !I.length && n.length < 120) { if (as.espera && /^(no |na |o |a |em |de |so )*(canto|topo|cima|baixo|embaixo|centro|meio|metade|lado|parte|esquerda|direita|quadrad[ao]|x \d|\d{1,2} ?(x|por) ?\d|foto inteira|tudo)\b/.test(n)) return { certeza: .93, k: 'foto', antes: as.espera }; if (/^(agora |e |entao )*(desfaz\w*|desfaca|volta (a|para a|pra) original|volta)( (tudo|isso|a ultima|a edicao|a ultima edicao))?$/.test(n)) return { certeza: .93, k: 'foto' }; if (FOTO.test(n) && EDI.test(n + ' faz') && !/\b(desenho|cena|grafico|diagrama|logo)\b/.test(n)) return { certeza: .9, k: 'foto' }; }
    if (VID.test(n) && curto && (/\b(anima|anime|animar|gif)\b/.test(n) || cria || so(VID)) && !/\b(baix[ae]|assist\w*|youtube|resum\w*|transcrev\w*|edit[ae]\w*|busca|procura|acha)\b/.test(n) && (DES.test(n) || /\bgif\b/.test(n) || /\b(anima|anime|animar|animacao|animad[oa])\b/.test(n) || /\bvideo\b.*\b(com|de|do|da|sol|carro|chuva|texto|barco)\b/.test(n) || (u && /\b(disso|disto|dele|dela|desse|dessa|deste|desta)\b/.test(n)))) return { certeza: u || DES.test(n) || /\bgif\b/.test(n) ? .94 : .85, k: 'video' };
    if (ART.test(ini) && (cria || so(ART) || DES.test(n)) && !/\bcartao (de credito|de debito|do sus|sim|de memoria|vermelho|amarelo)\b|\bpadrao (de|das?|dos?) (vida|qualidade|projeto|rede)\b/.test(n)) return { certeza: .94, k: 'arte' };
    if (DES.test(n) && curto && !/\b(desenhos? animados?|assist\w*)\b/.test(n)) { const novo = /\b(outr[oa]|nov[oa])\b/.test(n) || !u; if (novo || !(/\b(no|nesse|neste|desse|do|esse|o) desenho\b/.test(n) && EDI.test(n))) return { certeza: .95, k: 'cena' }; }
    if (IMG.test(n) && cria && curto && !/\b(essa|esta|dessa|desta|nessa|da|na) (imagem|figura|cena)\b/.test(n) && !/\b(no|do|nesse|esse|desse) desenho\b/.test(n) && new RegExp('\\b' + FAZ + '\\b(?: \\w+){0,4} (?:imagem|figura|desenho|ilustracao|cena|paisagem|arte|gravura|pintura|pixel ?art|aquarela)\\b').test(n)) return { certeza: .9, k: 'cena' };
    if (u && n.length < 240 && (EDI.test(n) || /^com .{3,30}$/.test(n) && GERAL.test(n))) {
      let ok = 0; for (const s of C.nomesDe(u)) if (tem(n.replace(/[.,]/g, ' '), s)) ok = 1;
      if (ok || (u.palavras || []).some(s => tem(n, s))) return { certeza: .94, k: 'edita', u }; if (GERAL.test(n) && !/\b(volume|alarme|lembrete|nota|clima|previsao|tempo|temperatura|foto)\b/.test(n)) return { certeza: .84, k: 'edita', u };
      if (n.split(' ').length <= 9 && /\b(coloca|bota|poe|acrescenta|adiciona|inclui|mais)\b/.test(n) && C.NOMES && n.replace(/[.,]/g, ' ').split(' ').some(w => C.NOMES.has(w))) return { certeza: .82, k: 'edita', u };
      if (u.tipo === 'cena' && /^(coloca|bota|poe|adiciona|acrescenta|tira|remove|apaga) (mais )?(o|a|um|uma|dois|duas|tres) [a-z -]{3,30}$/.test(n) && !/\b(lista|agenda|tarefa|lembrete|alarme|compras|calendario|nota|musica|volume|luz|som|foto|duvida|print|conversa|historico|memoria|tudo|limite)\b/.test(n)) return { certeza: .55, k: 'edita', u };
      if (/^(outra versao|faz (outro|outra)|(faz )?outra|de novo|maior|menor)$/.test(n)) return { certeza: .7, k: 'edita', u };
    }
    if (foto && !I.length && n.length < 200 && FOTO.test(n) && (/\b(foto|imagem|ela|agora|tambem|desfaz\w*|original)\b/.test(n) || /preto e branco|sepia|contraste|brilho/.test(n)) && EDI.test(n + ' faz')) return { certeza: .86, k: 'foto' };
    return null;
  };
  const faz = async (p, d, ctx) => {
    const n = p.norm; if (d.k !== 'grafico' && d.k !== 'diagrama' && d.k !== 'qr') { const x = C.recusa(n); if (x) return { texto: x, fala: x.split('. ')[0] + '.', hud: ['Nao faco', 'isso'], certeza: 1 }; }
    const f = PARTES[d.k] || BASE; try { await C.carrega(...f); } catch (e) { return { texto: 'Não consegui carregar a parte de desenho. Abra o app uma vez com internet para ele guardar os arquivos.', certeza: 1 }; }
    let k = d.k; if (k === 'edita' && d.u && d.u.tipo !== 'cena') { k = d.u.tipo; await C.carrega(...(PARTES[k] || BASE)); }
    return C.faz[k](p, { ...d, edita: d.k === 'edita' }, ctx);
  };
  /* ---------- saída: SVG vira PNG/WebP no próprio navegador ---------- */
  C.podeCanvas = () => !!(D && R.Image && D.createElement('canvas').getContext);
  C.img = src => new Promise((ok, no) => { const i = new Image(), b = typeof src === 'string' && !/^(data|blob):/.test(src) ? new Blob([src], { type: 'image/svg+xml' }) : src, u = b instanceof Blob ? URL.createObjectURL(b) : b; i.onload = () => { ok(i); if (b instanceof Blob) setTimeout(() => URL.revokeObjectURL(u), 2e4); }; i.onerror = () => no(new Error('imagem não abriu')); i.src = u; });
  C.tela = (w, h) => { const c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  C.blob = (cv, tipo = 'image/png', q = .92) => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('sem imagem')), tipo, q));
  C.raster = async (svg, w, h, tipo, q) => { const c = C.tela(w, h), x = c.getContext('2d'); if (/jpeg/.test(tipo || '')) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); } x.drawImage(await C.img(svg), 0, 0, w, h); return C.blob(c, tipo, q); };
  C.arquivo = s => N(s || 'desenho').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'desenho';
  /* monta a resposta padrão de uma criação em SVG */
  C.entrega = async (svg, o) => {
    const nome = C.arquivo(o.titulo), W = o.w, H = o.h, k = Math.min(3, Math.max(1, 1600 / Math.max(W, H))), an = [{ nome: nome + '.svg', tipo: 'image/svg+xml', blob: new Blob([svg], { type: 'image/svg+xml' }) }];
    if (C.podeCanvas()) { try { an.unshift({ nome: nome + '.png', tipo: 'image/png', blob: await C.raster(svg, W * k, H * k) }); if (o.webp) { const b = await C.raster(svg, W * k, H * k, 'image/webp'); an.unshift({ nome: nome + (b.type === 'image/webp' ? '.webp' : '.png'), tipo: b.type, blob: b }); } } catch (e) { console.warn('png', e.message); } }
    const ac = C.podeCanvas() && !o.webp ? [{ rotulo: 'Gerar WebP', faz: async () => { const b = await C.raster(svg, W * k, H * k, 'image/webp'), ok = b.type === 'image/webp'; return { texto: ok ? 'Pronto, em WebP.' : 'Este navegador não grava WebP; ficou em PNG.', anexos: [{ nome: nome + (ok ? '.webp' : '.png'), tipo: b.type, blob: b }] }; } }] : [];
    return { texto: o.texto, fala: o.fala || o.texto.split('\n')[0].replace(/\*/g, ''), hud: o.hud || ['Desenho', 'pronto', 'no celular'], quadro: { tipo: 'svg', titulo: o.titulo, conteudo: svg }, anexos: an, acoes: [...(o.acoes || []), ...ac], sugestoes: o.sugestoes || [], assunto: o.assunto, origem: 'propria', certeza: o.certeza || .9 };
  };
  V.registra({ id: 'criacao', nome: 'Desenhos, gráficos, fotos e vídeos curtos', prioridade: 6, exemplos: ['desenha uma casa na praia à noite com dois coqueiros e um barco vermelho', 'gráfico de barras: janeiro 10, fevereiro 25, março 18', 'faz um QR code do meu site', 'cria um logo para Padaria Sol', 'anima o desenho em GIF'], entende, faz });
})(typeof window !== 'undefined' ? window : globalThis);
