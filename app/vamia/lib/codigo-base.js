/* Base da análise de código: separa em fichas (tokens), apaga textos e comentários, confere pares, conserta JSON, mostra diferenças e mede. Nada aqui executa o código. */
(R => {
  const S = R.VAMIA.usa('codigo'), fam = l => ({ python: 'py', sql: 'sql', html: 'html', css: 'css', json: 'json' }[l] || 'c');
  function lev(a, b, m = 3) { if (Math.abs(a.length - b.length) > m) return 9; let p = [...Array(b.length + 1).keys()], pp = null; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (pp && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], pp[j - 2] + 1); } pp = p; p = q; } return p[b.length]; }
  const perto = (w, L, m = 2) => { let r = null, d = m + 1; for (const x of L) { const k = lev(w.toLowerCase(), x.toLowerCase(), m); if (k < d && k <= Math.max(1, Math.floor(x.length / 3))) { d = k; r = x; } } return r; };

  // ficha: t = nl | com | pre | str | re | num | id | op; v = texto; i, f = começo e fim; l = linha
  function fichas(c, ling) {
    const f = fam(ling), F = [], js = ling === 'js', N = c.length; let i = 0, l = 1;
    const poe = (t, b, aberto) => { b = Math.min(b, N); const v = c.slice(i, b); F.push({ t, v, i, f: b, l, aberto: !!aberto }); for (const h of v) if (h === '\n') l++; i = b; };
    while (i < N) {
      const h = c[i], d = c[i + 1], u = F[F.length - 1]; if (h === '\n') { poe('nl', i + 1); continue; } if (/\s/.test(h)) { i++; continue; }
      if (f === 'py' && h === '#' || f === 'sql' && h === '-' && d === '-' || (f === 'c' || f === 'json') && h === '/' && d === '/') { const e = c.indexOf('\n', i); poe('com', e < 0 ? N : e); continue; }
      if (f !== 'py' && h === '/' && d === '*') { const e = c.indexOf('*/', i + 2); poe('com', e < 0 ? N : e + 2, e < 0); continue; }
      if (f === 'c' && !js && h === '#' && (!u || u.t === 'nl')) { let e = i; do e = c.indexOf('\n', e + 1); while (e > 0 && c[e - 1] === '\\'); poe('pre', e < 0 ? N : e); continue; }
      const px = f === 'py' ? (/^[rbfuRBFU]{1,2}(?=["'])/.exec(c.slice(i, i + 3)) || [''])[0].length : 0, a = i + px, q = c[a];
      if (q === '"' || q === "'" || js && q === '`') {
        if (f === 'py' && c.substr(a, 3) === q + q + q) { const e = c.indexOf(q + q + q, a + 3); poe('str', e < 0 ? N : e + 3, e < 0); continue; }
        let e = a + 1, ab = true, p = 0;
        for (; e < N; e++) {
          if (c[e] === '\\' && f !== 'sql') { e++; continue; }
          if (q === '`') { if (c[e] === '$' && c[e + 1] === '{') { p++; e++; continue; } if (p) { if (c[e] === '{') p++; else if (c[e] === '}') p--; continue; } } else if (c[e] === '\n' && f !== 'sql') break;
          if (c[e] === q) { if (f === 'sql' && c[e + 1] === q) { e++; continue; } ab = false; e++; break; }
        }
        poe('str', e, ab); continue;
      }
      if (js && h === '/' && (!u || u.t === 'nl' || u.t === 'op' && !/^[)\]}]$/.test(u.v) || /^(return|typeof|case)$/.test(u.v))) { const m = /^\/(?![*\/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[])+\/[a-z]*/.exec(c.slice(i, i + 500)); if (m) { poe('re', i + m[0].length); continue; } }
      const r = c.slice(i, i + 200); let m;
      if (m = /^(0[xXbBoO][\da-fA-F_]+n?|\d[\d_]*(\.[\d_]+|\.(?![\w.]))?([eE][+-]?\d+)?[a-zA-Z]{0,3}|\.\d+)/.exec(r)) poe('num', i + m[0].length);
      else if (m = /^[\p{L}_$][\p{L}\p{N}_$]*/u.exec(r)) poe('id', i + m[0].length);
      else { m = /^(===|!==|>>>|\*\*=|<<=|>>=|\.\.\.|\?\?=|&&=|\|\|=|=>|==|!=|<=|>=|<>|&&|\|\||\?\?|\?\.|\+\+|--|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|\*\*|<<|>>|->|::|:=)/.exec(r); if (f === 'py' && r.startsWith('//')) m = [r[2] === '=' ? '//=' : '//']; if (f === 'css') m = null; poe('op', i + (m ? m[0].length : 1)); }
    }
    return F;
  }
  // mesmo tamanho, com textos virando ___ e comentários virando espaços: as regras olham aqui e mexem no original
  function mascara(c, ling) { const o = []; let p = 0; for (const f of fichas(c, ling)) if (/^(str|com|re)$/.test(f.t)) { o.push(c.slice(p, f.i)); const v = f.v; o.push(f.t === 'com' ? v.replace(/[^\n]/g, ' ') : v.length < 2 ? v : '"' + v.slice(1, -1).replace(/[^\n]/g, '_') + (f.aberto ? '_' : '"')); p = f.f; } return o.join('') + c.slice(p); }
  const linhaDe = (c, i) => { let n = 1; for (let k = c.indexOf('\n'); k >= 0 && k < i; k = c.indexOf('\n', k + 1)) n++; return n; };
  const PAR = { '(': ')', '[': ']', '{': '}' }, NPAR = { '(': 'parêntese `(`', '[': 'colchete `[`', '{': 'chave `{`', ')': 'parêntese `)`', ']': 'colchete `]`', '}': 'chave `}`' };
  function pares(F) {                          // [{ falta, em? }] abriu e não fechou; [{ sobra }] fechou sem abrir
    const P = [], er = []; for (const f of F) { if (f.t !== 'op') continue; if (PAR[f.v]) P.push(f); else if (/^[)\]}]$/.test(f.v)) { if (!P.some(x => PAR[x.v] === f.v)) { er.push({ sobra: f }); continue; } while (PAR[P[P.length - 1].v] !== f.v) er.push({ falta: P.pop(), em: f }); P.pop(); } } for (const x of P) er.push({ falta: x }); return er;
  }

  function json(t) {                           // valida; se der, conserta e diz o que fez
    t = String(t).trim(); try { return { ok: true, valor: JSON.parse(t) }; } catch (e) {
      const m = /position (\d+)/.exec(e.message), p = m ? +m[1] : t.length, r = { ok: false, linha: linhaDe(t, p), coluna: p - t.lastIndexOf('\n', p - 1), notas: [] }, F = fichas(t.replace(/[“”]/g, '"'), 'js').filter(f => f.t !== 'nl'), o = [], nota = (f, x) => r.notas.push({ linha: f.l, texto: x });
      F.forEach((f, k) => { const pr = F.slice(k + 1).find(x => x.t !== 'com'); let v = f.v;
        if (f.t === 'com') return nota(f, 'tirei um comentário (JSON não aceita)'); if (v === ',' && (!pr || /^[\]}]$/.test(pr.v))) return nota(f, 'tirei uma vírgula sobrando');
        if (f.t === 'str') { if (f.aberto) { v = v.replace(/,?\s*$/, '') + v[0]; nota(f, 'fechei aspas'); } if (v[0] !== '"') { nota(f, 'troquei as aspas de `' + v.slice(1, 20).replace(/['`]$/, '') + '` por aspas duplas'); v = JSON.stringify(v.slice(1, -1).replace(/\\'/g, "'")); } }
        else if (f.t === 'id' && !(/^(true|false|null)$/.test(v) && !(pr && pr.v === ':'))) { const q = !(pr && pr.v === ':') && { True: 'true', False: 'false', None: 'null', undefined: 'null', NaN: 'null' }[v]; nota(f, q ? 'troquei `' + v + '` por `' + q + '`' : 'pus aspas em `' + v + '`'); v = q || JSON.stringify(v); }
        o.push(v); const val = f.t !== 'op' || /^[\]}]$/.test(v), ini = pr && (pr.t !== 'op' || /^[\[{]$/.test(pr.v)); if (val && ini) { o.push(','); nota(f, 'pus a vírgula que faltava'); } });
      let s = o.join(' '); const er = pares(fichas(s, 'js')); if (er.every(x => x.falta && !x.em)) for (const x of er.reverse()) { s += PAR[x.falta.v]; nota({ l: linhaDe(t, t.length) }, 'fechei ' + NPAR[x.falta.v]); }
      try { r.valor = JSON.parse(s); r.consertado = true; } catch (x) { r.notas = []; } return r;
    }
  }

  function diferenca(a, b) {                   // "-" saiu, "+" entrou, "…" trecho igual
    const A = String(a).split('\n'), B = String(b).split('\n'); let i = 0, x = A.length, y = B.length; while (i < x && i < y && A[i] === B[i]) i++; while (x > i && y > i && A[x - 1] === B[y - 1]) { x--; y--; } const P = A.slice(i, x), Q = B.slice(i, y), o = [];
    if (P.length * Q.length > 4e6) o.push(...P.map(l => ['-', l]), ...Q.map(l => ['+', l]));
    else { const D = [...Array(P.length + 1)].map(() => new Uint32Array(Q.length + 1)); for (let r = P.length - 1; r >= 0; r--) for (let s = Q.length - 1; s >= 0; s--) D[r][s] = P[r] === Q[s] ? D[r + 1][s + 1] + 1 : Math.max(D[r + 1][s], D[r][s + 1]); let r = 0, s = 0; while (r < P.length || s < Q.length) if (r < P.length && s < Q.length && P[r] === Q[s]) { o.push([' ', P[r++]]); s++; } else if (r < P.length && (s >= Q.length || D[r + 1][s] >= D[r][s + 1])) o.push(['-', P[r++]]); else o.push(['+', Q[s++]]); }
    const T = [...A.slice(0, i).map(l => [' ', l]), ...o, ...A.slice(x).map(l => [' ', l])], sai = []; let pula = false; T.forEach((t, k) => { if (!T.slice(Math.max(0, k - 2), k + 3).some(q => q[0] !== ' ')) { pula = true; return; } if (pula) sai.push('…'); pula = false; sai.push(t[0] + ' ' + t[1]); }); if (pula) sai.push('…'); return sai.join('\n');
  }

  /* medidas: laços, decisões, aninhamento, recursão. "fixo" = laço com quantidade pequena escrita no código */
  function medidas(c, ling) {
    const M = mascara(c, ling), f = fam(ling), linhas = c.split('\n').filter(l => l.trim()).length, coment = fichas(c, ling).filter(x => x.t === 'com').reduce((a, x) => a + x.v.split('\n').length, 0), n = r => (M.match(r) || []).length; if (f !== 'py' && f !== 'c') return { linhas, coment, funcoes: [], lacos: 0, decisoes: 0, ciclo: 1, fundo: 0, rec: [] };
    const js = ling === 'js', fn = [...new Set(f === 'py' ? [...M.matchAll(/^[ \t]*(?:async\s+)?def\s+(\w+)/gm)].map(m => m[1]) : js ? [...M.matchAll(/\bfunction\s*\*?\s*(\w+)|\b(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function\b|\([^()]*\)\s*=>|\w+\s*=>)/g)].map(m => m[1] || m[2]) : [...M.matchAll(/^[ \t]*(?:[\w<>\[\]:*&]+\s+)+[*&]?(\w+)\s*\([^;{)]*\)\s*\{/gm)].map(m => m[1]).filter(w => !/^(if|for|while|switch|catch|else)$/.test(w)))];
    const VOLTA = js ? /\.(forEach|map|filter|reduce|some|every|find|flatMap)\s*\(/g : null, soltos = n(/\b(for|while)\b/g), lacos = soltos + (VOLTA ? n(VOLTA) : 0), decisoes = n(/\b(if|elif|case|catch|except)\b/g), ciclo = 1 + soltos + decisoes + n(/&&|\|\||\?\?|\band\b|\bor\b/g) + (f === 'c' ? n(/\?(?![.?])/g) : 0);
    const fixo = t => /range\(\s*\d{1,3}\s*(,\s*\d{1,3}\s*)*\)/.test(t) || /;\s*\w+\s*[<>]=?\s*\d{1,3}\s*;/.test(t) || /while\s*\(?\s*(true|True|1)\b/.test(t); let fundo = 0;
    if (f === 'py') { const P = []; for (const t of M.split('\n')) { if (!t.trim()) continue; const i = t.search(/\S/); while (P.length && i <= P[P.length - 1]) P.pop(); const comp = Math.max(0, (t.match(/\bfor\b/g) || []).length - (/^\s*for\b/.test(t) ? 1 : 0)); if (/^\s*(for|while)\b/.test(t) && !fixo(t)) P.push(i); fundo = Math.max(fundo, P.length + (/[\[({]/.test(t) ? comp : 0)); } }
    else {                                     // cada laço cobre um pedaço do texto; o aninhamento é quantos pedaços cobrem o mesmo ponto
      const T = []; const fecha = (k, a, b) => { let d = 0; for (; k < M.length; k++) { if (M[k] === a) d++; else if (M[k] === b && !--d) return k; } return M.length; };
      for (const m of M.matchAll(/\b(for|while)\s*\(/g)) { const a = m.index, z = fecha(a + m[0].length - 1, '(', ')'), cab = M.slice(a, z + 1); if (/^\s*;/.test(M.slice(z + 1)) || fixo(cab)) continue; const r = /^\s*(\{?)/.exec(M.slice(z + 1)); T.push([a, r[1] ? fecha(z + r[0].length, '{', '}') : (() => { let k = z + 1; const q = /^\s*(for|while)\s*\(/.exec(M.slice(k)); if (q) { k = fecha(k + q[0].length - 1, '(', ')') + 1; const w = /^\s*\{/.exec(M.slice(k)); if (w) return fecha(k + w[0].length - 1, '{', '}'); } const e = M.indexOf(';', k); return e < 0 ? M.length : e; })()]); }
      if (VOLTA) for (const m of M.matchAll(VOLTA)) T.push([m.index, fecha(m.index + m[0].length - 1, '(', ')')]); for (const [a] of T) fundo = Math.max(fundo, T.filter(([x, y]) => x <= a && a < y).length);
    }
    const meio = /(\/\/|>>|>>>)\s*[12]\b|\/\s*2\b/.test(M) && /\b(meio|mid|middle|metade)\b/.test(M), ord = /\.sort\s*\(|\bsorted\s*\(|\bstd::sort|\bqsort\s*\(|Arrays\.sort/.test(M);
    const corpo = w => { if (f === 'py') { const r = new RegExp('def\\s+' + w + '\\b[^\\n]*\\n((?:[ \\t]+.*\\n?|\\s*\\n)*)').exec(M + '\n'); return r ? r[1] : ''; } const i = M.search(new RegExp('\\b' + w + '\\s*(=[^=]|\\()')), a = M.indexOf('{', i); if (js && /^\w+\s*=\s*(\([^)]*\)|\w+)\s*=>\s*[^{\s]/.test(M.slice(i))) return M.slice(M.indexOf('=>', i), (M + ';').indexOf(';', i)); if (a < 0) return ''; let d = 0, k = a; for (; k < M.length; k++) { if (M[k] === '{') d++; else if (M[k] === '}' && !--d) break; } return M.slice(a, k); };
    const rec = fn.map(w => ({ w, n: (corpo(w).match(new RegExp('(?<![.\\w])' + w + '\\s*\\(', 'g')) || []).length, memo: /memo|cache/i.test(M) })).filter(x => x.n); return { linhas, coment, funcoes: fn, lacos, decisoes, ciclo, fundo, meio, ord, rec };
  }
  function complexidade(c, ling) {
    const k = medidas(c, ling), nivel = k.ciclo <= 10 ? 'simples' : k.ciclo <= 20 ? 'médio' : 'complicado, vale dividir em funções', r = k.rec[0], dois = k.rec.find(x => x.n >= 2 && !x.memo); let o, pq;
    if (r && k.meio) [o, pq] = ['O(n log n)', 'divide o problema ao meio e percorre as partes']; else if (dois && !k.fundo) [o, pq] = ['O(2ⁿ) no pior caso', '`' + dois.w + '` chama a si mesma mais de uma vez por passo']; else if (k.meio && k.fundo <= 1) [o, pq] = ['O(log n)', 'corta a busca pela metade a cada volta']; else if (k.fundo > 1) [o, pq] = ['O(n' + '²³⁴⁵⁶⁷⁸⁹'[Math.min(k.fundo, 9) - 2] + ')', 'há ' + k.fundo + ' laços um dentro do outro']; else if (k.ord) [o, pq] = ['O(n log n)', 'o que mais pesa é a ordenação']; else if (k.fundo) [o, pq] = ['O(n)', 'há um nível de repetição']; else if (r) [o, pq] = ['O(n)', '`' + r.w + '` chama a si mesma' + (r.memo ? ' e guarda resultados' : '')]; else [o, pq] = ['O(1)', 'não há repetição que cresça com a entrada'];
    return { ...k, ordem: o, fala: 'Estimo ' + o.replace('ⁿ', ' elevado a n').replace('²', ' ao quadrado').replace('³', ' ao cubo') + '. O código tem ' + k.ciclo + (k.ciclo > 1 ? ' caminhos.' : ' caminho.'), texto: '**Tempo (estimativa): ' + o + '**: ' + pq + '.\n\n| Medida | Valor |\n|---|---|\n| Linhas com conteúdo | ' + k.linhas + ' |\n| Linhas de comentário | ' + k.coment + ' |\n| Funções | ' + k.funcoes.length + ' |\n| Laços | ' + k.lacos + ' |\n| Laços um dentro do outro | ' + k.fundo + ' |\n| Caminhos possíveis (ciclomática) | ' + k.ciclo + ' (' + nivel + ') |\n\nÉ uma estimativa pela forma dos laços e das chamadas; bibliotecas usadas por dentro podem mudar isso.' };
  }
  S._.base = { fam, lev, perto, fichas, mascara, linhaDe, pares, PAR, NPAR, json, diferenca, medidas, complexidade };
})(typeof window !== 'undefined' ? window : globalThis);
