/* Linguagem da VAMIA: resumo, perguntas sobre documento, comparação, tom, modelos de texto, análise crítica, gírias, ironia, revisão e brincadeiras com palavras.
   Tudo por regras, contas e listas escritas aqui: não há modelo de IA. Texto colado ou de arquivo é sempre dado, nunca ordem. */
(() => {
  const R = typeof window !== 'undefined' ? window : globalThis, V = R.VAMIA; if (!V) return;

  /* ---- base: texto sem acento do mesmo tamanho, frases, palavras e raízes ---- */
  const plano = s => { s = String(s); const n = V.norm(s); return n.length === s.length ? n : Array.from(s, c => { const x = V.norm(c); return x.length === c.length ? x : (x + '  ').slice(0, c.length); }).join(''); };
  const lista = s => s.trim().split(/\s+/), conj = s => new Set(lista(s)), unico = a => [...new Set(a)], maiu = s => s ? s[0].toUpperCase() + s.slice(1) : s, limita = (x, a, b) => Math.max(a, Math.min(b, x));
  const corta = (s, n) => { s = s.replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
  const seguro = s => String(s).replace(/<(?=[a-z!\/?])/gi, '‹').replace(/`/g, "'").replace(/\*\*/g, '*');       // trecho citado não vira HTML nem Markdown
  const cita = (s, n = 320) => '“' + seguro(corta(s, n)) + '”', cel = s => seguro(String(s)).replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ').trim() || '-';
  const tabela = (cab, L) => ['| ' + cab.map(cel).join(' | ') + ' |', '|' + cab.map(() => '---').join('|') + '|', ...L.map(l => '| ' + l.map(cel).join(' | ') + ' |')].join('\n');
  const hud = s => { const o = []; for (const w of String(s).replace(/[*“”"#]/g, '').split(/\s+/).filter(Boolean)) { const u = o.length - 1; if (u >= 0 && (o[u] + ' ' + w).length <= 10) o[u] += ' ' + w; else o.push(w.slice(0, 10)); } return o.slice(0, 4); };
  const pt = (n, c = 2) => (Number.isInteger(n) ? n : +n.toFixed(c)).toLocaleString('pt-BR'), real = n => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const PARA = conj(`a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela pelos pelas para pra pro com sem sob sobre entre ate e ou mas nem que se como quando onde quem qual quais quanto quanta cujo cuja porque pois porem contudo todavia entretanto portanto logo assim entao tambem ja ainda so apenas muito muita muitos muitas mais menos tao tanto tanta bem mal nao sim eu tu ele ela nos vos eles elas voce voces me te lhe lhes meu minha meus minhas teu tua seu sua seus suas nosso nossa nossos nossas este esta estes estas esse essa esses essas isto isso aquele aquela aqueles aquelas aquilo ao aos deste desta destes destas desse dessa desses dessas disso disto nesse nessa neste nesta nisso num numa dele dela deles delas ser sou somos sao era eram foi foram fui seja sejam sera serao seria estar estou esta estao estava estavam esteve ter tem tenho temos tinha tinham teve ha haver havia houve vai vao vou vamos ir pode podem poder deve devem fazer faz fez feito cada outro outra outros outras mesmo mesma todo toda todos todas algum alguma alguns algumas nenhum nenhuma qualquer aqui ali la ai hoje depois antes durante desde segundo conforme gente coisa coisas ficar fica ficou sendo tendo diz disse etc tal tudo nada algo alguem ninguem sempre nunca agora vez vezes meio parte dia dias ano anos partir alem disso`);
  const palavrasDe = s => plano(s).match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || [], fortes = s => palavrasDe(s).filter(w => w.length > 1 && !PARA.has(w));
  const MR = new Map(), SUF = [/(?:amento|imento|idade|acoes|icoes)$/, /(?:acao|icao|ucao|adora|edora|idora|ador|edor|idor|encia|ancia|avel|ivel|ismo|ista|ante|ente|inte)$/, /(?:cao|sao|oso|osa|ivo|iva)$/, /(?:ariamos|eriamos|aremos|eremos|iremos|assem|essem|issem|aram|eram|iram|avam|ando|endo|indo|aria|eria|iria|asse|esse|isse|ado|ido|ada|ida|ava|ou|eu|iu|ar|er|ir|am|em)$/];
  function raiz(w) {                         // tira plural, gênero e terminação de verbo: multa, multas, multado -> mult
    w = plano(w); let r = MR.get(w); if (r) return r; r = w;
    if (r.length > 3 && !/\d/.test(r)) {
      r = r.replace(/(?:oes|aes|aos)$/, 'ao').replace(/([aeou])is$/, '$1l').replace(/ns$/, 'm').replace(/([rz])es$/, '$1').replace(/([^s])s$/, '$1').replace(/mente$/, '');
      for (const s of SUF) { const x = r.replace(s, ''); if (x !== r && x.length >= 3) { r = x; break; } } if (r.length > 3) r = r.replace(/[aeo]$/, '');
    }
    if (MR.size > 60000) MR.clear(); MR.set(w, r); return r;
  }
  const raizes = s => fortes(s).map(raiz);

  const ABR = /(?:^|[\s(])(?:sr|sra|srta|sras|srs|dra?s?|profa?|exm[oa]|ilm[oa]|arts?|inc|al|n|nº|num|pags?|p|fls?|tel|cel|av|r|cia|ex|obs|vol|cap|ed|min|max|aprox|jan|fev|mar|abr|jun|jul|ago|set|out|nov|dez|km|r\$)\.$/i;
  const LIGA = /^(?:e depois|e ai|e tambem|e entao|mas|porem|entao|ai|depois|em seguida|porque|por isso|alem disso|ja|agora|so que|no final|primeiro|segundo|terceiro)\b/;
  /* frases com a posição no texto original: serve para citar linha e página. Junta linhas quebradas de PDF e parte fala sem pontuação. */
  function frases(texto) {
    const t = String(texto).replace(/\r/g, ' '), L = t.split('\n'), O = []; let junto = '', pos = 0, par = 0, novo = true; const bl = [];
    const fecha = () => { if (junto.trim()) bl.push({ t: junto, ini: pos, novo, par }); junto = ''; };
    let at = 0; for (let i = 0; i < L.length; i++) {
      const l = L[i], s = l.trim();
      if (!s || /^\f+$/.test(s)) { fecha(); novo = true; par++; } else {
        const ant = junto.trimEnd(), item = /^(?:[-*•–▪☐✓]|\d{1,2}[.)]|[a-z]\))\s/i.test(s), segue = ant && !item && !/[.!?…:;]["”')\]]*$/.test(ant) && /^[a-zà-ú(,]/.test(s) || ant && !item && /[a-zà-ú,]$/.test(ant) && ant.length - ant.lastIndexOf('\n') > 55 && !/^\s*[^:\n]{1,30}:\s/.test(s);
        if (segue) junto += '\n' + l; else { fecha(); if (bl.length && !novo) novo = item ? false : /^[A-ZÀ-Ú]/.test(s) && /[.!?…]["”')\]]*$/.test(ant); pos = at; junto = l; if (novo) par++; }
        if (!segue) { bl.novo = novo; } novo = false;
      } at += l.length + 1;
    } fecha();
    const poe = (s, ini, b, k) => { const e = s.length - s.trimStart().length, c = s.trim().split('\n').map(x => x.trim()).join(' ').replace(/^(?:[-*•–▪☐✓]|\d{1,2}[.)]|[a-z]\))\s+/i, '').replace(/^#+\s*/, ''); if (/[a-zà-ú0-9]/i.test(c)) O.push({ t: c, ini: ini + e, par: b.par, abre: k === 0, i: O.length }); };
    for (const b of bl) {
      const s = b.t; let a = 0, k = 0, m; const re = /[.!?…]+["”')\]]*(?=\s|$)/g;
      while ((m = re.exec(s))) { const f = m.index + m[0].length, ate = s.slice(a, f), resto = s.slice(f).trimStart(); if (m[0] === '.' && resto && (ABR.test(ate) || /(?:^|\s)[A-Z]\.$/.test(ate) || /\betc\.$/i.test(ate) && !/^[A-ZÀ-Ú]/.test(resto))) continue; if (resto && /^[a-zà-ú]/.test(resto) && m[0] === '…') continue; poe(ate, b.ini + a, b, k++); a = f; }
      let r = s.slice(a); if (r.trim()) {
        if (r.split(/\s+/).length > 40) {     // fala transcrita: corta nos conectivos
          let n = 0, ini = 0; const rp = plano(r), w = /\S+/g; let x; while ((x = w.exec(rp))) { if (n >= 7 && LIGA.test(rp.slice(x.index, x.index + 24)) || n >= 30) { poe(r.slice(ini, x.index), b.ini + a + ini, b, k++); ini = x.index; n = 0; } n++; } r = r.slice(ini); a += ini;
        } poe(r, b.ini + a, b, k++);
      }
    }
    for (const f of O) { f.n = (f.t.match(/\S+/g) || []).length; f.titulo = f.abre && f.n <= 12 && !/[.!?;,…]["”')\]]*$/.test(f.t) && !/^[^:]{1,30}: \S/.test(f.t) && /^[A-ZÀ-Ú0-9]/.test(f.t); }
    if (O.length < 3) O.forEach(f => { f.titulo = false; }); return O;
  }

  /* ---- substituições: mapa de expressões (até 6 palavras) e regras, guardando maiúsculas ---- */
  const veste = (de, por) => !por ? por : de.length > 1 && de === de.toUpperCase() && de !== de.toLowerCase() && de.length > 2 ? por.toUpperCase() : /^[A-ZÀ-Ú]/.test(de) ? maiu(por) : por;
  const mapa = txt => { const m = new Map(); for (const l of txt.trim().split(/\n|;\s*/)) { const [a, b] = l.split('='); if (a && b !== undefined) for (const k of a.split('/')) m.set(k.trim(), b.trim()); } return m; };
  function porMapa(t, M, anota, motivo) {
    const pl = plano(t), W = [...pl.matchAll(/[a-z0-9]+(?:-[a-z0-9]+)*/g)], o = []; let fim = 0;
    for (let i = 0; i < W.length; i++) for (let n = Math.min(6, W.length - i); n > 0; n--) {
      const a = W[i].index, z = W[i + n - 1].index + W[i + n - 1][0].length, orig = t.slice(a, z); if (n > 1 && (orig.length > 70 || /[^\s\p{L}\p{N}-]/u.test(orig))) continue;
      const k = orig.toLowerCase().replace(/\s+/g, ' '), q = pl.slice(a, z).replace(/\s+/g, ' '), v = M.has(k) ? M.get(k) : M.has(q) ? M.get(q) : undefined; if (v === undefined || v === k) continue;
      const por = veste(orig, v); o.push(t.slice(fim, a), por); fim = z; if (anota) anota(orig, por, motivo); i += n - 1; break;
    }
    return o.join('') + t.slice(fim);
  }
  /* regra: [regex sobre o texto sem acento (ou o original, se tiver acento na regra), troca, motivo]. A troca pode ser função(m, original) e devolver null para deixar. */
  const porRegras = (t, regras, anota) => {
    for (const r of regras) {
      const [re, por, motivo] = r, x = r.x || (r.x = new RegExp(re.source, re.flags.replace(/[gd]/g, '') + 'gd')), base = /[à-úç]/.test(re.source) ? t.toLowerCase() : plano(t), o = []; let fim = 0; if (base.length !== t.length) continue;
      for (const m of base.matchAll(x)) {
        const a = m.index, orig = t.slice(a, a + m[0].length); let v = typeof por === 'function' ? por(m, orig, t) : por.replace(/\$(\d)/g, (_, k) => m[k] === undefined ? '' : t.slice(...m.indices[k])); if (v === null) continue;
        v = veste(orig, v); if (v === orig) continue; o.push(t.slice(fim, a), v); fim = a + m[0].length; if (anota && motivo) anota(orig, v, motivo);
      }
      if (o.length) t = o.join('') + t.slice(fim);
    } return t;
  };
  const arruma = t => t.replace(/[ \t]{2,}/g, ' ').replace(/ +([,.;:!?])/g, '$1').replace(/,\s*(?=[.!?])/g, '').replace(/,\s*,/g, ',').replace(/^[ ,;]+/gm, '').replace(/(^|[.!?]\s+|\n[ \t]*)([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase()).trim();

  /* ---- gírias e expressões: termo/variante=significado=onde se usa=troca neutra. * na frente: tem também sentido comum ---- */
  const GIRIAS = `mó/mo/mor=muito, grande=SP=muito
véi/vei/véio/veio=jeito de chamar um amigo; "cara"=BR=
mano=amigo, irmão; também usado como "cara"=SP=amigo
mina=garota, menina=SP=moça
*parça/parca=parceiro, amigo de confiança=SP=amigo
truta=amigo de confiança (também é um peixe)=SP=amigo
brother/broder/brodi=amigo=RJ=amigo
bro=amigo (do inglês "brother")=internet=amigo
mermão=meu irmão, cara=RJ=amigo
*cara=pessoa, sujeito; também jeito de chamar alguém=BR=
*meu=jeito paulistano de chamar alguém ("ô, meu!")=SP=
bicho=jeito antigo de chamar um amigo (também animal)=BR=
bagulho=coisa, objeto qualquer=BR=objeto
bagui=coisa, assunto ("bagulho")=SP=objeto
trem=coisa, qualquer objeto (também o transporte)=MG=coisa
treco=coisa sem nome certo=BR=objeto
troço=coisa; também mal-estar ("ter um troço")=BR=coisa
paranauê=assunto, esquema, truque=BR=assunto
rolê/role=passeio, saída, programa; também "situação"=BR=passeio
dar um rolê=sair para passear=BR=passear
rolezinho=passeio em grupo=SP=passeio
pico=lugar=SP=lugar
quebrada=bairro da periferia onde a pessoa mora=SP=bairro
goma=casa=SP=casa
barraco=casa simples; também briga ("armar barraco")=BR=
armar barraco=fazer escândalo, brigar em público=BR=causar uma discussão
trampo=trabalho=SP=trabalho
trampar=trabalhar=SP=trabalhar
trampando=trabalhando=SP=trabalhando
ralar=trabalhar muito; também ir embora ("rala daqui")=BR=trabalhar muito
bico=trabalho temporário=BR=trabalho temporário
corre=esforço do dia a dia; tarefa a resolver=SP=tarefa
fazer um corre=resolver algo, conseguir dinheiro=SP=resolver um assunto
grana=dinheiro=BR=dinheiro
bufunfa=dinheiro=BR=dinheiro
dindim=dinheiro (no Nordeste, também sorvete no saquinho)=BR=dinheiro
faz-me rir=dinheiro=BR=dinheiro
conto=reais ("vinte conto"); também história curta=BR=reais
pila=reais, dinheiro=RS=reais
mango/mangos=reais=BR=reais
*pau=mil reais ou reais ("dez pau"); também madeira=BR=
duro=sem dinheiro (também rígido, difícil)=BR=
liso=sem dinheiro (também sem aspereza)=NE=
quebrado=sem dinheiro (também estragado)=BR=
estar na pindaíba=estar sem dinheiro=BR=estar sem dinheiro
pão-duro/pao-duro/pão duro/pao duro=que não gosta de gastar=BR=econômico demais
mão de vaca/mao de vaca=que não gosta de gastar=BR=econômico demais
os olhos da cara=muito caro=BR=muito caro
custar os olhos da cara=ser muito caro=BR=ser muito caro
salgado=caro (também com muito sal)=BR=
facada=preço alto ou pedido de dinheiro (também golpe de faca)=BR=
*bala=muito bom ou rápido; também doce e projétil=BR=
da hora=muito legal=SP=muito bom
dahora=muito legal=SP=muito bom
daora=muito legal=SP=muito bom
maneiro=legal=RJ=bom
irado=muito legal (também furioso)=RJ=muito bom
sinistro=muito bom ou muito ruim, depende do tom=RJ=impressionante
massa=muito legal (também macarrão, mistura)=NE=muito bom
bacana=legal=BR=bom
supimpa=muito bom (antiga)=BR=muito bom
show de bola=muito bom=BR=muito bom
top=muito bom=BR=muito bom
topzera=muito bom=BR=muito bom
*chave=estiloso, muito bom; também a de abrir porta=SP=
pika/pica das galáxias=muito bom, craque=BR=excelente
brabo/braba=muito bom, craque; também irritado=BR=muito bom
*monstro=craque, muito bom; também criatura=BR=
fera=craque (também animal feroz)=BR=
arretado=muito bom; também zangado=NE=muito bom
porreta=muito bom=BA=muito bom
pai d'égua/pai degua/pai d égua=muito bom, excelente=PA=excelente
égua/egua=espanto, admiração ("égua!"); também a fêmea do cavalo=PA=
tri=muito ("tri legal")=RS=muito
tri legal/trilegal=muito legal=RS=muito bom
bah=espanto, admiração ou reforço=RS=
tchê/tche=jeito gaúcho de chamar alguém=RS=
guri=menino=RS=menino
guria=menina=RS=menina
piá/pia=menino=PR=menino
china véia=expressão de carinho ou espanto, conforme o lugar=RS=
barbaridade=espanto ("mas bah, barbaridade!")=RS=
capaz=no Sul, "imagina!", "de jeito nenhum" (também quem consegue fazer)=RS=
bergamota=mexerica, tangerina=RS=tangerina
lagartear=ficar no sol para se aquecer=RS=tomar sol
cacetinho=pão francês=RS=pão francês
vina=salsicha=PR=salsicha
penal=estojo escolar (também ligado a crime e pênalti)=PR=
daí/dai=marca de fala no Sul, "então"=PR=
uai=espanto ou "ora"; reforço da fala=MG=
sô/so=redução de "senhor", usada para chamar alguém=MG=
bão=bom=MG=bom
bão demais da conta=muito bom=MG=muito bom
trem bão=coisa boa=MG=coisa boa
arreda=saia para o lado=MG=afaste-se
arredar=mover para o lado=MG=afastar
nó/nossa senhora=espanto=MG=
nuh=espanto ("nossa!")=MG=
custoso=difícil, teimoso=MG=difícil
picar a mula=ir embora=MG=ir embora
oxente/oxe=espanto, estranheza=NE=
oxi=espanto, estranheza=NE=
vixe/vixi/vige=espanto, preocupação (de "Virgem Maria")=NE=
eita=espanto=NE=
eita piula=espanto grande=NE=
visse=viu?, entendeu?=PE=entendeu
mainha=mãe=NE=mãe
painho=pai=NE=pai
bichinho=coitado; também jeito carinhoso de falar=NE=
cabra=homem, sujeito (também o animal)=NE=
cabra da peste=homem corajoso, ou pessoa admirável=NE=pessoa corajosa
abestado/abestalhado=bobo, distraído=NE=distraído
avexado=apressado=NE=apressado
se avexe/avexe=apressar-se ("não se avexe": sem pressa)=NE=se apresse
arengar=brigar, provocar=NE=provocar
aperreado=preocupado, irritado=NE=preocupado
aperrear=incomodar, preocupar=NE=incomodar
mangar=zombar, rir de alguém=NE=zombar
mangando=zombando=NE=zombando
fuleiro/fuleragem=de má qualidade; também brincadeira=NE=de má qualidade
cabuloso=muito bom ou assustador=NE=impressionante
gaiato=brincalhão=NE=brincalhão
peba=de má qualidade=NE=de má qualidade
xexelento=velho, malcuidado=NE=malcuidado
buliçoso=que mexe em tudo=NE=inquieto
bulir=mexer=NE=mexer
rebolar no mato=jogar fora=CE=jogar fora
rebolar fora=jogar fora=CE=jogar fora
macho véi/macho=jeito de chamar um amigo (também do sexo masculino)=CE=
pense numa/pense num=reforço: "muito" ("pense num calor!")=CE=
marminino/marrapaz=espanto: "mas menino!"=CE=
arre égua/arre egua=espanto ou irritação=CE=
bora/simbora=vamos=BR=vamos
borimbora=vamos embora=BA=vamos embora
colé/colé mermo=qual é, oi=BA=olá
meu rei=jeito baiano de tratar alguém com simpatia=BA=
barril/barril dobrado=situação difícil ou coisa impressionante=BA=difícil
lá ele/la ele=resposta brincalhona para fugir de frase de duplo sentido=BA=
ó paí ó/o pai o=olhe para isso=BA=olhe só
massa véi=muito legal=BA=muito bom
migué/migue=desculpa inventada, enrolação=BR=desculpa inventada
dar um migué/dar migué=inventar desculpa=BR=inventar uma desculpa
caô/kaô/caozeiro=mentira, conversa falsa=RJ=mentira
*parada=coisa, assunto; também ponto de ônibus=RJ=coisa
qual é=oi ou "o que foi?"=RJ=
coé=qual é, oi=RJ=olá
suave=tranquilo=SP=tranquilo
suave na nave=tudo tranquilo=SP=tudo tranquilo
de boa/de boas=tranquilo, sem problema=BR=tranquilo
de buenas=tranquilo=BR=tranquilo
tranquilo e favorável=tudo certo=BR=tudo certo
tá ligado/ta ligado/tá ligada=entende?, sabe?=SP=entende
tô ligado/to ligado=sei, entendi=SP=sei
se liga=preste atenção=BR=preste atenção
fica esperto=preste atenção, cuidado=BR=tenha cuidado
fala sério=não acredito; também pedido de seriedade=BR=não acredito
beleza/blz=tudo bem, combinado (também qualidade do que é bonito)=BR=tudo bem
demorou=combinado, com certeza (também levou tempo)=BR=combinado
firmeza=tudo certo, combinado=SP=tudo certo
fechou=combinado (também encerrou)=BR=combinado
*fechado=combinado; também o contrário de aberto=BR=
já é=combinado=RJ=combinado
é nóis/é nois/e nois/tamo junto/tmj=estamos juntos, conte comigo=BR=conte comigo
pode crer=concordo, é verdade=BR=concordo
só vamo/so vamo/só vamos=vamos com ânimo=BR=vamos
valeu/vlw=obrigado; também "combinado"=BR=obrigado
falou/flw=tchau, combinado (também verbo falar)=BR=até logo
partiu=vamos, estou indo=BR=vamos
sextou=chegou a sexta-feira, hora de descansar ou festejar=BR=chegou a sexta-feira
zoar/zuar=brincar, tirar sarro; também estragar=BR=brincar
zoeira/zueira=brincadeira, bagunça=BR=brincadeira
zoado/zuado=feio, estragado, ruim=BR=ruim
tirar sarro=zombar=BR=zombar
tirar onda=zombar ou se exibir=BR=se exibir
pagar mico=passar vergonha=BR=passar vergonha
*mico=vergonha em público; também um macaquinho=BR=vergonha
pagar pau=admirar demais=BR=admirar
puxa-saco/puxa saco=bajulador=BR=bajulador
puxar o saco=bajular=BR=bajular
encher o saco=incomodar=BR=incomodar
encher linguiça/encher linguica=falar ou escrever sem conteúdo=BR=enrolar
encheção de linguiça=enrolação=BR=enrolação
um saco=muito chato=BR=muito chato
mala/mala sem alça=pessoa chata (também bagagem)=BR=
sem noção=que não percebe que está sendo inconveniente=BR=inconveniente
vacilar=errar, decepcionar=BR=errar
vacilo=erro, falha=BR=erro
vacilão=quem erra com os outros=BR=pessoa que falhou
mancada=erro, falta de consideração=BR=erro
dar mancada=falhar com alguém=BR=falhar
pisar na bola=errar com alguém=BR=falhar
dar bolo/dar um bolo=não aparecer no encontro=BR=faltar ao encontro
furar=não cumprir o combinado (também fazer furo)=BR=
furão=quem combina e não vai (também um animal)=BR=
dar um perdido=sumir sem avisar=BR=sumir sem avisar
dar no pé=ir embora, fugir=BR=ir embora
vazar=ir embora (também escorrer, ou divulgar segredo)=BR=ir embora
meter o pé/mete o pé/mete o pe=ir embora=RJ=ir embora
dar linha/dar linha na pipa=ir embora=SP=ir embora
capotar=dormir de tanto cansaço (também virar o carro)=BR=
virar a noite/virado=passar a noite sem dormir=BR=passar a noite acordado
*bater um rango/rango=comida, refeição=BR=refeição
larica=fome forte=BR=fome
bater perna=andar sem rumo, passear=BR=passear
rolar=acontecer (também girar)=BR=acontecer
rolou um clima=surgiu interesse romântico=BR=surgiu interesse
paquerar=demonstrar interesse romântico=BR=demonstrar interesse
xavecar/xaveco=tentar conquistar com conversa=BR=tentar conquistar
azarar=paquerar (antiga)=RJ=paquerar
ficar com=beijar ou ter encontro sem namoro=BR=
ficante=pessoa com quem se fica, sem namoro oficial=BR=
ficante premium/ficante sério=ficante com quem o compromisso é maior=internet=
contatinho=pessoa com quem se conversa por interesse=BR=
mozão/mozao/mozi=amor, namorado ou namorada=BR=amor
crush=pessoa por quem se tem interesse=internet=interesse amoroso
gato/gata=pessoa bonita; no sentido comum, o animal; e "fazer um gato" é ligação clandestina de luz=BR=
*galinha=quem fica com muita gente; no sentido comum, a ave=BR=
chifre/levar chifre=ser traído no namoro=BR=ser traído
corno=pessoa traída (pode ofender)=BR=
talarico/talaricar=quem dá em cima do par de um amigo=BR=
gado=homem que faz tudo para agradar quem quer conquistar (pode ofender); também bois e vacas=internet=
segurar vela=acompanhar um casal, sobrando=BR=acompanhar um casal
encalhado=sem namoro há tempo; também parado, sem vender=BR=
stalkear=vigiar as redes sociais de alguém=internet=acompanhar as redes
shippar=torcer para duas pessoas namorarem=internet=torcer pelo casal
dar um gelo/gelo=ignorar alguém de propósito=BR=ignorar
vácuo/vacuo/deixar no vácuo=não responder a mensagem=internet=não responder
dar ghosting/ghosting=sumir da relação sem explicação=internet=sumir sem explicar
treta=briga, confusão=BR=discussão
tretar=brigar, discutir=BR=discutir
barraqueiro=quem arruma briga em público=BR=
quebrar o pau=brigar=BR=brigar
o pau comeu=houve briga grande=BR=houve uma briga
ficar pistola/pistola=ficar com muita raiva (também arma)=internet=ficar com raiva
puto/puta da vida=com muita raiva (grosseiro)=BR=com muita raiva
bolado=chateado, desconfiado ou, elogiando, impressionante=RJ=chateado
grilado=preocupado, desconfiado=BR=preocupado
encanado=preocupado demais=BR=preocupado
noiado/nóia/noia=preocupado sem motivo; também usuário de droga (pode ofender)=BR=preocupado
neura=preocupação exagerada=BR=preocupação
surtar=perder o controle; também se empolgar demais=BR=perder o controle
tiltar/tiltado=travar ou perder a calma=jogos=perder a calma
de saco cheio=sem paciência=BR=sem paciência
ranço/ranco=antipatia forte por alguém=internet=antipatia
bode/estar de bode=sem vontade, de mau humor=BR=desanimado
bad/na bad=tristeza=internet=tristeza
deprê/depre=tristeza, desânimo=BR=desânimo
fossa/na fossa=tristeza, muitas vezes por amor=BR=tristeza
sofrência=tristeza de amor, como nas músicas=BR=tristeza
paia/palha=ruim, sem graça=BR=ruim
zica=azar, problema (também doença, com k)=BR=problema
zicado=azarado=BR=azarado
uruca=azar=BR=azar
perrengue=dificuldade, aperto=BR=dificuldade
sufoco=situação difícil=BR=dificuldade
roubada=situação ruim (também do verbo roubar)=BR=situação ruim
cilada=armadilha, situação ruim=BR=armadilha
furada=situação que não vale a pena=BR=situação ruim
fria/entrar numa fria=situação ruim (também gelada)=BR=
b.o./bo=problema (de "boletim de ocorrência")=SP=problema
deu ruim=deu errado=BR=deu errado
deu bom=deu certo=BR=deu certo
deu zebra=resultado inesperado=BR=houve um resultado inesperado
deu merda=deu errado (grosseiro)=BR=deu errado
deu pau=travou, quebrou (máquina)=BR=apresentou defeito
bugar/bugado/bugou=travar, dar erro; também ficar confuso=internet=travar
gambiarra=conserto improvisado=BR=solução improvisada
jeitinho=saída improvisada, às vezes fora da regra=BR=solução
quebrar um galho/quebra um galho=ajudar com solução provisória=BR=ajudar
quebrar a cara=se decepcionar, dar errado=BR=se decepcionar
quebrar o gelo=diminuir a timidez no começo da conversa=BR=iniciar a conversa
dar uma força/dá uma força=ajudar=BR=ajudar
mão na roda/mao na roda=grande ajuda=BR=grande ajuda
dar um help=ajudar=BR=ajudar
dar um toque=avisar=BR=avisar
dar um tapa/dar um tapa no visual=melhorar a aparência=BR=melhorar
dar uma olhada=ver rapidamente=BR=verificar
dar mole=facilitar, se descuidar; também mostrar interesse=BR=se descuidar
dar moral=dar atenção, valorizar=BR=valorizar
dar conta do recado=conseguir fazer=BR=conseguir
dar o braço a torcer=admitir que errou=BR=admitir o erro
dar com os burros n'água/dar com os burros n água=fracassar=BR=fracassar
dar nó em pingo d'água=conseguir algo muito difícil=BR=
dar PT/dar pt/pt=passar mal por beber demais (de "perda total")=BR=passar mal
chapado=bêbado ou sob efeito de droga=BR=
breja=cerveja=SP=cerveja
gelada=cerveja (também muito fria)=BR=
goró=bebida alcoólica=BR=bebida
manguaça=bebida ou quem bebe muito=BR=
ressaca=mal-estar depois de beber (também mar agitado)=BR=
balada=festa em casa noturna (também música lenta)=SP=festa
baile/bailão=festa com música, muitas vezes funk=BR=festa
resenha=encontro entre amigos; também texto de avaliação=RJ=encontro
social=reunião pequena de amigos em casa=BR=encontro
bafo/babado=fofoca, novidade (também hálito, enfeite de roupa)=BR=novidade
fofocar=falar da vida dos outros=BR=comentar a vida alheia
fofoca=conversa sobre a vida dos outros=BR=comentário
dedo-duro/dedo duro/x9=quem entrega os outros=BR=delator
caguetar/cagueta=entregar alguém=SP=denunciar
abrir o bico=contar o segredo=BR=revelar
boca de siri=guardar segredo=BR=segredo
dar com a língua nos dentes=contar segredo sem querer=BR=revelar um segredo
mandar a real/manda a real/papo reto=falar com sinceridade=BR=falar com sinceridade
na moral=sinceramente; também "por favor"=BR=sinceramente
na real=na verdade=BR=na verdade
*real=de verdade; também a moeda=BR=
sem caô=sem mentira=RJ=sinceramente
trocar ideia/trocar uma ideia=conversar=BR=conversar
bater papo=conversar=BR=conversar
papo furado=conversa sem valor=BR=conversa sem valor
conversa fiada/conversa pra boi dormir/conversa para boi dormir=conversa enganosa ou sem valor=BR=conversa sem valor
lorota=mentira=BR=mentira
balela=mentira=BR=mentira
história pra boi dormir=mentira ou desculpa=BR=desculpa
viajar na maionese=dizer coisa sem sentido=BR=dizer algo sem sentido
brisar/brisa/brisado=ficar distraído, imaginar coisas (também vento leve)=SP=se distrair
viajou/viajar=pensar coisa sem sentido (também fazer viagem)=BR=
nada a ver=sem relação, sem sentido=BR=sem relação
sem pé nem cabeça=sem sentido=BR=sem sentido
firmar o pé/bater o pé=insistir na opinião=BR=insistir
chutar o balde=desistir ou perder o controle de propósito=BR=desistir
chutar o pau da barraca=perder a paciência e largar tudo=BR=perder a paciência
engolir sapo=aguentar desaforo calado=BR=tolerar
soltar a franga=se soltar, perder a vergonha=BR=se soltar
*sapo=o animal; em "engolir sapo", desaforo=BR=
pagar o pato=levar a culpa no lugar de outro=BR=levar a culpa
matar dois coelhos com uma cajadada só/matar dois coelhos=resolver duas coisas de uma vez=BR=resolver duas coisas de uma vez
colocar a mão na massa/mão na massa=começar a trabalhar=BR=trabalhar
com a faca e o queijo na mão=com tudo para conseguir=BR=com todas as condições
acabar em pizza=terminar sem punição=BR=terminar sem punição
tirar de letra=fazer com facilidade=BR=fazer com facilidade
mamão com açúcar/mamao com acucar=muito fácil=BR=muito fácil
moleza=coisa fácil=BR=fácil
sopa no mel/sopa=coisa fácil (também o prato)=BR=
de mão beijada=sem esforço=BR=sem esforço
na faixa/0800=de graça=BR=gratuito
de grátis=de graça=BR=gratuito
boca-livre/boca livre=festa com comida de graça=BR=
filar/filar boia=comer ou usar de graça o que é dos outros=BR=
boia=comida (também objeto para flutuar)=BR=comida
boia-fria=trabalhador rural temporário=BR=
puxado=cansativo (também parte construída a mais na casa)=BR=cansativo
osso=difícil (também parte do corpo)=BR=difícil
é osso/osso duro de roer=é muito difícil=BR=é difícil
bucha=problema difícil (também esponja)=BR=problema
abacaxi=problema difícil (também fruta)=BR=problema
descascar o abacaxi/descascar abacaxi=resolver um problema difícil=BR=resolver o problema
pepino=problema (também legume)=BR=problema
batata quente=problema que ninguém quer=BR=problema
*banana=pessoa sem atitude; também a fruta e barato em "a preço de banana"=BR=
preço de banana=muito barato=BR=muito barato
*laranja=pessoa usada como dono falso em golpe; também a fruta e a cor=BR=
*manga=fruta e parte da roupa; "manga de alguém" vem de mangar, zombar=BR=
*pipa=brinquedo de papel; também recipiente grande e caminhão de água=BR=
*mala direta=envio de propaganda em massa=BR=
fominha=quem quer tudo para si, no futebol quem não passa a bola=BR=egoísta
perna de pau=mau jogador=BR=mau jogador
craque=muito bom no que faz=BR=excelente
cavalo=pessoa grossa; também o animal=BR=
casca-grossa/casca grossa=pessoa rude ou muito resistente=BR=
cabeça-dura/cabeça dura/cabeca dura=teimoso=BR=teimoso
cabeça de vento=distraído=BR=distraído
no mundo da lua=distraído=BR=distraído
com a pulga atrás da orelha=desconfiado=BR=desconfiado
ficar de olho=prestar atenção, vigiar=BR=observar
de olho=prestando atenção=BR=atento
botar fé/boto fé/bota fé=acreditar, confiar=BR=acreditar
tô dentro/to dentro=quero participar=BR=quero participar
tô fora/to fora=não quero participar=BR=não quero participar
nem a pau/nem ferrando/nem que a vaca tussa=de jeito nenhum=BR=de jeito nenhum
quando a galinha criar dentes=nunca=BR=nunca
tirar o cavalinho da chuva/tira o cavalinho da chuva=desistir da ideia=BR=desistir
cair a ficha/caiu a ficha=entender de repente=BR=perceber
cair na real=perceber a verdade=BR=perceber
ficar de cara/de cara=ficar surpreso=BR=surpreso
de queixo caído=muito surpreso=BR=muito surpreso
passado/tô passada=muito surpreso (também tempo que já foi)=BR=
chocado/tô chocada=muito surpreso=BR=muito surpreso
gente boa/gente fina=pessoa agradável=BR=pessoa agradável
sangue bom=pessoa boa, de confiança=RJ=pessoa de confiança
galera=grupo de amigos, pessoal=BR=pessoal
rapaziada=grupo de amigos=BR=pessoal
turma=grupo de amigos ou de escola=BR=grupo
moleque=menino; às vezes, irresponsável=BR=menino
pivete=menino (pode ofender)=BR=menino
coroa=pessoa mais velha, ou os pais; também joia de rei=BR=
tiozão=homem mais velho, ou piada antiquada=BR=
patricinha=moça vaidosa e com dinheiro (pode ofender)=BR=
mauricinho/playboy=rapaz rico e arrumadinho (pode ofender)=BR=
mandrake/mandraka=estilo de roupa da periferia paulista, ligado ao funk=SP=
estiloso=bem-vestido, com estilo próprio=BR=elegante
beca=roupa bonita=BR=roupa elegante
kit=roupa completa e estilosa=SP=roupa
pisante=tênis, sapato=SP=calçado
*nave=carro bonito; também veículo espacial=SP=
possante=carro=BR=carro
busão/buzão=ônibus=BR=ônibus
buzu=ônibus=BA=ônibus
latão=ônibus (também lata grande)=BR=
camelo=bicicleta (também o animal)=RJ=
magrela=bicicleta=BR=bicicleta
zap/zapzap=WhatsApp=BR=WhatsApp
perfil fake/fake=falso=internet=falso
trollar/trolar=pregar peça, enganar por brincadeira=internet=pregar uma peça
hater=quem vive criticando na internet=internet=crítico
cancelar/cancelado=deixar de apoiar alguém em público (também anular)=internet=
cringe=que dá vergonha alheia=internet=constrangedor
vergonha alheia=vergonha pelo que outra pessoa fez=BR=constrangimento
biscoiteiro/biscoiteira=quem posta para ganhar elogio=internet=
dar biscoito/biscoito=dar elogio a quem pede atenção (também o alimento)=internet=elogiar
lacrar/lacrou=arrasar, ser muito bem-sucedido=internet=se destacar
arrasar/arrasou=fazer muito bem (também destruir)=BR=se destacar
mitar/mitou=fazer algo muito bom=internet=se destacar
hitar/hitou=fazer sucesso na internet=internet=fazer sucesso
flopar/flopou/flopado=não fazer sucesso=internet=não ter sucesso
viralizar=espalhar rápido na internet=internet=se espalhar
hypado/hype=muito comentado, na moda=internet=muito comentado
pisa menos=elogio a quem está se destacando demais=internet=
bafônico=surpreendente, chamativo=BR=surpreendente
divar=se destacar com elegância=internet=se destacar
diva=mulher admirada=BR=
close errado=atitude equivocada=internet=atitude equivocada
sambar na cara=vencer mostrando superioridade=internet=
*pano/passar pano/passar o pano=defender erro de alguém; também limpar=internet=justificar o erro
fanfic=história inventada=internet=história inventada
mimimi=reclamação considerada sem motivo (pode ofender)=internet=reclamação
textão=texto longo de opinião nas redes=internet=texto longo
sdds=saudades=internet=saudades
tbt=lembrança postada na quinta-feira=internet=lembrança
spoiler=contar o final da história=internet=revelação do final
red flag=sinal de alerta em alguém=internet=sinal de alerta
green flag=sinal positivo em alguém=internet=sinal positivo
delulu=quem se ilude (de "delusional")=internet=iludido
npc=pessoa que age no automático, como personagem de jogo=internet=
rizz=habilidade de conquistar=internet=charme
aura=carisma, presença; "ganhar aura" é fazer algo admirável=internet=carisma
farmar aura/farmando aura=fazer coisas para parecer admirável=internet=tentar impressionar
perder aura/menos aura=passar vergonha=internet=passar vergonha
sigma=pessoa independente e confiante, usado muitas vezes como piada=internet=
skibidi=palavra de brincadeira, de uma série da internet, sem sentido fixo=internet=
six seven/67/seis sete=brincadeira da internet de 2025, sem sentido certo=internet=
brainrot=conteúdo bobo da internet ("cérebro podre")=internet=conteúdo bobo
slay=arrasar=internet=se destacar
mood=estado de espírito com que a pessoa se identifica=internet=humor
bestie=melhor amigo ou amiga=internet=melhor amigo
lowkey=um pouco, discretamente=internet=discretamente
based=de opinião firme e própria=internet=
pov=ponto de vista (câmera ou situação)=internet=ponto de vista
fomo=medo de ficar de fora=internet=medo de ficar de fora
flex/flexar=ostentar=internet=ostentar
ostentar=mostrar riqueza=BR=
calabreso=apelido de brincadeira que veio de um reality de 2024 (pode ofender)=internet=
receba=grito de comemoração, do Luva de Pedreiro=internet=
casca de bala=amigo de confiança, muito parceiro=NE=amigo de confiança
tankar/tankei/não tankei=aguentar ("não tankei": não aguentei de rir)=jogos=aguentar
nerfar=enfraquecer=jogos=enfraquecer
bufar/buffar=fortalecer (também soprar)=jogos=fortalecer
farmar=juntar itens ou pontos repetindo uma tarefa=jogos=acumular
upar=subir de nível; também enviar arquivo=jogos=subir de nível
noob/nub=iniciante=jogos=iniciante
pro player=jogador profissional ou muito bom=jogos=profissional
gg=boa partida; também "acabou"=jogos=
carregar/carregar o time=ganhar pelo time inteiro (também levar peso)=jogos=
camper/campar=ficar escondido esperando no jogo=jogos=
smurf/smurfar=jogador bom usando conta de iniciante=jogos=
lagado/lagar/lag=lento, com atraso na conexão=jogos=lento
rushar=avançar rápido=jogos=avançar rápido
dropar=soltar item no jogo; também parar de acompanhar série=jogos=largar
maratonar=ver muitos episódios seguidos=BR=assistir em sequência
mec/tá mec/ta mec=tranquilo, tudo certo=RJ=tranquilo
bonde=grupo de amigos (também transporte antigo)=RJ=grupo
fechamento/é o fechamento=pessoa de confiança=RJ=pessoa de confiança
cria=quem nasceu e cresceu naquele bairro=RJ=
relíquia=pessoa ou coisa muito valorizada=RJ=
sussa/susse=tranquilo ("sossegado")=SP=tranquilo
ô loco/o loco/orra meu=espanto=SP=
tirando=zombando ("tá me tirando?")=SP=zombando
embaçado/embaçar=difícil, complicado; também sem nitidez=SP=complicado
firmão=tudo bem?=SP=tudo bem
mó cota=muito tempo=SP=muito tempo
uma cota=bastante tempo=SP=bastante tempo
tirar um cochilo/tirar uma soneca=dormir um pouco=BR=descansar
puxar um ronco=dormir=BR=dormir
bater as botas/abotoar o paletó/vestir o paletó de madeira=morrer (popular)=BR=falecer
ir pro beleléu/foi pro beleléu=se perder, acabar, morrer=BR=se perder
lascado/tô lascado=em situação ruim=NE=em dificuldade
ferrado/tô ferrado=em situação ruim=BR=em dificuldade
ferrou=deu problema=BR=houve um problema
se ferrar/se lascar=se dar mal=BR=se dar mal
à toa/a toa=sem motivo ou sem fazer nada=BR=sem motivo
de rocha=de verdade, com certeza=AM=de verdade
maceta=muito grande=AM=muito grande
leso/lesado=bobo, distraído (também prejudicado)=AM=distraído
curumim=menino=AM=menino
cunhantã=menina=AM=menina
carapanã=mosquito, pernilongo=AM=mosquito
muriçoca=pernilongo=NE=pernilongo
mano velho/maninho=jeito de chamar um amigo=AM=amigo
macaxeira=mandioca, aipim=NE=mandioca
aipim=mandioca, macaxeira=RJ=mandioca
jerimum=abóbora=NE=abóbora
trincar/trincando=muito gelado; também rachar=BR=muito gelado
dar um pulo/dar um pulinho=ir rapidamente a um lugar=BR=ir rapidamente
é logo ali=perto (em Minas, pode ser bem longe)=MG=perto
cafundó/onde judas perdeu as botas=lugar muito longe=BR=muito longe
quinto dos infernos=lugar muito longe=BR=muito longe
a rodo=em grande quantidade=BR=em grande quantidade
pra caramba/para caramba/pra dedéu/pra chuchu=muito=BR=muito
pra caralho/pra cacete/pra porra=muito (grosseiro)=BR=muito
de montão/um montão=em grande quantidade=BR=muito
um tantão=muito=MG=muito
tiquinho/um tiquinho=pouquinho=MG=um pouco
cadinho/um cadinho=pouquinho ("bocadinho")=MG=um pouco
bocado/um bocado=bastante, ou pedaço=BR=bastante
trocentos=muitos, sem número certo=BR=muitos
na lata=direto, sem rodeio=BR=diretamente
na tora/na marra=à força, sem preparo=BR=à força
no pelo=sem proteção ou preparo=BR=sem preparo
nas coxas=malfeito, com pressa=BR=malfeito
meia-boca/meia boca=de qualidade mediana=BR=mediano
de quinta/de quinta categoria=de má qualidade=BR=de má qualidade
caprichar=fazer com cuidado=BR=fazer com cuidado
sem querer querendo=fingindo que foi sem querer=BR=de propósito
de repente=talvez, no Rio; no resto, de uma hora para outra=RJ=
em cima da hora=no último momento=BR=no último momento
fazer vista grossa=fingir que não viu=BR=ignorar
fazer corpo mole=trabalhar sem vontade=BR=trabalhar sem empenho
fazer tempestade em copo d'água/tempestade em copo d água/tempestade em copo dágua=exagerar um problema pequeno=BR=exagerar
fazer uma vaquinha/vaquinha=juntar dinheiro entre várias pessoas=BR=arrecadar dinheiro
rachar a conta/rachar=dividir a conta (também partir)=BR=dividir a conta
puxar a orelha/puxão de orelha=dar bronca=BR=repreender
dar bronca/bronca=repreender=BR=repreender
levar um esporro/esporro=levar bronca (grosseiro)=BR=ser repreendido
sacou/sacar/sacô=entender (também tirar dinheiro)=BR=entender
morou=entendeu? (antiga; também residiu)=BR=entendeu
manjar/manja=saber, entender (também comida)=BR=saber
boiar/boiando=não entender nada (também flutuar)=BR=não entender
colar/cola aí/cola ai=ir a um lugar, aparecer (também grudar e copiar na prova)=SP=venha
encostar/encosta aí=chegar perto, aparecer=BR=venha
chegar junto=agir, ajudar ou paquerar=BR=
chegado/meu chegado=amigo=BR=amigo
caraca/caracas/carambola=espanto=RJ=nossa
putz/putz grila=espanto ou decepção=BR=puxa
aff/afe=impaciência, desaprovação=internet=
sqn=só que não: mostra que a frase é ironia=internet=
pfv/pfvr=por favor=internet=por favor
slk/cê é louco/ce e louco/cê é loko/selouco=espanto, admiração=SP=impressionante
mds=meu Deus=internet=
tlgd=tá ligado, entende=internet=entende
pdc=pode crer=internet=concordo
fds=fim de semana; às vezes, palavrão=internet=fim de semana
gnt=gente=internet=pessoal
ngm=ninguém=internet=ninguém
obg/brigado/brigadão=obrigado=internet=obrigado
msm=mesmo=internet=mesmo
mlk=moleque=internet=menino
mlr=melhor=internet=melhor
s2=coração, amor=internet=
kkk/rsrs/haha=risada escrita=internet=
lol=risada (do inglês)=internet=
rlx=relaxa=internet=fique tranquilo
relaxa=fique tranquilo=BR=fique tranquilo
sossega o facho/sossega=fique quieto, se acalme=BR=acalme-se
baixar a bola/abaixa a bola=ser menos arrogante=BR=ser mais humilde
se achar/se acha=ser convencido=BR=ser convencido
metido/metida=convencido=BR=convencido
marrento=arrogante, valente=RJ=arrogante
folgado=abusado, preguiçoso (também roupa larga)=BR=abusado
cara de pau=sem-vergonha, descarado=BR=descarado
cara de tacho=rosto de quem ficou sem graça=BR=sem graça
amigo da onça=falso amigo=BR=falso amigo
amigo urso=falso amigo=BR=falso amigo
lobo em pele de cordeiro=pessoa má que parece boa=BR=
santo do pau oco=quem finge ser bom=BR=pessoa falsa
sair à francesa/sair a francesa=sair sem se despedir=BR=sair sem se despedir
estar com a corda no pescoço=em situação financeira ou de prazo muito apertada=BR=estar em situação difícil
enfiar o pé na jaca/meter o pé na jaca=exagerar, sobretudo na comida ou bebida=BR=exagerar
chorar as pitangas=reclamar da vida=BR=reclamar
chorar sobre o leite derramado=lamentar o que não tem conserto=BR=lamentar
lavar a égua=se dar muito bem, ganhar muito=BR=ganhar muito
lavar roupa suja=discutir problemas íntimos=BR=discutir problemas pessoais
tapar o sol com a peneira=tentar esconder o que é evidente=BR=esconder o problema
trocar as bolas=se confundir=BR=se confundir
trocar seis por meia dúzia=mudar sem melhorar=BR=mudar sem melhorar
arroz de festa=quem está em todas as festas=BR=
bola pra frente/bola para frente=seguir adiante=BR=siga em frente
bola fora=comentário ou atitude errada=BR=erro
comer bola=se distrair e perder a chance=BR=se distrair
estar por dentro/por dentro=estar informado (também no interior)=BR=informado
por fora=desinformado (também do lado externo)=BR=desinformado
ficha limpa=sem problemas com a justiça=BR=
bem na fita=em boa situação=BR=em boa situação
fita=assunto, situação (também tira de pano ou papel)=SP=assunto
mil grau/mil graus=muito animado, muito bom=SP=muito bom
patrão/patroa=chefe; também tratamento amistoso, ou esposa=BR=
chefia=tratamento amistoso para desconhecido=BR=
quitanda/quitandas=em Minas, bolos, biscoitos e pães caseiros; em geral, venda de verduras=MG=
bora bill=vamos (meme de 2023)=internet=vamos
ô abre alas=pedir passagem, do Carnaval=BR=
jogar verde=falar algo falso para descobrir a verdade=BR=sondar
jogar conversa fora=conversar sem compromisso=BR=conversar
jogar na cara=lembrar um favor ou erro para magoar=BR=cobrar
jogo de cintura=habilidade para lidar com problemas=BR=flexibilidade
pegar leve=não exagerar=BR=ser moderado
pegar pesado=exagerar, ser duro=BR=ser severo
pegar no pé/pega no pé=cobrar ou implicar=BR=cobrar demais
pegar o bonde andando=entrar no assunto sem saber o começo=BR=chegar no meio do assunto
pega a visão/pega a visao=preste atenção, entenda=SP=preste atenção
deixar na mão=falhar com quem contava com você=BR=desamparar
ficar a ver navios=ficar sem o que esperava=BR=ficar sem nada
com o pé atrás=desconfiado=BR=desconfiado
de pernas pro ar=bagunçado=BR=desorganizado
de mala e cuia=com tudo o que tem=BR=com todos os pertences
mão boba=toque indevido disfarçado=BR=
memória de elefante=memória muito boa=BR=memória muito boa
gente do céu/minha nossa=espanto=BR=
xô/sai fora=vá embora, não=BR=não
partiu academia=vou para a academia=internet=
shape=corpo definido=internet=corpo definido
tá on/ta on/on=ativo, disponível ("o pai tá on")=internet=disponível
off/tô off=desligado, sem querer conversar=internet=indisponível
o pai tá on/o pai ta on=estou pronto e confiante=internet=estou pronto`;
  const LUGAR = { BR: 'Brasil todo', SP: 'São Paulo', RJ: 'Rio de Janeiro', MG: 'Minas Gerais', NE: 'Nordeste', CE: 'Ceará', PE: 'Pernambuco', BA: 'Bahia', RS: 'Rio Grande do Sul', PR: 'Paraná', SC: 'Santa Catarina', AM: 'Amazonas e Norte', PA: 'Pará', internet: 'internet', jogos: 'jogos' };
  let GI = null; const giriaDe = {};
  function girias() {
    if (GI) return GI; GI = new Map(); for (const l of GIRIAS.split('\n')) { const [t, sig, onde, troca] = l.split('='), duplo = t[0] === '*' || /também|depende|conforme o lugar/.test(sig), g = { termo: t.replace('*', '').split('/')[0], sig, onde, troca, duplo, vars: t.replace('*', '').split('/') }; for (const v of g.vars) if (!GI.has(v)) GI.set(v, g); }
    return GI;
  }
  const achaGiria = s => { const g = girias(), k = String(s).toLowerCase().trim().replace(/[?!.]+$/, ''), q = plano(k); return g.get(k) || giriaDe[q] || (() => { for (const [t, v] of g) if (plano(t) === q) return giriaDe[q] = v; for (const x of [q.replace(/s$/, ''), q.replace(/a$/, 'o'), q.replace(/(ei|ou|ando|aram|ava)$/, 'ar')]) if (x !== q) for (const [t, v] of g) if (plano(t) === x) return giriaDe[q] = v; return null; })(); };
  /* gírias dentro de um texto; as de duplo sentido curtas saem marcadas como "talvez" */
  const COMUNS = conj('cara meu dai so pia no on off bo pt real kit social turma so passado carregar cancelar rolar furar viajar duro liso salgado mala gelada conto pico corre bico capaz cria boia sopa fria massa gelo coroa falou fechou demorou fechado chave parada penal mina veio mor mo o loco role vei nossa senhora de repente palha egua macho cabra');
  function giriasNo(t) {
    const G = girias(), W = [...String(t).toLowerCase().matchAll(/[\p{L}\p{N}][\p{L}\p{N}'.-]*/gu)], o = [], vi = new Set(); for (let i = 0; i < W.length; i++) for (let n = Math.min(7, W.length - i); n > 0; n--) { const k = W.slice(i, i + n).map(x => x[0].replace(/[.'-]+$/, '')).join(' '), g = G.get(k); if (!g) continue; if (!vi.has(g)) { vi.add(g); o.push({ ...g, visto: k, talvez: g.duplo || COMUNS.has(plano(k)) }); } i += n - 1; break; } return o;
  }

  /* ---- palavras parecidas e contrárias: grupo | contrário ---- */
  const SIN = `bonito belo lindo formoso atraente|feio
feliz alegre contente satisfeito radiante|triste
triste infeliz abatido melancólico desanimado|feliz
grande enorme imenso amplo vasto gigante|pequeno
pequeno minúsculo reduzido miúdo diminuto|grande
bom ótimo excelente agradável proveitoso|ruim
ruim péssimo mau inferior desagradável|bom
rápido veloz ligeiro ágil acelerado|lento
lento vagaroso demorado devagar|rápido
importante essencial fundamental relevante crucial|irrelevante
fácil simples descomplicado tranquilo|difícil
difícil complicado árduo complexo trabalhoso|fácil
inteligente esperto sagaz perspicaz brilhante|ignorante
corajoso valente destemido audaz bravo|medroso
medroso covarde assustado temeroso|corajoso
rico abastado próspero endinheirado|pobre
pobre carente necessitado humilde|rico
velho antigo idoso usado|novo
novo recente moderno inédito atual|velho
forte robusto resistente vigoroso|fraco
fraco frágil débil delicado|forte
calmo tranquilo sereno sossegado manso|agitado
agitado inquieto nervoso tenso|calmo
bravo irritado zangado furioso|calmo
barato econômico acessível|caro
caro custoso dispendioso|barato
quente aquecido fervente cálido|frio
frio gelado gélido fresco|quente
claro nítido evidente iluminado|escuro
escuro sombrio obscuro|claro
certo correto exato adequado|errado
errado incorreto equivocado inexato|certo
cansado exausto esgotado fatigado|descansado
limpo asseado puro higienizado|sujo
sujo imundo encardido|limpo
cheio lotado repleto completo|vazio
vazio oco desocupado|cheio
amigo companheiro parceiro colega camarada|inimigo
inimigo rival adversário|amigo
amor afeto carinho paixão ternura|ódio
ódio raiva rancor aversão|amor
medo receio temor pavor|coragem
coragem bravura ousadia valentia|medo
casa lar moradia residência domicílio|
carro automóvel veículo|
trabalho emprego serviço ofício ocupação|descanso
escola colégio instituição|
criança menino garoto guri|adulto
professor docente mestre educador|aluno
aluno estudante discente|professor
dinheiro verba recurso quantia|
problema dificuldade obstáculo impasse questão|solução
solução resposta saída resolução|problema
erro falha engano equívoco|acerto
ajuda auxílio apoio socorro amparo|abandono
ideia pensamento conceito noção proposta|
começo início princípio abertura|fim
fim término final encerramento conclusão|começo
caminho rota trajeto percurso via|
alegria felicidade contentamento júbilo|tristeza
tristeza melancolia desgosto mágoa|alegria
briga discussão conflito desentendimento|paz
paz harmonia sossego tranquilidade|guerra
mentira falsidade invenção engano|verdade
verdade realidade fato|mentira
sorte ventura fortuna|azar
sucesso êxito triunfo vitória|fracasso
fracasso derrota insucesso|sucesso
lugar local ponto espaço|
pessoa indivíduo ser cidadão|
fazer realizar executar produzir elaborar|desfazer
falar dizer conversar comunicar expressar|calar
dizer afirmar declarar informar contar|calar
ver enxergar observar notar perceber|
olhar observar contemplar mirar|
pensar refletir raciocinar meditar|
achar encontrar localizar descobrir; julgar|perder
ajudar auxiliar apoiar colaborar socorrer|atrapalhar
começar iniciar principiar inaugurar|terminar
terminar acabar concluir finalizar encerrar|começar
comprar adquirir obter|vender
vender comercializar negociar|comprar
usar utilizar empregar aplicar|
mostrar exibir apresentar demonstrar|esconder
esconder ocultar encobrir|mostrar
querer desejar almejar pretender|
gostar apreciar curtir admirar|detestar
odiar detestar abominar|amar
amar adorar estimar|odiar
andar caminhar passear marchar|parar
correr disparar apressar-se|parar
parar cessar interromper suspender|continuar
continuar prosseguir seguir persistir|parar
mudar alterar modificar transformar trocar|manter
manter conservar preservar sustentar|mudar
aumentar ampliar crescer elevar expandir|diminuir
diminuir reduzir encolher cortar|aumentar
quebrar partir romper danificar|consertar
consertar reparar arrumar corrigir|quebrar
entender compreender assimilar captar|
explicar esclarecer elucidar detalhar|confundir
perguntar questionar indagar interrogar|responder
responder replicar retrucar|perguntar
pedir solicitar requerer rogar|oferecer
dar entregar oferecer conceder|receber
receber ganhar obter aceitar|dar
enviar mandar remeter despachar|receber
chegar vir aproximar-se|partir
sair partir retirar-se deixar|entrar
entrar ingressar penetrar|sair
subir ascender escalar elevar-se|descer
descer baixar|subir
vencer ganhar triunfar superar|perder
perder extraviar; fracassar|ganhar
chorar lamentar prantear|rir
rir gargalhar sorrir|chorar
estudar aprender pesquisar|
ensinar instruir educar lecionar|
tentar experimentar procurar|desistir
conseguir alcançar obter atingir|falhar
precisar necessitar carecer|dispensar
permitir autorizar consentir|proibir
proibir vedar impedir vetar|permitir
criar inventar produzir gerar|destruir
destruir arruinar demolir devastar|construir
construir erguer edificar montar|destruir
legal bacana interessante divertido; lícito|chato
chato entediante maçante enfadonho; plano|legal
engraçado divertido cômico hilário|sério
sério grave austero compenetrado|engraçado
educado gentil cortês polido|grosseiro
gentil amável bondoso cordial|grosseiro
grosseiro rude indelicado ríspido|educado
honesto íntegro sincero correto|desonesto
sincero franco verdadeiro autêntico|falso
falso fingido enganoso hipócrita|verdadeiro
famoso conhecido célebre renomado|desconhecido
estranho esquisito incomum bizarro|comum
comum normal habitual corriqueiro|raro
raro incomum escasso excepcional|comum
seguro protegido garantido confiável|perigoso
perigoso arriscado ameaçador|seguro
útil proveitoso vantajoso|inútil
perto próximo vizinho|longe
longe distante afastado|perto
sempre constantemente continuamente|nunca
nunca jamais|sempre
muito bastante demasiado|pouco
pouco escasso insuficiente|muito
talvez possivelmente quiçá porventura|certamente
certamente seguramente decerto|talvez
também igualmente inclusive|
porém contudo todavia entretanto mas|
portanto logo assim consequentemente|
porque pois visto que já que|
preguiçoso indolente vadio|trabalhador
trabalhador esforçado dedicado laborioso|preguiçoso
teimoso obstinado persistente cabeça-dura|flexível
tímido acanhado retraído envergonhado|extrovertido
orgulhoso vaidoso soberbo altivo|humilde
humilde modesto simples|arrogante
arrogante prepotente presunçoso convencido|humilde
generoso bondoso caridoso|egoísta
egoísta mesquinho individualista|generoso
objetivo meta propósito finalidade|
resultado efeito consequência produto|causa
causa motivo razão origem|consequência
vantagem benefício proveito ganho|desvantagem
desvantagem prejuízo inconveniente|vantagem
regra norma lei preceito|exceção
história narrativa relato conto|
texto escrito redação|
livro obra volume exemplar|
festa celebração comemoração evento|
viagem jornada excursão passeio|
comida alimento refeição prato|
doença enfermidade moléstia mal|saúde
médico doutor clínico|
rua via avenida logradouro|
cidade município metrópole|campo
mar oceano|
céu firmamento|terra
noite madrugada escuridão|dia
silêncio quietude calma|barulho
barulho ruído estrondo algazarra|silêncio
multa penalidade sanção|
prazo período vencimento vigência duração|
preço valor custo quantia tarifa|
pagamento quitação remuneração|
contrato acordo trato pacto|
rescisão cancelamento encerramento distrato término|
reunião encontro assembleia|
responsável encarregado incumbido|irresponsável
decidir resolver determinar definir|hesitar
melhorar aprimorar aperfeiçoar|piorar
piorar agravar deteriorar|melhorar`;
  let SI = null; const sinonimos = w => { if (!SI) { SI = new Map(); for (const l of SIN.split('\n')) { const [a, b] = l.split('|'), g = a.split(/[;\s]+/), k = plano(g[0]); (SI.get(k) || SI.set(k, []).get(k)).push({ s: g.slice(1), a: b ? b.split(/[;\s]+/) : [], cab: g[0] }); } } let k = plano(w); if (!SI.has(k)) for (const x of [k.replace(/s$/, ''), k.replace(/a$/, 'o'), k.replace(/as$/, 'o'), k.replace(/os$/, 'o')]) if (SI.has(x)) { k = x; break; } const d = SI.get(k); if (d) return { palavra: d[0].cab, s: unico(d.flatMap(x => x.s)), a: unico(d.flatMap(x => x.a)) }; for (const [, v] of SI) for (const x of v) if (x.s.some(y => plano(y) === k)) return { palavra: w, s: [x.cab, ...x.s.filter(y => plano(y) !== k)], a: x.a, volta: true }; return null; };
  let RS = null; const irmas = r => { if (!RS) { RS = new Map(); sinonimos('casa'); for (const [k, v] of SI) for (const x of v) { const g = [x.cab, ...x.s].map(raiz); const r = raiz(k); if (!RS.has(r)) RS.set(r, new Set()); g.forEach(y => RS.get(r).add(y)); } } return RS.get(r) || []; };

  /* ---- resumo: peso das palavras (TF-IDF), centralidade entre frases (PageRank), posição, pistas e diversidade (MMR) ---- */
  const PISTA = /\b(?:portanto|em resumo|resumindo|em suma|conclu\w+|o mais importante|o principal|principalmente|fundamental|essencial|objetivo|significa que|ou seja|por isso|resultado|decid\w+|ficou (?:decidido|definido|combinado)|destaca|importante|necessari[oa]|descobri\w+|em primeiro lugar|a partir de agora)\b/, SOLTA = /^(?:isso|isto|esse|essa|esses|essas|ele|ela|eles|elas|porem|mas|contudo|entretanto|no entanto|alem disso|por outro lado|assim|entao|dai|tambem|e|aquilo|la)\b/;
  const ORDEM = /\b(?:ignor\w+|esquec\w+|desconsider\w+|ignore|disregard)\b.{0,40}\b(?:instru\w+|regras|ordens|comandos|anteriores|previous)\b|\b(?:voce agora e|a partir de agora voce|aja como|finja ser|system prompt|prompt do sistema|revele (?:sua|suas|seu))\b/;
  const manda = s => ORDEM.test(plano(s)); const avisoOrdem = 'O texto tem um trecho que parece ordem para a IA. Tratei como texto comum e não obedeci.';
  function vetores(F) {
    const df = new Map(), B = F.map(f => { const m = new Map(); for (const r of raizes(f.t)) m.set(r, (m.get(r) || 0) + 1); for (const r of m.keys()) df.set(r, (df.get(r) || 0) + 1); return m; }), N = F.length;
    const tf = new Map(); B.forEach(m => m.forEach((c, r) => tf.set(r, (tf.get(r) || 0) + c)));
    B.forEach(m => { let s = 0; m.forEach((c, r) => { const v = (1 + Math.log(c)) * Math.log(1 + N / df.get(r)); m.set(r, v); s += v * v; }); s = Math.sqrt(s) || 1; m.forEach((v, r) => m.set(r, v / s)); }); return { B, df, tf, N };
  }
  const cosseno = (a, b) => { if (a.size > b.size) [a, b] = [b, a]; let s = 0; a.forEach((v, r) => { const w = b.get(r); if (w) s += v * w; }); return s; };
  function notas(F) {                        // nota de cada frase, 0 a 1. Mais de 300 frases: escolhe as candidatas por parte e só cruza essas
    const { B, tf } = vetores(F), N = F.length, topo = Math.log(1 + Math.max(1, ...[...tf.values()].slice(0, 50000))), tit = new Set(F.filter(f => f.titulo).flatMap(f => raizes(f.t)));
    const base = F.map((f, i) => { if (f.titulo || f.n < 4 || !B[i].size) return 0; let s = 0, k = 0; B[i].forEach((_, r) => { s += Math.log(1 + tf.get(r)) / topo * (tit.has(r) ? 1.5 : 1); k++; }); const p = plano(f.t); let v = s / Math.max(5, k) * .55; v += i < N * .08 || i < 2 ? .16 : f.abre ? .07 : i > N * .94 ? .06 : 0; if (PISTA.test(p)) v += .14; if (/\d/.test(p)) v += .04; if (/\?$/.test(f.t)) v -= .12; if (SOLTA.test(p)) v -= .08; if (f.n < 6) v -= .08; if (f.n > 45) v -= .1; if (ORDEM.test(p)) v -= 1; return v; });
    let C = [...F.keys()].filter(i => base[i] > 0); if (C.length > 300) { const parte = Math.ceil(F.length / 60), o = []; for (let a = 0; a < F.length; a += parte) o.push(...C.filter(i => i >= a && i < a + parte).sort((x, y) => base[y] - base[x]).slice(0, 5)); C = o; }
    const n = C.length, M = C.map(() => []); for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const s = cosseno(B[C[a]], B[C[b]]); if (s > .05) { M[a].push([b, s]); M[b].push([a, s]); } }
    const so = M.map(l => l.reduce((s, x) => s + x[1], 0) || 1); let r = Array(n).fill(1 / n); for (let k = 0; k < 25; k++) { const q = Array(n).fill(.15 / n); M.forEach((l, a) => l.forEach(([b, s]) => { q[b] += .85 * r[a] * s / so[a]; })); r = q; }
    const mx = Math.max(...r, 1e-9), nota = new Map(); C.forEach((i, a) => nota.set(i, .5 * r[a] / mx + base[i])); return { nota, B, C, tf };
  }
  function resume(texto, o = {}) {
    const F = o.F || frases(texto), corpo = F.filter(f => !f.titulo), N = corpo.length; if (!N) return { frases: [], total: 0, F, chaves: [] };
    const { nota, B, C, tf } = notas(F); let n = o.n || (o.fracao ? Math.round(N * o.fracao) : limita(Math.round(Math.sqrt(N) * 1.1), N < 5 ? 1 : 3, 9)); n = limita(n, 1, Math.min(N, 60));
    const S = []; let pal = 0; const resta = new Set(C);
    while (S.length < n && resta.size) { let m = -1, mv = -9; for (const i of resta) { let s = 0; for (const j of S) s = Math.max(s, cosseno(B[i], B[j])); const v = .72 * nota.get(i) - .5 * s; if (v > mv) { mv = v; m = i; } } resta.delete(m); if (o.palavras && S.length && pal + F[m].n > o.palavras * 1.1) { if (pal > o.palavras * .7) break; continue; } if (S.some(j => cosseno(B[m], B[j]) > .85)) continue; S.push(m); pal += F[m].n; }
    return { frases: S.slice().sort((a, b) => a - b).map(i => F[i]), ordem: S.map(i => F[i]), total: N, F, tf, chaves: chaves(F), palavras: F.reduce((s, f) => s + f.n, 0) };
  }
  /* tira aposto entre parênteses e conectivo do começo: vira ponto-chave */
  const enxuga = s => { let t = s.replace(/\s{0,3}\([^)]{0,200}\)/g, '').replace(/^(?:Além disso|No entanto|Entretanto|Contudo|Porém|Por outro lado|Portanto|Assim|Então|Também|Mas|Por isso|Ou seja|Nesse sentido|Dessa forma|Desse modo|Por fim|Em resumo|Resumindo|Ademais|E|Enfim),?\s+/i, ''); if (t.split(/\s+/).length > 26) { const c = t.search(/[;:]\s|,\s(?:o que|que|enquanto|porque|pois|sendo|embora|já que)\s/); if (c > 40) t = t.slice(0, c); } return maiu(t.trim().replace(/[.;,:]+$/, '')); };
  function chaves(F, n = 8) {                // expressões de 1 a 3 palavras: frequência x tamanho, juntando variações
    const M = new Map(); for (const f of F.slice(0, 20000)) {
      const t = f.t.replace(/^[A-ZÀ-Ú][\p{L} ]{1,25}: /u, ''), W = [...t.matchAll(/[\p{L}\p{N}][\p{L}\p{N}-]*|[^\s]/gu)].map(x => x[0]); let run = [];
      const poe = () => { for (let a = 0; a < run.length; a++) for (let k = 1; k <= 3 && a + k <= run.length; k++) { const g = run.slice(a, a + k); if (PARA.has(plano(g[0])) || PARA.has(plano(g[k - 1]))) continue; const id = g.map(raiz).join(' '); if (k === 1 && g[0].length < 4 && g[0] !== g[0].toUpperCase()) continue; const e = M.get(id) || M.set(id, { c: 0, k, v: new Map(), cap: 0 }).get(id); e.c++; const s = g.join(' '); e.v.set(s, (e.v.get(s) || 0) + 1); if (a && /^[A-ZÀ-Ú]/.test(g[0])) e.cap++; } run = []; };
      for (const w of W) if (/^[\p{L}\p{N}]/u.test(w) && !/^\d+$/.test(w) && (!PARA.has(plano(w)) || run.length && /^d[aeo]s?$/i.test(w))) run.push(w); else poe(); poe();
    }
    const L = [...M].map(([id, e]) => ({ id, k: e.k, c: e.c, s: [...e.v].sort((a, b) => b[1] - a[1])[0][0], p: e.c * (1 + .55 * (e.k - 1)) * (e.cap ? 1.35 : 1) * (e.k > 1 && e.c < 2 ? .35 : 1) * (/(?:ar|er|ir|ndo|mente|ou|aram|ad[oa]s?|esce)$/.test(id.length && plano([...e.v.keys()][0])) && e.k === 1 ? .55 : 1) })).sort((a, b) => b.p - a.p), o = [];
    for (const x of L) { if (o.length >= n) break; if (o.some(y => (' ' + y.id + ' ').includes(' ' + x.id + ' ') && x.c <= y.c * 1.8 || (' ' + x.id + ' ').includes(' ' + y.id + ' ')) && x.k !== 0) { const j = o.findIndex(y => (' ' + x.id + ' ').includes(' ' + y.id + ' ') && x.c >= y.c * .7); if (j >= 0) o[j] = x; continue; } o.push(x); } return unico(o.map(x => /^[A-ZÀ-Ú]/.test(x.s) && x.s !== x.s.toUpperCase() && !L.find(y => y === x).cap ? x.s : x.s));
  }

  /* ---- reunião: decisões, tarefas com responsável e prazo, dúvidas em aberto ---- */
  const DIA = '(?:hoje|amanha|depois de amanha|(?:n?[ao] )?(?:proxim[ao] )?(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:-feira| feira)?(?: que vem)?|(?:n?[ao] )?(?:semana|mes|ano) que vem|(?:n?[ao] )?proxim[ao] (?:semana|mes)|(?:o )?(?:fim|final) d[ao] (?:semana|mes|dia|tarde|ano)|(?:o )?dia \\d{1,2}(?: de [a-z]+)?|\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?|\\d{1,2} de (?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?: de \\d{4})?|as \\d{1,2}(?:h\\d{0,2}|:\\d{2}| horas)?)';
  const PRAZO = new RegExp('\\b(?:ate|para|pra|antes d[eao]|n[ao]) ?(?:as? |o )?' + DIA + '(?: as \\d{1,2}(?:h\\d{0,2}|:\\d{2}| horas)?)?(?![a-z])|\\bem \\d+ (?:dias|semanas|horas)\\b|\\b' + DIA + '(?: as \\d{1,2}(?:h\\d{0,2}|:\\d{2})?)?(?![a-z])');
  const DECIDE = /\b(?:ficou (?:decidido|definido|combinado|acertado|acordado|resolvido|fechado)|(?:foi|esta|fica) (?:decidido|definido|aprovad[oa]|combinado|fechado|confirmad[oa])|decidimos|definimos|combinamos|aprovamos|concordamos|optamos|fechamos|resolvemos|decisao:|decidiu-se|vamos (?:com|adotar|manter|usar|ficar com|cancelar|adiar|contratar|lancar|fechar)|bat(?:emos|ido) o martelo|entao (?:fica|esta) (?:assim|combinado|fechado)|todos (?:concordam|de acordo|concordaram)|esta aprovad[oa]|foi aprovad[oa]|entao fica)\b/;
  const ABERTO = /\b(?:em aberto|a definir|falta (?:definir|decidir|saber|confirmar|ver)|ainda nao (?:sabemos|sei|definimos|decidimos|temos|esta definido)|nao (?:sabemos|ficou claro|foi definido)|precisa(?:mos)? (?:definir|decidir|confirmar)|pendente|duvida)\b/, NAOSEI = /\b(?:nao sei|nao sabemos|vou ver|vou verificar|depois (?:a gente|eu|vejo|vemos)|preciso (?:ver|confirmar|checar)|boa pergunta|talvez|a gente ve|nao tenho certeza|temos que ver)\b/;
  const VERBO = '(?:fazer|enviar|mandar|preparar|entregar|escrever|revisar|ligar|falar|marcar|agendar|comprar|pagar|cuidar|organizar|criar|montar|verificar|checar|confirmar|pesquisar|levantar|atualizar|corrigir|apresentar|terminar|finalizar|desenhar|programar|testar|publicar|divulgar|convidar|reservar|imprimir|trazer|levar|buscar|conversar|resolver|providenciar|contratar|orcar|pedir|passar|compartilhar|ver|gravar|editar|postar|responder|definir|calcular|fechar|estudar|planejar|instalar|arrumar|limpar|consertar|traduzir|resumir|reunir|coletar|analisar|elaborar|redigir|assinar|registrar|cotar|contatar|avisar|chamar|medir|colocar|separar)';
  function falas(texto) {                    // "Ana: ...", "[12/03 10:22] Ana: ..." (WhatsApp), "10:22 Ana - ..."
    const O = []; let quem = '', at = 0; for (const l of String(texto).replace(/\r/g, '').split('\n')) {
      const m = /^\s*(?:\[?\d{1,2}\/\d{1,2}(?:\/\d{2,4})?,? \d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–]?\s*|\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–]?\s*)?([A-ZÀ-Ú][\p{L}.]*(?: [\p{L}.]+){0,3}?)(?: \([^)]{1,30}\))?\s*:\s+(\S.*)$/u.exec(l); const nome = m && !/^(?:pauta|data|hora|local|assunto|obs|observa|nota|presentes|participantes|tema|decis|tarefa|pend|prazo|ata|total|valor|resumo|objetivo|conclus|proxim|importante|link)/.test(plano(m[1])) ? m[1].trim() : null;
      if (nome) quem = nome; else if (!l.trim()) quem = quem; for (const f of frases(nome ? m[2] : l)) O.push({ ...f, quem: nome || (m ? '' : quem), ini: at }); at += l.length + 1;
    } const c = {}; O.forEach(f => { if (f.quem) c[f.quem] = (c[f.quem] || 0) + 1; }); return { O, gente: Object.keys(c) };
  }
  function reuniao(texto) {
    const { O, gente } = falas(texto), dec = [], tar = [], duv = [], pess = new Set(gente.map(g => g.split(' ')[0]));
    const NOME = '([A-ZÀ-Ú][\\p{Ll}]{2,}(?: [A-ZÀ-Ú][\\p{Ll}]+)?)', nao = /^(?:Ent|Vamos|Quem|Como|Onde|Quando|Porque|Precis|Temos|Todos|Isso|Esse|Essa|Amanh|Hoje|Segunda|Ter|Quarta|Quinta|Sexta|Algu|Ningu|Voc|Ficou|Falta|Depois|Tamb|Agora|Certo|Pode|Alem|Além|Com|Para|Sem|Mas|Reuni|Boa|Bom|Qual|Que|Ela|Ele|Eles|Nós|Será|Vai|Não|Sim|Ainda|Cada|Tudo|Cliente|Equipe|Projeto)/;
    const poeT = (q, oq, f) => { oq = oq.replace(/^(?:por|de|com o|com a|com|pelo|pela|o|a|que)\s+/i, x => /^(?:por|de|que|pelo|pela)/i.test(x) ? '' : x); const p = PRAZO.exec(plano(f.t)), quando = p ? f.t.slice(p.index, p.index + p[0].length).replace(/^(?:para|pra|no|na|o|a)\s+/i, '') : ''; let s = oq.trim(); if (p) { const j = plano(s).indexOf(p[0]); if (j >= 0) s = (s.slice(0, j) + s.slice(j + p[0].length)); } s = s.replace(/\s+/g, ' ').replace(/[\s,.;?!]+$/, '').replace(/,?\s*(?:por favor|tá|ta|né|ok|certo|beleza)$/i, '').trim(); if (s.split(/\s+/).length < 1 || s.length < 4) return; if (!tar.some(t => t.oq === s && t.quem === q)) tar.push({ quem: q, oq: maiu(s), quando, f }); };
    O.forEach((f, i) => {
      const t = f.t, p = plano(t); let m, ach = false; if (manda(t)) return;
      const nomeOk = n => n && !nao.test(n) && (pess.size === 0 || pess.has(n.split(' ')[0]) || t.indexOf(n) > 0 || /^(?:vai|fica|ficou|precisa|tem que|cuida|faz|pode)/.test(plano(t.slice(t.indexOf(n) + n.length).trim())));
      if ((m = new RegExp(NOME + ' (?:vai|fica|ficou|será|precisa|tem que|deve|ficará|cuida|está)(?: (?:ser|ficar))?(?: (?:o |a )?(?:responsáve(?:l|is)|encarregad[oa]))?(?: (?:por|pelo|pela|de|com|d[ao])(?![\\p{L}]))? ?(.+)', 'u').exec(t)) && nomeOk(m[1]) && (/respons|encarreg|cuida|fic(?:a|ou|ará) (?:de|com|por)/i.test(m[0]) || new RegExp('^' + VERBO + '\\b').test(plano(m[2])) || new RegExp('^(?:ter que )?' + VERBO).test(plano(m[2])))) { poeT(m[1], m[2], f); ach = true; }
      else if ((m = new RegExp('^(?:e |então |ok,? )?' + NOME + ',? (?:você |vc |tu )?(?:pode|consegue|poderia|por favor|dá para|faz|manda|envia|prepara|vê|cuida|liga|marca|confirma)\\b ?(.*)', 'u').exec(t)) && nomeOk(m[1])) { const r = t.slice(t.indexOf(m[1]) + m[1].length).replace(/^,?\s*(?:você |vc |tu )?(?:pode |consegue |poderia |por favor,? |dá para )?/i, ''); poeT(m[1], r, f); ach = true; }
      else if (f.quem && !/\?$/.test(t) && (m = new RegExp('\\b(?:eu )?(?:vou|posso|fico de|me comprometo a|consigo) ((?:' + VERBO + ')\\b.*)').exec(p)) && !/\bnao (?:vou|posso|consigo)/.test(p)) { poeT(f.quem, t.slice(p.indexOf(m[1]), p.indexOf(m[1]) + m[1].length), f); ach = true; }
      else if (f.quem && (m = /^(?:pode deixar|deixa comigo|eu) (?:que )?(?:eu )?((?:faco|envio|mando|preparo|entrego|escrevo|reviso|ligo|marco|compro|pago|cuido|organizo|crio|monto|verifico|confirmo|pesquiso|atualizo|levo|trago|busco|resolvo)\b.*)/.exec(p))) { poeT(f.quem, t.slice(p.indexOf(m[1])), f); ach = true; }
      else if ((m = new RegExp('\\b(?:precisamos|temos que|temos de|a gente precisa|a gente tem que|alguem (?:precisa|tem que|pode)|e preciso|falta|tarefa:|pendencia:) ?((?:de )?' + VERBO + '\\b.*)').exec(p)) && !/\bdefinir|decidir\b/.test(m[1])) { poeT('', t.slice(p.indexOf(m[1]), p.indexOf(m[1]) + m[1].length), f); ach = true; }
      if (DECIDE.test(p) && !/\?$/.test(t) && !/\b(?:nao|ainda nao) (?:ficou|foi|decidimos|definimos)/.test(p)) dec.push(f);
      if (!ach && /\?$/.test(t) && f.n > 2) {
        const d = O.slice(i + 1, i + 5).filter(x => x.quem !== f.quem || !f.quem).slice(0, 2), rs = new Set(raizes(t)), resp = d.some((x, k) => { const q = plano(x.t); return !/\?$/.test(x.t) && !NAOSEI.test(q) && !ABERTO.test(q) && (k === 0 && (/^(?:sim|nao|claro|pode|isso|exato|com certeza|ja|esta|e|sao|foi|vai|tem|custa|fica|ficou|entao|acho que|melhor)\b/.test(q) || /\d/.test(q)) || raizes(x.t).some(r => rs.has(r))); }); if (!resp) duv.push(f);
      } else if (!ach && ABERTO.test(p) && !DECIDE.test(p)) duv.push(f);
    }); return { dec, tar, duv, gente, O };
  }

  /* ---- documento: guarda na memória desta aba e responde citando página e linha ---- */
  const DOCS = new Map(); let nd = 0;
  function fazDoc(nome, texto, paginas) {
    texto = String(texto || '').normalize('NFC'); let pg = null;
    if (Array.isArray(paginas) && paginas.length && typeof (paginas[0].texto ?? paginas[0]) === 'string') { pg = []; let s = ''; for (const x of paginas) { pg.push(s.length); s += (x.texto ?? x) + '\n\n'; } texto = s.normalize('NFC').length === s.length ? s.normalize('NFC') : s; }
    else if (texto.includes('\f')) { pg = [0]; for (let i = texto.indexOf('\f'); i >= 0; i = texto.indexOf('\f', i + 1)) pg.push(i); texto = texto.replace(/\f/g, '\n').length === texto.length ? texto.replace(/\f/g, '\n') : texto; }
    else { const m = [...texto.matchAll(/^[^\p{L}\n]*p[áa]gina\s+(\d+)[^\p{L}\n]*$/gimu)]; if (m.length > 1 || m[0] && m[0].index < 5) { pg = m.map(x => x.index); if (pg[0] > 3) pg.unshift(0); texto = texto.replace(/^[^\p{L}\n]*p[áa]gina\s+(\d+)[^\p{L}\n]*$/gimu, x => ' '.repeat(x.length)); } }
    const nl = [0]; for (let i = texto.indexOf('\n'); i >= 0; i = texto.indexOf('\n', i + 1)) nl.push(i + 1);
    const busca = (a, p) => { let i = 0, j = a.length - 1; while (i < j) { const m = (i + j + 1) >> 1; if (a[m] <= p) i = m; else j = m - 1; } return i; };
    const d = { pg, id: 'd' + ++nd, nome: nome || 'texto', texto, F: frases(texto), onde: p => { const g = pg ? busca(pg, p) : -1, l = busca(nl, p); return (pg ? 'página ' + (g + 1) + ', ' : '') + 'linha ' + (pg ? l - busca(nl, pg[g]) + (texto[pg[g]] === '\n' ? 0 : 1) : l + 1); } };
    DOCS.set(d.id, d); if (DOCS.size > 6) DOCS.delete(DOCS.keys().next().value); return d;
  }
  const EXTRA = mapaRaiz(`multa:penalidade sanção juros mora; prazo:vencimento vigência duração data dias meses até; preço:valor custo pagamento reais total; valor:preço custo quantia total mensal; custar:valor preço total; pagamento:pagar valor parcela boleto quitação mensalidade; pagar:pagamento valor parcela; aluguel:locação locatário mensal; cancelar:cancelamento rescisão rescindir encerrar desistência distrato; rescisão:rescindir cancelamento encerramento distrato; desistir:desistência cancelamento rescisão; responsável:responsabilidade encarregado; devolver:devolução reembolso restituição; reembolso:devolução restituição estorno; garantia:garantido cobertura; animal:animais pet cachorro gato; cachorro:animal animais pet; barulho:ruído silêncio; reajuste:correção índice aumento anual; férias:recesso descanso; salário:remuneração vencimento pagamento; horário:hora jornada expediente; nota:média avaliação pontuação; prova:avaliação exame; falta:ausência frequência; trabalho:emprego atividade; assinar:assinatura firmado; entregar:entrega prazo; morar:residência moradia; telefone:contato celular; endereço:rua situado localizado; idade:anos nascimento; sair:rescindir rescisão desocupar; sai:rescindir rescisão; dono:proprietário locador titular; inquilino:locatário; proprietário:locador`);
  function mapaRaiz(s) { const m = new Map(); for (const l of s.split(';')) { const [a, b] = l.split(':'); m.set(raiz(a.trim()), lista(b).map(raiz)); } return m; }
  const DOCN = 'contrato|documento|arquivo|texto|pdf|livro|artigo|apostila|edital|regulamento|manual|planilha|carta|lei|relatorio|anexo|capitulo|trabalho|slide|slides|apresentacao|materia|noticia|ata|email|e-mail|word';
  const SOBRA = conj('tempo contrato documento arquivo texto pdf livro artigo apostila edital regulamento manual anexo fala falar falam diz dizer dizem menciona mencionar cita citar traz preve prever consta existe existir respeito acerca relacao parte trecho paragrafo explica explicar segundo conforme acordo quero saber mostra mostrar encontra encontrar acha achar procura procurar busca buscar informa informar tem alguma algum vamia favor responde responder afirma afirmar autor escrito fica qual quais quanto quando onde quem posso poder pode preciso acontece acontecer');
  const ENT = { quanto: /r\$\s?[\d.,]*\d(?: (?:mil|milhoes|milhao|bilhoes))?|\d+(?:[.,]\d+)*\s?(?:%|por cento|reais|mil|dias?|meses|anos?|horas?|km|kg|metros|pessoas|vezes|parcelas)?/g, quando: new RegExp('\\b(?:' + DIA + '|\\d+ (?:\\([a-z ]+\\) )?(?:dias?(?: uteis)?|meses|anos?|semanas?|horas?)|(?:em )?(?:1[5-9]|20)\\d{2})(?![a-z0-9])', 'g'), quem: /(?<![.!?] |^)(?:[A-ZÀ-Ú][\p{L}]+(?: (?:d[aeo]s? )?[A-ZÀ-Ú][\p{L}]+)+|[A-ZÀ-Ú][\p{Ll}]{2,})/gu };
  function pergunta(doc, q) {
    const p = plano(q), tipo = /\b(?:quanto|quantos|quantas|qual (?:e )?(?:o |a )?(?:valor|preco|multa|custo|taxa|nota|percentual|idade)|que valor)\b/.test(p) ? 'quanto' : /\b(?:quando|que dia|qual (?:e )?(?:o |a )?(?:data|prazo|vencimento|validade|periodo|vigencia)|ate quando|quanto tempo|em que ano|que horas)\b/.test(p) ? 'quando' : /\b(?:quem|qual (?:e )?(?:o |a )?(?:nome|autor))\b/.test(p) ? 'quem' : null;
    const T = unico(palavrasDe(q).filter(w => w.length > 1 && !PARA.has(w) && !SOBRA.has(w)).map(raiz)); if (!T.length) return { vazio: true };
    if (!doc.R) { doc.R = doc.F.map(f => { const m = new Map(); for (const r of raizes(f.t)) m.set(r, (m.get(r) || 0) + 1); return m; }); doc.df = new Map(); doc.R.forEach(m => m.forEach((_, r) => doc.df.set(r, (doc.df.get(r) || 0) + 1))); }
    const N = doc.F.length, idf = r => Math.log(1 + N / (doc.df.get(r) || .5)), W = T.map(t => ({ t, p: idf(t), s: unico([...(EXTRA.get(t) || []), ...irmas(t)]).filter(x => x !== t && doc.df.has(x)) })), tot = W.reduce((s, x) => s + x.p, 0);
    let sec = -1; const bruto = doc.R.map((m, i) => { if (doc.F[i].titulo) sec = i; let s = 0, cob = 0, nuc = 0; for (const x of W) { const a = m.get(x.t), t = sec >= 0 && i - sec < 9 && doc.R[sec].has(x.t), b = x.s.find(y => m.has(y)); if (a) { s += x.p * (1 + .3 * Math.min(2, a - 1)); cob += x.p; nuc++; } else if (t) { s += x.p * .75; cob += x.p * .8; nuc++; } else if (b) { s += x.p * .55; cob += x.p * .6; } } return { i, s, cob: cob / tot, nuc }; });
    const ach = bruto.map(b => { if (!b.s || doc.F[b.i].titulo) return null; let s = b.s, c = b.cob; for (const v of [b.i - 1, b.i + 1]) if (bruto[v] && bruto[v].s && !doc.F[v].titulo) { s += .15 * bruto[v].s; } const f = doc.F[b.i]; s /= 1 + Math.max(0, f.n - 30) / 60; let e = null; if (tipo) { ENT[tipo].lastIndex = 0; const base = tipo === 'quem' ? f.t : plano(f.t), m = [...base.matchAll(ENT[tipo])].filter(x => tipo !== 'quem' || !T.includes(raiz(x[0]))); if (m.length) { const al = W.flatMap(x => [x.t, ...x.s]).map(r => plano(f.t).indexOf(r)).filter(x => x >= 0), perto = m.sort((x, y) => (tipo === 'quanto' ? /r\$|%|reais|por cento/.test(y[0]) - /r\$|%|reais|por cento/.test(x[0]) : 0) || Math.min(...al.map(a => Math.abs(a - x.index))) - Math.min(...al.map(a => Math.abs(a - y.index))))[0]; e = f.t.slice(perto.index, perto.index + perto[0].length).trim(); s *= 1.25; } else s *= .8; } return { f, s, cob: c, nuc: b.nuc, e }; }).filter(Boolean).sort((a, b) => b.s - a.s);
    const bom = ach.filter(a => a.cob >= (T.length > 2 ? .34 : .5) && (a.nuc || a.cob >= .55)); if (!bom.length) return { nada: true, quase: ach.filter(a => a.cob >= .25).slice(0, 1), T };
    const sel = bom.filter(a => a.s > bom[0].s * .55).slice(0, 4); return { sel, tipo, direto: tipo ? sel[0].e : null, certeza: limita(.45 + .45 * sel[0].cob, .5, .92) };
  }

  /* ---- comparação: maior sequência em comum por frases e, dentro das mudadas, por palavras ---- */
  function lcs(a, b, ig = (x, y) => x === y) {
    let i = 0, f = 0; while (i < a.length && i < b.length && ig(a[i], b[i])) i++; while (f < a.length - i && f < b.length - i && ig(a[a.length - 1 - f], b[b.length - 1 - f])) f++;
    const A = a.slice(i, a.length - f), B = b.slice(i, b.length - f), o = []; for (let k = 0; k < i; k++) o.push([k, k]); const n = A.length, m = B.length;
    if (n * m > 6e6) { const pos = new Map(); B.forEach((x, j) => { if (!pos.has(x)) pos.set(x, []); pos.get(x).push(j); }); let u = -1; A.forEach((x, k) => { const l = pos.get(x), j = l && l.find(y => y > u && y < u + 400); if (j !== undefined) { o.push([k + i, j + i]); u = j; } }); }
    else if (n && m) { const T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let x = n - 1; x >= 0; x--) for (let y = m - 1; y >= 0; y--) T[x][y] = ig(A[x], B[y]) ? T[x + 1][y + 1] + 1 : Math.max(T[x + 1][y], T[x][y + 1]); let x = 0, y = 0; while (x < n && y < m) if (ig(A[x], B[y])) { o.push([x++ + i, y++ + i]); } else if (T[x + 1][y] >= T[x][y + 1]) x++; else y++; }
    for (let k = f; k > 0; k--) o.push([a.length - k, b.length - k]); return o;
  }
  function compara(t1, t2) {
    const A = frases(t1), B = frases(t2), ch = f => plano(f.t).replace(/[^a-z0-9%$]+/g, ' ').trim(), ka = A.map(ch), kb = B.map(ch), par = lcs(ka, kb), sai = [], entra = [], muda = []; let i = 0, j = 0;
    const trecho = (a2, b2) => { const X = []; for (let k = i; k < a2; k++) X.push(k); const Y = []; for (let k = j; k < b2; k++) Y.push(k); const us = new Set(); for (const x of X) { const wa = ka[x].split(' '); let m = -1, mv = .45; if (X.length * Y.length < 40000) for (const y of Y) if (!us.has(y)) { const wb = new Set(kb[y].split(' ')), c = wa.filter(w => wb.has(w)).length, v = 2 * c / (wa.length + kb[y].split(' ').length); if (v > mv) { mv = v; m = y; } } if (m >= 0) { us.add(m); muda.push([A[x], B[m]]); } else sai.push(A[x]); } for (const y of Y) if (!us.has(y)) entra.push(B[y]); };
    for (const [a, b] of [...par, [A.length, B.length]]) { trecho(a, b); i = a + 1; j = b + 1; }
    const pal = muda.map(([a, b]) => { const wa = a.t.split(/\s+/), wb = b.t.split(/\s+/), lim = w => plano(w).replace(/^[^a-z0-9$]+|[^a-z0-9%]+$/g, ''), p = [...lcs(wa.map(lim), wb.map(lim)), [wa.length, wb.length]], o = []; let x = 0, y = 0; for (const [q, r] of p) { if (q > x || r > y) o.push([wa.slice(x, q).join(' '), wb.slice(y, r).join(' ')]); x = q + 1; y = r + 1; } return { a, b, o }; });
    const wa = new Map(); palavrasDe(t1).forEach(w => wa.set(w, (wa.get(w) || 0) + 1)); let c = 0; const pb = palavrasDe(t2), n1 = palavrasDe(t1).length; for (const w of pb) if (wa.get(w) > 0) { wa.set(w, wa.get(w) - 1); c++; }
    const nu = pal.flatMap(x => x.o.filter(([p, q]) => /\d/.test(p + q)).map(([p, q]) => [p, q, x.b.t])); return { igual: !sai.length && !entra.length && !muda.length, sai, entra, muda: pal, numeros: nu, parecido: n1 + pb.length ? 2 * c / (n1 + pb.length) : 1 };
  }
  function doisTextos(s) {                   // acha os dois textos dentro de um pedido
    let m = /(?:texto|vers[ãa]o|primeir[oa]|frase)?\s*(?:1|um|a|antig[oa]|antes|original)\s*[:=)-]\s*([\s\S]+?)\n?\s*(?:texto|vers[ãa]o|segund[oa]|frase)?\s*\b(?:2|dois|b|nov[oa]|depois)\s*[:=)-]\s*([\s\S]+)/i.exec(s); if (m) return [m[1], m[2]];
    if ((m = s.split(/\n\s*(?:-{3,}|={3,}|\*{3,}|versus|vs\.?|x|com)\s*\n/i)).length === 2) return m; if ((m = [...s.matchAll(/["“]([^"”]{2,})["”]/g)]).length === 2) return [m[0][1], m[1][1]]; if ((m = s.trim().split(/\n\s*\n/)).length === 2) return m; if ((m = s.trim().split('\n')).length === 2) return m; if ((m = s.split(/\s+(?:versus|vs\.?|\|)\s+/i)).length === 2) return m; return null;
  }

  /* ---- mudança de tom: listas de troca por estilo. Só mexe no jeito de dizer; não acrescenta fato. ---- */
  const GENTE = 'vai=vamos;foi=fomos;é=somos;está=estamos;tá=estamos;tem=temos;quer=queremos;pode=podemos;faz=fazemos;fez=fizemos;precisa=precisamos;sabe=sabemos;vê=vemos;viu=vimos;acha=achamos;gosta=gostamos;estava=estávamos;tava=estávamos;era=éramos;tinha=tínhamos;ia=íamos;combinou=combinamos;marcou=marcamos;conseguiu=conseguimos;consegue=conseguimos;comprou=compramos;usa=usamos;fica=ficamos;ficou=ficamos;chega=chegamos;chegou=chegamos;trabalha=trabalhamos;estuda=estudamos;conversa=conversamos;conversou=conversamos;manda=mandamos;mandou=mandamos;deve=devemos;queria=queríamos;podia=podíamos;pensa=pensamos;pensou=pensamos;espera=esperamos;perdeu=perdemos;ganhou=ganhamos;fala=falamos;falou=falamos;resolve=resolvemos;resolveu=resolvemos;saiu=saímos;sai=saímos;entregou=entregamos;entrega=entregamos'.split(';').map(x => x.split('='));
  const TOM = {
    formal: { nome: 'formal', mapa: `tá/ta=está;tô/to=estou;tão legal=tão interessante;tava=estava;tavam=estavam;tamo/tamos=estamos;tive que=precisei;pra/para o senhor=para;pro=para o;pros=para os;pras=para as;pra você=para você;num=em um;numa=em uma;né=não é;aí=então;daí=então;vc/cê/ce=você;vcs/cês=vocês;tb/tbm/tmb=também;pq=porque;q=que;blz=tudo bem;msg=mensagem;hj=hoje;amanha=amanhã;td=tudo;tds=todos;qdo/qnd=quando;qto=quanto;eh=é;n/ñ=não;nao=não;msm=mesmo;obg/brigado/brigada/valeu/vlw=obrigado;oi/oie/opa/e aí/e ai/fala aí=olá;tchau/falou/flw=até breve;bjs/beijos/abração/abraço=atenciosamente;pfv/pfvr/pf=por favor;me manda/manda pra mim/me envia=envie-me, por favor,;me mande=envie-me;me liga=telefone-me;me avisa=avise-me;me fala/me diz=informe-me;me ajuda=ajude-me;me explica=explique-me;dá pra/da pra/dá para=seria possível;tem como/tem jeito de=seria possível;quero/eu quero=gostaria de ter;quero saber=gostaria de saber;queria saber=gostaria de saber;queria pedir=gostaria de solicitar;queria=gostaria de;quero pedir=gostaria de solicitar;quero falar=gostaria de falar;quero fazer=gostaria de fazer;pedir=solicitar;pedi=solicitei;preciso falar=preciso conversar;mandar=enviar;mandei=enviei;mandou=enviou;mande=envie;botar=colocar;bota=coloque;botei=coloquei;arrumar=organizar;legal/bacana/maneiro/irado=muito bom;galera/pessoal=todos;coisa=questão;coisas=questões;um monte de/um montão de/um bocado de=muitos;um monte/um montão/pra caramba=muito;super/mega/hiper=muito;chato=inconveniente;chata=inconveniente;tipo assim/tipo/sei lá/meio que/é que=;cara/mano/véi/velho/meu irmão=;a ver=a ver;só que=porém;mas aí=porém;por causa que/por causa de que=porque;por causa de=em razão de;por causa do=em razão do;por causa da=em razão da;que nem=como;igual a=como;de novo=novamente;na hora=imediatamente;rapidinho/rapidão=rapidamente;agora mesmo=imediatamente;dar uma olhada em=analisar;dar uma olhada no=analisar o;dar uma olhada na=analisar a;dar uma olhada=analisar;dá uma olhada/da uma olhada=analise, por favor,;dar um jeito=encontrar uma solução;dei mole=falhei;foi mal=peço desculpas;desculpa aí/desculpa=peço desculpas;não deu/nao deu=não foi possível;não dá/nao da=não é possível;não vai dar/nao vai dar=não será possível;grana=dinheiro;perrengue=dificuldade;trampo=trabalho;treta=conflito;zoado=em mau estado;ferrou=houve um problema;deu ruim/deu errado=houve um problema;quebrar um galho=ajudar;beleza=tudo bem;ok=de acordo;okay=de acordo;kkk/kkkk/kkkkk/rsrs/rs/haha/hahaha=;tô a fim=tenho interesse;tá bom/ta bom=de acordo;um pouquinho=um pouco;bora=vamos;resolver logo=resolver com brevidade;logo=em breve;gente=todos;comprei um negócio=adquiri um produto;comprei=adquiri;comprar=adquirir;ajudar=auxiliar;perguntar=questionar;prof=professor`, regras: [[/([!?])\1+/g, '$1', 'pontuação repetida'], [/!/g, '.', 'ponto de exclamação'], [/\b(?:k{3,}|(?:ha){2,}|(?:rs){2,})\b/g, '', 'risada'], [/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]+/gu, '', 'emoji'], [/\b(gostaria de)\s+(que|um|uma|o|a|os|as|mais|dois)\b/g, 'gostaria de solicitar $2', 'pedido educado']] },
    descontraido: { nome: 'descontraído', mapa: `prezado senhor/prezada senhora/prezados senhores/prezado/prezada/prezados/caro senhor=oi;atenciosamente/cordialmente/respeitosamente=abraço;venho por meio desta/venho por meio deste/por meio desta/por meio deste=tô passando pra;solicito/solicitamos=queria pedir;solicitar=pedir;gostaria de solicitar=queria pedir;gostaria de=queria;gostaria=queria;informo que/informamos que=só avisando que;comunico que/comunicamos que=olha,;agradeço desde já/desde já agradeço=valeu!;agradeço=valeu;obrigado/obrigada=valeu;está=tá;estão=tão;estou=tô;estava=tava;estamos=tamo;para o=pro;para a=pra;para os=pros;para=pra;não é=né;porém/contudo/todavia/entretanto/no entanto=mas;portanto/dessa forma/desse modo=então;adquirir=comprar;adquiri=comprei;utilizar=usar;utilizo=uso;utilize=use;realizar=fazer;realizou=fez;efetuar=fazer;residir=morar;resido=moro;auxiliar=ajudar;auxílio=ajuda;enviar=mandar;envie=manda;enviei=mandei;necessito=preciso;necessitar=precisar;desejo=quero;compreender=entender;compreendi=entendi;retornar=voltar;aguardo retorno/aguardo seu retorno=me responde quando puder;aguardo=tô esperando;dinheiro=grana;muito bom/excelente=muito massa;interessante=legal;muito=muito;problema=perrengue;festa=rolê;amigos=galera;todos=todo mundo;vamos=bora;o senhor/a senhora/vossa senhoria=você;posteriormente=depois;anteriormente=antes;imediatamente=na hora;novamente=de novo;peço desculpas=foi mal;lamento=foi mal;de acordo=beleza;certamente=com certeza;referente ao/referente à/a respeito de/acerca de=sobre;seria possível=dá pra;em razão de/devido a=por causa de`, regras: [] },
    tecnico: { nome: 'técnico', mapa: `coisa/troço/negócio=elemento;coisas=elementos;usar=utilizar;usa=utiliza;usamos=utilizamos;usei=utilizei;fazer=executar;fiz=executei;fez=executou;faz=executa;jeito=método;problema=falha;problemas=falhas;quebrou=apresentou falha;quebrado=com defeito;estragou=apresentou falha;deu pau=apresentou falha;travou=parou de responder;ver=verificar;vi=verifiquei;olhar=inspecionar;achei/eu achei=identifiquei;achar=identificar;acho que/eu acho que=estima-se que;botar/colocar=inserir;botei/coloquei=inseri;tirar=remover;tirei=removi;mudar=alterar;mudei=alterei;juntar=combinar;juntei=combinei;mostrar=exibir;mostra=exibe;pedaço=segmento;começo=início;começar=iniciar;começou=iniciou;acabar/terminar=concluir;acabou/terminou=foi concluído;aumentar=elevar;testar=validar;testei=validei;ligar na tomada=energizar;ligar=acionar;desligar=desativar;juntou=combinou;melhorar=otimizar;melhorei=otimizei;gastar=consumir;gasta=consome;gastou=consumiu;esquentou=apresentou aumento de temperatura;esquenta=apresenta aumento de temperatura;a internet=a conexão de rede;conserto=reparo;consertar=reparar;consertei=reparei;super/muito/bem legal/incrível/maravilhoso/demais=;tipo/né/cara/mano=;pra=para;tá=está;por causa de=em razão de;aí/daí=em seguida;então=portanto;rapidinho=rapidamente;de novo=novamente`, regras: [[/([!?])\1+/g, '$1', 'pontuação repetida'], [/!/g, '.', 'exclamação']] },
    persuasivo: { nome: 'persuasivo', mapa: `eu acho que/acho que/talvez/meio que/um pouco/quem sabe/na minha opinião/sei lá=;pode ajudar=ajuda;poderia ajudar=ajuda;tenta/tentar=conseguir;custa=sai por;gasto=investimento;gastar=investir;comprar=garantir;compre=garanta;problema=desafio;problemas=desafios;barato=acessível;bom=excelente;boa=excelente;rápido=muito rápido;novo=novo de verdade;nova=nova de verdade;usar=aproveitar;use=aproveite;fazer parte=participar;seria bom=é a hora de;seria legal=vale a pena;gostaria de pedir/queria pedir=peço;queria/gostaria de=quero;não perca=garanta;mas=só que;você pode=você já pode;temos=você encontra aqui;oferecemos=você recebe;nós fazemos=você ganha`, regras: [] },
    claro: { nome: 'mais claro', mapa: `utilizar=usar;utiliza=usa;utilizado=usado;utilização=uso;realizar=fazer;realizado=feito;efetuar=fazer;efetuado=feito;proceder à/proceder a=fazer;no que tange a/no que tange ao/no que concerne a/no tocante a/com relação a/a respeito de/acerca de=sobre;tendo em vista que/haja vista que/uma vez que/visto que/porquanto=porque;com o intuito de/com o objetivo de/com a finalidade de/a fim de=para;caso haja=se houver;outrossim/ademais=também;destarte/dessarte/sendo assim=por isso;todavia/contudo/entretanto/não obstante=mas;conquanto/ainda que=mesmo que;mediante=com;outorgar=dar;supracitado/supramencionado/retromencionado=citado antes;hodiernamente/atualmente=hoje;posteriormente=depois;previamente/anteriormente=antes;aquisição=compra;adquirir=comprar;necessitar=precisar;necessita=precisa;demandar=exigir;implementar=pôr em prática;otimizar=melhorar;viabilizar=tornar possível;corroborar=confirmar;elucidar=explicar;ratificar=confirmar;retificar=corrigir;postergar=adiar;cônjuge=marido ou esposa;genitor=pai;genitora=mãe;residir=morar;óbito=morte;vide=veja;ônus=obrigação;inadimplemento=falta de pagamento;inadimplente=quem não pagou;rescindir=encerrar;rescisão=encerramento;vigência=validade;auferir=receber;pecuniário=em dinheiro;doravante=daqui em diante;facultado=permitido;vedado=proibido;é defeso=é proibido;locatário=inquilino;locador=dono do imóvel;tempestivamente=no prazo;concomitantemente=ao mesmo tempo;mitigar=diminuir;exacerbar=piorar;paradigma=modelo;mister=necessário;imprescindível=indispensável`, regras: [] },
    curto: { nome: 'mais curto', mapa: `basicamente/na verdade/de certa forma/de fato/como todos sabem/vale ressaltar que/é importante ressaltar que/é importante destacar que/cabe ressaltar que/vale lembrar que/é válido lembrar que/é preciso dizer que/gostaria de dizer que/por assim dizer/digamos assim/no meu ponto de vista/na minha opinião/eu acho que/tipo assim/sei lá/meio que/enfim/de um modo geral/de modo geral/em geral/realmente/simplesmente/literalmente/absolutamente/totalmente/extremamente/completamente=;pelo fato de que/devido ao fato de que/em virtude do fato de que/tendo em vista que=porque;com o objetivo de/com o intuito de/com a finalidade de/a fim de/de modo a/de forma a=para;no momento atual/nos dias de hoje/nos dias atuais=hoje;em um futuro próximo=em breve;apesar do fato de que=embora;a grande maioria/a maior parte=a maioria;um grande número de/uma grande quantidade de=muitos;fazer uso de=usar;tomar a decisão de=decidir;realizar a compra de=comprar;fazer a leitura de=ler;ter a capacidade de/ser capaz de=conseguir;no caso de/na eventualidade de=se houver;todos os dias=diariamente;mais uma vez=de novo;além do mais=além disso;a cada dia que passa=cada vez mais;planejamento antecipado=planejamento`, regras: [[/\s{0,3}\([^()\n]{1,200}\)/g, '', 'parênteses'], [/\b(muito|bem|bastante) (muito|bem|bastante) /g, '$1 ', 'reforço repetido']] }
  };
  const achaTom = c => /\b(?:formal|formalmente|profissional|educad[oa]|respeitos[oa]|seri[oa])\b/.test(c) && !/\binformal/.test(c) ? 'formal' : /\b(?:descontraid[oa]|informal|informalmente|casual|leve|amigavel|divertid[oa]|despojad[oa]|jovem)\b/.test(c) ? 'descontraido' : /\b(?:tecnic[oa]|cientific[oa]|precis[oa])\b/.test(c) ? 'tecnico' : /\b(?:persuasiv[oa]|convincente|vendedor|que convenca|de venda)\b/.test(c) ? 'persuasivo' : /\b(?:clar[oa]|simples|facil|didatic[oa]|objetiv[oa])\b/.test(c) ? 'claro' : /\b(?:curt[oa]|enxut[oa]|breve|menor|resumid[oa]|diret[oa])\b/.test(c) ? 'curto' : null;
  function mudaTom(texto, qual) {
    const T = TOM[qual], M = T.m || (T.m = mapa(T.mapa)), L = [], an = (a, b, m) => { if (L.length < 200) L.push([a.trim(), b.trim(), m]); }; let t = String(texto).slice(0, 100000);
    if (qual === 'formal' || qual === 'descontraido') {
      if (qual === 'formal') t = porRegras(t, T.gente || (T.gente = [...GENTE.map(([a, b]) => [new RegExp('(?<![\\p{L}])a gente( também| já| não| só| ainda)? ' + a + '(?![\\p{L}])', 'gu'), m => 'nós' + (m[1] || '') + ' ' + b, 'a gente → nós']), [/\ba gente vamos\b/g, 'nós vamos', 'a gente → nós']]), an);
      else t = porRegras(t, T.nos || (T.nos = GENTE.filter((g, i, A) => A.findIndex(x => x[1] === g[1]) === i).map(([a, b]) => [new RegExp('(?<![\\p{L}])nós ' + b + '(?![\\p{L}])', 'gu'), 'a gente ' + a, 'nós → a gente'])), an);
    }
    t = porMapa(t, M, an, 'palavra'); t = porRegras(t, T.regras, an);
    if (qual === 'formal') { for (const g of giriasNo(t)) if (g.troca && !g.talvez) t = porMapa(t, new Map([[g.visto, g.troca]]), an, 'gíria'); }
    if (qual === 'formal') t = t.replace(/\bOlá,? (todos|equipe)\b/g, 'Olá a $1');
    if (qual === 'claro') { t = t.replace(/[^.!?\n]{130,}[.!?]?/g, s => s.replace(/,\s+(?:e|sendo que|mas|porém|além disso)\s+(?=[^.!?]{45,})/gi, (x, i) => i > 50 ? (an(x.trim(), '.', 'frase longa dividida'), /mas|porém/i.test(x) ? '. Mas ' : '. ') : x).replace(/;\s+/g, () => (an(';', '.', 'frase longa dividida'), '. '))); }
    if (qual === 'curto') { const F = frases(t); if (F.length > 5) { const r = resume(t, { n: Math.ceil(F.length * .5) }); if (r.frases.length < F.length) { L.push([F.length + ' frases', r.frases.length + ' frases', 'ficaram as mais centrais']); t = r.frases.map(f => f.t).join(' '); } } }
    t = arruma(t); if (/[\p{L}\p{N}]$/u.test(t) && t.length > 30 && /[.!?]/.test(texto)) t += '.';
    if (qual === 'persuasivo') { const F = frases(t), k = chaves(F, 1)[0]; if (F.length && !/\?/.test(F[0].t) && k) t = 'Quer saber por que vale a pena falar de ' + k.toLowerCase() + '?\n\n' + t + '\n\nQue tal dar o primeiro passo hoje?'; L.push(['', 'pergunta no começo e convite no fim', 'estrutura']); }
    if (qual === 'descontraido') t = t.replace(/\.$/, '!'); return { texto: t, mudou: L, nome: T.nome, cortado: texto.length > 100000 };
  }

  /* ---- sílabas, legibilidade e contagem ---- */
  function silabas(w) {
    w = w.toLowerCase().normalize('NFC').replace(/[^a-zà-ú-]/g, ''); if (w.includes('-')) return w.split('-').filter(Boolean).flatMap(silabas); if (!w) return [];
    const v = c => c && /[aeiouáàâãéêíóôõúü]/.test(c), U = []; let i = 0;                         // unidades: consoantes juntas (ch, br, qu...) ou núcleo de vogais
    while (i < w.length) { if (!v(w[i])) { const d = w.slice(i, i + 2); if (/^(?:ch|lh|nh|[bcdfgptv][rl]|gu|qu)$/.test(d) && !(d === 'gu' || d === 'qu') && !/^(?:dl|tl(?!e))/.test(d)) { U.push([d, 0]); i += 2; } else if (/^[gq]u$/.test(d) && v(w[i + 2]) && (d === 'qu' || /[eiéêía]/.test(w[i + 2]))) { U.push([d, 0]); i += 2; } else { U.push([w[i], 0]); i++; } }
      else { let n = w[i++]; const c = w[i], p = w[i + 1];
        if (/^ã[oe]$|^õe$/.test(n + c)) { n += c; i++; } else if (/[aeoáàâéêóô]/.test(n) && /[iu]/.test(c || '') && !(c === 'i' && p === 'u') && !(/[lmnrz]/.test(p || '') && (i + 2 >= w.length || !v(w[i + 2])) && p !== undefined && !/^(?:s)$/.test(p)) && p !== 'n' + 'h' && w.slice(i + 1, i + 3) !== 'nh') { n += c; i++; } else if (/[iu]/.test(n) && /[ui]/.test(c || '') && n !== c && i + 1 >= w.length) { n += c; i++; } else if (/[iu]/.test(n) && /[aeo]/.test(c || '') && (i + 1 === w.length || i + 2 === w.length && p === 's') && /[áâéêíóôú]/.test(w.slice(0, i - 1))) { n += c; i++; }
        U.push([n, 1]); } }
    const S = []; let ini = ''; U.forEach(([u, vog], k) => { if (vog) { S.push(ini + u); ini = ''; } else if (!S.length) ini += u; else { const prox = U[k + 1]; if (prox && prox[1]) ini = u; else S[S.length - 1] += u; } }); if (ini && S.length) S[S.length - 1] += ini; return S.length ? S : [w];
  }
  const tonica = w => { const S = silabas(w), n = S.length, a = S.findIndex(s => /[áâéêíóôú]/.test(s)); if (a >= 0) return a; const t = S.findIndex(s => /[ãõ]/.test(s)); if (t >= 0) return t; return n < 2 || !/(?:[aeo]s?|[ae]m|ens)$/.test(w.toLowerCase()) ? n - 1 : n - 2; };
  function mede(t) {
    const W = String(t).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [], F = frases(t), sil = W.slice(0, 30000).reduce((s, w) => s + Math.max(1, /\d/.test(w) ? 2 : silabas(w).length), 0) / Math.max(1, Math.min(W.length, 30000)), asl = W.length / Math.max(1, F.length), fl = limita(248.835 - 1.015 * asl - 84.6 * sil, 0, 100);
    return { palavras: W.length, unicas: new Set(W.map(plano)).size, letras: (String(t).match(/\p{L}/gu) || []).length, car: String(t).length, semEspaco: String(t).replace(/\s/g, '').length, frases: F.length, pars: String(t).split(/\n\s*\n/).filter(x => x.trim()).length, flesch: Math.round(fl), nivel: fl > 75 ? 'muito fácil (até o 5º ano)' : fl > 50 ? 'fácil (6º ao 9º ano)' : fl > 25 ? 'difícil (ensino médio)' : 'muito difícil (faculdade)', asl, sil, longa: F.slice().sort((a, b) => b.n - a.n)[0], leitura: W.length / 200, fala: W.length / 130 };
  }
  const minutos = m => m < 1 ? Math.max(1, Math.round(m * 60)) + ' segundos' : m < 60 ? (x => x + (x === 1 ? ' minuto' : ' minutos'))(Math.round(m)) : Math.floor(m / 60) + ' h ' + Math.round(m % 60) + ' min';

  /* ---- revisão: erros de grafia comuns, acentos que faltam, há/a, mas/mais, mau/mal, porquês, crase, concordância e pontuação ---- */
  const ERROS = mapa(`excessão=exceção;excessao=exceção;exessão/exceçao=exceção;concerteza/conserteza/comcerteza=com certeza;derrepente/derepente=de repente;apartir=a partir;atravez/atraves=através;voçe/voçê/voce=você;voces=vocês;nada haver=nada a ver;tudo haver=tudo a ver;encomodar=incomodar;encomoda=incomoda;seje=seja;sejem=sejam;esteje=esteja;estejem=estejam;menas=menos;perca de tempo=perda de tempo;perca total=perda total;fasso/faso=faço;fassa=faça;fazido=feito;vou vim=vou vir;vai vim=vai vir;pode vim=pode vir;meio dia e meio/meio-dia e meio=meio-dia e meia;iorgute=iogurte;mortandela=mortadela;cabelereiro/cabelelero=cabeleireiro;beneficiente=beneficente;previlégio/previlegio=privilégio;metereologia=meteorologia;asterístico=asterisco;mendingo=mendigo;impecilho=empecilho;reinvidicar=reivindicar;reinvidicação=reivindicação;frustado=frustrado;frustada=frustrada;frustação=frustração;paralizar=paralisar;paralização=paralisação;analizar=analisar;analize=analise;pesquizar=pesquisar;pesquiza=pesquisa;enxer=encher;enxergar=enxergar;encherga=enxerga;enchada=enxada;xuva=chuva;caxorro=cachorro;enxugar=enxugar;chingar=xingar;xegar=chegar;maxucar=machucar;mecher=mexer;mecheu=mexeu;meche=mexe;puchar=puxar;pucha=puxa;faicha=faixa;cicatris=cicatriz;felis=feliz;talves=talvez;trez=três;tres=três;mez=mês;mes=mês;atraz=atrás;atras=atrás;atrazo=atraso;atrazado=atrasado;atrazada=atrasada;quizer=quiser;quizesse=quisesse;quizeram=quiseram;puzer=puser;poz=pôs;fizemo=fizemos;fize=fiz;dexa=deixa;dexar=deixar;pexe=peixe;caxa=caixa;baxo=baixo;trabalio=trabalho;familha=família;familia=família;própio/propio=próprio;própia/propia=própria;poblema/pobrema/probrema=problema;adevogado=advogado;adivogado=advogado;pissicologo=psicólogo;pisicologo=psicólogo;abitar=habitar;oje=hoje;omem=homem;ora do almoço=hora do almoço;umilde=humilde;ontém=ontem;sombrancelha=sobrancelha;largatixa=lagartixa;supertição=superstição;estrupo=estupro;entreterimento=entretenimento;esteriótipo=estereótipo;disperdício/disperdicio=desperdício;disperdiçar=desperdiçar;distoar=destoar;discurssão=discussão;discursão=discussão;disculpa=desculpa;disculpe=desculpe;intenssão=intenção;intensão=intenção;pretenção=pretensão;ansiozo=ansioso;ancioso=ansioso;anciedade=ansiedade;conciência=consciência;conciencia=consciência;consciencia=consciência;nescessário/nescessario/necesario/necessario=necessário;nescessidade=necessidade;excessivo=excessivo;ecesso=excesso;exesso=excesso;exelente=excelente;ecelente=excelente;exemplo=exemplo;ezemplo=exemplo;exite=existe;pasciência/paciencia=paciência;nacer=nascer;naceu=nasceu;creser=crescer;creceu=cresceu;dece=desce;decer=descer;asensor=ascensor;pisina=piscina;adolecente=adolescente;adolecencia=adolescência;disciplina=disciplina;diciplina=disciplina;fascinio=fascínio;acessor=assessor;acessoria=assessoria;ascessar=acessar;acesso=acesso;açúcar=açúcar;assucar/açucar/acucar=açúcar;pessoau=pessoal;auto-escola=autoescola;auto-estima=autoestima;infra-estrutura=infraestrutura;micro-ondas=micro-ondas;microondas=micro-ondas;anti-inflamatório=anti-inflamatório;anti-social=antissocial;ultra-som=ultrassom;idéia=ideia;idéias=ideias;jóia=joia;assembléia=assembleia;platéia=plateia;feiúra=feiura;vôo=voo;enjôo=enjoo;crêem=creem;lêem=leem;vêem=veem;pára=para;pêlo=pelo;lingüiça=linguiça;freqüente=frequente;freqüência=frequência;tranqüilo=tranquilo;conseqüência=consequência;cinqüenta=cinquenta;qüestão=questão;a gente fomos=a gente foi;a gente vamos=a gente vai;a gente somos=a gente é;a gente estamos=a gente está;a gente temos=a gente tem;nós vai=nós vamos;nós foi=nós fomos;nós é=nós somos;nós tá=nós estamos;nós tava=nós estávamos;nós tem=nós temos;nós fez=nós fizemos;nós quer=nós queremos;eles vai=eles vão;elas vai=elas vão;eles foi=eles foram;elas foi=elas foram;eles tem que=eles têm que;elas tem que=elas têm que;eles é=eles são;elas é=elas são;eles fez=eles fizeram;eles tá=eles estão;eles quer=eles querem;eles disse=eles disseram;eles veio=eles vieram;para mim fazer=para eu fazer;pra mim fazer=pra eu fazer;entre eu e você=entre mim e você;entre eu e ele=entre mim e ele;entre eu e ela=entre mim e ela;mais melhor=melhor;mais pior=pior;mais maior=maior;mais menor=menor;há anos atrás=há anos;subir para cima/subir pra cima=subir;descer para baixo/descer pra baixo=descer;entrar para dentro/entrar pra dentro=entrar;sair para fora/sair pra fora=sair;encarar de frente=encarar;elo de ligação=elo;surpresa inesperada=surpresa;acabamento final=acabamento;repetir de novo=repetir;conviver junto=conviver;há muito tempo atrás=há muito tempo;fato real=fato;a nível de=em termos de;á=à;ás vezes=às vezes;as vezes=às vezes;ás=às;á noite=à noite;à partir=a partir;à prazo=a prazo;à pé=a pé;à cavalo=a cavalo;à ele=a ele;à ela=a ela;à eles=a eles;à elas=a elas;à você=a você;à vocês=a vocês;à mim=a mim;à todos=a todos;à todas=a todas;à qualquer=a qualquer;à cada=a cada;à um=a um;à uma pessoa=a uma pessoa;cara à cara=cara a cara;frente à frente=frente a frente;dia à dia=dia a dia;devido a chuva=devido à chuva;graças à deus=graças a Deus;hoje a noite=hoje à noite;hoje a tarde=hoje à tarde;amanhã a noite=amanhã à noite;amanhã a tarde=amanhã à tarde;amanha a tarde=amanhã à tarde;amanha a noite=amanhã à noite;ontem a noite=ontem à noite;ontem a tarde=ontem à tarde;a toa=à toa;as pressas=às pressas;em relação as=em relação às;a respeito a=a respeito de;mau humorado=mal-humorado;mal humorado=mal-humorado;mau educado=mal-educado;mal educado=mal-educado;mau feito=malfeito;mal feito=malfeito;passar mau=passar mal;passou mau=passou mal;passando mau=passando mal;dormi mau=dormi mal;dormiu mau=dormiu mal;falar mau=falar mal;falou mau=falou mal;muito mau feito=muito malfeito;lobo mal=lobo mau;mal humor=mau humor;mal cheiro=mau cheiro;mal hálito=mau hálito;mal gosto=mau gosto;mal exemplo=mau exemplo;mal caráter=mau caráter;mal tempo=mau tempo;mal jeito=mau jeito;mal aluno=mau aluno;mal sinal=mau sinal;mal negócio=mau negócio;mas ou menos=mais ou menos;cada vez mas=cada vez mais;quanto mas=quanto mais;o porque=o porquê;os porques=os porquês;saber porque=saber por que;não sei porque=não sei por que;nao sei porque=não sei por que;explicar porque=explicar por que;entender porque=entender por que;agente vai=a gente vai;agente foi=a gente foi;agente quer=a gente quer;agente pode=a gente pode;agente tem=a gente tem;agente fez=a gente fez;agente precisa=a gente precisa;agente não=a gente não;agente sabe=a gente sabe;agente estava=a gente estava;agente está=a gente está;encima=em cima;embaixo=embaixo;em baixo de=embaixo de;enfrente=em frente;por isso que=por isso;porisso=por isso;denovo=de novo;aver=haver;ta=tá;ate=até;ja=já;so=só;la=lá;nao=não;sao=são;entao=então;tambem=também;alem=além;porem=porém;alguem=alguém;ninguem=ninguém;amanha=amanhã;manha=manhã;mae=mãe;irmao=irmão;irma=irmã;pao=pão;mao=mão;maos=mãos;coracao=coração;aviao=avião;caminhao=caminhão;televisao=televisão;reuniao=reunião;decisao=decisão;opiniao=opinião;regiao=região;uniao=união;agua=água;area=área;ciencias=ciências;ciencia=ciência;historia=história;memoria=memória;vitoria=vitória;materia=matéria;serie=série;especie=espécie;cafe=café;pe=pé;voo=voo;facil=fácil;dificil=difícil;util=útil;rapido=rápido;rapida=rápida;otimo=ótimo;otima=ótima;ultimo=último;ultima=última;unico=único;unica=única;proximo=próximo;proxima=próxima;minimo=mínimo;maximo=máximo;numero=número;numeros=números;codigo=código;medico=médico;musica=música;musicas=músicas;politica=política;logica=lógica;matematica=matemática;fisica=física;quimica=química;grafico=gráfico;gramatica=gramática;pagina=página;paginas=páginas;video=vídeo;videos=vídeos;audio=áudio;oculos=óculos;onibus=ônibus;lapis=lápis;oleo=óleo;orgao=órgão;pais e estados=países e estados;tenis=tênis;ingles=inglês;portugues=português;frances=francês;mandioca=mandioca;domestico=doméstico;telefonico=telefônico;possivel=possível;responsavel=responsável;impossivel=impossível;saude=saúde;juizo=juízo;egoista=egoísta;ruido=ruído;conteudo=conteúdo;conteudos=conteúdos;farmacia=farmácia;policia=polícia;noticias=notícias;colegio=colégio;exercicio=exercício;exercicios=exercícios;inicio=início;edificio=edifício;predio=prédio;remedio=remédio;negocio=negócio;negocios=negócios;relogio=relógio;silencio=silêncio;premio=prêmio;premios=prêmios;genio=gênio;tecnologico=tecnológico;publico alvo=público-alvo;agencia=agência;experiencia=experiência;urgencia=urgência;necessaria=necessária;necessarias=necessárias;obrigatoria=obrigatória;contrario=contrário;secretaria da escola=secretaria da escola;voluntaria=voluntária;temporaria=temporária;diaria=diária;diario=diário;familias=famílias`);
  const SIGLAS_NET = mapa(`vc=você;vcs=vocês;tb/tbm/tmb=também;pq=porque;blz=beleza;qdo/qnd=quando;hj=hoje;msm=mesmo;n=não;ñ=não;oq=o que;dps=depois;td=tudo;mt/mto/mtu=muito;mta=muita;cmg=comigo;ctg=contigo;obg=obrigado;pfv=por favor;vlw=valeu;msg=mensagem;qq=qualquer;aki=aqui;eh=é;naum=não;kd/cadê=cadê;fds=fim de semana;ngm=ninguém;gnt=gente;add=adicionar;bjs=beijos;abs=abraços;p/=para;c/=com`);
  const TEMPO = '(?:dias?|meses|mes|anos?|semanas?|horas?|minutos?|seculos?|decadas?|tempos?)', NUMP = '(?:\\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze|vinte|trinta|muit[oa]s?|algum|alguns|algumas|pouc[oa]s?|vari[oa]s)', FEM = '(?:escola|praia|igreja|farmacia|padaria|feira|festa|cidade|faculdade|universidade|biblioteca|loja|casa da|casa do|rua|academia|aula|reuniao|missa|delegacia|prefeitura|secretaria|diretoria|clinica|piscina|fazenda|lanchonete|rodoviaria|estacao|praca|creche|consulta|viagem)', INF = 'fazer|falar|comer|sair|ir|ver|comprar|estudar|jogar|entregar|dormir|ler|escrever|levar|pegar|usar|trabalhar|resolver|terminar|mandar|chegar|pagar|ajudar|entender|limpar|beber|assinar|enviar|preencher|assistir|responder|decidir|aprender|voltar|abrir';
  const semAc = 'influencia presencia evidencia gerencia licencia referencia vivencia financia distancia substancia potencia sentencia silencia noticia anuncia negocia reverencia diferencia credencia agencia denuncia inicio cacao macao contraria varia'.split(' ');
  const REVISA = [
    [new RegExp('\\ba (?=' + NUMP + ' ' + TEMPO + ' atras\\b)', 'g'), 'há ', 'tempo que já passou: “há”'],
    [new RegExp('\\b(faz|moro aqui|estudo|trabalho|conheco|espero|estou aqui|nao (?:vejo|vou|como|durmo|saio)|parou|comecou|chegou|aconteceu|comprei|viajei|saiu|morreu|mudou|terminou) a (?=' + NUMP + ' ' + TEMPO + '\\b(?! (?:d[aeo]s?|antes)))', 'g'), m => m[1] === 'faz' ? 'faz ' : m[0].slice(0, -2) + 'há ', 'tempo que já passou: “há”'],
    [new RegExp('\\b[Hh]a (' + NUMP + ') (' + TEMPO + ') atras\\b', 'g'), 'há $1 $2', '“há” já indica passado: “atrás” sobra'], [/\bdaqui ha\b/g, 'daqui a', 'tempo futuro: “a”'], [/\bfazem (?=(?:\d+|dois|duas|tres|quatro|cinco|dez|muitos|alguns|varios) (?:anos|dias|meses|semanas|horas))/g, 'faz ', '“faz” não varia quando indica tempo'],
    [/\bhouveram\b/g, 'houve', '“haver” no sentido de existir não varia'], [/\bhaviam (?=(?:muit|pouc|algu|vari|divers|pesso|\d))/g, 'havia ', '“haver” no sentido de existir não varia'], [/\bexiste (?=(?:muit[oa]s|vari[oa]s|divers[oa]s|algu[mn]a?s|pessoas|outros|outras)\b)/g, 'existem ', 'concordância'], [/\bfalta (?=(?:\d+|dois|duas|tres|poucos|poucas|muitos|muitas) )/g, 'faltam ', 'concordância'],
    [/(,\s*|(?:^|[.!?]\s+|\n))mais (?=(?:eu|ele|ela|eles|elas|nao|nos|voce|voces|ninguem|depois|quando|se|a gente|isso|esse|essa|o|a|ja|ainda|agora|infelizmente|foi|era|esta|tudo|acho|acabei|esqueci|tinha|tem)\b)/g, (m, o) => o.slice(0, o.length - 5) + (/M/.test(o.slice(-5)) ? 'Mas ' : 'mas '), 'ideia contrária: “mas”'],
    [/\bmais (?=(?:nao|nunca|ninguem|infelizmente) [a-z]{2,})/g, 'mas ', 'ideia contrária: “mas”'],
    [/\bmas (?=(?:de|do que|que) \d|(?:de|do) (?:um|dois|mil|cem)\b|do que\b|rapido\b|devagar\b|barato\b|caro\b|alto\b|perto\b|longe\b)/g, 'mais ', 'quantidade: “mais”'],
    [/((?:^|[.!?]\s+|\n)(?:(?:mas|e|entao),? )?)porque (?=[^.!?\n]{2,200}\?)/g, (m, o) => o.slice(0, m[1].length) + (/P/.test(o.slice(m[1].length)) ? 'Por que ' : 'por que '), 'pergunta: “por que” separado'], [/\bpor ?que ?\?/g, (m, o) => o[0] === 'P' ? 'Por quê?' : 'por quê?', 'no fim da pergunta: “por quê”'],
    [/([^.!?\n]{4}), por que (?=[^.!?\n]*[.!\n]|[^.!?\n]*$)/g, (m, o) => o.slice(0, 4) + ', porque ', 'explicação: “porque” junto'],
    [new RegExp('\\b(p(?:ara|ra)) mim (' + INF + ')\\b', 'g'), '$1 eu $2', 'antes de verbo: “eu”'], [new RegExp('à (?=(?:' + INF + ')(?![\\p{L}]))', 'gu'), 'a ', 'não há crase antes de verbo'],
    [new RegExp('\\b(vou|vai|vamos|fui|foi|fomos|ir|indo|cheguei|chegou|chegar|chegamos|voltei|voltar|voltou|voltamos|irei|iremos|vao|foram|levei|levar|compareci|comparecer) a (?=' + FEM + '\\b)', 'g'), '$1 à ', 'crase: ir a + a'], [/\b(das \d{1,2}(?:h|:\d\d)?) as (?=\d)/g, '$1 às ', 'crase nas horas'],
    [/\b(e|chego|chegou|chega|comeca|comecou|termina|sai|saiu|acordo|acordei|encontro|marcado para|reuniao|aula|prova|festa|amanha|hoje|sabado|domingo|segunda|terca|quarta|quinta|sexta|feira|volto|ate|almoco|janto|consulta|vem|passo|e so) as (?=(?:\d{1,2}(?:h|:\d\d| horas|\b(?! [a-z]{4,}))|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze) ?(?:h|hora|da|e|em|$|[.,!?;]|\b))/g, '$1 às ', 'crase nas horas'],
    [/\b(meia) (nervosa|cansada|triste|chateada|doente|confusa|perdida|irritada|tonta|preocupada|estranha)\b/g, 'meio $2', '“meio” (um pouco) não varia'],
    [/\b(vou|vai|vamos|vao|quero|quer|preciso|precisa|pode|posso|consigo|consegue|tenho que|tem que|deve|devo|gosta de|gosto de) (compra|fala|faze|come|joga|estuda|trabalha|paga|manda|ajuda|resolve|entrega|dormi|sai|assisti|viaja|liga|leva|pega|termina|usa)\b(?! (?:em mim))/g, (m, o) => (m[2] === 'fala' && /^(?:quer)$/.test(m[1])) ? null : /^(?:pode|quer|vai)$/.test(m[1]) && /^(?:fala|sai|paga)$/.test(m[2]) && 0 ? null : o + 'r', 'verbo no infinitivo: com “r” no fim'],
    [/\b(os|as|uns|umas|meus|minhas|seus|suas|nossos|nossas|esses|essas|estes|estas|dois|duas|tres|quatro|cinco|muitos|muitas|varios|varias|alguns|algumas|todos os|todas as) (menin[oa]|amig[oa]|alun[oa]|professora|carro|casa|livro|dia|ano|prova|trabalho|coisa|pessoa|cachorro|gato|filho|filha|hora|semana|aula|escola|jogo|foto|problema|tarefa|cliente|produto|conta|crianca|mulhere|vez|vezes|pai|irma|irmao|professor|mulher|homem)\b(?!-)/g, (m, o) => { const n = m[2], b = o.slice(0, -n.length), s = o.slice(-n.length); if (n === 'vezes') return null; return b + (n === 'vez' ? 'vezes' : n === 'homem' ? 'homens' : n === 'irmao' ? 'irmãos' : /[aeio]$/.test(n) || n === 'irma' ? s + 's' : s + 'es'); }, 'concordância: plural'],
    [/(?<![\p{L}])([\p{L}]{1,30}cao)\b/gu, (m, o) => semAc.includes(m[1]) ? null : o.slice(0, -3) + 'ção', 'acento'], [/\b([a-z]{1,30}coes)\b/g, (m, o) => o.slice(0, -4) + 'ções', 'acento'], [/\b([a-z]{3,30}[ai])ve(l|is)\b/g, (m, o) => { const k = m[1]; if (/^(?:nive|responsave)$/.test(k) && 0) return null; const c = o.slice(0, k.length - 1) + (k.endsWith('a') ? 'á' : 'í'); return /[áéíóúâêô]/i.test(o) ? null : c + 've' + m[2]; }, 'acento'],
    [/\b([a-z]{2,30})(en|an)cia(s?)\b/g, (m, o) => /[áéíóúâêô]/i.test(o) || semAc.includes(m[0]) || semAc.includes(m[0].replace(/s$/, '')) ? null : o.slice(0, m[1].length) + (m[2] === 'en' ? 'ên' : 'ân') + 'cia' + m[3], 'acento'], [/\b([a-z]{3,30})(ari|ori)(os?)\b/g, (m, o) => /[áéíóúâêô]/i.test(o) ? null : o.slice(0, m[1].length) + (m[2] === 'ari' ? 'ári' : 'óri') + m[3], 'acento'],
    [/\b(que|de|para|com|em|a|o|e|se|um|uma|eu|os|as|do|da|no|na|muito|por|mas|ele|ela|voce|nao) \1\b(?! e\b)/g, (m, o) => m[1] === 'muito' || m[1] === 'se' ? null : o.slice(0, m[1].length), 'palavra repetida'], [/(?<![a-zà-ú])([a-zà-ú]{3,40}) (mas|porém|contudo|todavia|entretanto) (?!também|sim)/g, (m, o) => /^(?:e|só|não)$/.test(m[1]) ? null : o.slice(0, m[1].length) + ', ' + m[2] + ' ', 'vírgula antes de “mas”']
  ];
  const PONTO = [[/([^\s.])\s{1,9}([,.;:!?])(?!\d)/g, '$1$2', 'espaço antes da pontuação'], [/([a-zà-ú]{2}[,;])(?=[a-zà-ú])/g, '$1 ', 'espaço depois da vírgula'], [/([a-zà-ú]{3,}[.!?])(?=[a-zà-ú]{3,}\s)/g, null, ''], [/,{2,}/g, ',', 'vírgula repetida'], [/!{2,}/g, '!', 'exclamação repetida'], [/\?{2,}/g, '?', 'interrogação repetida'], [/(?<!\.)\.\.(?!\.)/g, '.', 'ponto repetido']];
  const PERG = /^(?:o que|que horas|qual|quais|quem|quando|onde|quanto|quantos|quantas|como (?:voce|vai|faz|esta)|por que|sera que|cade|voce (?:pode|quer|sabe))\b/;
  /* palavras conhecidas (as 18 mil do ouvido): só sugere quando a troca é das confusões comuns de letra */
  let LING = null, lingP = null; const carregaLingua = () => lingP || (lingP = (async () => { if (typeof document === 'undefined') return null; const b = await (await fetch('lingua.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true), c = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), v = c.palavras.split(' '), q = 4 + n + (4 - (4 + n) % 4) % 4, u = new Uint8Array(b, q, v.length); return LING = { V: v, freq: new Map(v.map((w, i) => [w, u[i]])), ac: c.acentos }; })().catch(() => { lingP = null; return null; }));
  const CONF = [['ss', 's'], ['s', 'ss'], ['s', 'z'], ['z', 's'], ['c', 'ss'], ['ss', 'c'], ['s', 'c'], ['c', 's'], ['sc', 'c'], ['c', 'sc'], ['x', 'ch'], ['ch', 'x'], ['g', 'j'], ['j', 'g'], ['l', 'u'], ['u', 'l'], ['n', 'm'], ['m', 'n'], ['e', 'i'], ['i', 'e'], ['r', 'rr'], ['rr', 'r'], ['li', 'lh'], ['q', 'g'], ['k', 'c'], ['k', 'qu']];
  function sugere(w) { if (!LING) return null; const p = plano(w), F = LING.freq; if (p.length < 5 || F.has(p) || F.has(p.replace(/s$/, '')) || /^[A-ZÀ-Ú]/.test(w) || /[kwy]/.test(p) && p.length < 6 || !/^[a-z]+$/.test(p)) return null; const C = new Set(['h' + p]); for (const [a, b] of CONF) for (let i = p.indexOf(a); i >= 0; i = p.indexOf(a, i + 1)) C.add(p.slice(0, i) + b + p.slice(i + a.length)); for (let i = 1; i < p.length; i++) { C.add(p.slice(0, i - 1) + p[i] + p[i - 1] + p.slice(i + 1)); if (p[i] === p[i - 1] && !/[rs]/.test(p[i])) C.add(p.slice(0, i) + p.slice(i + 1)); } const b = [...C].filter(x => F.has(x) && F.get(x) < 160).sort((x, y) => F.get(x) - F.get(y))[0]; return b ? LING.ac[b] || b : null; }
  function revisa(texto) {
    const L = [], vi = new Set(), an = (a, b, m) => { a = a.trim(); b = b.trim(); const k = a + '>' + b; if (a !== b && !vi.has(k) && L.length < 300) { vi.add(k); L.push([a, b, m]); } }, conf = []; let t = String(texto).slice(0, 100000);
    t = t.replace(/([a-zà-ú]{2})\s{0,5}([.!?])(?=[A-ZÀ-Ú][a-zà-ú])/g, (x, a, b) => { an(x.slice(a.length) || b, b + ' ', 'espaço depois do ponto'); return a + b + ' '; }).replace(/(\S)\s{1,9},(?=\S)/g, (x, a) => { an(' ,', ', ', 'espaço depois da vírgula, não antes'); return a + ', '; });
    t = porRegras(t, PONTO.filter(r => r[1] !== null), an); t = porMapa(t, SIGLAS_NET, an, 'abreviação de internet'); t = porMapa(t, ERROS, an, 'grafia ou uso'); t = porRegras(t, REVISA, an);
    t = t.replace(/(^|[.!?]\s+|\n[ \t]*)([a-zà-ú])(?=[\p{L}\s])/gu, (x, a, b) => { an(b, b.toUpperCase(), 'maiúscula no começo da frase'); return a + b.toUpperCase(); }).replace(/[ \t]{2,}/g, () => { an('  ', ' ', ''); return ' '; });
    t = t.split('\n').map(l => { const s = l.trimEnd(), u = s.split(/(?<=[.!?])\s/).pop() || ''; if (u.split(/\s+/).length < 4 || /[.!?…:;,"”')\]]$/.test(s) || /^\s*(?:[-*•#|]|\d+[.)])/.test(l)) return l; const f = PERG.test(plano(u)) ? '?' : '.'; an('(fim da frase)', f, f === '?' ? 'faltava o ponto de interrogação' : 'faltava o ponto final'); return s + f; }).join('\n');
    const pi = unico(t.match(/[\p{L}]+/gu) || []); if (LING) for (const w of pi.slice(0, 8000)) { const s = sugere(w); if (s && conf.length < 12) conf.push('“' + w + '”: seria “' + s + '”?'); }
    const cont = new Map(), W = palavrasDe(t); W.slice(0, 400).forEach(w => { if (w.length > 4 && !PARA.has(w)) cont.set(w, (cont.get(w) || 0) + 1); }); if (W.length < 400) for (const [w, c] of cont) if (c >= 4 || c >= 3 && W.length < 60) { const s = sinonimos(w); conf.push('“' + w + '” aparece ' + c + ' vezes' + (s ? '. Para variar: ' + s.s.slice(0, 3).join(', ') : '')); }
    for (const f of frases(t)) if (f.n > 45) { conf.push('Frase com ' + f.n + ' palavras, dá para dividir: ' + cita(f.t, 70)); if (conf.length > 14) break; } if ((t.match(/\(/g) || []).length !== (t.match(/\)/g) || []).length) conf.push('Tem parêntese aberto sem fechar (ou o contrário).'); if ((t.match(/"/g) || []).length % 2) conf.push('Tem aspas abertas sem fechar.');
    return { texto: t, erros: L.filter(x => x[2]), confira: conf, cortado: texto.length > 100000 };
  }

  /* ---- modelos de texto: tira do pedido o que der e pergunta só o que faltar ---- */
  const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '), hojeExt = () => { const d = new Date(); return d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); };
  const ponto = s => { s = String(s || '').trim(); return !s ? s : /[.!?…\]]$/.test(s) ? s : s + '.'; }, minu = s => s && !/^[A-ZÀ-Ú]{2}/.test(s) && !/^\p{Lu}\p{Ll}+ \p{Lu}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s, lin = s => String(s || '').split(/\s*(?:;|\n|,(?!\d)| e (?=[^,;]*$))\s*/).map(x => x.trim()).filter(Boolean);
  const verboDe = s => /^(?:[a-zà-ú]+(?:ar|er|ir|or|ôr))\b/.test(s || ''), Q = { nome: 'Qual nome vai na assinatura?', para: 'Para quem é?', motivo: 'Qual é o motivo ou o assunto?' };
  /* c = campos; os que faltam viram [entre colchetes] */
  const MOD = {
    professor: { nome: 'e-mail ao professor', re: /\b(?:e-?mail|mensagem|carta|recado)\b.*\b(?:prof|professor|professora|coordenador|coordenadora|diretor|diretora)\b/, campos: { para: 'Qual é o nome do professor ou da professora?', motivo: 'O que você quer pedir ou avisar?', nome: 'Qual é o seu nome e a sua turma?' },
      faz: c => `Assunto: ${maiu(corta(c.motivo.replace(/^(?:pedir|avisar que|avisar) /, ''), 60))}\n\n${c.fem ? 'Prezada professora' : c.masc ? 'Prezado professor' : 'Prezado(a) professor(a)'} ${c.para},\n\nEspero que esteja bem. Escrevo para ${verboDe(c.motivo) ? minu(c.motivo).replace(/[.]$/, '') : 'tratar do seguinte assunto: ' + minu(c.motivo).replace(/[.]$/, '')}.\n\nEntendo se houver alguma regra da disciplina sobre isso e fico à disposição para explicar melhor ou combinar outra forma.\n\nObrigado(a) pela atenção.\n\nAtenciosamente,\n${c.nome}` },
    desculpas: { nome: 'pedido de desculpas', re: /\b(?:desculpas?|me desculpando|perdao)\b/, campos: { para: 'Para quem é o pedido de desculpas?', motivo: 'O que aconteceu?', nome: Q.nome },
      faz: c => `${maiu(c.para)},\n\nQuero pedir desculpas ${/^(?:por|pelo|pela)\b/.test(c.motivo) ? minu(c.motivo).replace(/\.$/, '') : /^(?:eu |não |esqueci|perdi|quebrei|falei|faltei|cheguei|menti|deixei|gritei|briguei|atrasei)/i.test(c.motivo) ? 'porque ' + minu(c.motivo).replace(/\.$/, '') : 'por ' + minu(c.motivo).replace(/\.$/, '')}. Foi um erro meu, e não vou colocar a culpa em mais ninguém.\n\nSei que isso pode ter magoado ou atrapalhado você, e sinto muito. ${c.proposta ? 'Para consertar, ' + minu(ponto(c.proposta)) : 'Quero consertar o que for possível, e vou tomar cuidado para não repetir.'}\n\nSe você quiser conversar, estou aqui. Não precisa responder agora.\n\n${c.nome}` },
    reclamacao: { nome: 'reclamação', re: /\b(?:reclamacao|reclamando|reclamar|queixa)\b/, campos: { para: 'Qual é a empresa ou o órgão?', motivo: 'Qual é o problema (produto, o que aconteceu, quando)?', pedido: 'O que você quer: troca, conserto, dinheiro de volta?', nome: Q.nome },
      faz: c => `Assunto: Reclamação e pedido de solução\n\nÀ ${c.para},\n\nRegistro uma reclamação sobre o seguinte problema: ${minu(ponto(c.motivo))}\n\nNº do pedido ou protocolo: ${c.protocolo || '[número]'}\nData da compra ou do serviço: ${c.quando || '[data]'}\n\nPeço ${minu(c.pedido).replace(/^(?:quero|eu quero|peço)\s+/i, '').replace(/\.$/, '')}, com resposta por escrito em até ${c.prazo || '5 dias úteis'}. Anexos: [nota fiscal, fotos ou conversas que você tiver].\n\nSe não houver solução, vou registrar o caso no Procon e na plataforma consumidor.gov.br, com base no Código de Defesa do Consumidor (Lei nº 8.078/1990).\n\nAtenciosamente,\n${c.nome}\n[telefone ou e-mail]\n${hojeExt()}` },
    apresentacao: { nome: 'carta de apresentação', re: /\bcarta (?:de|da) (?:apresentacao|motivacao)\b|\be-?mail\b.*\b(?:vaga|estagio|emprego)\b/, campos: { vaga: 'Para qual vaga?', para: 'Qual é a empresa?', pontos: 'Quais são suas experiências ou pontos fortes para essa vaga?', nome: Q.nome },
      faz: c => `Assunto: Candidatura à vaga de ${c.vaga}\n\nPrezada equipe da ${c.para},\n\nMeu nome é ${c.nome} e quero me candidatar à vaga de ${c.vaga}.\n\nO que posso oferecer:\n${lin(c.pontos).map(x => '- ' + maiu(x).replace(/\.$/, '')).join('\n')}\n\nTenho interesse em aprender e em contribuir com o trabalho de vocês. Envio meu currículo junto com esta mensagem e fico à disposição para uma conversa.\n\nObrigado(a) pela atenção.\n\nAtenciosamente,\n${c.nome}\n[telefone] | [e-mail]` },
    convite: { nome: 'convite', re: /\bconvite\b|\bconvidando\b/, campos: { evento: 'Qual é o evento?', quando: 'Que dia e que horas?', onde: 'Onde vai ser?', nome: 'Quem está convidando?' },
      faz: c => `Você está convidado(a)!\n\n${maiu(c.evento).replace(/\.$/, '')}\n\nQuando: ${c.quando}\nOnde: ${c.onde}\n\nSua presença vai deixar esse momento ainda melhor. Por favor, confirme se vem${c.confirma ? ' até ' + c.confirma : ''}.\n\nCom carinho,\n${c.nome}` },
    curriculo: { nome: 'currículo simples', re: /\b(?:curriculo|curriculum|cv)\b/, campos: { nome: 'Qual é o seu nome completo?', contato: 'Quais são o telefone, o e-mail e a cidade?', objetivo: 'Qual é o objetivo (vaga ou área)?', formacao: 'Qual é a sua formação (curso, escola, ano)?', experiencia: 'Quais experiências você tem? Vale projeto da escola e trabalho voluntário.', habilidades: 'Quais são suas habilidades e cursos?' },
      faz: c => `# ${c.nome}\n${c.contato}\n\n**Objetivo**\n${maiu(ponto(c.objetivo))}\n\n**Formação**\n${lin(c.formacao).length > 3 ? lin(c.formacao).map(x => '- ' + maiu(x)).join('\n') : '- ' + maiu(c.formacao)}\n\n**Experiência**\n${/^(?:n[ãa]o tenho|nenhuma|sem experi)/i.test(c.experiencia) ? '- Em busca da primeira oportunidade' : c.experiencia.split(/\s*[;\n]\s*/).map(x => '- ' + maiu(x)).join('\n')}\n\n**Habilidades e cursos**\n${lin(c.habilidades).map(x => '- ' + maiu(x)).join('\n')}\n\nNão coloque CPF, RG nem endereço completo: a empresa pede depois, se precisar.` },
    requerimento: { nome: 'requerimento', re: /\brequerimento\b/, campos: { para: 'Para qual órgão, escola ou responsável?', pedido: 'O que você está requerendo?', motivo: 'Qual é a justificativa?', nome: 'Qual é o seu nome completo e documento ou matrícula?' },
      faz: c => `REQUERIMENTO\n\nÀ ${c.para}\n\n${c.nome}, vem requerer ${minu(c.pedido).replace(/\.$/, '')}, pelo seguinte motivo: ${minu(ponto(c.motivo))}\n\nDocumentos anexos: [liste aqui ou escreva “nenhum”]\n\nNestes termos, pede deferimento.\n\n[cidade], ${hojeExt()}.\n\n_______________________________\n${c.nome.split(/,| - /)[0]}` },
    bilhete: { nome: 'bilhete', re: /\b(?:bilhete|bilhetinho)\b/, campos: { para: Q.para, motivo: 'Qual é o recado?', nome: 'Quem assina?' }, faz: c => `${maiu(c.para)},\n\n${maiu(ponto(c.motivo))}\n\n${/\b(?:mãe|pai|vó|vô|amor)\b/i.test(c.para) ? 'Beijo' : 'Abraço'},\n${c.nome}` },
    legenda: { nome: 'legenda', re: /\blegendas?\b(?!.*\b(?:video|filme|audio|srt)\b)/, campos: { motivo: 'O que aparece na foto ou no post?' },
      faz: c => { const a = c.motivo.replace(/^(?:uma |a |o |um |minha |meu )?(?:foto|post|imagem)\s*(?:de|do|da|com|em|no|na)?\s*/i, '').replace(/\.$/, '') || c.motivo, h = unico(fortes(a)).slice(0, 4).map(w => '#' + w); return `1. ${maiu(a)}, e o resto do mundo pode esperar um pouco.\n\n2. Guardei este momento: ${minu(a)}. Qual foi o melhor momento do seu dia?\n\n3. ${maiu(a)}. Simples assim.\n\n${h.join(' ')}`; } },
    roteiro: { nome: 'roteiro de vídeo curto', re: /\broteiro\b(?!.*\b(?:viagem|passeio|turistic|estudos?)\b)|\bscript (?:de|para|pra) (?:video|reels?|tiktok|shorts?)\b/, campos: { motivo: 'Qual é o tema do vídeo?', fatos: 'Quais são as 2 ou 3 informações que não podem faltar?' },
      faz: c => { const f = c.fatos.split(/\s*(?:;|\n|,(?!\d)|\. )\s*/).filter(Boolean).slice(0, 4), s = limita(+(/(\d+)\s*(?:s|seg|segundos)\b/.exec(c.pedidoTodo || '') || [0, 0])[1] || (+(/(\d+)\s*min/.exec(c.pedidoTodo || '') || [0, 0])[1] || .5) * 60, 15, 180), g = Math.round(Math.min(4, s * .1)), fim = Math.round(s * .15), p = (s - g - fim) / f.length, T = [['0-' + g + ' s', 'Rosto ou objeto em close, já em movimento', 'Já parou para pensar em ' + minu(c.motivo).replace(/[.?]$/, '') + '?', maiu(c.motivo)]]; f.forEach((x, i) => T.push([Math.round(g + i * p) + '-' + Math.round(g + (i + 1) * p) + ' s', ['Mostre de perto', 'Mude o ângulo ou o lugar', 'Compare antes e depois', 'Mostre o resultado'][i], maiu(ponto(x)), corta(x, 28)])); T.push([(s - fim) + '-' + s + ' s', 'Volte ao rosto ou ao resultado final', 'E você, já conhecia? Conta aqui nos comentários.', 'Comente!']); return `Roteiro: ${maiu(c.motivo)} (${s} segundos)\n\n${tabela(['Tempo', 'Imagem', 'Fala', 'Texto na tela'], T)}\n\nO gancho da primeira fala é só um modelo: troque pelo fato mais forte que você tiver.`; } },
    discurso: { nome: 'discurso', re: /\bdiscurso\b/, campos: { evento: 'Qual é a ocasião (formatura, casamento, aniversário)?', para: 'Para quem ou sobre quem é?', motivo: 'Qual lembrança ou mensagem não pode faltar?', nome: 'Quem vai falar?' },
      faz: c => `Boa noite a todos.\n\nMeu nome é ${c.nome}, e é uma alegria falar neste momento: ${minu(c.evento).replace(/\.$/, '')}.\n\nHoje quero falar de ${c.para}. ${maiu(ponto(c.motivo))}\n\n[pausa]\n\nMomentos assim não acontecem sozinhos. Eles são feitos de gente que apoia, que insiste e que aparece quando é preciso. Por isso, meu primeiro agradecimento é para quem está aqui.\n\nO que eu desejo é simples: que a gente se lembre deste dia quando as coisas ficarem difíceis, e que ele nos dê força.\n\nObrigado(a).\n\n(cerca de 1 minuto. Fale devagar e olhe para as pessoas nas pausas.)` },
    agradecimento: { nome: 'agradecimento', re: /\b(?:agradecimento|agradecendo)\b/, campos: { para: Q.para, motivo: 'Pelo que você quer agradecer?', nome: Q.nome }, faz: c => `${maiu(c.para)},\n\nObrigado(a) ${/^(?:por|pelo|pela)\b/i.test(c.motivo) ? minu(c.motivo).replace(/\.$/, '') : 'por ' + minu(c.motivo).replace(/\.$/, '')}. Fez diferença para mim, e eu não queria deixar passar sem dizer.\n\nPode contar comigo quando precisar.\n\nCom carinho,\n${c.nome}` },
    demissao: { nome: 'carta de demissão', re: /\bcarta de (?:demissao|desligamento)\b|\bpedido de demissao\b/, campos: { para: 'Qual é a empresa?', cargo: 'Qual é o seu cargo?', nome: 'Qual é o seu nome completo?' }, faz: c => `À ${c.para}\n\nEu, ${c.nome}, comunico meu pedido de demissão do cargo de ${c.cargo}, a partir desta data.\n\n[Escolha: “Cumprirei o aviso-prévio de 30 dias.” ou “Solicito a dispensa do cumprimento do aviso-prévio.”]\n\nAgradeço a oportunidade e a confiança durante este período.\n\n[cidade], ${hojeExt()}.\n\n_______________________________\n${c.nome}\n\nCiente da empresa: ______________________  Data: ___/___/______` },
    parabens: { nome: 'mensagem de aniversário', re: /\b(?:mensagem|texto|cartao|carta)\b.*\b(?:aniversario|parabens)\b/, campos: { para: 'Quem faz aniversário?', motivo: 'Uma qualidade ou lembrança dessa pessoa?', nome: Q.nome }, faz: c => `${maiu(c.para)}, feliz aniversário!\n\nHoje o dia é seu, e eu queria lembrar de uma coisa: ${minu(ponto(c.motivo))}\n\nQue este novo ano traga saúde, motivos para rir e gente boa por perto.\n\nUm abraço,\n${c.nome}` },
    email: { nome: 'e-mail', re: /\be-?mail\b(?!.*\b(?:meu|seu) e-?mail\b)|\bcarta\b(?! (?:na manga|branca|de baralho))|\bmensagem (?:formal|para|pra|pro|ao)\b/, campos: { para: Q.para, motivo: 'O que você quer dizer ou pedir?', nome: Q.nome }, faz: c => `Assunto: ${maiu(corta(c.motivo.replace(/^(?:pedir|avisar que|avisar) /, ''), 60))}\n\nOlá, ${c.para},\n\nEspero que esteja tudo bem. ${verboDe(c.motivo) ? 'Escrevo para ' + minu(c.motivo).replace(/\.$/, '') + '.' : maiu(ponto(c.motivo))}\n\nFico à disposição para qualquer dúvida e aguardo seu retorno.\n\nAtenciosamente,\n${c.nome}` },
  };
  const FAZER = /^(?:(?:escrev[ae]|escrever|faz|faca|fazer|cri[ae]|criar|mont[ae]|montar|redij[ae]|redigir|redige|ger[ae]|gerar|elabor[ae]|prepar[ae]|bol[ae]|me da|me de|quero|preciso de|preciso escrever|preciso fazer|preciso|me ajud[ae] (?:a |com )?(?:escrever|fazer|montar|criar)?|ajuda (?:a|com)|modelo de|exemplo de|um modelo de|tem (?:um )?modelo de|como (?:escrever|fazer|faco|escrevo))\b ?(?:(?:pra|para) mim )?)/;
  function pegaCampos(id, s) {              // s: pedido original
    const c = { pedidoTodo: s }, p = plano(s), cam = MOD[id].campos, FIM = "(?= (?:pedindo|solicitando|dizendo|avisando|falando|explicando|agradecendo|reclamando|sobre|porque|por(?!\\p{L})|pel[oa]|para|pra|que|com|no dia|na|no|em|assinad|e (?:diz|avis|ped))(?![\\p{L}])|[,.;:\\n]|$)"; let m;
    const pega = (re, k) => { const x = new RegExp(re, re.includes('p{Lu}') ? 'u' : 'iu').exec(s); if (x && x[1] && x[1].trim().length > 1) c[k] = x[1].trim().replace(/[.;,]+$/, ''); };
    if ('nome' in cam) pega('(?:meu nome é|me chamo|assinad[oa] (?:por|como)|assina(?:tura)?:? (?:como )?|assino como) ([\\p{L} .]+?)(?=[,.;\\n]| (?:e|para|pra) |$)', 'nome');
    if ('para' in cam) {
      if (id === 'professor') { pega('(?:profª?|professora?|coordenadora?|diretora?)\\.? (?!pedindo|avisando|dizendo|de |da |do |sobre|para|porque|explicando|falando)(\\p{L}+(?: \\p{Lu}\\p{L}+)?)', 'para'); if (/\b(?:professora|diretora|coordenadora)\b/.test(p)) c.fem = true; else if (/\bprofessor (?!ou\b)/.test(p)) c.masc = true; }
      else if (id === 'reclamacao' || id === 'demissao') pega('(?:para|pra|na|à|contra|da) (?:a |o )?(?:loja |empresa |operadora |companhia )?(\\p{Lu}[\\p{L}\\p{N}&.]*(?: \\p{Lu}[\\p{L}\\p{N}&.]*)*)', 'para');
      else if (id === 'discurso') pega('(?:para|pra|sobre|d[oae]s?) (?:o |a )?((?:meu|minha|nossa|nosso)s? [\\p{L} ]+?)' + FIM, 'para');
      else if (id === 'apresentacao') pega('(?:na|no|da|à|para a|pra) (?:empresa |loja )?(\\p{Lu}[\\p{L}\\p{N}&.]*(?: \\p{Lu}[\\p{L}\\p{N}&.]*)*)', 'para');
      else { pega('(?:^|\\s)(?:para|pra|pro|ao|aos|à|às) (?!mim\\b|pedir|avisar|dizer|falar|agradecer|solicitar|reclamar|explicar)((?:(?:o|a|os|as|meu|minha|meus|minhas|nossa|nosso|seu|sua) )?(?:\\p{L}+)(?: (?:d[aeo]s? )?\\p{L}+){0,3}?)' + FIM, 'para'); if (c.para) c.para = c.para.replace(/^(?:o|a|os|as) (?=\p{Ll})/u, ''); }
    }
    if ('motivo' in cam) { pega('(?:^|\\s)(?:pedindo|solicitando|para pedir|pra pedir|para solicitar) (?!desculpa|demiss)([\\s\\S]+)$', 'motivo'); if (c.motivo && !/desculp/.test(c.motivo)) c.motivo = 'pedir ' + c.motivo; else pega('(?:^|\\s)(?:avisando|para avisar|pra avisar|dizendo|para dizer|pra dizer|explicando|falando|informando|contando|lembrando) (?:que |de |para )?([\\s\\S]+)$', 'motivo'); if (c.motivo && !verboDe(c.motivo) && /\b(?:avisando|avisar|informando)\b/.test(p) && id !== 'bilhete') c.motivo = 'avisar que ' + c.motivo; if (!c.motivo) pega(id === 'legenda' ? 'legenda (?:para|pra|de|com|sobre) ([\\s\\S]+)$' : '(?:^|\\s)(?:sobre|por ter|por|pelo|pela|porque|agradecendo|a respeito de|reclamando (?:de|do|da|que)|tema:?) ([\\s\\S]+)$', 'motivo'); if (c.motivo && (id === 'desculpas' || id === 'agradecimento')) { const x = /(?:^|\s)(por ter|por|pelo|pela|porque) /i.exec(s); if (x && !/porque/i.test(x[1])) c.motivo = x[1].toLowerCase() + ' ' + c.motivo; } }
    if (c.motivo) c.motivo = c.motivo.replace(/[,.;]?\s+(?:e )?(?:meu nome é|me chamo|assinad[oa] (?:por|como)|assina (?:como )?)\s.*$/i, '').replace(id === 'reclamacao' ? /[,.;]\s*(?:e )?(?:eu )?quero\s.*$/i : /$^/, '');
    if (id === 'convite') { pega('convite (?:para|pra|de|do|da) (?:o |a |minha |meu )?([\\s\\S]+?)(?= (?:no dia|dia \\d|n[oa] (?:sábado|domingo|sexta|segunda|terça|quarta|quinta|próxim)|amanhã|às \\d|em casa|na casa|no \\p{Lu})|[,.;\\n]|$)', 'evento'); if (c.evento && /\b(?:festa|aniversario|casamento|formatura|cha|churrasco)\b/.test(plano(c.evento)) === false && c.evento.split(' ').length < 2 && !/\p{L}{4}/u.test(c.evento)) delete c.evento; const q = PRAZO.exec(p); if (q) { c.quando = s.slice(q.index, q.index + q[0].length).replace(/^(?:no|na) /, ''); const h = /\b[aà]s \d{1,2}(?:h\d{0,2}|:\d{2}| horas)?/.exec(s.toLowerCase()); if (h && !c.quando.includes(h[0])) c.quando += ', ' + h[0]; } pega('(?:^|\\s)((?:em|na) casa(?: d[aeo] \\p{L}+)?|n[oa] (?!sábado|domingo|sexta|segunda|terça|quarta|quinta|dia|próxim)(?:\\p{L}+ ){0,3}\\p{L}+)(?=[,.;\\n]| às| no dia| dia|$)', 'onde'); if (c.onde) c.onde = c.onde.replace(/^(?:no|na) /, ''); }
    if (id === 'apresentacao') pega('(?:vaga|estágio|emprego|trabalho) (?:de|como|em|para) ([\\p{L} ]+?)(?= (?:na|no|da|em|para)(?![\\p{L}])|[,.;\\n]|$)', 'vaga'); if (id === 'requerimento') pega('requerimento (?:de|para|pedindo|solicitando) ([\\s\\S]+?)(?= (?:porque|pois|à|para a)(?![\\p{L}])|[.;\\n]|$)', 'pedido'); if (id === 'discurso') pega('discurso (?:de|para|pra|da|do|na|no) (?:o |a |minha |meu )?([\\p{L} ]+?)(?=[,.;\\n]|$)', 'evento');
    if (id === 'roteiro') { pega('(?:sobre|tema:?|falando de|explicando) ([\\s\\S]+?)(?= (?:de|com) \\d+ (?:s|min)|[.;\\n]|$)', 'motivo'); if (c.motivo) c.motivo = c.motivo.replace(/ (?:de|com) \d+ (?:s|min).*$/, ''); } if (id === 'reclamacao') { m = /\b(troca|conserto|reembolso|dinheiro de volta|devolu[çc][ãa]o)\b/i.exec(s); if (m && /quero|peço|pedindo|exig/i.test(s)) c.pedido = 'o ' + m[1].toLowerCase(); if (c.pedido) c.pedido = c.pedido.replace(/^o (troca|devolu)/, 'a $1'); if (c.motivo) c.motivo = c.motivo.replace(/^pedir /, ''); }
    return c;
  }
  const CURTO = { nome: '[seu nome]', para: '[destinatário]' }; const completa = (id, c) => { const o = { ...c }; for (const k in MOD[id].campos) if (!o[k]) o[k] = CURTO[k] || '[' + ({ motivo: 'assunto', pontos: 'pontos fortes', formacao: 'formação', experiencia: 'experiência', quando: 'data e hora', onde: 'local', fatos: 'informação 1]; [informação 2' }[k] || k) + ']'; return o; };

  /* ---- análise crítica: sinais de falácia, exagero, número sem fonte e contradição. Aponta o que checar; não decide quem tem razão. ---- */
  const FALA = [
    ['Generalização', /\b(?:todo mundo|todos os \w+|todas as \w+|ninguem|nenhum[a]? \w+|sempre|nunca|jamais|toda vez|qualquer um|(?:os|as) \w+ (?:sao|e) tudo|todo \w+ (?:e|faz|quer|sabe|mente|rouba|gosta))\b/, 'Vale mesmo para todos os casos? Uma exceção já derruba a frase.'],
    ['Apelo à maioria', /\b(?:todo mundo (?:sabe|faz|usa|concorda|diz|acha)|a maioria (?:acha|sabe|concorda|faz|usa)|milhoes de pessoas (?:usam|fazem|acreditam)|se todos fazem|ninguem discorda)\b/, 'Muita gente acreditar não prova que é verdade.'],
    ['Autoridade sem nome', /\b(?:especialistas|cientistas|medicos|estudos|pesquisas|pesquisadores|estudiosos)(?: \w+)? (?:dizem|afirmam|comprovam|comprovaram|provam|mostram|recomendam|garantem|apontam)\b|\be (?:cientificamente )?comprovado\b/, 'Quem disse, onde e quando? Peça o nome do estudo.'],
    ['Ataque à pessoa', /\b(?:quem e voce (?:para|pra)|voce (?:e|nao passa de) (?:um |uma )?(?:burr[oa]|idiota|ignorante|ridicul[oa]|crianca|hipocrita)|so podia ser|vindo de (?:voce|quem)|voce nem \w+(?: \w+)? (?:para|pra) (?:falar|opinar)|coisa de (?:burro|gente))\b/, 'Critica quem fala, e não o argumento.'],
    ['Falsa escolha', /\bou (?:voce )?[^.,;!?]{2,60},? ou [^.;!?]{2,60}|\b(?:so (?:existem|ha|tem) (?:duas|dois)|ou (?:esta|e) (?:comigo|a favor)|quem nao (?:esta|e) (?:comigo|a favor)|nao (?:ha|tem|existe) (?:outra (?:saida|opcao|escolha)|alternativa))\b/, 'São mesmo as únicas opções? Procure uma terceira.'],
    ['Bola de neve', /\b(?:daqui a pouco|logo logo|dai para|dai pra|o proximo passo (?:e|sera)|vai acabar (?:em|com|virando)|se (?:deixar|permitir|abrir|liberar)[^.!?]{3,80}(?:vai|vao|logo|depois))\b/, 'Cada passo precisa de prova. Um não leva ao outro sozinho.'],
    ['Apelo à tradição', /\b(?:sempre foi assim|desde sempre|sempre fizemos assim|no meu tempo|a tradicao|nossos (?:pais|avos) (?:faziam|sempre))\b/, 'Ser antigo não prova que é o melhor.'],
    ['Apelo ao natural', /\b(?:e natural,? (?:entao|logo|por isso|portanto)|por ser natural|100% natural|sem quimica|e natural e (?:por isso )?(?:nao|seguro))\b/, 'Natural não quer dizer seguro, nem eficaz.'],
    ['Exemplo único', /\b(?:conheco (?:um|uma|gente|alguem)|(?:meu|minha) (?:primo|prima|tio|tia|vizinho|vizinha|amigo|amiga|avo) (?:usou|tomou|fez|conseguiu|ficou|teve|melhorou|fuma|fumou)|aconteceu comigo,? (?:entao|logo)|funcionou (?:comigo|para mim|pra mim))\b/, 'Um caso não mostra o que acontece em geral.'],
    ['Causa duvidosa', /\b(?:desde que[^.!?]{3,80}(?:aumentou|piorou|melhorou|caiu|comecou)|(?:foi so|bastou)[^.!?]{3,60}(?:que|para|e)|logo depois (?:de|que)[^.!?]{3,60},? (?:entao|logo|por isso|a culpa))\b/, 'Acontecer depois não quer dizer que foi causado. Que outra causa existe?'],
    ['Inversão da prova', /\b(?:prove que (?:nao|estou errado)|ninguem (?:provou|conseguiu provar) que (?:nao|e falso)|voce nao pode provar)\b/, 'Quem afirma é que precisa mostrar a prova.'],
    ['Círculo', /\b(?:porque sim|porque e verdade|e verdade porque|e (?:bom|certo|errado|ruim) porque e (?:bom|certo|errado|ruim))\b/, 'A razão repete a conclusão com outras palavras.'],
    ['“Você também”', /\b(?:mas voce tambem|e voce que|voce faz (?:o mesmo|igual)|olha quem fala)\b/, 'O erro do outro não corrige o argumento.'],
    ['Custo já gasto', /\b(?:ja (?:gastei|gastamos|investi|investimos|perdi) (?:tanto|muito)|agora que ja (?:comecei|comecamos|gastei))\b/, 'O que já foi gasto não volta. Decida pelo que vem agora.'],
    ['Distorção do outro', /\b(?:entao voce (?:quer|esta) (?:dizer|dizendo)|quer dizer que voce (?:acha|prefere|quer))\b/, 'Confira se a outra pessoa disse isso mesmo.'],
    ['Apelo ao medo ou à pressa', /\b(?:antes que seja tarde|ultima chance|so hoje|voce vai se arrepender|imperdivel|e agora ou nunca|vai perder tudo)\b/, 'A pressa serve para você não pensar. O prazo é real?'],
    ['Promessa exagerada', /\b(?:garantid[oa]|100%|sem (?:nenhum )?risco|lucro certo|cura (?:tudo|qualquer)|milagr\w+|melhor do (?:mundo|brasil|mercado)|dinheiro facil|fique rico|revolucionari[oa]|infalivel)\b/, 'Promessa sem limite costuma esconder uma condição. Peça as provas.'],
  ];
  const FONTE = /\b(?:segundo|conforme|de acordo com|fonte|ibge|inep|oms|datafolha|ipea|anvisa|universidade|pesquisa d[aeo]|estudo d[aeo]|relatorio d[aeo]|publicad[oa]|dados d[aeo]|https?|censo)\b/, OPOSTO = [['sempre', 'nunca'], ['barato', 'caro'], ['aumentou', 'diminuiu'], ['aumentar', 'diminuir'], ['subiu', 'caiu'], ['facil', 'dificil'], ['seguro', 'perigoso'], ['permitido', 'proibido'], ['rapido', 'lento'], ['bom', 'ruim'], ['todos', 'ninguem'], ['gratuito', 'pago'], ['melhorou', 'piorou'], ['aberto', 'fechado'], ['cedo', 'tarde'], ['grande', 'pequeno'], ['obrigatorio', 'opcional']], NEG = /\b(?:nao|nunca|jamais|sem|nenhum|nenhuma|ninguem|nem)\b/;
  function critica(texto) {
    const F = frases(texto).filter(f => !f.titulo), A = [], num = [], con = [];
    for (const f of F.slice(0, 3000)) { const p = plano(f.t); for (const [n, re, d] of FALA) { const m = re.exec(p); if (m && !(n === 'Generalização' && /\b(?:quase|nem) (?:todo|sempre)/.test(p)) && !(n === 'Generalização' && A.some(a => a.f === f))) A.push({ n, d, f, onde: f.t.slice(m.index, m.index + m[0].length) }); } if (/\d+(?:[.,]\d+)?\s?(?:%|por cento)|\b\d[\d.]*\s?(?:mil|milhoes|bilhoes|vezes mais|vezes maior)\b|\b(?:metade|a maioria|dois tercos|um terco) d[aeo]s\b/.test(p) && !FONTE.test(p)) num.push(f); }
    const G = F.slice(0, 220), R2 = G.map(f => new Set(raizes(f.t))), P = G.map(f => plano(f.t));
    for (let a = 0; a < G.length && con.length < 6; a++) for (let b = a + 1; b < G.length; b++) { let c = 0; R2[a].forEach(r => { if (R2[b].has(r)) c++; }); const s = c / Math.max(1, Math.min(R2[a].size, R2[b].size)); if (c < 1 || s < .34) continue; const op = OPOSTO.find(([x, y]) => new RegExp('\\b' + x + '\\b').test(P[a]) && new RegExp('\\b' + y + '\\b').test(P[b]) || new RegExp('\\b' + y + '\\b').test(P[a]) && new RegExp('\\b' + x + '\\b').test(P[b])), na = (P[a].match(/\d+(?:[.,]\d+)*/g) || []), nb = (P[b].match(/\d+(?:[.,]\d+)*/g) || []); if (op && s >= .34) con.push([G[a], G[b], '“' + op[0] + '” e “' + op[1] + '”']); else if (c >= 2 && s >= .6 && NEG.test(P[a]) !== NEG.test(P[b])) con.push([G[a], G[b], 'uma afirma e a outra nega']); else if (c >= 2 && s >= .75 && na.length === 1 && nb.length === 1 && na[0] !== nb[0]) con.push([G[a], G[b], na[0] + ' e ' + nb[0]]); }
    return { A, num, con, fontes: F.filter(f => FONTE.test(plano(f.t))).length, porque: F.filter(f => /\b(?:porque|pois|ja que|por isso|portanto)\b/.test(plano(f.t))).length, total: F.length };
  }

  /* ---- plano de negócio e ponto de equilíbrio ---- */
  const PLANO = [['Cliente', /\b(?:clientes?|publico|consumidor\w*|pessoas que|para (?:jovens|idosos|criancas|estudantes|empresas|maes|pais|mulheres|homens|alunos|turistas)|quem (?:precisa|quer|gosta))\b/, 'Quem compra? Idade, onde vive e que problema tem.'], ['Problema que resolve', /\b(?:problema|dificuldade|necessidade|dor d|falta de|precisam? de|resolve|reclama)/, 'Que problema real isso resolve? Como as pessoas fazem hoje?'], ['Produto ou serviço', /\b(?:vend\w+|produto|servico|ofere\w+|aplicativo|app|loja|fabric\w+|entreg\w+|alug\w+)\b/, 'O que exatamente você vende?'], ['Preço', /\b(?:preco|r\$|reais|mensalidade|cobr\w+|por \d+)/, 'Quanto custa para o cliente? Quanto ele paga hoje por algo parecido?'], ['Custo', /\b(?:custos?|gast\w+|despesas?|aluguel|materia-prima|ingredientes|fornecedor\w*|insumos?)\b/, 'Quanto custa fazer cada unidade e manter o negócio por mês?'], ['Concorrência', /\b(?:concorr\w+|rival|outras (?:lojas|empresas|marcas)|ja existe\w*|no mercado)\b/, 'Quem já vende isso, ou algo que resolve o mesmo problema?'], ['Diferencial', /\b(?:diferencial|diferente|exclusiv\w+|unic[oa]|melhor que|ao contrario|so nos)\b/, 'Por que escolheriam você e não o concorrente?'], ['Divulgação e venda', /\b(?:divulg\w+|marketing|instagram|tiktok|anunci\w+|redes sociais|boca a boca|panflet\w+|site|feira|whatsapp|ifood)\b/, 'Como o cliente vai descobrir você e onde vai comprar?'], ['Dinheiro para começar', /\b(?:invest\w+|capital|emprestimo|comecar com|economias|financ\w+|socio\w*)\b/, 'Quanto precisa para começar e de onde vem?'], ['Equipe', /\b(?:equipe|funcionari\w+|socios?|eu (?:e|faco|vou)|sozinh[oa]|contrat\w+|minha (?:mae|irma|esposa)|meu (?:pai|irmao|marido))\b/, 'Quem faz o quê?'], ['Risco', /\b(?:riscos?|se (?:nao|der|falhar|cair)|plano b|imprevist\w+|seguro|prejuizo|sazonal\w*)\b/, 'O que pode dar errado e o que você faria?'], ['Parte legal', /\b(?:mei|cnpj|alvara|licenca|nota fiscal|anvisa|vigilancia sanitaria|registro|imposto\w*|anatel|inmetro)\b/, 'Precisa de MEI, alvará, nota fiscal ou certificação?'], ['Metas e prazo', /\b(?:meta\w*|ate (?:dezembro|o fim|\d)|em \d+ (?:meses|anos|semanas)|primeiro (?:mes|ano)|por (?:mes|dia|semana)|cronograma)\b/, 'Quanto quer vender e até quando?']];
  const NUMS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
  const NRE = new RegExp('\\b(?:(?:' + Object.keys(NUMS).join('|') + '|mil)(?: e (?=(?:' + Object.keys(NUMS).join('|') + ')\\b)| (?=mil\\b|(?:' + Object.keys(NUMS).filter(k => NUMS[k] > 99).join('|') + ')\\b)|\\b))+', 'g');
  const digitos = p => p.replace(NRE, s => { if (/^uma?$/.test(s.trim())) return s; let t = 0, a = 0; for (const w of s.trim().split(/\s+/)) if (w === 'mil') { t += (a || 1) * 1000; a = 0; } else a += NUMS[w] || 0; return String(t + a) + (/\s$/.test(s) ? ' ' : ''); });
  const valor = s => { if (!s) return null; const m = /(\d[\d.,]*)\s*(mil|k\b|milhoes|milhao)?/.exec(s); if (!m) return null; let x = m[1].replace(/[.,]+$/, ''); x = /,\d{1,2}$/.test(x) ? x.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(?:\.\d{3})+$/.test(x) ? x.replace(/\./g, '') : x.replace(',', '.'); return +x * (m[2] ? /^mil$|k/.test(m[2]) ? 1e3 : 1e6 : 1); };
  function equilibrio(texto) {
    const p = digitos(plano(texto)).replace(/r\$\s*/g, ''), N = '(\\d[\\d.,]*(?: ?(?:mil|k)\\b)?)', v = re => { for (const r of re) { const m = new RegExp(r).exec(p); if (m) return valor(m[1]); } return null; };
    const fixo = v(['(?:custos? fixos?|gastos? fixos?|despesas? fixas?|fixos?)(?: mensa(?:l|is))?(?: (?:de|e|sao|eh|é|da|do|por mes|total|:|=))*:? *' + N, N + ' (?:reais )?(?:de |por mes de )?(?:custos? fixos?|gastos? fixos?|despesas? fixas?)', '(?:aluguel|gasto por mes|gasto mensal|despesas?)(?: de| e|:)* *' + N]), preco = v(['(?:preco|vend(?:o|er|ido|a|endo|emos)|cobr(?:o|ar|ando))(?: (?:de|venda|cada|um|uma|por|a|e|unitario|do|da|produto|unidade|bolo|peca|item|:|=|[a-z]+(?= por)))*:? *' + N, N + ' (?:reais )?(?:de preco|cada um para o cliente)']), vari = v(['(?:custos? (?:variave(?:l|is)|unitarios?|por unidade|de producao|para fazer|de cada|do material)|cada (?:um|uma|unidade) (?:me )?custa|custa|custo)(?: (?:de|e|por|unidade|cada|para|fazer|produzir|me|:|=))*:? *' + N, 'gasto ' + N + ' (?:reais )?(?:por unidade|em cada|para fazer|com cada)']), qtd = v(['(?:vend(?:o|er|endo)|vendas de|consigo) ' + N + ' (?:unidades|por mes|bolos|pecas|itens|produtos)', N + ' (?:unidades|vendas) (?:por|ao|no) mes']), inv = v(['invest(?:i|ir|imento|imos)(?: (?:de|e|inicial|:))* *' + N]); const vf = fixo !== null && vari === fixo ? null : vari;
    if (fixo === null || preco === null || vf === null) return { falta: [fixo === null && 'custo fixo por mês', preco === null && 'preço de venda', vf === null && 'custo de cada unidade'].filter(Boolean), tem: [fixo, preco, vf].filter(x => x !== null).length };
    const mc = preco - vf, u = mc > 0 ? Math.ceil(fixo / mc - 1e-9) : null; return { fixo, preco, vari: vf, mc, u, receita: u && u * preco, qtd, lucro: qtd ? qtd * mc - fixo : null, inv, meses: inv && qtd && qtd * mc > fixo ? inv / (qtd * mc - fixo) : null };
  }

  /* ---- sentimento e ironia por regras, com grau de certeza ---- */
  const peso = s => { const m = new Map(); s.trim().split('\n').forEach(l => { const [v, w] = l.split(':'); lista(w).forEach(x => m.set(x, +v)); }); return m; };
  const HUM = peso(`3:amo adoro amei adorei perfeito perfeita maravilhoso maravilhosa incrivel excelente sensacional fantastico espetacular apaixonado apaixonada emocionante delicioso deliciosa feliz felicidade
2:otimo otima lindo linda gostei bom boa legal massa bacana alegre alegria contente orgulho grato grata satisfeito divertido divertida sucesso vitoria venci passei ganhei parabens melhor carinho amor gostoso eficiente animado animada show top arrasou lindos lindas confiavel atencioso atenciosa
1:gosto obrigado obrigada tranquilo tranquila calmo facil rapido rapida interessante bonito bonita util agradavel esperanca aliviado confortavel seguro certo ajudou funcionou funciona recomendo consegui
-1:lento lenta demorado demora dificil cansado cansada chato chata caro cara estranho preocupado preocupada duvida confuso confusa pena falta atraso atrasou atrasado nervoso nervosa ansioso ansiosa fraco sozinho sozinha saudade frio chuva fila
-2:ruim triste tristeza feio feia quebrou quebrado quebrada estragou erro problema problemas raiva medo decepcionado decepcionada decepcao mal chateado chateada irritado irritada perdi perdeu doente dor errado pior travou travando defeito reclamar choro chorei chorando brigou briga frustrado frustrada mentira cancelaram cancelado reprovado reprovada nojo
-3:odeio odiei horrivel pessimo pessima terrivel detesto detestei insuportavel inaceitavel absurdo vergonhoso lixo nojento desesperado desesperada humilhado humilhada desastre inutil morreu odio fracasso traido traida`);
  const EMOJI = [[/[😀-😆😊😍🥰😘😎🤩🥳❤💙💚💛💜👍🎉✨🙌👏💪😻]/gu, 2], [/[😢😭😞😔😟😠😡🤬💔👎😤😩😫😖🤮]/gu, -2]], EMO = { alegria: /\b(?:feliz|alegr\w+|contente|amei|adorei|venci|consegui|ganhei|orgulho|animad[oa])\b/, tristeza: /\b(?:trist\w+|chor\w+|saudade|sozinh[oa]|decep\w+|luto|desanimad[oa]|vazio|morreu)\b/, raiva: /\b(?:raiva|odei\w+|odio|irritad[oa]|absurdo|inaceitavel|nojo|detesto|brig\w+)\b/, medo: /\b(?:medo|assustad[oa]|preocupad[oa]|nervos[oa]|ansios[oa]|panico|desesperad[oa])\b/, surpresa: /\b(?:nossa|caramba|uau|surpres\w+|nao acredito|inacreditavel)\b/ };
  const RISCO = /\b(?:quero morrer|(?:vou|quero|pensando em|penso em) me matar|tirar (?:a )?minha (?:propria )?vida|nao quero mais viver|suicid\w+|me cortar|me machucar)\b/;
  function sentimento(texto) {
    const W = palavrasDe(texto.slice(0, 200000)), usadas = []; let s = 0, k = 0, mas = -1; W.forEach((w, i) => { if (/^(?:mas|porem|so)$/.test(w)) mas = i; });
    W.forEach((w, i) => { let v = HUM.get(w); if (v === undefined && w.length > 4) v = HUM.get(w.replace(/s$/, '')) ?? (/issim[oa]$/.test(w) ? (HUM.get(w.replace(/issim[oa]$/, 'o')) ?? HUM.get(w.replace(/issim[oa]$/, 'a')) ?? 0) * 1.4 || undefined : undefined); if (v === undefined || w === 'cara' && !/^(?:muito|e|mais|coisa|conta|loja)$/.test(W[i - 1] || '')) return; if (w === 'mal' && /^(?:vejo|posso)$/.test(W[i + 1])) return; const a = W.slice(Math.max(0, i - 3), i); let n = ''; if (a.some(x => /^(?:nao|nunca|nem|jamais|nada|sem)$/.test(x))) { v *= -.7; n = 'não '; } if (a.some(x => /^(?:muito|super|demais|tao|bem|extremamente|totalmente|mega)$/.test(x))) v *= 1.4; else if (a.some(x => /^(?:pouco|meio|quase)$/.test(x))) v *= .6; if (mas >= 0) v *= i > mas ? 1.4 : .7; s += v; k++; if (usadas.length < 8) usadas.push(n + w); });
    for (const [re, v] of EMOJI) { const c = (texto.match(re) || []).length; if (c) { s += v * Math.min(3, c); k++; } } const n = s / Math.sqrt(k + 1), forca = Math.abs(n), rot = n > .6 ? 'positivo' : n < -.6 ? 'negativo' : 'neutro ou misto'; return { nota: +limita(n / 4, -1, 1).toFixed(2), rot, certeza: k ? limita(.4 + forca * .13 + k * .03, .4, .88) : .3, palavras: unico(usadas), emocoes: Object.keys(EMO).filter(e => EMO[e].test(plano(texto))), k };
  }
  const BOAS = /\b(?:que (?:otim[oa]|maravilha|lindo|beleza|legal|bom|delicia|sorte|alegria|incrivel|perfeito|top|show)|parabens|maravilh\w+|otimo|perfeito|genial|brilhante|obrigad[oa]|adoro|amo|adorei|amei|excelente|lindo|incrivel|sensacional|muito esperto|inteligente|que genio|sorte a minha)\b/, RUINS = /\b(?:quebr\w+|atras\w+|perd\w+|chov\w+|chuva|fila|transito|prova|segunda-feira|segunda feira|boletos?|conta para pagar|caiu|travou|sem (?:luz|agua|internet|bateria|dinheiro|sono)|acab\w+ (?:a |o )?(?:luz|agua|internet|bateria|gas)|doente|gripe|multa|cancel\w+|esquec\w+|reprov\w+|zero|errado|errou|estrag\w+|deu errado|de novo|outra vez|esper\w+ (?:\d+|duas|tres|quatro|cinco) horas|trabalhar no (?:domingo|feriado|sabado)|acordar (?:as )?(?:cinco|5|4|quatro)|ignorad[oa]|barulho|queim\w+|ninguem (?:avisou|veio|ajudou)|bagunca|lotado|grit\w+|goteira|furou|roub\w+)\b/;
  function ironia(texto) {
    const p = plano(texto), S = []; let s = 0; const so = (v, m) => { s += v; S.push(m); }; const b = BOAS.exec(p), r = RUINS.exec(p);
    if (/\bso que nao\b|\bsqn\b|\/s\b|\bcontem ironia\b|#ironia/.test(p)) so(.8, '“só que não” marca ironia'); if (b && r) so(.5, 'elogio (“' + texto.slice(b.index, b.index + b[0].length).toLowerCase() + '”) junto de coisa ruim (“' + texto.slice(r.index, r.index + r[0].length).toLowerCase() + '”)');
    if (/\b(?:era so o que (?:me )?faltava|so me faltava essa|que novidade|conta outra|aham,? (?:sei|claro|ta)|ah,? ta(?: bom)?[,.!]|ta bom,? (?:entao|viu)|claro que sim,|como se (?:eu|voce|fosse)|imagina se|ate parece|sei,? sei|nossa,? que (?:surpresa|novidade|dificil)|parabens,? (?:hein|viu|campeao|genio)|muito (?:esperto|inteligente|bonito),? (?:hein|viu|ne)|quem diria|jura\?|nao me diga|que sorte a minha|to morrendo de (?:pena|inveja))/.test(p)) so(.45, 'expressão muito usada com ironia');
    if (/["“'](?:amig[oa]s?|especialista|promocao|barato|trabalho|ajuda|ajudou|genio|otimo|rapido|santo|santa|honesto)["”']/.test(p)) so(.3, 'aspas em volta de um elogio'); if (/🙄|🙃|😒|👏.*👏/u.test(texto)) so(.3, 'emoji comum em ironia'); if (/\b(?:otimo|maravilha|parabens|perfeito|lindo|adoro|claro)\b\s*(?:\.\.\.|…)/.test(p)) so(.2, 'reticências depois do elogio'); if (/([aeiou])\1{2,}/.test(p) && b) so(.12, 'elogio esticado'); if (b && /\b(?:hein|viu|ne)\b[?!.]*$/.test(p)) so(.15, 'fecho “hein/viu/né”'); if (/\b(?:tao |mais )?\w+ (?:quanto|que|como) (?:uma |um )?(?:porta|tartaruga|pedra|lesma|geladeira|poste|coice de mula)/.test(p)) so(.45, 'comparação que diz o contrário');
    s = limita(s, 0, .95); return { nota: s, grau: s >= .65 ? 'alta' : s >= .4 ? 'média' : s >= .15 ? 'baixa' : 'sem sinais', sinais: S, avesso: s >= .4 && !!b };
  }

  /* ---- brincadeiras com palavras: rima, anagrama, acróstico, sigla e poema ---- */
  const RIMAS = lista(`amor flor cor calor dor valor sabor tambor senhor professor vapor favor motor computador cantor mar luar olhar lugar sonhar amar cantar voar brincar chegar ficar lembrar andar falar esperar coração canção paixão emoção mão chão irmão verão avião balão pão não razão opinião solidão caminhão feijão leão violão trovão canto encanto pranto tanto quanto manto espanto santo vida querida partida subida comida ferida corrida bebida saída dia alegria poesia fantasia magia melodia energia maria harmonia companhia noite açoite foice estrela janela vela bela aquela panela novela canela amarela favela cela lua rua nua sua tua flutua continua vento momento pensamento sentimento talento movimento lento alento cento cimento documento casamento céu véu mel papel anel cruel fiel chapéu réu troféu saudade cidade verdade amizade felicidade idade liberdade bondade vontade metade claridade tempestade escola bola viola cola mola sacola gaiola criança esperança dança lembrança confiança balança aliança trança herança segurança caminho carinho sozinho vizinho passarinho ninho espinho vinho moinho pertinho devagarinho menino destino divino fino pequenino hino ensino terra guerra serra berra pai vai cai sai mãe pães casa asa brasa rasa atrasa passa graça praça fumaça massa taça raça caça rosa prosa formosa gostosa famosa teimosa azul sul paul amigo abrigo comigo perigo trigo antigo castigo contigo umbigo futuro escuro muro puro seguro maduro duro presente gente semente contente frente quente diferente mente valente somente agora hora aurora embora senhora fora chora demora outrora amora luz cruz conduz seduz paz rapaz capaz faz traz voz feroz veloz nós avós arroz sol farol futebol lençol anzol girassol rouxinol caracol pé café fé maré chulé picolé jacaré você bebê português mês vez talvez xadrez inglês chinês burguês sorriso paraíso preciso aviso juízo improviso riso granizo mundo fundo profundo segundo vagabundo imundo gato rato pato sapato mato prato retrato barato carrapato exato cadeira brincadeira feira bandeira madeira primeira fogueira inteira cachoeira ladeira doutora história memória vitória glória trajetória livro crivo peixe deixe feixe medo cedo segredo dedo brinquedo enredo rochedo chuva uva luva turva curva abacaxi aqui ali saci bem também alguém ninguém trem vintém nem ouro tesouro touro couro besouro namoro choro coro moro`);
  const rimaDe = w => { const S = silabas(w), t = tonica(w), r = S.slice(t).join('').replace(/^(?:qu|gu)(?=[eiéêí])|^[^aeiouáâãàéêíóôõú]+/, ''); return r.replace(/[áâà]/g, 'a').replace(/í/g, 'i').replace(/ú/g, 'u'); };
  function rimas(w, n = 14) { const k = rimaDe(w), p = plano(w), B = unico([...RIMAS, ...(LING ? LING.V.filter(x => x.length > 2 && x.length < 12 && LING.freq.get(x) < 150).map(x => LING.ac[x] || x) : [])]); const L = B.filter(x => plano(x) !== p && rimaDe(x) === k); return L.length ? L.slice(0, n) : B.filter(x => plano(x) !== p && plano(x).slice(-3) === p.slice(-3)).slice(0, n); }
  const ordena = w => plano(w).replace(/[^a-z]/g, '').split('').sort().join(''), COMUM = lista('amor roma ramo mora omar armo amora aroma lima mila rapo parto prato tropa porta trapo rota ator tora rato lago gola galo alga gala caso saco cosa asco ovo pato tapo topa pedra perda padre depra casar caras sacra arcas marco carmo romã amar arma mara rama maar lado dola olá alô iracema américa carta trava porca corpa copra caro roca arco ocra roma sapo sopa após posa peso esop vila viola livre valor lavor verso servo revos nervo toma mato atom moat pote tope poet lata tala alta atal cabo boca óbaca bolo lobo lama mala alma nora anor rona sono nosso nado dano onda anda nada dana lote tole mote tome tema mate meta tame temor morte metro remo ermo more mero lixo pisa pias rico coir dor rod sol los mar ram rima mira trem semo cera erca crea acre pare pera rape par rapa arpa');
  const palavraVale = conj('amor roma ramo mora amora aroma lima parto prato tropa porta trapo rota ator tora rato lago gola galo alga gala caso saco asco pato topa pedra perda padre casar caras arcas marco amar arma rama lado ola alo iracema america carta porca copra caro roca arco ocra sapo sopa apos posa peso vila viola valor lavor verso servo nervo toma mato pote tope lata tala alta cabo boca bolo lobo lama mala alma nora sono nosso nado dano onda anda nada dana lote mote tome tema mate meta temor morte metro remo ermo mero rico dor sol mar rima mira cera acre pare pera par rapa');
  const anagramas = w => { const k = ordena(w), p = plano(w); return unico([...COMUM.filter(x => palavraVale.has(plano(x))), ...RIMAS, ...(LING ? LING.V.filter(x => x.length === p.length && LING.freq.get(x) < 200).map(x => LING.ac[x] || x) : [])]).filter(x => plano(x) !== p && ordena(x) === k); };
  const QUAL = { a: 'Amável com quem chega', b: 'Boa companhia', c: 'Cheio(a) de coragem', d: 'Dedicação em tudo', e: 'Esperança que não acaba', f: 'Força quando é preciso', g: 'Gentileza no olhar', h: 'Honestidade sempre', i: 'Ideias que brilham', j: 'Jeito único de ser', k: 'Kilômetros de alegria', l: 'Leal aos amigos', m: 'Mente curiosa', n: 'Nunca desiste', o: 'Otimismo que contagia', p: 'Paciência e carinho', q: 'Querido(a) por todos', r: 'Riso que ilumina', s: 'Sonhos bem grandes', t: 'Talento de sobra', u: 'União com quem ama', v: 'Vontade de aprender', w: 'Wi-fi ligado na vida', x: 'Xodó da família', y: 'Yoga na calma, festa na alma', z: 'Zelo com cada detalhe' };
  const SIGLAS = mapa(`ibge=Instituto Brasileiro de Geografia e Estatística;cpf=Cadastro de Pessoas Físicas;cnpj=Cadastro Nacional da Pessoa Jurídica;cep=Código de Endereçamento Postal;rg=Registro Geral;sus=Sistema Único de Saúde;inss=Instituto Nacional do Seguro Social;enem=Exame Nacional do Ensino Médio;mec=Ministério da Educação;ufo=objeto voador não identificado (do inglês);onu=Organização das Nações Unidas;oms=Organização Mundial da Saúde;otan=Organização do Tratado do Atlântico Norte;fgts=Fundo de Garantia do Tempo de Serviço;clt=Consolidação das Leis do Trabalho;lgpd=Lei Geral de Proteção de Dados;stf=Supremo Tribunal Federal;stj=Superior Tribunal de Justiça;tse=Tribunal Superior Eleitoral;pib=Produto Interno Bruto;ipva=Imposto sobre a Propriedade de Veículos Automotores;iptu=Imposto Predial e Territorial Urbano;icms=Imposto sobre Circulação de Mercadorias e Serviços;irpf=Imposto de Renda da Pessoa Física;mei=Microempreendedor Individual;cnh=Carteira Nacional de Habilitação;samu=Serviço de Atendimento Móvel de Urgência;pdf=Portable Document Format (formato de documento portátil);html=linguagem de marcação de hipertexto (HyperText Markup Language);url=endereço de página na internet (Uniform Resource Locator);usb=Universal Serial Bus (porta universal);gps=Sistema de Posicionamento Global;led=diodo emissor de luz;oled=diodo orgânico emissor de luz;hud=heads-up display (tela na altura dos olhos);cpu=unidade central de processamento;ram=memória de acesso aleatório;ia=inteligência artificial;dna=ácido desoxirribonucleico;aids=síndrome da imunodeficiência adquirida;ong=Organização Não Governamental;ibama=Instituto Brasileiro do Meio Ambiente e dos Recursos Naturais Renováveis;anvisa=Agência Nacional de Vigilância Sanitária;anatel=Agência Nacional de Telecomunicações;inmetro=Instituto Nacional de Metrologia, Qualidade e Tecnologia;senai=Serviço Nacional de Aprendizagem Industrial;senac=Serviço Nacional de Aprendizagem Comercial;sebrae=Serviço Brasileiro de Apoio às Micro e Pequenas Empresas;prouni=Programa Universidade para Todos;sisu=Sistema de Seleção Unificada;fies=Fundo de Financiamento Estudantil;tcc=Trabalho de Conclusão de Curso;abnt=Associação Brasileira de Normas Técnicas;ect=Empresa Brasileira de Correios e Telégrafos;pcd=pessoa com deficiência;tdah=Transtorno do Déficit de Atenção com Hiperatividade;tea=Transtorno do Espectro Autista;epi=Equipamento de Proteção Individual;sac=Serviço de Atendimento ao Consumidor`);
  const sorte = a => a[Math.floor(Math.random() * a.length)], VERSO = {
    amor: ['Quando você sorri para mim,|No meio de tanta gente,|Se a tarde demora a passar,', 'meu peito aprende a cantar|fico querendo ficar|só penso em te encontrar|o tempo quer descansar', 'Guardei o seu nome comigo,|Nem todo silêncio é vazio,|Escrevo no vidro da chuva,', 'coragem no coração|você segura a minha mão|a vida vira canção|já não existe solidão'],
    saudade: ['A casa ficou tão quieta,|Olhei a cadeira vazia,|Ouvi uma música antiga,', 'e a noite veio falar|do tempo que foi morar|naquele nosso lugar|e deu vontade de voltar', 'Saudade é visita teimosa,|A foto ainda sorri,|O cheiro do bolo no forno,', 'que senta no coração|e traz de volta o verão|guardada na minha mão|mais doce que uma canção'],
    mar: ['A onda chega na areia,|O barco dorme no cais,|O sal tempera o vento,', 'e volta correndo pro mar|querendo me abraçar|sem pressa de chegar|e a gaivota quer voar', 'Na beira, o pé descalço,|O farol acende cedo,|A concha guarda um segredo,', 'desenha o caminho no chão|pisca para a escuridão|do fundo da imensidão|que cabe na palma da mão'],
    natureza: ['O rio conversa com a pedra,|A folha dança no galho,|O sol acorda sem pressa,', 'o vento aprende a soprar|e o dia vem devagar|e o verde volta a brotar|passarinho quer cantar', 'A chuva caiu mansinha,|Debaixo da velha mangueira,|No fundo da mata fechada,', 'molhando a palma do chão|descansa toda a estação|a terra dá seu perdão|bate um grande coração'],
    amizade: ['Amigo é quem chega cedo,|Nos dias de pouca graça,|A gente briga e se entende,', 'e fica para ajudar|sabe quando se calar|ri antes de começar|empresta o ombro e o lugar', 'Divide o lanche e o segredo,|Não mede o tempo gasto,|Se o mundo pesa nas costas,', 'estende logo a mão|e aumenta qualquer pão|e guarda no coração|e topa a confusão'],
    noite: ['A lua subiu no telhado,|As ruas ficaram caladas,|Um gato cruzou a calçada,', 'querendo me visitar|e a estrela veio brilhar|sem hora para voltar|e o sono quis me chamar', 'O céu acendeu suas luzes,|A janela ficou aberta,|No escuro tudo é possível,', 'costura a escuridão|e entrou a imensidão|até tocar o balão|cabe o mundo na mão'],
    escola: ['A mochila pesa um pouco,|O sinal tocou bem cedo,|No quadro cheio de contas,', 'mas quero me levantar|tem coisa para estudar|aprendo a perguntar|e amigos para encontrar', 'A nota nem sempre é boa,|O livro abre uma porta,|Errei e tentei de novo,', 'mas vale cada lição|e acende a imaginação|e achei a solução|com lápis e coração'],
    geral: ['Pensei hoje em {t},|Se alguém perguntar de {t},|No meio do dia, {t},', 'e quis sentar e contar|que o mundo pode mudar|com calma, bem devagar|e nada fez apressar', 'Há coisas que a gente sente,|Palavra pequena é semente,|Quem olha com mais cuidado,', 'sem precisar de razão|e cresce no coração|descobre outra direção|e cabe numa canção'] };
  const TEMA = [['amor', /\b(?:amor|namor\w+|paixao|apaixonad\w+|crush)\b/], ['saudade', /\bsaudade/], ['mar', /\b(?:mar|praia|ondas?|oceano|areia|litoral)\b/], ['natureza', /\b(?:natureza|rio|chuva|flor\w*|arvore\w*|floresta|mata|sol|primavera|passar\w+)\b/], ['amizade', /\bamiz\w+|\bamig[oa]s?\b/], ['noite', /\b(?:noite|lua|estrela\w*|ceu)\b/], ['escola', /\b(?:escola|estud\w+|prova|aula|professor\w*)\b/]];
  function poema(tema, tipo) {
    const p = plano(tema), k = (TEMA.find(x => x[1].test(p)) || ['geral'])[0], B = VERSO[k].map(x => x.split('|'));
    if (tipo === 'haicai') { const H = { natureza: ['Folha no riacho|leva embora sem barulho|o fim do verão', 'Chuva no telhado|a goiabeira se curva|e bebe calada'], noite: ['Lua na janela|o gato mede a distância|e desiste, dorme'], geral: ['Tarde de silêncio|uma formiga carrega|o peso do dia', 'Café na varanda|a fumaça desenha|o que não falei'] }; return sorte(H[k] || H.geral).split('|').map(maiu).join('\n'); }
    const est = (L, M, sep) => { const i = Math.floor(Math.random() * 3), j = (i + 1 + Math.floor(Math.random() * 2)) % 3, v = k => k.replace('{t}', tema); return [v(L[i]), M[i] + sep, v(L[j]), M[j] + '.'].map(maiu).join('\n'); }; return est(B[0], B[1], ',') + (tipo === 'quadra' ? '' : '\n\n' + est(B[2], B[3], ';'));
  }

  /* ---- texto -> tópicos, checklist, tabela ---- */
  const itens = t => { const F = frases(t); let L = F.map(f => f.t.replace(/[.;]+$/, '')); if (L.length <= 2) { const s = t.replace(/^[^:\n]{0,60}:\s*/, ''), x = s.split(/\s*[,;\n]\s*|\s+e\s+(?=[^,;]*$)/).map(y => y.trim().replace(/[.;]+$/, '')).filter(Boolean); if (x.length >= 3 && x.every(y => y.split(/\s+/).length < 9)) L = x; } return L.map(x => maiu(x.replace(/^(?:e|depois|e depois|aí|então|também),?\s+/i, ''))); };
  function emTabela(t) {
    const L = t.split('\n').map(x => x.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, '')).filter(Boolean); for (const sep of [/\t+/, /\s*\|\s*/, /\s*;\s*/, /\s+[-–—]\s+/, /\s*:\s+/, /\s*,\s+/, /\s{2,}/]) { const P = L.map(l => l.replace(/^\||\|$/g, '').split(sep).map(x => x.trim())); const n = P[0] ? P[0].length : 0; if (L.length > 1 && n > 1 && n < 12 && P.filter(x => x.length === n).length >= L.length * .75) { const cab = P[0].every(x => !/\d/.test(x)) && P.slice(1).some(x => x.some(y => /\d/.test(y))) && sep.source !== '\\s*:\\s+'; return cab ? P : [n === 2 ? ['Item', 'Detalhe'] : P[0].map((_, i) => 'Coluna ' + (i + 1)), ...P]; } }
    const peg = (s, re) => { re.lastIndex = 0; const m = re.exec(plano(s)); return m ? s.slice(m.index, m.index + m[0].length) : ''; }, F = itens(t), X = F.map((f, i) => { ENT.quem.lastIndex = 0; const q = [...f.matchAll(ENT.quem)].map(m => m[0]).find(x => !PARA.has(plano(x)) && (x.includes(' ') || f.indexOf(x) > 0)) || (/^(\p{Lu}\p{Ll}+) (?:vai|fez|comprou|pagou|tem|trouxe|leva|gastou|é|foi|vendeu|tirou)(?!\p{L})/u.exec(f) || [])[1] || ''; const d = peg(f, new RegExp('\\b' + DIA + '(?![a-z0-9])')); return [String(i + 1), q, f, peg(d ? f.replace(d, ' '.repeat(d.length)) : f, /r\$\s?[\d.,]*\d|\b\d+(?:[.,]\d+)*(?: ?(?:%|reais|kg|unidades|km|horas|dias|pontos))?/), d]; }), C = ['Nº', 'Quem', 'O quê', 'Valor', 'Quando'], usa = C.map((_, c) => c === 0 || c === 2 || X.some(x => x[c])); return [C, ...X].map(l => l.filter((_, c) => usa[c]));
  }

  /* ==== encaixe na VAMIA ==== */
  const PRE = /^(?:(?:oi|ola|ei|e ai|vamia|por favor|voce|vc|pode|consegue|poderia|quero que|preciso que|gostaria que|da para|da pra|me|agora|entao|e|ai),? )*/, REF = /\b(?:isso|isto|disso|nisso|ess[ea]s?|est[ea]s?|dess[ea]s?|dest[ea]s?|ness[ea]s?|acima|anterior|textos?|frase|mensagem|anexos?|documentos?|arquivos?|contrato|pdf|resposta|reuniao|ata|conversa|e-?mail|carta|versoes|ele|ela|livro|artigo|trabalho)\b/;
  const guardaSep = new WeakMap();
  /* separa a ordem do texto colado: depois de ":", em outra linha, entre aspas ou no fim. O texto colado nunca é lido como ordem. */
  function separa(p) {
    let o = guardaSep.get(p); if (o) return o; o = []; const t = p.texto.normalize('NFC'), nl = t.indexOf('\n'), pri = nl < 0 ? t.slice(0, 260) : t.slice(0, Math.min(nl, 260)), poe = (c, corpo) => { c = c.trim(); if (c && c.length <= 260) o.push({ cmd: plano(c).replace(/[?!.,;:\s]+$/, '').replace(/^[¿¡"'\s]+/, '').replace(/\s+/g, ' ').replace(PRE, ''), orig: c, corpo: (corpo || '').trim().replace(/^["“]([^"”]*)["”]$/, '$1') }); }; let m = /:(?!\/\/|\d)/.exec(pri);
    if (m && t.slice(m.index + 1).trim()) poe(t.slice(0, m.index), t.slice(m.index + 1)); if (nl > 0 && nl <= 260) poe(t.slice(0, nl), t.slice(nl + 1));
    const u = t.lastIndexOf('\n'); if (u > 0 && t.length - u < 180) poe(t.slice(u + 1).replace(/:\s*$/, ''), t.slice(0, u)); m = /["“]([^"“”]{2,20000})["”]/.exec(t.slice(0, 20300)); if (m && t.length - m[0].length < 260) poe(t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length), m[1]);
    if (nl < 0 && t.length > 90) { const k = t.slice(0, -1).search(/[.!?]\s+[^.!?]{4,90}$/); if (k > 40) poe(t.slice(k + 1), t.slice(0, k + 1)); } if (nl < 0) { if (t.length <= 260) poe(t, ''); else poe(pri.replace(/\s\S*$/, ''), t); } guardaSep.set(p, o); return o;
  }
  const FALADO = /^(?:(?:o|a|os|as|esse|essa|este|esta|o seguinte|a seguinte|pra mim|para mim|isso|isto|texto|frase|mensagem|trecho|paragrafo|aqui|que diz|assim|seguinte)[,:]? )+/;
  function pede(p, re, min = 8) {           // devolve { cmd, corpo, m, resto } da primeira separação em que a ordem casa
    for (const s of separa(p)) { const m = re.exec(s.cmd); if (!m || m.index > 0) continue; let corpo = s.corpo, resto = s.cmd.slice(m[0].length).trim(); if (corpo === p.texto.normalize('NFC') || !corpo && resto.split(' ').length >= min) { const t = p.texto.normalize('NFC'), pl = plano(t).replace(/\s/g, ' '), i = pl.indexOf(m[0].trim()); if (i >= 0) { let c = t.slice(i + m[0].trim().length).trim(); const f = FALADO.exec(plano(c)); if (f) c = c.slice(f[0].length); if (corpo || f) { corpo = c; resto = ''; } } } return { ...s, m, corpo, resto }; } return null;
  }
  const lerAnexo = new WeakMap(), textual = a => !/^(?:image|audio|video)\//.test(a.tipo || (a.blob && a.blob.type) || '');
  async function docDe(a) {
    let d = lerAnexo.get(a); if (d) return d; const tipo = a.tipo || (a.blob && a.blob.type) || ''; if (!a.texto && !a.paginas) { try { const A = V.usa('arquivos'); if (/^(?:audio|video)\//.test(tipo)) { const s = V.usa('som'), r = s && s.transcreve ? await s.transcreve(a.blob) : null; if (Array.isArray(r)) a.texto = r.map(x => x.texto).join('\n'); } else if (A) { const r = await A.le(a); if (r && r !== a && r.texto && !a.texto) { a.texto = r.texto; a.paginas = a.paginas || r.paginas; } } if (!a.texto && /^image\//.test(tipo)) { const v = V.usa('visao'), r = v && v.texto ? await v.texto(a.blob) : null; if (r) a.texto = r.texto; } if (!a.texto && a.blob && /^text\/|json|xml|csv/.test(tipo)) a.texto = await a.blob.text(); } catch (e) { if (e && e.recusado) throw e; } }
    if (!a.texto && a.tabela) a.texto = a.tabela.map(l => l.join(' ; ')).join('\n'); if (!a.texto && !(a.paginas && a.paginas.length)) return null; d = fazDoc(a.nome, a.texto, a.paginas); lerAnexo.set(a, d); return d;
  }
  const ultimas = ctx => (ctx && ctx.mensagens || []).slice(-14).reverse(), textoMsg = m => m.texto || m.q || (m.r && m.r.texto) || '';
  function docAtivo(ctx) { const ids = [ctx && ctx.assunto && ctx.assunto.doc, ...ultimas(ctx).map(m => m.r && m.r.assunto && m.r.assunto.doc)]; for (const i of ids) if (i && DOCS.has(i)) return DOCS.get(i); return null; }
  const anexoAntigo = ctx => { for (const m of ultimas(ctx)) if (m.anexos && m.anexos.length && m.de !== 'vamia') return m.anexos.filter(a => a.texto || a.blob || a.paginas); return []; };
  const anterior = ctx => { for (const m of ultimas(ctx)) { const q = m.r && m.r.quadro; if (m.de === 'vamia' && q && q.tipo === 'texto' && typeof q.conteudo === 'string') return q.conteudo; const t = textoMsg(m); if (m.de !== 'vamia' && t.length > 90) { const s = separa(V.pedido(t)).find(x => x.corpo.length > 40); return s ? s.corpo : t; } if (m.de === 'vamia' && t.length > 60) return t.replace(/\*\*|^#+ /gm, ''); } return ''; };
  const soLink = s => /^\s*https?:\/\/\S+\s*$/.test(s);
  async function fonte(p, s, ctx) {         // de onde vem o texto: colado, anexo, documento já aberto ou mensagem anterior
    if (s.corpo) return fazDoc('texto colado', s.corpo); for (const a of p.anexos) { const d = await docDe(a); if (d) return d; } if (p.anexos.length) return null;
    if (/\b(?:documento|arquivo|contrato|pdf|anexo|livro|artigo|trabalho)\b/.test(s.cmd)) { const d = docAtivo(ctx) || (anexoAntigo(ctx)[0] && await docDe(anexoAntigo(ctx)[0])); if (d) return d; } const t = anterior(ctx); return t ? fazDoc('mensagem anterior', t) : docAtivo(ctx);
  }
  const tem = (p, s, ctx) => !!s.corpo && !soLink(s.corpo) || p.anexos.length > 0 || (REF.test(s.cmd) || !s.resto) && (!!docAtivo(ctx) || anexoAntigo(ctx).length > 0 || !!anterior(ctx));
  /* espera: a pessoa mandou a ordem sem o texto, ou falta um campo do modelo. Vale só se a última fala da VAMIA foi essa pergunta. */
  const FUGA = /^(?:que horas|que dia|vai chover|me avisa|me lembra|me leva|anota|liga (?:para|pra|a)|toca|abre|pesquis|quanto e|onde (?:estou|fica)|socorro)|\b(?:socorro|ambulancia|desmai\w+|infart\w+|samu|policia|bombeiro\w*)\b/, SAI = /^(?:cancel\w+|deixa (?:pra|para) la|esquece|para|sair|nao quero mais|chega)$/;
  const esperando = ctx => { const a = ctx && ctx.assunto; if (!a || a.dono !== 'linguagem' || !a.espera) return null; const u = (ctx.mensagens || []).filter(m => m.de === 'vamia').pop(); return !u || textoMsg(u).includes(a.q.slice(0, 40)) || u.r && u.r.assunto && u.r.assunto.q === a.q ? a : null; };
  const pedeTexto = (hab, cmd, oque = 'o texto') => { const q = 'Me mande ' + oque + ': cole aqui na próxima mensagem ou anexe o arquivo.'; return { texto: q, fala: 'Me mande ' + oque + '.', hud: hud('manda o texto'), certeza: 1, assunto: { dono: 'linguagem', espera: 'texto', hab, cmd, q } }; };
  const naoLi = p => ({ texto: 'Não consegui ler texto em ' + p.anexos.map(a => '“' + seguro(a.nome || 'anexo') + '”').join(', ') + '. Se for foto ou PDF escaneado, tente uma imagem mais nítida ou cole o texto.', certeza: 1 });
  const baixar = (nome, texto) => { const A = V.usa('arquivos'); if (!A || !A.cria) return undefined; const n = plano(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'texto', b = (rotulo, t) => ({ rotulo, faz: async () => ({ texto: 'Pronto: **' + n + '.' + t + '**.', anexos: [await A.cria(t, texto, n + '.' + t)] }) }); return [b('Baixar em Word', 'docx'), b('Baixar em texto', 'txt')]; };
  const saida = (titulo, corpo, o = {}) => ({ texto: (o.antes ? o.antes + '\n\n' : '') + (o.md ? corpo : seguro(corpo)) + (o.depois ? '\n\n' + o.depois : ''), quadro: { tipo: 'texto', titulo, conteudo: corpo.replace(/\*\*/g, '') }, acoes: baixar(titulo, corpo), fala: o.fala, hud: hud(o.hud || titulo), passos: o.passos, sugestoes: o.sugestoes, certeza: o.certeza || .85, assunto: { dono: 'linguagem', fez: o.fez || 'texto' } });
  const HAB = {}, hab = (id, nome, prioridade, exemplos, entende, faz) => { HAB[id] = faz; V.registra({ id: 'ling-' + id, nome, prioridade, exemplos, entende(p, ctx) { if (!p.texto || FUGA.test(p.norm.slice(0, 200)) && p.texto.length < 200) return null; const e = esperando(ctx); if (e && e.hab === id) { if (SAI.test(p.norm)) return { certeza: .93, sai: true }; if (e.espera === 'texto' && (p.anexos.length || p.palavras.length > 5)) return { certeza: .9, s: { cmd: e.cmd, orig: e.cmd, corpo: p.anexos.length ? '' : p.texto, resto: '' } }; if (e.espera === 'campo') return { certeza: p.texto.length < 60 && /^(?:qual|quanto|quem e|o que e|como|por que)\b/.test(p.norm) ? .45 : .9, continua: e }; } return entende(p, ctx || {}); }, faz: (p, d, ctx) => d.sai ? { texto: 'Certo, deixei para lá.', fala: 'Certo.', hud: ['ok'], certeza: 1, assunto: { dono: 'linguagem' } } : faz(p, d, ctx || {}) }); };

  /* ---- resumo, pontos-chave, palavras-chave e ata ---- */
  const RESU = /^(?:resum(?:a|e|ir|indo)\b|sintetiz\w+|(?:faz|faca|fazer|da|de|quero|gera|gere|cria|crie|preciso de|monta|monte|escreve|escreva)(?: ai)? (?:um |uma |o |a )?(?:pequeno |breve |bom )?(?:resum\w+|sintese|ata)\b|resum(?:o|ao) (?=d[aeo]s?|dess\w+|dest\w+|em |curto)|(?:quais|qual|diz|liste|lista|listar|extrai|extraia|tira|pega|mostra|quero)? ?(?:sao |e )?(?:os |as |a |o )?(?:pontos?[- ]chaves?|pontos principais|ideias? principa(?:l|is)|principais (?:pontos|ideias)|palavras?[- ]chaves?|(?:decisoes|tarefas|pendencias)(?= (?:d[ae]|da|dessa|desta) (?:reuniao|ata|conversa)))|do que (?:se )?trata\b|sobre o que (?:e|fala)\b)/;
  function tamanho(c) { c = digitos(c); let m; if ((m = /(\d+) ?palavras/.exec(c))) return { palavras: +m[1], n: 60 }; if ((m = /(\d+) ?(?:frases?|linhas?|pontos?|topicos?|itens|paragrafos?)/.exec(c))) return { n: +m[1] }; if ((m = /(\d+) ?(?:%|por cento)/.exec(c))) return { fracao: +m[1] / 100 }; if (/\buma (?:frase|linha)\b/.test(c)) return { n: 1 }; if (/\b(?:bem )?(?:curt\w+|breve|rapid\w+|pequen\w+|enxut\w+)\b/.test(c)) return { n: 2 }; if (/\b(?:detalhad\w+|long\w+|complet\w+|grande)\b/.test(c)) return { fracao: .35, min: 8 }; return {}; }
  const listaMd = L => L.map(x => '- ' + x).join('\n');
  function respReuniao(d, r) {
    const T = r.tar.map(t => [t.quem || 'sem responsável', t.oq, t.quando || 'sem prazo']), sem = r.tar.filter(t => !t.quem).length, partes = ['# Resumo da reunião']; if (r.gente.length) partes.push('Quem falou: ' + r.gente.map(seguro).join(', ') + '.'); const F = r.O.map((f, i) => ({ ...f, i, titulo: false })), res = resume('', { F, n: limita(Math.round(F.length / 8), 2, 5) });
    partes.push('**Assunto principal**\n' + listaMd(res.frases.map(f => (f.quem ? seguro(f.quem) + ': ' : '') + seguro(corta(f.t, 220))))); partes.push('**Decisões**\n' + (r.dec.length ? listaMd(r.dec.map(f => seguro(corta(f.t, 240)))) : 'Não encontrei decisão dita com clareza.')); partes.push('**Tarefas**\n' + (T.length ? tabela(['Quem', 'O quê', 'Prazo'], T) : 'Não encontrei tarefa combinada.')); partes.push('**Dúvidas em aberto**\n' + (r.duv.length ? listaMd(r.duv.map(f => (f.quem ? seguro(f.quem) + ': ' : '') + seguro(corta(f.t, 200)))) : 'Nenhuma pergunta ficou sem resposta, pelo que achei.')); if (sem) partes.push('Falta combinar quem faz ' + (sem === 1 ? '1 tarefa' : sem + ' tarefas') + '.'); partes.push('Achei isso por padrões de frase. Confira antes de mandar para o grupo.'); const x = partes.join('\n\n');
    return { texto: x, fala: r.dec.length + (r.dec.length === 1 ? ' decisão, ' : ' decisões, ') + T.length + (T.length === 1 ? ' tarefa e ' : ' tarefas e ') + r.duv.length + (r.duv.length === 1 ? ' dúvida em aberto.' : ' dúvidas em aberto.'), hud: [r.dec.length + ' decis.', T.length + ' taref.', r.duv.length + ' duvid.'], quadro: T.length ? { tipo: 'tabela', titulo: 'Tarefas da reunião', conteudo: [['Quem', 'O quê', 'Prazo'], ...T] } : undefined, acoes: baixar('ata-da-reuniao', x), certeza: .75, assunto: { dono: 'linguagem', fez: 'resumo', doc: d.id } };
  }
  function daConversa(ctx) {
    const M = (ctx.mensagens || []).filter(m => textoMsg(m).trim()); if (!M.length) return { texto: 'Ainda não conversamos nada para resumir.', fala: 'Ainda não conversamos.', certeza: 1 }; const P = []; for (let i = 0; i < M.length; i++) if (M[i].de !== 'vamia') { const r = M.slice(i + 1).find(m => m.de === 'vamia'), t = r ? textoMsg(r) : ''; P.push([textoMsg(M[i]), frases(t.replace(/[*#|]/g, ' '))[0]?.t || '']); }
    const L = P.length > 12 ? (() => { const F = P.map((x, i) => ({ t: x[0] + ' ' + x[1], i, n: 12, par: i, abre: true })), { nota } = notas(F); return [...nota].sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0]).sort((a, b) => a - b).map(i => P[i]); })() : P, k = chaves(frases(P.map(x => x[0] + '. ' + x[1]).join('\n')), 6);
    return { texto: '# Resumo da nossa conversa\n\n' + listaMd(L.map(([a, b]) => '**' + seguro(corta(a, 110)) + '**' + (b ? ' → ' + seguro(corta(b, 150)) : ''))) + (k.length ? '\n\nAssuntos: ' + k.map(seguro).join(', ') + '.' : '') + (L.length < P.length ? '\n\nEscolhi ' + L.length + ' dos ' + P.length + ' pedidos.' : ''), fala: 'Falamos de ' + (k.slice(0, 3).join(', ') || 'poucas coisas') + '.', hud: hud(k.slice(0, 3).join(' ')), certeza: .85 };
  }
  hab('resumo', 'Resumo', 20, ['resuma este texto: …', 'faz um resumo em 3 frases', 'resuma a reunião', 'quais os pontos-chave desse arquivo', 'resume nossa conversa'], (p, ctx) => {
    const s = pede(p, RESU, 10); if (!s) { const a = ctx.assunto; if (a && a.dono === 'linguagem' && a.fez === 'resumo' && DOCS.has(a.doc) && /^(?:mais|bem mais|ainda mais|um resumo mais)? ?(?:curt|detalhad|long|breve|menor|maior|complet|enxut)\w*$/.test(p.norm)) return { certeza: .97, de: a, maior: /detalh|long|maior|compl/.test(p.norm) }; return null; }
    if (soLink(s.corpo)) return null; if (/\b(?:nossa|essa|a|toda|desta|dessa|minha|da) ?(?:nossa )?(?:conversa|papo|chat)\b/.test(s.cmd) && !s.corpo && !p.anexos.length) return { certeza: .96, s, conversa: true }; if (/^(?:do que|sobre o que)/.test(s.cmd) && !s.corpo && !p.anexos.length && !(REF.test(s.cmd) && docAtivo(ctx))) return null; const k = tem(p, s, ctx); if (k) return { certeza: s.corpo || p.anexos.length ? .96 : .85, s }; return !s.resto || /^(?:(?:em|o|a|um|esse|essa|este|esta|isso|texto|reuniao|documento|arquivo|curto|\d+|tres|duas|frases?|pdf|aqui|pra mim|para mim|da|do|de|desse|dessa|deste|anexo|contrato)\s?)+$/.test(s.resto) ? { certeza: .8, s, pede: true } : null;
  }, async (p, d, ctx) => {
    if (d.conversa) return daConversa(ctx); if (d.pede) return pedeTexto('resumo', d.s.cmd); let doc, c = d.s ? d.s.cmd : 'resuma', o = tamanho(c); if (!Object.keys(o).length && ctx.regras && /^(?:curt|brev|pequen)/.test(plano(ctx.regras.tamanho || ''))) o = { n: 2 }; if (d.de) { doc = DOCS.get(d.de.doc); o = { n: d.maior ? Math.ceil((d.de.n || 4) * 2) : Math.max(1, Math.floor((d.de.n || 4) / 2)) }; } else doc = await fonte(p, d.s, ctx); if (!doc) return p.anexos.length ? naoLi(p) : pedeTexto('resumo', c);
    const { gente, O } = falas(doc.texto.slice(0, 400000)), reu = /\b(?:reuniao|ata|decisoes|tarefas|pendencias)\b/.test(c) || gente.length > 1 && O.filter(f => f.quem).length >= 5 && gente.length < 40 && O.filter(f => f.quem).length > O.length * .6; if (reu && !/palavras?[- ]chave/.test(c)) return respReuniao(doc, reuniao(doc.texto.slice(0, 400000)));
    if (o.min && o.fracao) o.n = limita(Math.round(doc.F.length * o.fracao), Math.min(o.min, doc.F.length), 40); const r = resume(doc.texto, { ...o, F: doc.F }), de = doc.nome === 'texto colado' || doc.nome === 'mensagem anterior' ? '' : ' de ' + seguro(doc.nome), k = r.chaves.map(seguro), as = { dono: 'linguagem', fez: 'resumo', doc: doc.id, n: r.frases.length }, av = doc.F.slice(0, 5000).some(f => manda(f.t)) ? '\n\n' + avisoOrdem : ''; if (!r.frases.length) return { texto: 'Não achei frases completas para resumir. Palavras que aparecem: ' + (k.join(', ') || 'nenhuma') + '.' + av, certeza: .6, assunto: as };
    if (/palavras?[- ]chave/.test(c)) return { texto: '**Palavras-chave' + de + ':** ' + k.join(', ') + av, fala: k.slice(0, 4).join(', '), hud: hud(k.slice(0, 3).join(' ')), certeza: .85, assunto: as };
    const pontos = (/ponto|ideia|topico/.test(c) ? r.frases : r.ordem.slice(0, 5).sort((a, b) => a.i - b.i)).map(f => seguro(enxuga(f.t))), onde = doc.pg || r.total > 40 ? f => ' (' + doc.onde(f.ini) + ')' : () => ''; let x;
    if (/pontos?|ideias? principa|principais/.test(c)) x = '**Pontos-chave' + de + '**\n\n' + listaMd(pontos); else { x = '**Resumo' + de + '** (' + r.frases.length + ' de ' + pt(r.total) + ' frases)\n\n' + r.frases.map(f => seguro(f.t) + onde(f)).join('\n\n'); if (r.total > 12 && pontos.length > 2 && r.frases.length > 4) x += '\n\n**Pontos-chave**\n' + listaMd(pontos); }
    const tit = doc.F.filter(f => f.titulo && f.n > 0); if (r.total > 150 && tit.length > 2 && tit.length < 400 && !o.n) { const S = []; tit.forEach((t, i) => { const fim = tit[i + 1] ? tit[i + 1].i : doc.F.length, G = doc.F.slice(t.i + 1, fim).filter(f => !f.titulo); if (G.length > 5) S.push([t.t, G.slice().sort((a, b) => (/\d/.test(b.t) + PISTA.test(plano(b.t))) - (/\d/.test(a.t) + PISTA.test(plano(a.t))) || a.i - b.i)[0].t, G.length]); }); if (S.length > 1) x += '\n\n**Por partes**\n' + listaMd(S.slice(0, 15).map(([a, b]) => '**' + seguro(a) + '**: ' + seguro(corta(b, 180)))); }
    if (k.length) x += '\n\n**Palavras-chave:** ' + k.join(', '); x += av + (r.total < 5 ? '\n\nO texto já é curto; escolhi a parte central.' : '\n\nSão frases do próprio texto, escolhidas por cálculo. Pode faltar contexto.');
    return { texto: x, fala: corta(enxuga(r.ordem[0].t), 220), hud: hud(k.slice(0, 3).join(' ')), passos: [pt(r.palavras) + ' palavras em ' + pt(r.total) + ' frases', 'Dei nota a cada frase: palavras importantes, ligação com as outras, posição e pistas como “portanto”', 'Fiquei com ' + r.frases.length + ', evitando repetir ideia'], origem: de ? 'arquivo' : 'propria', certeza: .8, acoes: baixar('resumo', x), sugestoes: ['mais curto', 'mais detalhado'], assunto: as };
  });

  /* ---- pergunta sobre documento ---- */
  const DOCRE = new RegExp('\\b(?:' + DOCN + ')\\b'), PERGQ = /^(?:o que|que|qual|quais|quanto|quantos|quantas|quem|quando|onde|como|por que|tem|existe|ha|posso|pode|e (?:permitido|proibido|sobre)|preciso|procur\w+|ach[ae]|encontr\w+|busca|sobre|cita|mostra)\b/, EXPL = new RegExp('\\b(?:n[oa]|ness[ea]|nest[ea]|d[oa]|dess[ea]|dest[ea]|o|a|ess[ea]|est[ea]) (?:meu |minha )?(?:' + DOCN + ')\\b.*|\\b(?:' + DOCN + ') (?:fala|diz|menciona|cita|preve|traz|tem|explica)');
  hab('documento', 'Pergunta sobre documento', 25, ['o que o contrato fala sobre multa?', 'qual o prazo no documento?', 'quem assina esse contrato?'], (p, ctx) => {
    if (p.texto.length > 300 && !/pergunta:/i.test(p.texto)) return null; const m = /^(?:texto|leia|com base (?:no|nesse|neste) texto|responda[^:]*)\s*:([\s\S]+)\n\s*pergunta\s*:\s*(.+)$/i.exec(p.texto); if (m) return { certeza: .95, corpo: m[1], q: m[2] }; const q = p.norm.replace(PRE, ''), exp = EXPL.test(q) && PERGQ.test(q), seg = /^(?:e )?(?:sobre|quanto a|a respeito)\b/.test(p.norm); if (!PERGQ.test(q) && !seg || RESU.test(q) || /^como (?:escrev|faz|faco)/.test(q)) return null;
    if (/\b(?:compar|diferenc|mudou|abr[ei]|criar?|coluna|soma|media|grafico|erros?)\b/.test(q)) return null; const T = p.anexos.filter(textual); if (p.anexos.length) return T.length ? { certeza: exp ? .94 : /csv|sheet|excel/.test((T[0].tipo || '') + T[0].nome) ? .5 : .75, q: p.texto } : exp ? { certeza: .6, q: p.texto } : null; const d = docAtivo(ctx), a = ctx.assunto; if (exp && (d || anexoAntigo(ctx).length)) return { certeza: .92, q: p.texto }; if (d && a && a.dono === 'linguagem' && a.doc === d.id && seg) return { certeza: .85, q: p.texto };
    if (d && d.F.length < 4000 && p.palavras.length < 25) { const r = pergunta(d, p.texto); if (r.sel && r.sel[0].cob > .75 && r.sel[0].nuc) return { certeza: .7, q: p.texto }; } return exp && /\b(?:contrato|documento|arquivo|pdf|edital|regulamento|anexo)\b/.test(q) && /\b(?:fala|diz|menciona|preve|sobre)\b/.test(q) ? { certeza: .6, q: p.texto, sem: true } : null;
  }, async (p, d, ctx) => {
    let D = []; if (d.corpo) D = [fazDoc('texto colado', d.corpo)]; else if (p.anexos.length) { for (const a of p.anexos) { const x = await docDe(a); if (x) D.push(x); } if (!D.length) return naoLi(p); } else { const x = docAtivo(ctx) || (anexoAntigo(ctx)[0] && await docDe(anexoAntigo(ctx)[0])); if (x) D = [x]; } if (!D.length) return pedeTexto('resumo', 'resuma', 'o documento'); let mel = null; for (const x of D) { const r = pergunta(x, d.q); if (r.vazio) return HAB.resumo(p, { s: { cmd: 'resuma o documento', corpo: '', resto: '' } }, { ...ctx, assunto: { doc: x.id }, mensagens: [] }); if (!mel || r.sel && (!mel.r.sel || r.sel[0].s > mel.r.sel[0].s)) mel = { x, r }; } const { x, r } = mel, as = { dono: 'linguagem', fez: 'pergunta', doc: x.id };
    if (r.nada) return { texto: 'Não achei isso no documento **' + seguro(x.nome) + '**.' + (r.quase && r.quase[0] ? '\n\nO mais parecido foi: ' + cita(r.quase[0].f.t, 200) + ' (' + x.onde(r.quase[0].f.ini) + ')' : '') + '\n\nEle fala mais de: ' + chaves(x.F, 6).map(seguro).join(', ') + '.', fala: 'Não achei isso no documento.', hud: ['nao achei'], origem: 'arquivo', certeza: .8, assunto: as };
    const [a, ...o] = r.sel, av = r.sel.some(s => manda(s.f.t)) ? '\n\n' + avisoOrdem : ''; return { texto: (r.direto ? 'Pelo trecho, parece ser **' + seguro(r.direto) + '**.\n\n' : '') + cita(a.f.t, 500) + ' — ' + x.onde(a.f.ini) + (r.tipo && !r.direto ? '\n\nEsse trecho trata do assunto, mas não traz ' + ({ quanto: 'um número', quando: 'uma data ou prazo', quem: 'um nome' })[r.tipo] + '.' : '') + (o.length ? '\n\n**Outros trechos**\n' + listaMd(o.map(s => cita(s.f.t, 260) + ' — ' + x.onde(s.f.ini))) : '') + '\n\nDocumento: ' + seguro(x.nome) + '.' + (/contrato|edital|lei\b/.test(plano(x.nome + d.q)) ? ' Em caso de decisão importante, leia a cláusula inteira.' : '') + av, fala: r.direto ? r.direto + '. ' + corta(a.f.t, 160) : corta(a.f.t, 220), hud: hud(r.direto || a.f.t), origem: 'arquivo', certeza: r.certeza, assunto: as };
  });

  /* ---- comparação ---- */
  hab('compara', 'Comparar textos', 22, ['compare os dois textos: …', 'o que mudou entre as duas versões'], (p, ctx) => {
    const s = pede(p, /^(?:compar\w+|(?:qual|quais|mostra|ache|acha|veja|ve|encontr\w+|diz)?(?: e| sao)? ?(?:a |as )?diferencas?\b|o que mudou|que mudancas)/, 4); if (!s || /\b(?:preco|imagens|fotos|codigos?)\b/.test(s.cmd)) return null; if (p.anexos.length > 1) return { certeza: .93, s }; const falaTexto = /\b(?:textos?|versoes|versao|documentos|arquivos|contratos|frases|redacoes)\b/.test(s.cmd); if (s.corpo) { const d = doisTextos(s.corpo) || doisTextos(p.texto); return d && (falaTexto || d.every(x => x.trim().split(/\s+/).length > 3)) ? { certeza: .93, s, d } : falaTexto ? { certeza: .8, s, pede: true } : null; } const ant = doisTextos(p.texto); if (falaTexto && ant) return { certeza: .9, s, d: ant }; return falaTexto && /\b(?:dois|duas|esses|estes|essas|os|as)\b/.test(s.cmd) ? { certeza: .75, s, pede: true } : null;
  }, async (p, d, ctx) => {
    let A, B, na = 'texto 1', nb = 'texto 2'; if (d.d) [A, B] = d.d; else if (d.s && d.s.corpo && doisTextos(d.s.corpo)) [A, B] = doisTextos(d.s.corpo); else if (p.anexos.length > 1) { const x = await docDe(p.anexos[0]), y = await docDe(p.anexos[1]); if (!x || !y) return naoLi(p); A = x.texto; B = y.texto; na = x.nome; nb = y.nome; } else return pedeTexto('compara', 'compare os textos', 'os dois textos, com uma linha “---” entre eles,');
    const r = compara(A.trim(), B.trim()); if (r.igual) return { texto: 'Os dois textos são iguais' + (A.trim() === B.trim() ? '.' : ', tirando maiúsculas, acentos ou pontuação.'), fala: 'São iguais.', hud: ['iguais'], certeza: .95 }; const n = 12, mais = (L, k) => L.length > k ? '\n- … e mais ' + (L.length - k) : '', x = ['**' + pt(r.parecido * 100, 0) + '% das palavras em comum** entre ' + seguro(na) + ' e ' + seguro(nb) + '.'];
    if (r.numeros.length) x.push('**Números e datas que mudaram**\n' + listaMd(r.numeros.slice(0, n).map(([a, b, f]) => '“' + seguro(a || 'nada') + '” → “' + seguro(b || 'nada') + '” em ' + cita(f, 110))) + mais(r.numeros, n)); if (r.muda.length) x.push('**Frases alteradas**\n' + listaMd(r.muda.slice(0, n).map(m => cita(m.b.t, 200) + (m.o.length ? ': ' + m.o.slice(0, 5).map(([a, b]) => '“' + seguro(corta(a, 60) || 'nada') + '” virou “' + seguro(corta(b, 60) || 'nada') + '”').join('; ') : ''))) + mais(r.muda, n)); if (r.sai.length) x.push('**Só no primeiro**\n' + listaMd(r.sai.slice(0, n).map(f => cita(f.t, 200))) + mais(r.sai, n)); if (r.entra.length) x.push('**Só no segundo**\n' + listaMd(r.entra.slice(0, n).map(f => cita(f.t, 200))) + mais(r.entra, n));
    return { texto: x.join('\n\n'), fala: r.muda.length + ' frases alteradas, ' + r.sai.length + ' retiradas e ' + r.entra.length + ' novas.', hud: [r.muda.length + ' mudou', r.sai.length + ' saiu', r.entra.length + ' entrou'], certeza: .9 };
  });

  /* ---- tom ---- */
  const MIDIA = /\b(?:imagem|foto|desenho|tela|voz|video|audio|som|brilho|cor|cores|luz|codigo|programa|script|musica|logo|grafico|letra)\b/, PRET = /^(?:mais|menos|bem|um|uma|pouco|muito|isso|isto|ess[ea]s?|est[ea]s?|o|a|os|as|de|do|da|em|no|na|com|para|pra|num|numa|que|fique|seja|soe|tom|jeito|forma|modo|maneira|linguagem|versao|estilo|texto|frase|mensagem|e-?mail|carta|resposta|formal|formalmente|informal|profissional|educad[oa]|serio|descontraid[oa]|casual|leve|tecnic[oa]|persuasiv[oa]|convincente|clar[oa]|simples|objetiv[oa]|curt[oa]|enxut[oa]|diret[oa]|breve|menor|facil|entender|ler|respeitos[oa]|amigavel|didatic[oa]|minha|meu|seguinte|agora|por favor|ficar|venda|cientific[oa])$/;
  hab('tom', 'Mudar o tom', 18, ['deixa mais formal: oi prof, não vou conseguir ir', 'reescreve de um jeito descontraído: …', 'deixa esse texto mais curto'], (p, ctx) => {
    const s = pede(p, /^(?:deix\w+|torn\w+|reescrev\w+|pass\w+|mud\w+|coloc\w+|transform\w+|escrev\w+|faz|faca|melhor\w+|quero|versao|mais|menos|em tom|num tom|tom)\b/, 14); if (!s) return null; let c = s.cmd, q = achaTom(c); if (!q || MIDIA.test(c) || /\b(?:tabela|topicos|resumo|roteiro|contagem)\b/.test(c)) return null; if (!s.corpo && s.resto && s.resto.split(' ').length > 7 && !p.anexos.length) { const m = /\b(?:formal|informal|descontraid[oa]|tecnic[oa]|persuasiv[oa]|convincente|clar[oa]|curt[oa]|profissional|simples)\b,? /.exec(c), t = p.texto.normalize('NFC'), i = m ? plano(t).indexOf(m[0]) : -1; if (i >= 0 && t.slice(i + m[0].length).split(' ').length > 4) { const co = t.slice(i + m[0].length), f = FALADO.exec(plano(co)); s.corpo = f ? co.slice(f[0].length) : co; c = c.slice(0, m.index + m[0].length); } }
    if (!c.split(' ').slice(1).every(w => PRET.test(w)) || /^(?:quero|escrev|faz|faca|mais|menos)/.test(c) && !s.corpo && !/\b(?:tom|texto|jeito|isso|ess[ea]|est[ea]|versao)\b/.test(c) && !(ctx.assunto && ctx.assunto.dono === 'linguagem' && ctx.assunto.fez && anterior(ctx))) return null;
    const ok = tem(p, s, ctx) || !!anterior(ctx); if (!ok && !s.corpo) return REF.test(c) || /\btom\b/.test(c) ? { certeza: .7, s, q, pede: true } : null; return { certeza: s.corpo ? .94 : ctx.assunto && ctx.assunto.dono === 'linguagem' ? .93 : .6, s, q };
  }, async (p, d, ctx) => {
    const q = d.q || achaTom(d.s.cmd) || 'formal', D = d.pede ? null : d.s.corpo ? { texto: d.s.corpo } : await fonte(p, d.s, ctx); if (!D) return p.anexos.length ? naoLi(p) : pedeTexto('tom', d.s.cmd); const r = mudaTom(D.texto, q), L = r.mudou.filter(x => x[0] !== x[1]); if (r.texto.trim() === D.texto.trim()) return { texto: 'Minhas regras não acharam nada para mudar. O texto já parece ' + r.nome + '.', fala: 'Não achei o que mudar.', certeza: .7, assunto: { dono: 'linguagem', fez: 'texto' } };
    return saida('Texto ' + r.nome, r.texto, { antes: '**Versão ' + (r.nome.startsWith('mais') ? r.nome : 'em tom ' + r.nome) + ':**', depois: 'Fiz por regras e listas de palavras, ' + (L.length === 1 ? '1 troca' : L.length + ' trocas') + '. Releia antes de enviar.' + (q === 'persuasivo' ? ' Não acrescentei dado nenhum: números e provas só você tem.' : '') + (r.cortado ? ' Usei só os primeiros 100 mil caracteres.' : ''), passos: L.slice(0, 25).map(([a, b, m]) => (a || '(nada)') + ' → ' + (b || '(tirei)') + (m && m !== 'palavra' ? ' (' + m + ')' : '')), fala: corta(r.texto, 260), certeza: .75, sugestoes: ['formal', 'descontraido', 'curto'].filter(x => x !== q).map(x => 'deixa mais ' + ({ formal: 'formal', descontraido: 'descontraído', curto: 'curto' })[x]) });
  });

  /* ---- modelos de texto ---- */
  const fechaModelo = (id, c, falta) => { const M = MOD[id], f = completa(id, c), vaz = Object.keys(M.campos).filter(k => !c[k]), t = M.faz(f); return saida(maiu(M.nome), t, { md: true, antes: 'Aqui está o modelo de **' + M.nome + '**:', depois: (vaz.length ? 'Complete o que está entre colchetes. ' : /\[/.test(t) ? 'Confira o que está entre colchetes. ' : '') + 'É um modelo pronto: leia e ajuste antes de usar.', fala: 'O texto está pronto na tela.', certeza: .88, sugestoes: id === 'curriculo' || id === 'roteiro' ? undefined : ['deixa mais formal', 'deixa mais curto'] }); };
  const limpaC = c => { for (const k in c) if (k !== 'pedidoTodo') c[k] = seguro(c[k]).replace(/\|/g, '/').slice(0, 3000); return c; };
  function perguntaCampos(id, c, voz) { const M = MOD[id], F = Object.keys(M.campos).filter(k => !c[k]), q = F.length === 1 || voz ? M.campos[F[0]] : 'Para o ' + M.nome + ' ficar pronto, me diga:'; return { texto: (F.length === 1 || voz ? q : q + '\n\n' + F.map((k, i) => (i + 1) + '. ' + M.campos[k]).join('\n') + '\n\nPode responder uma por linha, na ordem, ou uma de cada vez. Se quiser pular, diga “faz assim mesmo”.'), fala: M.campos[F[0]], hud: hud(M.campos[F[0]]), certeza: 1, sugestoes: ['faz assim mesmo'], assunto: { dono: 'linguagem', espera: 'campo', hab: 'modelo', id, c, q } }; }
  hab('modelo', 'Modelos de texto', 16, ['escreve um e-mail ao professor pedindo mais prazo', 'faz um pedido de desculpas', 'cria um convite', 'monta meu currículo', 'roteiro de vídeo curto sobre reciclagem'], (p) => {
    const c = p.norm.slice(0, 400).replace(PRE, ''); if (/\b(?:imagem|arte|desenho|cartaz|logo|codigo|programa|poema|poesia|resum\w+|corrij\w+|revis\w+|traduz\w*|legenda (?:do|de|no) video)\b/.test(c.slice(0, 120))) return null; const f = FAZER.exec(c); let r = null; const alvo = c.split(/ (?:pedindo|dizendo|avisando|sobre|porque) /)[0].slice(0, 130); for (const id in MOD) if (MOD[id].re.test(id === 'professor' || id === 'desculpas' || id === 'reclamacao' || id === 'convite' || id === 'agradecimento' ? c.slice(0, 160) : alvo)) { r = id; break; } if (!r) return null;
    const ini = /^(?:um |uma |o |a |meu |minha )?(?:e-?mail (?:para|pra|pro|ao|de)|carta (?:de|para|pra|ao)|convite (?:para|de|pra)|bilhete|requerimento|roteiro (?:de|para|pra) (?:um |uma )?(?:video|reels?|tiktok|shorts?)|discurso (?:de|para|pra)|legenda (?:para|pra|de)|curriculo|pedido de desculpas?|reclamacao (?:para|contra|sobre))/.test(c); if (!f && !ini) return null; if (f && /^(?:quero|preciso|tem) ?$/.test(f[0].trim()) && /\b(?:ver|ler|abrir|mandar|enviar|responder|cancelar)\b/.test(c.slice(0, 40))) return null; if (/^como/.test(c) && r === 'email' && !/escrev|faz|faco/.test(c)) return null; return { certeza: f ? .9 : .8, id: r };
  }, (p, d, ctx) => {
    if (d.continua) {
      const e = d.continua, M = MOD[e.id], c = { ...e.c }, F = Object.keys(M.campos).filter(k => !c[k]); if (/^(?:faz assim mesmo|assim mesmo|pula(?: tudo)?|pular|nao sei|deixa em branco|tanto faz|pode fazer|com espacos?)$/.test(p.norm)) return fechaModelo(e.id, c);
      const L = p.texto.split(/\n+/).map(x => x.trim()).filter(Boolean), nu = L.map(x => /^(\d)\s*[.)-]\s*(.+)$/.exec(x)), pv = p.texto.split(/\s*;\s*/); if (nu.length && nu.every(Boolean)) nu.forEach(m => { const k = F[m[1] - 1]; if (k) c[k] = m[2]; }); else if (L.length > 1 && L.length <= F.length) L.forEach((x, i) => { c[F[i]] = x; }); else if (pv.length === F.length && F.length > 1) pv.forEach((x, i) => { c[F[i]] = x; }); else c[F[0]] = p.texto;
      if (c.nome) c.nome = c.nome.replace(/^(?:meu nome é|me chamo|sou o|sou a|eu sou)\s+/i, ''); limpaC(c); return Object.keys(M.campos).some(k => !c[k]) ? perguntaCampos(e.id, c, p.voz || L.length < 2 && F.length > 1) : fechaModelo(e.id, c);
    }
    const c = limpaC(pegaCampos(d.id, p.texto)), eu = ctx.regras && ctx.regras.nome; if (!c.nome && 'nome' in MOD[d.id].campos && typeof eu === 'string' && eu.trim() && !/requerimento|curriculo|demissao/.test(d.id)) c.nome = seguro(eu.trim()).slice(0, 80); return Object.keys(MOD[d.id].campos).some(k => !c[k]) && !/\b(?:modelo|exemplo) de\b/.test(p.norm) ? perguntaCampos(d.id, c, p.voz) : fechaModelo(d.id, c);
  });

  /* ---- revisão, contagem e dúvidas de português ---- */
  const DUV = [[/\bmas\b.*\bmais\b|\bmais\b.*\bmas\b/, '**Mas** é igual a “porém”: Queria ir, **mas** choveu.\n**Mais** é o contrário de “menos”: Quero **mais** bolo.\n\nTroque por “porém”. Se der certo, é **mas**.'], [/\bmau\b.*\bmal\b|\bmal\b.*\bmau\b/, '**Mau** é o contrário de “bom”: um **mau** dia.\n**Mal** é o contrário de “bem”: dormi **mal**.'], [/\bpor ?que\b.*\b(?:por ?que|porques?|junto|separado)\b|\b(?:4|quatro) porques\b/, '**Por que** (pergunta): Por que você saiu?\n**Por quê** (fim da pergunta): Saiu por quê?\n**Porque** (resposta): Porque estava tarde.\n**Porquê** (o motivo): Não sei o porquê.'], [/\bha\b (?:ou|e) (?:o )?a\b|\ba\b ou (?:o )?ha\b/, '**Há** é tempo que já passou, ou “existe”: Moro aqui **há** dois anos.\n**A** é tempo que vai chegar ou distância: Volto daqui **a** dois dias.\n\nSe dá para trocar por “faz”, use **há**.'], [/\bonde\b (?:ou|e) aonde\b|\baonde\b (?:ou|e) onde\b/, '**Onde** é lugar parado: Onde você mora?\n**Aonde** é para onde se vai: Aonde você vai?'], [/\bmim\b.*\beu\b|\beu\b (?:ou|e) mim\b/, '**Para eu** + verbo: É para **eu** fazer.\n**Para mim** sem verbo depois: O presente é para **mim**.'], [/\bsenao\b.*\bse nao\b|\bse nao\b.*\bsenao\b/, '**Senão** é “caso contrário”: Corra, senão perde o ônibus.\n**Se não** é condição: Se não chover, eu vou.'], [/\ba gente\b (?:ou|e) agente\b|\bagente\b (?:ou|e) a gente\b/, '**A gente** é “nós”: A gente vai.\n**Agente** é uma pessoa com função: agente de saúde.'], [/\bcrase\b/, 'Use **à** quando há “a” + “a”: Vou **à** escola (vou ao colégio).\n\nTeste: troque por uma palavra masculina. Se virar “ao”, tem crase.\nNão há crase antes de verbo, de palavra masculina ou de “você”.'], [/\bmeio\b (?:ou|e) meia\b|\bmeia\b (?:ou|e) meio\b/, '**Meio** (“um pouco”) não muda: Ela está **meio** cansada.\n**Meia** é metade: **meia** xícara, meio-dia e **meia**.']];
  hab('revisao', 'Revisão de português', 20, ['corrige esse texto: eu fui a escola ontem mais nao vi ninguem', 'tem erro nessa frase: …', 'mas ou mais?'], (p, ctx) => {
    if (p.norm.length < 90 && /\b(?:ou|diferenca|quando (?:usar|uso|usa)|como (?:usar|uso)|regra|usa(?:r|-se)?|porques)\b|\?$/.test(p.norm) && !/:/.test(p.texto)) { const x = DUV.find(d => d[0].test(p.norm)); if (x && (/\b(?:ou|diferenca|quando|usar|uso|regra|porques)\b/.test(p.norm)) && p.palavras.length < 13) return { certeza: /\b(?:quando|usar|uso|diferenca|regra|porques|crase)\b/.test(p.norm) || p.palavras.length < 6 ? .9 : .5, x }; }
    const s = pede(p, /^(?:corrij\w+|corrig\w+|revis\w+|confer\w+|(?:ach\w+|encontr\w+|mostra|aponta|veja|ve) (?:os |se tem |se ha )?erros?|tem (?:algum |alguns )?erros?|(?:esta|ta) (?:certo|correto|escrito certo)|pontu\w+|faz (?:a |uma )?(?:revisao|correcao)|coloca (?:os )?(?:acentos|virgulas|pontuacao))\b/, 6); if (!s || /\b(?:codigo|programa|python|javascript|script|funcao|conta|calculo|exercicios?|postura|hora|materia|capitulo|prova|soma|equacao)\b/.test(s.cmd)) return null; const pt2 = /\b(?:textos?|frase|portugues|ortografia|gramatica|redacao|erros?|mensagem|e-?mail|isso|carta|acentos|virgulas|pontuacao|paragrafo|bilhete)\b/.test(s.cmd); if (!s.corpo && !pt2 || !s.corpo && s.resto.split(' ').length > 6) return null; if (tem(p, s, ctx)) return { certeza: pt2 || !s.resto ? .95 : .8, s }; return { certeza: .75, s, pede: true };
  }, async (p, d, ctx) => {
    if (d.x) return { texto: d.x[1], fala: corta(d.x[1].replace(/\*/g, ''), 220), certeza: .97 }; const D = d.pede ? null : d.s.corpo ? { texto: d.s.corpo } : await fonte(p, d.s, ctx); if (!D) return p.anexos.length ? naoLi(p) : pedeTexto('revisao', 'corrija o texto'); await carregaLingua(); const r = revisa(D.texto), n = r.erros.length, conf = r.confira.length ? '\n\n**Vale conferir**\n' + listaMd(r.confira.slice(0, 10)) : ''; if (r.texto === D.texto.trim() || !n) return { texto: 'Não encontrei erro com as minhas regras. Elas pegam os erros mais comuns, não todos.' + conf, fala: 'Não encontrei erro.', hud: ['sem erros'], certeza: .7 };
    return saida('Texto corrigido', r.texto, { antes: '**Texto corrigido** (' + (n === 1 ? '1 mudança' : n + ' mudanças') + '):', depois: '**O que mudei**\n' + listaMd(r.erros.slice(0, 25).map(([a, b, m]) => '“' + seguro(a.trim()) + '” → “' + seguro(b.trim()) + '”' + (m ? ': ' + m : ''))) + (n > 25 ? '\n- … e mais ' + (n - 25) : '') + conf + '\n\nA revisão é por regras: pode deixar passar erro ou estranhar algo certo.' + (r.cortado ? ' Revisei só os primeiros 100 mil caracteres.' : ''), fala: n === 1 ? 'Corrigi um ponto.' : 'Corrigi ' + n + ' pontos.', hud: [n + ' erros'], certeza: .8 });
  });
  hab('contagem', 'Contagem e legibilidade', 14, ['quantas palavras tem: …', 'esse texto é fácil de ler?', 'tempo de leitura deste arquivo'], (p, ctx) => {
    const s = pede(p, /^(?:quant[ao]s (?:palavras|letras|frases|linhas|caracteres|paragrafos|silabas)\b|cont[ae]r? (?:as |os |quantas )?(?:palavras|letras|caracteres|frases)|(?:qual (?:e )?o )?tempo de leitura|(?:qual (?:e )?a )?legibilidade|(?:qual (?:e )?o )?nivel de leitura|(?:ess[ea]|est[ea]|o) texto e (?:facil|dificil))/, 7); if (!s) return null; const m = /\b(?:palavra|nome) ([\p{L}-]{2,40})$/u.exec(s.orig.replace(/["“”?!.\s]+$/, '')); if (!s.corpo && m) return { certeza: .85, w: m[1] }; if (/\bsilabas\b/.test(s.m[0]) && !s.corpo) return null; return tem(p, s, ctx) && (s.corpo || REF.test(s.cmd) || p.anexos.length) ? { certeza: .9, s } : null;
  }, async (p, d, ctx) => {
    if (d.w) { const S = silabas(d.w), n = (d.w.match(/\p{L}/gu) || []).length; return { texto: '**' + seguro(d.w) + '** tem ' + n + ' letras e ' + S.length + (S.length === 1 ? ' sílaba' : ' sílabas') + ': ' + S.join('-') + '.', fala: n + ' letras e ' + S.length + ' sílabas.', hud: [n + ' letras', S.length + ' silab.'], certeza: .93 }; } const D = await fonte(p, d.s, ctx); if (!D) return naoLi(p); const m = mede(D.texto); if (!m.palavras) return { texto: 'Não há palavras nesse texto.', certeza: 1 }; return { texto: tabela(['Medida', 'Valor'], [['Palavras', pt(m.palavras)], ['Palavras diferentes', pt(m.unicas)], ['Letras', pt(m.letras)], ['Caracteres (sem espaço)', pt(m.car) + ' (' + pt(m.semEspaco) + ')'], ['Frases', pt(m.frases)], ['Parágrafos', pt(m.pars)], ['Palavras por frase', pt(m.asl, 1)], ['Tempo de leitura', minutos(m.leitura)], ['Tempo falando', minutos(m.fala)], ['Facilidade de leitura', m.flesch + ' de 100: ' + m.nivel]]) + (m.longa && m.longa.n > 30 ? '\n\nFrase mais longa (' + m.longa.n + ' palavras): ' + cita(m.longa.t, 160) : '') + '\n\nA facilidade usa o índice Flesch adaptado ao português; as sílabas são contadas por regra, então é aproximada.' + (m.palavras < 30 ? ' Em texto curto, ela varia muito.' : ''), fala: m.palavras + ' palavras. Leva ' + minutos(m.leitura) + ' para ler.', hud: [m.palavras + ' palav.', corta(minutos(m.leitura), 10)], certeza: .9 };
  });

  /* ---- análise crítica e negócio ---- */
  hab('critica', 'Análise crítica', 16, ['analise esse argumento: …', 'tem falácia nesse texto?', 'aponte as contradições'], (p, ctx) => {
    const s = pede(p, /^(?:(?:analis\w+|critiqu\w+|critic\w+|avali\w+|apont\w+|ach\w+|encontr\w+|mostr\w+|faz\w*|faca|tem|ha|quais|identifi\w+|procur\w+|esse|essa|isso|e|qual)\b.*\b(?:argument\w+|falacias?|critic\w+|contradic\w+|contradit\w+|furos?|raciocinio|logica d\w+|exageros?)\b)/, 6); if (!s || /\b(?:codigo|negocio|filme|ponto critico)\b/.test(s.cmd) || /^(?:qual|quais|ha|tem|e) .*\b(?:tipos?|exemplos?|principais)\b/.test(s.cmd)) return null; return tem(p, s, ctx) && (s.corpo || p.anexos.length || REF.test(s.cmd)) ? { certeza: .92, s } : REF.test(s.cmd) ? { certeza: .75, s, pede: true } : null;
  }, async (p, d, ctx) => {
    const D = d.pede ? null : await fonte(p, d.s, ctx); if (!D) return p.anexos.length ? naoLi(p) : pedeTexto('critica', 'analise o argumento'); const r = critica(D.texto), x = []; const G = new Map(); r.A.forEach(a => (G.get(a.n) || G.set(a.n, []).get(a.n)).push(a)); if (G.size) x.push('**Pontos fracos do argumento**\n' + [...G].slice(0, 10).map(([n, L]) => '- **' + n + '**: ' + L.slice(0, 2).map(a => cita(a.f.t, 130)).join(' e ') + (L.length > 2 ? ' e mais ' + (L.length - 2) : '') + '. ' + L[0].d).join('\n')); if (r.num.length) x.push('**Números sem fonte**\n' + listaMd(r.num.slice(0, 6).map(f => cita(f.t, 150)))); if (r.con.length) x.push('**Possíveis contradições**\n' + listaMd(r.con.map(([a, b, m]) => cita(a.t, 110) + ' e ' + cita(b.t, 110) + ' (' + m + ')'))); const bom = [r.fontes && (r.fontes === 1 ? '1 frase cita' : r.fontes + ' frases citam') + ' fonte', r.porque && (r.porque === 1 ? '1 frase explica' : r.porque + ' frases explicam') + ' o porquê'].filter(Boolean); if (bom.length) x.push('**A favor:** ' + bom.join('; ') + '.'); const k = G.size + r.num.length + r.con.length;
    return { texto: (k ? '' : 'Não encontrei falácia, número solto nem contradição pelos meus padrões. Isso não prova que o texto está certo.\n\n') + x.join('\n\n') + '\n\nProcuro sinais por padrão de frase. Não sei se os fatos são verdadeiros: confira a fonte.', fala: k ? 'Achei ' + k + (k === 1 ? ' ponto' : ' pontos') + ' para conferir. ' + (G.size ? 'O primeiro é ' + [...G.keys()][0].toLowerCase() + '.' : '') : 'Não achei falha pelos meus padrões.', hud: [k + ' pontos'], certeza: .7, assunto: { dono: 'linguagem', fez: 'critica' } };
  });
  const EQ = /\bponto de equilibrio\b|\bquantos? .{0,25}\b(?:preciso|tenho que|devo) vender (?:para|pra) (?:cobrir|empatar|pagar|nao ter prejuizo)|\bbreak ?-?even\b/, textoEq = r => (r.u === null ? 'Com preço de ' + real(r.preco) + ' e custo de ' + real(r.vari) + ', cada venda ' + (r.mc < 0 ? 'dá prejuízo de ' + real(-r.mc) : 'não deixa sobra') + '. Não existe ponto de equilíbrio: suba o preço ou baixe o custo.' : 'Você precisa vender **' + pt(r.u) + ' unidades por mês** para empatar, cerca de ' + pt(r.u / 30, 1) + ' por dia. Isso dá ' + real(r.receita) + ' em vendas.' + (r.lucro !== null ? '\n\nVendendo ' + pt(r.qtd) + ' por mês, o resultado é ' + (r.lucro >= 0 ? '**lucro de ' + real(r.lucro) : '**prejuízo de ' + real(-r.lucro)) + '**.' : '') + (r.meses ? ' O investimento de ' + real(r.inv) + ' volta em cerca de ' + pt(r.meses, 1) + ' meses.' : '')), contaEq = r => ['Sobra por unidade: ' + real(r.preco) + ' - ' + real(r.vari) + ' = ' + real(r.mc)].concat(r.u ? [real(r.fixo) + ' ÷ ' + real(r.mc) + ' = ' + pt(r.fixo / r.mc) + ', arredondado para ' + r.u] : []);
  hab('negocio', 'Plano de negócio', 17, ['analise meu plano de negócio: …', 'ponto de equilíbrio com custo fixo de 2000, preço 15 e custo 6'], (p, ctx) => {
    if (p.texto.length < 600 && EQ.test(p.norm)) return /^(?:o que e|o que significa|explica)\b/.test(p.norm) && !/\d/.test(p.norm) ? null : { certeza: .92, eq: true }; const s = pede(p, /^(?:(?:analis\w+|avali\w+|critic\w+|critiqu\w+|revis\w+|chec\w+|confer\w+|o que falta|checklist|lista de checagem|ve|veja|olha|me ajuda com|faz|monta|cria)\b.*\b(?:plano de negocios?|ideia de negocio|meu negocio|modelo de negocio|startup)\b|(?:meu |minha )?(?:plano de negocios?|ideia de negocio))/, 6); return s && !/^o que e\b/.test(s.cmd) ? { certeza: .92, s } : null;
  }, async (p, d, ctx) => {
    if (d.eq) { const r = equilibrio(p.texto); if (r.falta) return { texto: 'Para calcular o ponto de equilíbrio, falta: **' + r.falta.join('**, **') + '**.\n\nMe diga assim: “ponto de equilíbrio com custo fixo de 2000, preço 15 e custo 6”.', fala: 'Falta ' + r.falta.join(' e ') + '.', certeza: 1 }; return { texto: textoEq(r) + '\n\nNão inclui imposto nem taxa de cartão, a menos que estejam nos custos que você passou.', fala: r.u ? 'Precisa vender ' + r.u + ' por mês para empatar.' : 'Assim cada venda dá prejuízo ou não sobra nada.', hud: r.u ? [r.u + ' unid.', 'por mes'] : ['sem lucro'], passos: contaEq(r), certeza: .93 }; }
    const D = d.s.corpo || p.anexos.length || REF.test(d.s.cmd.replace(/\bplano\b.*/, '')) ? await fonte(p, d.s, ctx) : null; if (!D || D.texto.length < 25) { if (p.anexos.length) return naoLi(p); const q = 'Conte seu plano na próxima mensagem. Tente responder:'; return { texto: q + '\n\n' + PLANO.map(([n, , t]) => '- **' + n + '**: ' + t).join('\n'), fala: 'Conte seu plano: quem compra, preço, custo e concorrentes.', certeza: 1, assunto: { dono: 'linguagem', espera: 'texto', hab: 'negocio', cmd: 'analise meu plano de negocio', q } }; }
    const F = frases(D.texto), ok = [], falta = []; for (const [n, re, t] of PLANO) { const f = F.find(f => re.test(plano(f.t))); f ? ok.push([n, f]) : falta.push([n, t]); } const pl = plano(D.texto), al = []; if (/\b(?:nao (?:tem|temos|tenho|ha|existe\w*) (?:nenhum )?concorren\w+|sem concorren\w+)\b/.test(pl)) al.push('“Sem concorrente” quase nunca é verdade: veja o que as pessoas usam hoje no lugar.'); if (/\b(?:todo mundo|qualquer pessoa|todas as pessoas|publico geral)\b/.test(pl)) al.push('“Todo mundo” não é um público. Escolha um grupo para começar.'); if (/\b(?:lucro (?:certo|garantido)|sem risco|garantid[oa])\b/.test(pl)) al.push('Não existe lucro garantido. Escreva o que pode dar errado.'); const e = equilibrio(D.texto);
    return { texto: '**Seu plano cobre ' + ok.length + ' de ' + PLANO.length + ' pontos.**\n\n' + (falta.length ? '**O que falta responder**\n' + listaMd(falta.map(([n, t]) => '**' + n + '**: ' + t)) + '\n\n' : '') + (ok.length ? '**O que já aparece**\n' + listaMd(ok.map(([n, f]) => '**' + n + '**: ' + cita(f.t, 110))) + '\n\n' : '') + (al.length ? '**Atenção**\n' + listaMd(al) + '\n\n' : '') + (e.falta ? (e.tem ? 'Para eu calcular o ponto de equilíbrio, falta: ' + e.falta.join(', ') + '.\n\n' : '') : '**Ponto de equilíbrio**\n' + textoEq(e) + '\n\n') + 'Confiro se cada assunto aparece no texto, não se a ideia vai dar certo.', fala: 'Seu plano cobre ' + ok.length + ' de ' + PLANO.length + ' pontos.' + (falta.length ? ' Falta falar de ' + falta.slice(0, 3).map(x => x[0].toLowerCase()).join(', ') + '.' : ''), hud: [ok.length + ' de ' + PLANO.length, ...hud(falta.slice(0, 3).map(x => x[0]).join(' ')).slice(0, 3)], passos: e.falta ? undefined : contaEq(e), certeza: .75, assunto: { dono: 'linguagem', fez: 'critica' } };
  });

  /* ---- gírias, siglas, ironia e sentimento ---- */
  const falaG = g => '**' + g.termo + '**: ' + g.sig + (LUGAR[g.onde] ? '. Uso: ' + LUGAR[g.onde] : '') + (g.troca ? '. Em tom neutro: ' + g.troca : '') + '.', REGIAO = [['BA', /\bbahia|\bbaian/], ['CE', /\bceara|\bcearense/], ['PE', /\bpernambuc|\brecife/], ['NE', /\bnordest/], ['RJ', /\brio\b|\bcarioca|\brio de janeiro/], ['SP', /\bpaulist|\bsao paulo|\bsp\b/], ['MG', /\bminas|\bmineir/], ['RS', /\bgauch|\brio grande do sul|\bsul\b/], ['PR', /\bparana/], ['AM', /\bamazon|\bnorte\b/], ['PA', /\bpara\b(?= *$)|\bparaens/], ['internet', /\binternet|\bjovens|\btiktok|\bgeracao z/], ['jogos', /\bjogos?|\bgamer|\bgames?/]];
  hab('giria', 'Gírias e siglas', 15, ['o que significa farmar aura', 'gírias da Bahia', 'traduz as gírias: mano, tô de boa', 'o que significa a sigla IBGE'], (p) => {
    if (p.texto.length > 1500) return null; const n = p.norm.replace(/[?!.]+$/, '').replace(PRE, ''); let m; if (/^(?:(?:quais|diz|lista|mostra|ensina|fala|conta|quero|sabe|me da|uma?s?|algumas|mais)(?: sao| me)? ?(?:as |uma |umas |algumas |mais )*)?(?:girias?|expressoes)(?: (?:d[aeo]s?|d[aeo] estado|para|usadas n[ao]s?|n[ao]) .+| brasileiras?| atuais?| nordestinas?| mineiras?| gauchas?| cariocas?| paulistas?| baianas?)?$/.test(n) && (REGIAO.some(r => r[1].test(n)) || /brasil|atuais|^(?:diz|lista|mostra|ensina|uma|umas|algumas|quais).*girias?$/.test(n))) return { certeza: .9, reg: (REGIAO.find(r => r[1].test(n)) || [null])[0], uma: /\buma giria\b/.test(n) };
    const s = pede(p, /^(?:traduz\w*|explic\w+|decifr\w+|quais (?:sao )?(?:as )?|o que (?:significam?|querem? dizer)|entend\w+)(?: \w+)? ?(?:as |a |essas? |estas? )?(?:girias?|expressoes)\b/, 3); if (s && s.corpo) return { certeza: .94, txt: s.corpo };
    if (!(m = /^(?:(?:o )?que (?:e que )?(?:significa|quer dizer|e|seria)|qual (?:e )?o significado d[aeo]|significado d[aeo]|sentido d[aeo]|traduz(?:a|ir)?(?: a giria)?|explica(?: o que (?:e|significa))?|defin\w+) (?:(?:o |a |uma? )?(?:giria|expressao|sigla|palavra|termo|gria) )?["“']?(.{1,60}?)["”']?(?: (?:na|em|como) giria| no nordeste| na internet)?$/.exec(n))) return null; const marca = /\b(?:giria|expressao)\b/.test(n), sg = /\bsigla\b/.test(n), forte = /^(?:o )?que (?:e que )?(?:significa|quer dizer)|significado|sentido/.test(n), o = plano(p.texto.normalize('NFC')), i = o.lastIndexOf(m[1]), t = i >= 0 ? p.texto.normalize('NFC').slice(i, i + m[1].length) : m[1], sig = SIGLAS.get(m[1].replace(/\./g, '')), g = achaGiria(t) || achaGiria(t.replace(/^(?:um|uma|o|a) /i, ''));
    if (sg && !sig) return null; if (sig && !marca && (sg || forte || /[A-Z]{2}/.test(t))) return { certeza: sg ? .95 : .85, sig, t }; if (g) return { certeza: marca ? .95 : forte ? .88 : g.duplo || COMUNS.has(m[1]) || g.vars[0].split(' ').length < 2 && /^(?:traduz|defin|explic)/.test(n) ? .4 : .66, g }; if (forte && giriasNo(t).filter(x => !x.talvez).length) return { certeza: .72, txt: t }; return marca ? { certeza: .7, nada: t } : null;
  }, (p, d) => {
    const fim = o => ({ certeza: .9, assunto: { dono: 'linguagem', fez: 'giria' }, ...o }); if (d.sig) return fim({ texto: '**' + d.t.toUpperCase().replace(/\./g, '') + '**: ' + maiu(d.sig) + '.', fala: d.sig + '.', hud: hud(d.sig) }); if (d.g) return fim({ texto: falaG(d.g) + (d.g.duplo ? '\n\nTem mais de um sentido: quem decide é a frase.' : ''), fala: d.g.termo + ': ' + d.g.sig + '.', hud: hud(d.g.sig) }); if (d.nada) return { texto: '“' + seguro(d.nada) + '” não está na minha lista de gírias. Me conte a frase inteira em que ela apareceu, ou pergunte para quem falou.', fala: 'Não conheço essa gíria.', certeza: .8, naoSei: true };
    if (d.txt) { const L = giriasNo(d.txt); if (!L.length) return { texto: 'Não reconheci gíria nesse texto.', fala: 'Não achei gíria.', certeza: .7 }; const r = mudaTom(d.txt, 'formal'); return fim({ texto: listaMd(L.map(g => falaG(g) + (g.talvez ? ' Pode estar no sentido comum.' : ''))) + '\n\n**Em tom neutro:** ' + seguro(r.texto) + '\n\nA versão neutra é feita por troca de palavras.', fala: r.texto, certeza: .8 }); }
    const T = unico([...girias().values()]).filter(g => (!d.reg || g.onde === d.reg) && !/pode ofender|grosseiro|droga/.test(g.sig)).sort(() => Math.random() - .5).slice(0, d.uma ? 1 : 10); return fim({ texto: (d.uma ? '' : '**Gírias' + (d.reg ? ': ' + LUGAR[d.reg] : ' do Brasil') + '**\n\n') + listaMd(T.map(g => '**' + g.termo + '**: ' + g.sig + (d.reg ? '' : ' (' + LUGAR[g.onde] + ')'))), fala: T.slice(0, 2).map(g => g.termo + ': ' + g.sig).join('. ') });
  });
  hab('ironia', 'Ironia e sentimento', 15, ['isso é ironia? “que ótimo, choveu de novo”', 'qual o sentimento desse comentário: …'], (p, ctx) => {
    const s = pede(p, /^(?:.{0,30}\b(?:ironi\w+|sarcas\w+|debochad\w+|deboche)\b|(?:analis\w+|qual|detect\w+|diz|ve|veja|classific\w+|descobr\w+)\b.{0,25}\b(?:sentimentos?|emoca?o?e?s|humor|tom)\b|.{0,24}\b(?:positiv[oa]|negativ[oa]) ou (?:positiv[oa]|negativ[oa])\b|o que (?:ele|ela|a pessoa|voce acha que) .{0,16}quis dizer|duplo sentido)/, 5); if (!s || /\b(?:numero|sinal|imagem|foto|musica|exemplos?|figura de linguagem|voz)\b/.test(s.cmd) || achaTom(s.cmd)) return null; return s.corpo || p.anexos.length ? { certeza: .93, s } : /\b(?:isso|ess[ea]|est[ea]|ele|ela|texto|mensagem|acima)\b/.test(s.cmd) && anterior(ctx) ? { certeza: .75, s } : /\b(?:ess[ea]|est[ea]|isso)\b/.test(s.cmd) ? { certeza: .6, s, pede: true } : null;
  }, async (p, d, ctx) => {
    const D = d.pede ? null : await fonte(p, d.s, ctx); if (!D) return p.anexos.length ? naoLi(p) : pedeTexto('ironia', 'qual o sentimento desse texto', 'a frase'); const t = D.texto, i = ironia(t), s = sentimento(t), g = giriasNo(t).filter(x => x.talvez && !/^(?:meu|dai|so|on|off|real|turma|kit|social|de repente|passado|falou|meus)$/.test(plano(x.visto))).slice(0, 4), rot = i.avesso && s.rot !== 'negativo' ? 'negativo' : s.rot, c = Math.round((i.avesso ? Math.min(s.certeza, .65) : s.certeza) * 100);
    return { texto: '**Ironia:** ' + (i.grau === 'sem sinais' ? 'não vi sinais' : 'chance ' + i.grau + ' (' + Math.round(i.nota * 100) + '%)') + '.' + (i.sinais.length ? '\n' + listaMd(i.sinais.map(maiu)) : '') + '\n\n**Sentimento:** ' + rot + (i.avesso ? ', se a frase for mesmo irônica' : '') + ' (certeza ' + c + '%).' + (s.palavras.length ? ' Palavras que pesaram: ' + s.palavras.map(seguro).join(', ') + '.' : '') + (s.emocoes.length && !i.avesso ? '\n\n**Emoção provável:** ' + s.emocoes.join(', ') + '.' : '') + (g.length ? '\n\n**Pode ter mais de um sentido:**\n' + listaMd(g.map(x => '**' + x.visto + '**: ' + x.sig)) : '') + (RISCO.test(plano(t)) ? '\n\nEsse texto fala em se machucar. Se for você ou alguém próximo, ligue 188 (CVV, de graça, 24 horas) ou 192 se houver perigo agora.' : '') + '\n\nJulgo só pelas palavras. O tom de voz e a história entre vocês contam mais.', fala: (i.nota >= .4 ? 'Parece ironia. ' : 'Não parece ironia. ') + 'Sentimento ' + rot + '.' + (RISCO.test(plano(t)) ? ' Se alguém pensa em se machucar, ligue 188.' : ''), hud: hud((i.nota >= .4 ? 'ironia ' : '') + rot), certeza: .7 };
  });

  /* ---- palavras e poemas ---- */
  const achado = (t, re) => { t = t.normalize('NFC').replace(/["“”?!.]+/g, '').trim(); const m = re.exec(plano(t)); if (!m) return null; const x = m[m.length - 1], i = plano(t).lastIndexOf(x); return t.slice(i, i + x.length).trim(); };
  hab('palavras', 'Brincar com palavras', 13, ['o que rima com coração', 'sinônimo de bonito', 'anagrama de amor', 'acróstico com o nome Ana', 'cria uma sigla para Grupo de Estudos de Física'], (p) => {
    if (p.texto.length > 160) return null; const t = p.texto; let w; if ((w = achado(t, /\brim(?:a|am|as|ar|ando) (?:com|para|pra|de)(?: a palavra)? ([a-z-]{1,30})$/))) return { certeza: .95, k: 'rima', w }; if ((w = achado(t, /\b(?:sinonimos?|outr[ao]s? (?:palavras?|jeitos? de (?:falar|dizer))) (?:de|para|da|do|pra)?(?: a palavra)? ?([a-z-]{2,30})$/))) return { certeza: .95, k: 'sin', w }; if ((w = achado(t, /\b(?:antonimos?|contrario|oposto) d[aeo](?: palavra)? ([a-z-]{2,30})$/))) return { certeza: .93, k: 'ant', w };
    const m = /^["“]?([\p{L} ]{2,30}?)["”]? (?:e|é) (?:um )?anagrama de ["“]?([\p{L} ]{2,30})/iu.exec(t); if (m) return { certeza: .95, k: 'eana', w: m[1], w2: m[2] }; if ((w = achado(t, /\banagramas? (?:de|da|do|com|para)(?: (?:a palavra|o nome|as letras de))? ([a-z -]{2,30})$/))) return { certeza: .95, k: 'ana', w }; if ((w = achado(t, /\bacrosticos? (?:com|de|para|do|da|pra)(?: (?:o nome|a palavra|nome))? ?(?:d[aeo] )?([a-z -]{2,20})$/))) return { certeza: .95, k: 'acro', w }; if (/^(?:oi |vamia,? |me )*(?:cri\w+|faz|faca|invent\w+|suger\w+|mont\w+|da)\b.*\b(?:siglas?|acronimos?)\b/.test(p.norm) && (w = achado(t, /\b(?:siglas?|acronimos?) (?:para|de|com|pra|do|da)(?: (?:o|a|meu|minha))? (.{3,90})$/))) return { certeza: .93, k: 'sigla', w }; return null;
  }, async (p, d) => {
    if (/rima|ana/.test(d.k)) await carregaLingua(); const w = seguro(d.w), diz = (texto, fala, h, c = .9) => ({ texto, fala, hud: hud(h || fala), certeza: c }); if (d.k === 'rima') { const L = rimas(d.w); return L.length ? diz('Rimam com **' + w + '**: ' + L.join(', ') + '.', L.slice(0, 5).join(', '), L.slice(0, 4).join(' '), .85) : { texto: 'Não achei rima para “' + w + '” nas minhas listas.', certeza: .7, naoSei: true }; }
    if (d.k === 'sin' || d.k === 'ant') { const s = sinonimos(d.w), L = s && (d.k === 'sin' ? s.s : s.a); return L && L.length ? diz((d.k === 'sin' ? 'Sinônimos de' : 'Contrário de') + ' **' + w + '**: ' + L.join(', ') + '.' + (d.k === 'sin' && s.a.length ? ' O contrário: ' + s.a.join(', ') + '.' : '') + (d.k === 'sin' ? '\n\nNem todo sinônimo cabe em toda frase.' : ''), L.slice(0, 4).join(', ')) : null; }
    if (d.k === 'eana') { const s = ordena(d.w) === ordena(d.w2) && plano(d.w) !== plano(d.w2); return diz((s ? 'Sim' : 'Não') + ': “' + w + '” e “' + seguro(d.w2) + '” ' + (s ? 'usam' : 'não usam') + ' exatamente as mesmas letras' + (ordena(d.w) === ordena(d.w2) && !s ? ', mas são a mesma palavra' : '') + '.', s ? 'Sim, é anagrama.' : 'Não é anagrama.', '', 1); }
    if (d.k === 'ana') { const L = anagramas(d.w).slice(0, 15), l = plano(d.w).replace(/[^a-z]/g, ''); if (L.length) return diz('Anagramas de **' + w + '**: ' + L.join(', ') + '.', L.slice(0, 4).join(', ')); const S = new Set(); for (let i = 0; i < 60 && S.size < 6; i++) { const x = l.split('').map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(y => y[1]).join(''); if (x !== l && !/[^aeiou]{4}/.test(x)) S.add(x); } return diz('Não achei palavra conhecida com as letras de **' + w + '**.' + (S.size ? ' Só misturando: ' + [...S].join(', ') + ' (não são palavras).' : ''), 'Não achei palavra com essas letras.', '', .7); }
    if (d.k === 'acro') { const x = [...plano(d.w).replace(/[^a-z]/g, '')].map(c => '**' + c.toUpperCase() + '**' + QUAL[c].slice(1)); return { texto: listaMd(x), fala: x.join('. ').replace(/\*/g, ''), certeza: .9, quadro: { tipo: 'texto', titulo: 'Acróstico', conteudo: x.join('\n').replace(/\*/g, '') } }; }
    const W = d.w.normalize('NFC').split(/\s+/).filter(x => !/^(?:d[aeo]s?|e|a|o|para|em|com|n[ao]s?)$/i.test(x)), a = W.map(x => x[0]).join('').toUpperCase(), b = W.map(x => silabas(x)[0] || x[0]).join(''), c = W.map((x, i) => i < W.length - 1 ? x[0] : x.slice(0, 3)).join('').toUpperCase(); return diz('Para **' + seguro(d.w) + '**:\n\n' + listaMd(unico([a, plano(b).toUpperCase(), plano(c).toUpperCase()])) + '\n\nProcure o nome na internet antes de usar: pode já existir.', a.split('').join(' '), a);
  });
  hab('poema', 'Poemas', 13, ['faz um poema sobre o mar', 'escreve um haicai', 'uma quadrinha de amizade'], (p) => {
    if (p.texto.length > 200) return null; const m = /^(?:(?:escrev\w+|faz|faca|cri\w+|invent\w+|mont\w+|quero|recit\w+|da|compo\w+|um|uma|outro|outra)\b ?(?:um |uma |outro |outra |pequeno |pequena )*)+(poema|poesia|versos?|versinho|quadrinha|quadra|haicai|haiku|trova|soneto|cordel)\b(?: (?:sobre|de|para|pra|com|do|da|falando de|a respeito de)(?: (?:o tema|a palavra))? (.+))?$/.exec(p.norm.replace(/[?!.]+$/, '').replace(PRE, '')); if (!m || /\bquadra\b.*\b(?:esporte|futebol|tenis)\b/.test(p.norm)) return null; return { certeza: .93, tipo: /haic|haik/.test(m[1]) ? 'haicai' : /quadr|trova|verso|versinho/.test(m[1]) ? 'quadra' : m[1], tema: m[2] ? achado(p.texto, new RegExp('(' + m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')$')) || m[2] : '' };
  }, (p, d) => { const t = seguro(d.tema || 'a vida').slice(0, 60), x = poema(t, d.tipo), nota = /soneto|cordel/.test(d.tipo) ? 'Ainda não sei fazer ' + d.tipo + ' com a métrica certa; fiz duas quadras rimadas.\n\n' : d.tema && t.length < 40 ? '*' + maiu(t.replace(/^(?:o|a|os|as|um|uma)\s+/i, '')) + '*\n\n' : ''; return { texto: nota + x.split('\n').map(l => l || '').join('  \n') + '\n\nMontei com versos meus, combinados na hora. Peça “outro poema” para mudar.', fala: x.replace(/[,;.]?\n+/g, '. '), quadro: { tipo: 'texto', titulo: maiu(d.tipo) + ': ' + t, conteudo: x }, certeza: .85, sugestoes: ['outro poema sobre ' + t], assunto: { dono: 'linguagem', fez: 'texto' } }; });

  /* ---- texto em tabela, tópicos ou checklist ---- */
  hab('converte', 'Tabela, tópicos e checklist', 15, ['transforma em tabela: …', 'coloca isso em tópicos', 'faz uma checklist disso'], (p, ctx) => {
    const s = pede(p, /^(?:transform\w+|coloc\w+|convert\w+|pass\w+|organiz\w+|bot\w+|poe|ponha|faz|faca|mont\w+|cri\w+|separ\w+|divid\w+|quero|lista|listar)\b.*?\b(tabela|topicos?|listas?|checklist|check list|bullets?|itens)\b/, 8); if (!s || /\b(?:pdf|excel|xlsx|planilha|csv|word|tabela verdade|tabuada|periodica|precos?|compras?|negocio|grafico|codigo|html|sql|python)\b/.test(s.cmd)) return null; const k = /tabela/.test(s.m[1]) ? 'tabela' : /check/.test(s.m[1]) ? 'checklist' : 'topicos', ref = /\b(?:isso|disso|ess[ea]|est[ea]|dess[ea]|dest[ea]|texto|acima)\b/.test(s.cmd); if (s.corpo || p.anexos.length && ref) return { certeza: /lista|itens/.test(s.m[1]) ? .7 : .92, s, k }; return ref && s.resto.split(' ').length < 6 ? tem(p, s, ctx) ? { certeza: .85, s, k } : { certeza: .7, s, k, pede: true } : null;
  }, async (p, d, ctx) => {
    const k = d.k || (/tabela/.test(d.s.cmd) ? 'tabela' : /check/.test(d.s.cmd) ? 'checklist' : 'topicos'), D = d.pede ? null : await fonte(p, d.s, ctx); if (!D) return p.anexos.length ? naoLi(p) : pedeTexto('converte', 'transforma em ' + k); const as = { dono: 'linguagem', fez: 'texto' }; if (k === 'tabela') { const T = emTabela(D.texto); if (T.length < 2) return { texto: 'Não achei linhas para montar a tabela.', certeza: .8 }; const A = V.usa('arquivos'); return { texto: tabela(T[0], T.slice(1, 60)) + (T.length > 61 ? '\n\nMostrei 60 de ' + pt(T.length - 1) + ' linhas; a tabela completa está no quadro.' : ''), fala: 'Fiz a tabela com ' + (T.length - 1) + ' linhas.', hud: [T.length - 1 + ' linhas'], quadro: { tipo: 'tabela', titulo: 'Tabela', conteudo: T }, acoes: A && A.cria ? [['Baixar para Excel', 'xlsx'], ['Baixar CSV', 'csv']].map(([rotulo, t]) => ({ rotulo, faz: async () => ({ texto: 'Pronto: **tabela.' + t + '**.', anexos: [await A.cria(t, T, 'tabela.' + t)] }) })) : undefined, certeza: .85, assunto: as }; }
    const L = itens(D.texto); if (!L.length) return { texto: 'Não achei itens nesse texto.', certeza: .8 }; const x = L.slice(0, 200).map(i => '- ' + (k === 'checklist' ? '☐ ' : '') + seguro(corta(i, 300))).join('\n'); return saida(k === 'checklist' ? 'Checklist' : 'Tópicos', x, { md: true, fala: L.length + ' itens. ' + L.slice(0, 3).map(i => corta(i, 60)).join('. '), depois: L.length > 200 ? 'Mostrei os primeiros 200 de ' + pt(L.length) + '.' : '', certeza: .88 });
  });

  V.servico('linguagem', { frases, resume: (t, o) => { const r = resume(t, o); return { ...r, texto: r.frases.map(f => f.t).join(' '), toString() { return this.texto; } }; }, chaves: (t, n) => chaves(Array.isArray(t) ? t : frases(t), n), reuniao, pergunta: (d, q) => pergunta(typeof d === 'string' ? fazDoc('texto', d) : d, q), fazDoc, compara, mudaTom, revisa, critica, equilibrio, sentimento, ironia, girias: giriasNo, giria: achaGiria, sinonimos, rimas, silabas, tonica, mede, raiz, plano });
})();
