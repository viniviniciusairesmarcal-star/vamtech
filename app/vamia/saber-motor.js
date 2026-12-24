/* Conhecimento guardado no aparelho: abertura, frases com fatos e ficha dos artigos mais citados da Wikipédia em português (CC BY-SA 4.0).
   Baixa uma vez, fica no aparelho e responde sem internet. Três passos: (1) acha artigos pelo nome e por busca de palavras;
   (2) dá a cada frase umas 40 medidas; (3) uma rede pequena, treinada do zero em ia/saber/, diz a chance de a frase responder.
   Abaixo do corte ela responde "não sei" e a próxima habilidade tenta. O mesmo arquivo roda no Node, para treinar com as medidas iguais. */
(R => {
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const PARA = new Set('o a os as um uma uns umas de do da dos das d em no na nos nas num numa por pelo pela pelos pelas para pra pro com sem e ou que qual quais quem quando onde como porque pq q eh foi era eram sao ser sera estar esta estao estava tem tinha ter ha se seu sua seus suas lhe me te nos voce vc isso isto esse essa este esta aquele aquela muito muita quanto quanta quantos quantas sobre fala fale explica explique diz diga conta conte significa significado sabe existe existem chama chamado chamada faz fazem mesmo ja tambem nao sim ao aos la cada entre tipo coisa foram sido seja gente'.split(' '));
  const raiz = w => /^\d/.test(w) ? w : w.replace(/oes$|aes$/, 'ao').replace(/([rzs])es$/, '$1').replace(/([aeiou])s$/, '$1').slice(0, 7);
  const cru = s => norm(s).replace(/(\d)[.\s](?=\d{3}\b)/g, '$1').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const raizes = s => { const o = []; for (const w of cru(s)) if (!PARA.has(w) && (w.length > 1 || /\d/.test(w))) o.push(raiz(w)); return o; };
  const TIPOS = ['pessoa', 'data', 'numero', 'lugar', 'porque', 'como', 'define', 'qual', 'outro'];
  function tipo(n) {
    if (/^(?:quem|que (?:pessoa|cantor\w*|ator|atriz|autor\w*)|qual (?:e o |o )?nome d[eoa])\b|\bquem\b/.test(n)) return 0;
    if (/\bquando\b|\bem que (?:ano|dia|data|seculo|mes)\b|\b(?:que|qual) (?:ano|data|dia|seculo)\b/.test(n)) return 1;
    if (/\bquant[oa]s?\b|\bqual (?:e |eh |foi )?(?:a |o )?(?:velocidade|altura|tamanho|distancia|populacao|area|temperatura|idade|massa|peso|comprimento|extensao|profundidade|diametro|duracao|numero)\b/.test(n)) return 2;
    if (/\bonde\b|\b(?:em )?(?:que|qual) (?:pais|cidade|lugar|estado|continente|regiao|parte)\b/.test(n)) return 3;
    if (/\bpor ?que\b|\bpq\b|\bpor qual (?:motivo|razao)\b|^o que (?:causa|provoca)\b/.test(n)) return 4;
    if (/^como\b/.test(n)) return 5; if (/^(?:o que (?:e|eh|sao|foi|significa)|define|defina|significado)\b/.test(n)) return 6; if (/\b(?:qual|quais|que)\b/.test(n)) return 7; return 8;
  }
  /* o que cada campo da ficha responde: tipo de pergunta e palavras que costumam vir nela */
  const CAMPOS = {}; `capital 7 capital;população 2 habitantes populacao pessoas moram gente vive;área 2 area tamanho km quadrados;data de nascimento 1 nasceu nascimento aniversario nascido;local de nascimento 3 nasceu nascimento natural;data da morte 1 morreu morte faleceu falecimento;local da morte 3 morreu faleceu;causa da morte 5 morreu morte causa;nome completo 7 nome completo verdadeiro real;profissão 7 profissao trabalha fazia;casado com 0 casado casada esposa marido mulher casou conjuge;filhos 0 filhos filho filha;pai 0 pai;mãe 0 mae;moeda 7 moeda dinheiro;idioma 7 lingua idioma fala falam falado;presidente 0 presidente;prefeito 0 prefeito;governador 0 governador;gentílico 7 gentilico nasce chama;altitude 2 altitude alto;altura 2 altura mede alto metros;comprimento 2 comprimento extensao quilometros comprido longo;nascente 3 nasce nascente;foz 3 desagua termina foz;fundação 1 fundado fundada criado criada surgiu fundacao comecou;fundador 0 fundou fundador criou;criador 0 criou inventou criador inventor;autor 0 escreveu autor livro escritor autora;diretor 0 dirigiu diretor direcao;elenco 0 atores atua elenco ator atriz interpreta papel estrela personagens;gênero 7 genero tipo estilo;lançamento 1 lancado lancada lancou estreou estreia saiu lancamento publicado publicada comecou;duração 2 dura duracao tempo minutos;temporadas 2 temporadas;episódios 2 episodios;artista 0 canta cantou musica gravou cantor cantora banda;gravadora 7 gravadora;desenvolvedor 0 desenvolveu fabrica produziu jogo;sede 3 sede fica;estádio 3 estadio joga;treinador 0 tecnico treinador;país 3 pais fica;estado 3 estado fica;localização 3 fica localizado localizacao;clima 7 clima;campeão 0 campeao ganhou venceu vencedor;símbolo químico 7 simbolo;número atômico 2 atomico numero;fórmula 7 formula;ponto de fusão 2 fusao derrete temperatura;ponto de ebulição 2 ebulicao ferve temperatura;diâmetro 2 diametro;luas 2 luas lua satelites;velocidade 2 velocidade;arquiteto 0 projetou arquiteto;apelido 7 apelido conhecido;início do mandato 1 mandato comecou eleito;antecessor 0 antes antecessor anterior;sucessor 0 depois sucedeu sucessor;partido 7 partido;resultado 7 ganhou resultado venceu;data 1 quando comecou terminou acabou inicio fim aconteceu;mortes 2 morreram mortos mortes vitimas;combatentes 0 lutou lutaram guerra contra;sintomas 7 sintomas sente causa;causas 4 causa causas;tratamento 5 tratar tratamento curar cura;hino 7 hino;religião 7 religiao;padroeiro 0 padroeiro santo;PIB 2 pib economia;IDH 2 idh`
    .split(';').forEach(x => { const m = /^(.+?) (\d) (.+)$/.exec(x); CAMPOS[m[1]] = [+m[2], new Set(m[3].split(' ').map(raiz))]; });
  let B = null;
  /* linha: título \t frases separadas por ¶ \t ficha "campo: valor" separada por ¦ */
  function abre(tx, ap, vet) {
    const T = [], S = [], F = [], nome = new Map(), inv = new Map(), tam = [];
    for (const l of tx.split('\n')) { if (!l || l[0] === '#') continue; const [t, s, f] = l.split('\t'), k = T.length; T.push(t); S.push(s); F.push(f || '');
      const nt = cru(t).join(' '); if (!nome.has(nt)) nome.set(nt, k); const curto = cru(t.replace(/\s*\(.*\)$/, '')).join(' '); if (!nome.has(curto)) nome.set(curto, k);
      const c = new Map(); let n = 0; const poe = (L, p) => { for (const x of L) { c.set(x, (c.get(x) || 0) + p); n += p; } }; poe(raizes(t), 4); poe(raizes(s), 1); if (f) poe(raizes(f), 1); tam.push(n);
      for (const [x, q] of c) { let p = inv.get(x); if (!p) inv.set(x, p = []); p.push(k, q); } }
    for (const l of ap.split('\n')) { const i = l.indexOf('\t'); if (i < 0) continue; const a = cru(l.slice(0, i)).join(' '); if (a && !nome.has(a)) nome.set(a, +l.slice(i + 1)); }
    for (const [x, p] of inv) inv.set(x, Int32Array.from(p));
    B = { T, S, F, nome, inv, tam, N: T.length, media: tam.reduce((a, b) => a + b, 0) / tam.length, V: null }; if (vet) B.V = vet; return B;
  }
  /* vetores: texto "raiz raiz ..." \n + int8 (n × d) */
  function vetores(buf) { const u = new Uint8Array(buf), i = u.indexOf(10), [d, ...W] = new TextDecoder().decode(u.subarray(0, i)).split(' '), M = new Int8Array(buf, i + 1), m = new Map(); W.forEach((w, k) => m.set(w, k)); return { d: +d, m, M }; }
  const semelhanca = (a, b) => { const V = B.V, i = V.m.get(a), j = V.m.get(b); if (i == null || j == null) return 0; let s = 0; for (let k = 0, x = i * V.d, y = j * V.d; k < V.d; k++) s += V.M[x + k] * V.M[y + k]; return s / 16129; };
  const idf = q => { const p = B.inv.get(q), df = p ? p.length / 2 : 0; return Math.log(1 + (B.N - df + .5) / (df + .5)); };
  /* palavras de sentido próximo, pelos vetores: "alta" puxa "altitude", "montanha" puxa "monte" */
  const soma = L => { const V = B.V; if (!V) return null; const o = new Float32Array(V.d); let n = 0; for (const q of L) { const i = V.m.get(q); if (i == null) continue; const w = idf(q); n++; for (let k = 0, x = i * V.d; k < V.d; k++) o[k] += w * V.M[x + k]; } if (!n) return null; let s = 0; for (const x of o) s += x * x; s = Math.sqrt(s) || 1; for (let k = 0; k < V.d; k++) o[k] /= s; return o; };
  const angulo = (a, b) => { if (!a || !b) return 0; let s = 0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; return s; };
  const PERTO = new Map(); function perto(q) { if (PERTO.has(q)) return PERTO.get(q); const V = B.V, i = V && V.m.get(q), o = []; if (i != null) { V.W = V.W || [...V.m.keys()]; for (let j = 0, y = 0; j < V.W.length; j++) { let s = 0; for (let k = 0, x = i * V.d; k < V.d; k++, y++) s += V.M[x + k] * V.M[y]; s /= 16129; if (s > .62 && j !== i) { o.push([V.W[j], s]); if (o.length > 40) { o.sort((a, b) => b[1] - a[1]); o.length = 4; } } } o.sort((a, b) => b[1] - a[1]); o.length = Math.min(3, o.length); } PERTO.set(q, o); return o; }
  function busca(Q, n) {
    const sc = new Map(), k1 = 1.2, b = .6, P = Q.map(q => [q, 1]); for (const q of Q) for (const [x, s] of perto(q)) if (!Q.includes(x)) P.push([x, .45 * s]);
    for (const [q, mult] of P) { const p = B.inv.get(q); if (!p) continue; const w = idf(q) * mult; if (p.length > B.N * .5 && w < 1.2 * mult) continue; for (let i = 0; i < p.length; i += 2) { const d = p[i], f = p[i + 1]; sc.set(d, (sc.get(d) || 0) + w * f * (k1 + 1) / (f + k1 * (1 - b + b * B.tam[d] / B.media))); } }
    const o = []; for (const [d, s] of sc) o.push([d, s * (1.25 - .35 * Math.log(d + 2) / Math.log(B.N + 2))]); return o.sort((x, y) => y[1] - x[1]).slice(0, n);
  }
  /* nomes de artigos dentro da pergunta: do pedaço mais comprido para o mais curto, sem sobrepor */
  function nomes(w) {
    const o = [], uso = new Array(w.length).fill(false);
    for (let n = Math.min(7, w.length); n; n--) for (let i = 0; i + n <= w.length; i++) { if (uso.slice(i, i + n).some(Boolean)) continue; const x = w.slice(i, i + n); if (PARA.has(x[0]) && n < 3 || x.every(y => PARA.has(y))) continue; const k = B.nome.get(x.join(' ')); if (k == null) continue; const L = x.filter(y => !PARA.has(y)).map(raiz); o.push({ k, p: L.reduce((a, q) => a + idf(q), 0), n, L }); for (let j = i; j < i + n; j++) uso[j] = true; }
    return o;
  }
  const SUP = /\b(?:maior|menor|melhor|pior|mais|menos|primeir[oa]|ultim[oa]|unic[oa]|principal)\b/, ORD = /\b(?:segund[oa]|terceir[oa]|quart[oa]|quint[oa]|sext[oa]|um d[oa]s|uma das|entre [oa]s)\b/;
  const parte = d => B.S[d].split('¶').map(x => [x, 0]).concat(B.F[d] ? B.F[d].split('¦').map(x => [x, 1]) : []);
  function candidatos(texto, max = 14) {
    const n = cru(texto).join(' '), w = n.split(' '), t = tipo(n), Q = [...new Set(raizes(texto))]; if (!Q.length) return null;
    const I = Q.map(idf), tot = I.reduce((a, b) => a + b, 0), E = nomes(w), topoI = Math.max(...I), bm = busca(Q, max), topo = bm.length ? bm[0][1] : 1, D = new Map(); bm.forEach(([d, s]) => D.set(d, s / topo)); for (const e of E) if (!D.has(e.k)) D.set(e.k, 0);
    const pares = new Set(); for (let i = 0; i + 1 < Q.length; i++) pares.add(Q[i] + ' ' + Q[i + 1]); const sup = SUP.test(n), vq = soma(Q), qnum = new Set(w.filter(x => /^\d/.test(x))), C = [];
    for (const [d, s] of D) {
      const tr = raizes(B.T[d]), ti = new Set(tr), e = E.find(e => e.k === d), ct = Q.reduce((a, q, i) => a + (ti.has(q) ? I[i] : 0), 0) / tot, cheio = tr.length ? tr.filter(x => Q.includes(x)).length / tr.length : 0, livres = Q.some(q => !ti.has(q)), at = angulo(vq, soma(ti)), resto = soma(Q.filter(q => !ti.has(q)));
      parte(d).forEach(([f, fi], i) => {
        const L = raizes(f), H = new Set(L); let cf = 0, cu = 0, mole = 0, falta = 0, pior = 0;
        Q.forEach((q, j) => { const a = H.has(q), b = ti.has(q); if (a) cf += I[j]; if (a || b) cu += I[j]; else { falta += I[j]; let m = 0; if (B.V) { for (const x of H) { const v = semelhanca(q, x); if (v > m) m = v; } mole += I[j] * m; } if (I[j] * (1 - m) > pior) pior = I[j] * (1 - m); } });
        let cam = 0, ct2 = 0, vf = null; if (fi) { const K = CAMPOS[f.slice(0, f.indexOf(':'))]; if (K) { ct2 = K[0] === t || t >= 7 && K[0] === 7 ? 1 : 0; const livre = Q.filter(q => !ti.has(q)); if (livre.length) cam = livre.filter(q => K[1].has(q)).length / livre.length; } }
        let par = 0; for (let j = 0; j + 1 < L.length; j++) if (pares.has(L[j] + ' ' + L[j + 1])) par++;
        const nf = norm(f), numeros = (nf.replace(/(\d)[.\s](?=\d{3}\b)/g, '$1').match(/\d+(?:,\d+)?/g) || []).filter(x => !qnum.has(x)), ano = numeros.some(x => /^(?:1\d{3}|20\d\d)$/.test(x)), data = /\d{1,2} de (?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)/.test(nf), outro = numeros.some(x => !/^(?:1\d{3}|20\d\d)$/.test(x)) || /\b(?:dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|cem|mil|milhoes)\b/.test(nf);
        const gente = (f.match(/[A-ZÁÉÍÓÚÂÊÔ][\p{L}'-]+(?: (?:d[aeo]s? |e )?[A-ZÁÉÍÓÚÂÊÔ][\p{L}'-]+)+/gu) || []).filter(x => !raizes(x).every(y => ti.has(y) || Q.includes(y))).length;
        const v = [cf / tot, ct, cu / tot, falta ? mole / tot : 0, s, 1 - Math.log(d + 2) / Math.log(B.N + 2), e ? e.p / tot : 0, e ? Math.min(1, e.n / 4) : 0, cheio, 1 / (1 + i), fi, Math.min(1, L.length / 40), L.length < 5 ? 1 : 0, Math.min(1, par / 3),
          ano ? 1 : 0, data ? 1 : 0, outro ? 1 : 0, Math.min(1, gente / 3), /\b(?:locali[sz]a|situa|fica |capital|cidade|pais|regiao|sede|nasc|em [a-z]+,)/.test(nf) ? 1 : 0, /\b(?:devido|porque|causa|resulta|por isso|pois |para que|motivo|razao|origem)/.test(nf) ? 1 : 0, i === 0 && !fi && /\b(?:e|foi|sao|eram|era) (?:um|uma|o|a|os|as|umas|uns)?\b/.test(nf.slice(0, 200)) ? 1 : 0, sup ? 1 : 0, sup && SUP.test(nf) ? 1 : 0, ORD.test(nf) && !ORD.test(n) ? 1 : 0, Math.min(1, Q.length / 8), E.length ? 1 : 0, /^(?:ele|ela|eles|elas|este|esta|esse|essa|isso|foi|e |em |no |na )/.test(nf) ? 1 : 0, cam, ct2, cam * ct2, pior / topoI, fi && livres && !cam ? 1 : 0, at, fi ? 0 : angulo(vq, vf = soma(H)), fi ? 0 : angulo(resto, vf)];
        for (let k = 0; k < TIPOS.length; k++) v.push(t === k ? 1 : 0); C.push({ d, i, fi, f, v });
      });
    }
    return { t, C, Q, E };
  }
  /* quatro redes pequenas votam (média dos pontos): camadas densas com tangente hiperbólica; pesos em saber-rede.js */
  function rede(v) { const P = R.SABER_REDE, x0 = v.map((a, i) => (a - P.m[i]) / P.s[i]); let t = 0; for (const c of P.redes) { let x = x0; c.forEach(([W, b], k) => { const y = b.slice(); for (let i = 0; i < x.length; i++) { const xi = x[i], w = W[i]; for (let j = 0; j < y.length; j++) y[j] += xi * w[j]; } if (k < c.length - 1) for (let j = 0; j < y.length; j++) y[j] = Math.tanh(y[j]); x = y; }); t += x[0]; } return t / P.redes.length; }
  function melhor(texto) { const c = candidatos(texto); if (!c || !c.C.length) return null; let b = null; for (const x of c.C) { x.p = rede(x.v); if (!b || x.p > b.p) b = x; } const P = R.SABER_REDE; return { ...b, chance: 1 / (1 + Math.exp(-(P.a * b.p + P.b))), tipo: c.t }; }
  const API = R.SABER = { abre, vetores, candidatos, melhor, raizes, raiz, cru, norm, tipo, TIPOS, get base() { return B; } };
  if (typeof module !== 'undefined') { module.exports = API; return; }
  /* no app roda num trabalhador à parte, para a tela não travar enquanto abre 32 MB de texto */
  if (typeof document === 'undefined' && typeof importScripts === 'function') {
    importScripts('saber-rede.js'); let pronta = null;
    const baixa = async (u, conta) => { const r = await fetch('saber/' + u); if (!r.ok) throw new Error(u + ' ' + r.status); const tot = +r.headers.get('content-length') || 0, l = r.body.getReader(), P = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; P.push(value); n += value.length; conta(u, n, tot); } return new Blob(P); };
    const abreZip = b => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text();
    const carrega = () => pronta = pronta || (async () => { const t0 = Date.now(), N = {}, conta = (u, n) => { N[u] = n; R.postMessage({ baixou: Object.values(N).reduce((a, b) => a + b, 0) }); }; const [a, b, c] = await Promise.all(['saber.bin', 'apelidos.bin', 'vetores.bin'].map(u => baixa(u, conta))); abre(await abreZip(a), await abreZip(b), vetores(await c.arrayBuffer())); return { artigos: B.N, ms: Date.now() - t0 }; })().catch(e => { pronta = null; throw e; });
    R.onmessage = async ({ data: m }) => { try { const i = await carrega(); if (m.tipo === 'abre') return R.postMessage({ id: m.id, r: i }); const t0 = Date.now(), b = melhor(m.t); R.postMessage({ id: m.id, r: b && { titulo: B.T[b.d], frase: b.f, i: b.i, ficha: b.fi, chance: b.chance, tipo: b.tipo, proxima: !b.fi && B.S[b.d].split('¶')[b.i + 1] || '', ms: Date.now() - t0 } }); } catch (e) { R.postMessage({ id: m.id, erro: String(e.message || e) }); } };
  }
})(typeof window !== 'undefined' ? window : globalThis);
