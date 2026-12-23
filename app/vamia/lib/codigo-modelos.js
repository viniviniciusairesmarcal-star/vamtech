/* Gerador de programas: escolhe um modelo testado (codigo-modelos.txt), põe os números, listas e textos do pedido e diz o que ficou de fora.
   Sem modelo parecido, diz que não tem: aqui nada é inventado. */
(R => {
  const V = R.VAMIA, S = V.usa('codigo'), { cerca, arquivo, quadroPagina, pedeLing, NOMES } = S._a, norm = V.norm;
  const M = [], WEB = {}, EXT = { js: 'js', python: 'py', html: 'html', css: 'css', java: 'java', c: 'c', arduino: 'ino', sql: 'sql' }, ORDEM = ['html', 'python', 'js', 'arduino', 'css', 'sql', 'java', 'c'];
  let pronto = null;
  const abre = () => pronto || (pronto = (async () => {
    const [a, w] = await Promise.all([arquivo('codigo-modelos.txt'), arquivo('codigo-modelos-web.txt')]);
    for (const b of w.split(/^== /m).slice(1)) { const i = b.indexOf('\n'); WEB[b.slice(0, i).trim()] = b.slice(i + 1).replace(/\n+$/, ''); }
    for (const b of a.split(/^@@ /m).slice(1)) {
      const [cab, ...p] = b.split(/^@ (?=\w+\n)/m), l = cab.split('\n'), [id, titulo, par = ''] = l[0].split('|').map(x => x.trim()), m = { id, titulo, codigo: {}, par: par.split(/;\s*/).filter(Boolean).map(x => { const [, nome, r] = /^(\w+)=(.*)$/.exec(x), [t, ...v] = r.split(':'); return t === 'txt' ? { nome, t, v: v.join(':') } : { nome, t, v: t === 'nums' ? v[0] : +v[0], min: v[1] === undefined ? -1e15 : +v[1], max: v[2] === undefined ? 1e15 : +v[2] }; }) };
      for (const x of l.slice(1)) { const k = /^(nomes|sobre|confere|entrada): (.*)$/.exec(x); if (k) m[k[1]] = k[1] === 'sobre' ? k[2] : k[2].split('; '); }
      m.chaves = m.nomes.map(n => radical(n)).filter(x => x.length); for (const x of p) { const i = x.indexOf('\n'); m.codigo[x.slice(0, i).trim()] = x.slice(i + 1).replace(/\n+$/, ''); } M.push(m);
    }
  })().catch(e => { pronto = null; throw e; }));

  // palavras que não dizem nada sobre o programa
  const VAZIAS = new Set('a o as os um uma uns umas de do da dos das em no na nos nas com sem para pra pro por e ou que se eu me mim voce isso esse essa este esta aquele meu minha seu sua ao aos ja so bem mais muito ai la faz faca fazer cria crie criar gera gere gerar escreve escreva escrever monta monte montar programa programinha programe programar quero queria preciso manda mostra mostre mostrar desenvolve desenvolva implementa implemente como faco codigo codigos script funcao algoritmo sketch firmware exemplo simples basico basica completo completa pronto pronta legal bonito bonita favor vamia oi ola consegue pode poderia gostaria usando use usar uso feito feita algum alguma qualquer coisa tipo python javascript js html css java arduino esp32 esp xiao sql linguagem app aplicativo pagina web site interface tela jogo joguinho game ate primeiros primeiro numero numeros valor valores lista texto palavra frase entre cada seja sao e foi ser ter tem dado dada receba recebe receber devolve devolver retorna retorne retornar calcula calcule calcular segundo segundos minuto minutos ms milissegundos graus termos termo digitos caracteres letras vezes seguinte abaixo aqui agora entao tambem ele ela funcione funciona funcionar rode rodar roda c'.split(' '));
  const um = w => w.length > 4 ? w.replace(/oes$/, 'ao').replace(/ais$/, 'al').replace(/([^s])s$/, '$1') : w, palavras = s => norm(s).replace(/\+\+/g, '').split(/[^a-z0-9]+/).filter(Boolean), radical = n => { const p = palavras(n), u = p.filter(w => !/^(a|o|as|os|um|uma|de|do|da|dos|das|em|no|na|com|e|para|por|ao)$/.test(w)); return (u.length ? u : p).map(um); };
  const cont = (p, q) => { for (let i = 0; i + q.length <= p.length; i++) if (q.every((x, k) => p[i + k] === x)) return i; return -1; };
  function acha(texto, ling) {
    const p = radical(texto.replace(/["“'‘`][^"”'’`]*["”'’`]/g, ' ')), L = [];
    for (const m of M) { let melhor = 0, usa = []; for (const q of m.chaves) { const i = cont(p, q); let n = 0; if (i >= 0) n = q.length * 10 + q.join('').length / 3; else if (q.length > 1 && q.every(x => p.includes(x))) n = q.length * 7 + q.join('').length / 4; if (n > melhor) { melhor = n; usa = q; } } if (melhor) L.push({ m, n: melhor + (ling && m.codigo[ling] ? 6 : 0), usa }); }
    return { p, L: L.sort((a, b) => b.n - a.n) };
  }
  // valores do pedido
  const MS = new Set(['ledpisca', 'ledmillis', 'debounce']), SEG = new Set(['cronometropy', 'rele', 'dormir']);
  function valores(m, texto) {
    let t = texto, notas = [], v = {}, lista = null; const asp = [...t.matchAll(/"([^"]*)"|“([^”]*)”|(?:^|\s)'([^']+)'(?=$|[\s.,!?])/g)].map(x => x[1] ?? x[2] ?? x[3]); t = t.replace(/"[^"]*"|“[^”]*”/g, ' ');
    const l = /-?\d+(?:\.\d+)?(?:(?:\s*[,;]\s*|\s+e\s+|\s+)-?\d+(?:\.\d+)?)+/.exec(t); if (l) lista = l[0].match(/-?\d+(?:\.\d+)?/g).map(Number); if (lista && m.par.some(x => x.t === 'nums')) t = t.replace(l[0], ' ');
    t = t.replace(/\b(esp ?32\w*|esp ?8266|c6|d\d{1,2}|dht ?\d+|bmi ?160|ssd ?1306|hc ?sr ?-?\d+|sr04|sha ?-?\d+|\d+x\d+|i2c)\b/gi, ' '); const N = [...t.matchAll(/(?<![\w.])-?\d+(?:[.,]\d+)?/g)].map(x => { const dep = norm(t.slice(x.index + x[0].length, x.index + x[0].length + 14)), k = +x[0].replace(',', '.'); if (MS.has(m.id)) return /^\s*(s|seg\w*)\b/.test(dep) ? k * 1000 : k; if (SEG.has(m.id)) return /^\s*min/.test(dep) ? k * 60 : /^\s*h(ora)?s?\b/.test(dep) ? k * 3600 : k; return k; }); if (!N.length && MS.has(m.id) && /meio segundo/.test(norm(t))) N.push(500);
    let i = 0, j = 0; for (const x of m.par) {
      if (x.t === 'nums') { v[x.nome] = lista ? lista.slice(0, 200).join(', ') : x.v.split(',').join(', '); continue; } if (x.t === 'txt') { v[x.nome] = asp[j] !== undefined ? asp[j++].replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 500) : x.v; continue; }
      const q = N[i]; if (q === undefined) { v[x.nome] = x.v; continue; } i++; if (x.t === 'int' && !Number.isInteger(q) || q < x.min || q > x.max || m.id === 'bhaskara' && x.nome === 'a' && !q) { notas.push('O valor ' + String(q).replace('.', ',') + ' não serve aqui' + (x.min > -1e15 ? ' (vai de ' + x.min + ' a ' + x.max + ')' : '') + '. Usei ' + x.v + '.'); v[x.nome] = x.v; } else v[x.nome] = q;
    } const usou = i > 0 || j > 0 || !!(lista && m.par.some(x => x.t === 'nums')); if (N.length > i && !m.par.length) notas.push('Os números do pedido não entraram: mude no código.'); return { v, notas, usou };
  }
  function monta(m, ling, v = {}) {
    const P = Object.fromEntries(m.par.map(x => [x.nome, v[x.nome] ?? x.v])), txt = new Set(m.par.filter(x => x.t === 'txt').map(x => x.nome)); let c = m.codigo[ling];
    c = c.replace(/^\{\{pagina:(\w+)\}\}$/m, (_, n) => WEB[n]).replace(/\{\{topo:([^}]*)\}\}/, (_, t) => WEB.topo.replace('{{titulo}}', t));
    return c.replace(/\{\{(\w+)\}\}/g, (z, n) => { if (!(n in P)) return z; if (!txt.has(n)) return String(P[n]); const s = JSON.stringify(String(P[n])); return ling === 'html' ? s.replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, ' ') : s; }) + '\n';
  }
  const escolhe = (m, ling) => ling && m.codigo[ling] ? ling : ORDEM.find(l => m.codigo[l]);
  const perto = (p, n = 4) => M.map(m => ({ m, n: Math.max(...m.chaves.map(q => q.filter(x => x.length > 3 && !VAZIAS.has(x) && p.some(y => y === x || y.length > 5 && x.length > 5 && y.slice(0, 5) === x.slice(0, 5))).length)) })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, n).map(x => x.m.titulo);
  function semModelo(p, ling) {
    const s = perto(p), doL = M.filter(m => !ling || m.codigo[ling]); return { texto: 'Não tenho um modelo pronto para isso, e prefiro não inventar um código que não testei.\n\n' + (s.length ? 'O mais parecido que tenho: ' + s.map(x => '**' + x + '**').join(', ') + '.' : 'Tenho ' + doL.length + ' modelos' + (ling ? ' em ' + NOMES[ling] : '') + '. Alguns: ' + [0, .17, .33, .5, .67, .83].map(f => doL[Math.floor(f * doL.length)]).filter((x, i, a) => x && a.indexOf(x) === i).map(m => '**' + m.titulo + '**').join(', ') + '.') + '\n\nSe você escrever um começo, eu explico, confiro, corrijo e rodo.', fala: 'Não tenho um modelo pronto para isso.' + (s.length ? ' O mais parecido é ' + s[0] + '.' : ''), certeza: .7, naoSei: true, sugestoes: s.slice(0, 3).map(x => 'Faz um código: ' + x) };
  }
  function gera(texto) {
    const f = norm(texto), ling = pedeLing(f.replace(/\bbanco de dados\b/g, ' ')), { p, L } = acha(texto, ling); if (!L.length) return { sem: true, p, ling };
    const pr = L[0].m.id === 'primos' && /\bse\b.*\bprimo\b/.test(f) && M.find(m => m.id === 'ehprimo'), { m, usa } = pr ? { ...L[0], m: pr } : L[0], l = escolhe(m, ling), { v, notas } = valores(m, texto), conhece = new Set([...usa, ...m.chaves.flat(), ...radical(m.titulo + ' ' + (m.sobre || ''))]); const fora = [...new Set(p.filter(w => w.length > 2 && !VAZIAS.has(w) && !/^\d/.test(w) && !conhece.has(w)))];
    const forte = usa.length > 1 || usa.join('').length > 5; if (fora.length > (forte ? 6 : 2)) return { sem: true, p, ling, quase: m.titulo }; return { id: m.id, titulo: m.titulo, ling: l, pedida: ling, codigo: monta(m, l, v), sobre: m.sobre, fora, notas, valores: v };
  }
  async function responde(p, ctx) {
    await abre(); const g = gera(p.texto); if (g.sem) return semModelo(g.p, g.ling);
    const { ling, codigo } = g, nome = g.id + '.' + EXT[ling], b = ['**' + g.titulo + '** em ' + NOMES[ling] + '. ' + g.sobre]; if (g.pedida && g.pedida !== ling && !(g.pedida === 'html' && ling === 'js')) b.unshift('Este modelo eu não tenho em ' + NOMES[g.pedida] + '; segue em ' + NOMES[ling] + '.');
    b.push(cerca(codigo, ling)); if (g.notas.length) b.push(g.notas.join(' ')); if (g.fora.length) b.push('**Não incluí:** ' + g.fora.slice(0, 8).join(', ') + '. O modelo não cobre isso.'); const outras = Object.keys(M.find(m => m.id === g.id).codigo).filter(x => x !== ling); if (outras.length && !g.pedida) b.push('Também tenho em ' + outras.map(x => NOMES[x]).join(', ') + '.');
    return { texto: b.join('\n\n'), fala: 'Pronto: ' + g.titulo + ' em ' + NOMES[ling] + '.' + (g.fora.length ? ' Algumas partes do pedido ficaram de fora.' : ''), hud: ['CODIGO', 'PRONTO'], origem: 'propria', certeza: g.fora.length > 2 ? .75 : .93, quadro: ling === 'html' ? quadroPagina(g.titulo, codigo) : { tipo: 'codigo', titulo: g.titulo, conteudo: codigo, ling }, anexos: [{ nome, tipo: 'text/plain', blob: new Blob([codigo], { type: 'text/plain' }) }], assunto: { tipo: 'codigo', ling, codigo }, ...(ling === 'js' || ling === 'python' ? { acoes: [{ rotulo: 'Rodar', faz: async () => { const r = await S.roda(ling, codigo, {}); return { texto: (r.saida ? cerca(r.saida.slice(0, 4000), 'texto') : '') + (r.erro ? '\n\nErro: ' + r.erro : ''), fala: r.erro ? 'Deu erro.' : 'Rodou.', anexos: r.imagens, certeza: 1 }; } }] } : {}) };
  }
  S._.modelos = { abre, gera, responde, acha, monta, lista: () => M };
})(typeof window !== 'undefined' ? window : globalThis);
