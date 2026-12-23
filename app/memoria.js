/* Memória do VAMTECH: fica no aparelho e, se o dono quiser, numa pasta do Obsidian (o "cofre"), em texto comum. */
window.MEMORIA = (() => {
  const ler = (k, d) => { try { return JSON.parse(localStorage.getItem('vamtech.' + k)) ?? d; } catch (e) { return d; } };
  const doisD = n => String(n).padStart(2, '0'), dia = (d = new Date()) => d.getFullYear() + '-' + doisD(d.getMonth() + 1) + '-' + doisD(d.getDate()), hm = (d = new Date()) => doisD(d.getHours()) + ':' + doisD(d.getMinutes());
  const limpo = s => String(s).replace(/[\r\n|]+/g, ' ').replace(/\[\[|\]\]/g, '').trim();
  /* cada gaveta vira uma nota: linha() escreve, item() lê a mesma linha de volta */
  const G = {
    notas: { arq: 'Pessoal/Notas.md', tit: 'Notas', txt: 'O que você mandou anotar. Pode editar aqui: na próxima conexão o app lê de novo.', chave: x => x.q + x.t,
      linha: x => '- [[' + x.q.slice(0, 10) + ']] ' + x.q.slice(11) + ' ' + limpo(x.t), item: l => { const m = l.match(/^- \[\[(\d{4}-\d\d-\d\d)\]\] (\d\d:\d\d) (.+)$/); return m ? { q: m[1] + ' ' + m[2], t: m[3] } : /^- ./.test(l) ? { q: dia() + ' ' + hm(), t: l.slice(2).trim() } : null; } },
    contatos: { arq: 'Pessoal/Contatos.md', tit: 'Contatos', txt: 'Formato: `- nome | telefone | emergência`. A última parte é só para quem deve ser avisado numa emergência.', chave: x => x.n.toLowerCase(),
      linha: x => '- ' + limpo(x.n) + ' | ' + x.f + (x.e ? ' | emergência' : ''), item: l => { const p = l.replace(/^- /, '').split('|').map(s => s.trim()); return /^- /.test(l) && p[1] && /\d{3}/.test(p[1]) ? { n: p[0], f: p[1].replace(/[^\d+]/g, ''), e: /emerg/i.test(p[2] || '') } : null; } },
    lugares: { arq: 'Pessoal/Lugares.md', tit: 'Lugares', txt: 'Lugares guardados. Formato: `- nome | latitude, longitude | data`.', chave: x => x.n.toLowerCase(),
      linha: x => '- ' + limpo(x.n) + ' | ' + x.lat.toFixed(6) + ', ' + x.lon.toFixed(6) + ' | ' + x.q, item: l => { const m = l.match(/^- ([^|]+?) *\| *(-?[\d.]+) *, *(-?[\d.]+) *(?:\| *(.*))?$/); return m && isFinite(+m[2]) && isFinite(+m[3]) ? { n: m[1], lat: +m[2], lon: +m[3], q: m[4] || '' } : null; } },
    aprendi: { arq: 'Pessoal/Aprendi.md', tit: 'Aprendi', txt: 'Correções que você fez. Formato: `- frase -> comando`.', chave: x => x.f,
      linha: x => '- ' + limpo(x.f) + ' -> ' + x.k, item: l => { const m = l.match(/^- (.+?) *-> *(\w+)$/); return m ? { f: m[1], k: m[2] } : null; } },
  };
  const M = {}; for (const k in G) M[k] = ler('m.' + k, []);
  let fora = ler('m.fora', {}), diario = ler('m.diario', {}), pasta = null, avisa = () => {}, timer = 0;
  const grava = () => { try { for (const k in G) localStorage.setItem('vamtech.m.' + k, JSON.stringify(M[k])); localStorage.setItem('vamtech.m.fora', JSON.stringify(fora)); localStorage.setItem('vamtech.m.diario', JSON.stringify(diario)); } catch (e) {} };
  const mudou = () => { grava(); clearTimeout(timer); if (pasta) timer = setTimeout(() => sinc().catch(() => avisa('caiu')), 800); };
  function poe(k, x) { const c = G[k].chave(x); M[k] = M[k].filter(y => G[k].chave(y) !== c); M[k].push(x); if (fora[k]) fora[k] = fora[k].filter(y => y !== c); if (k === 'aprendi') M[k] = M[k].slice(-60); mudou(); return x; }
  function tira(k, x) { const c = G[k].chave(x); M[k] = M[k].filter(y => G[k].chave(y) !== c); (fora[k] = fora[k] || []).push(c); mudou(); }
  function anotaDia(frase, comando) { const d = dia(); (diario[d] = diario[d] || []).push('- ' + hm() + ' ' + limpo(frase) + ' → ' + comando); const ds = Object.keys(diario).sort(); while (ds.length > 60) delete diario[ds.shift()]; mudou(); }
  const nota = k => '# ' + G[k].tit + '\n\n' + G[k].txt + '\n\n' + M[k].map(G[k].linha).join('\n') + '\n';
  const itens = (k, t) => t.split(/\r?\n/).map(l => G[k].item(l)).filter(Boolean);

  /* ---- pasta do Obsidian ---- */
  const banco = () => new Promise((ok, no) => { const r = indexedDB.open('vamtech', 1); r.onupgradeneeded = () => r.result.createObjectStore('x'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const bd = async (modo, f) => { const b = await banco(); return new Promise((ok, no) => { const q = f(b.transaction('x', modo).objectStore('x')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
  async function arquivo(p, cria) { const n = p.split('/'), f = n.pop(); let d = pasta; for (const x of n) d = await d.getDirectoryHandle(x, { create: cria }); return d.getFileHandle(f, { create: cria }); }
  const pega = async p => { try { return await (await (await arquivo(p, false)).getFile()).text(); } catch (e) { if (e.name === 'NotFoundError') return null; throw e; } };
  const escreve = async (p, t) => { const w = await (await arquivo(p, true)).createWritable(); await w.write(t); await w.close(); };
  let base = null; const daBase = async () => base || (base = await fetch('cofre.json').then(r => r.json()).catch(() => ({})));
  let fila = Promise.resolve(); const sinc = primeira => (fila = fila.catch(() => {}).then(() => sincroniza(primeira)));
  async function sincroniza(primeira) {      // a nota no cofre manda; o app só acrescenta o que ainda não foi e tira o que você apagou aqui
    if (!pasta) return; const novas = [];
    for (const k in G) {
      const g = G[k], t = await pega(g.arq), ja = new Set(ler('m.ido.' + k, [])), mortos = new Set(fora[k] || []), m = new Map(), L = t === null ? [] : t.split(/\r?\n/).map(l => [l, g.item(l)]);
      L.forEach(([, x]) => { if (x && !mortos.has(g.chave(x))) m.set(g.chave(x), x); });
      M[k].forEach(x => { const c = g.chave(x); if (t === null || !ja.has(c + g.linha(x))) m.set(c, x); });
      M[k] = [...m.values()]; fora[k] = [];
      if (t === null) await escreve(g.arq, nota(k));
      else {                                 // mexe só nas linhas da lista; o resto da nota é seu
        const foi = new Set(), o = []; L.forEach(([l, x]) => { if (!x) { o.push(l); return; } const c = g.chave(x); if (m.has(c) && !foi.has(c)) { foi.add(c); o.push(g.linha(m.get(c))); } });
        while (o.length && !o[o.length - 1].trim()) o.pop(); const mais = [...m].filter(([c]) => !foi.has(c)).map(([, x]) => g.linha(x)); if (mais.length && !/^- /.test(o[o.length - 1] || '')) o.push('');
        const n = o.concat(mais).join('\n') + '\n'; if (n.trim() !== t.trim()) await escreve(g.arq, n);
      }
      localStorage.setItem('vamtech.m.ido.' + k, JSON.stringify(M[k].map(x => g.chave(x) + g.linha(x))));
    }
    for (const d in diario) {
      const p = 'Pessoal/Registro/' + d + '.md', t = await pega(p) ?? '# ' + d + '\n\nComandos do dia. Voltar ao [[Painel]].\n\n', l = diario[d].filter(x => !t.includes(x)); if (l.length) await escreve(p, t.replace(/\s*$/, l.length && /\n- /.test(t) ? '\n' : '\n\n') + l.join('\n') + '\n');
      if (d !== dia()) delete diario[d];
    }
    if (primeira) {
      const b = await daBase();
      for (const p in b) {
        const t = await pega(p); if (t === null) { await escreve(p, b[p]); continue; }
        const k = (t.match(/^comando: *(\w+)/m) || [])[1]; if (!k || t === b[p]) continue;           // frase nova escrita no Obsidian também ensina
        const tem = new Set(b[p].split('\n')); t.split(/\r?\n/).forEach(l => { if (/^- [^({|]+$/.test(l) && !tem.has(l)) novas.push([l.slice(2).trim(), k]); });
      }
      localStorage.setItem('vamtech.m.frases', JSON.stringify(novas.slice(0, 200)));
    }
    grava(); avisa('ok');
  }
  async function conecta() { pasta = await window.showDirectoryPicker({ mode: 'readwrite', id: 'vamtech' }); await bd('readwrite', s => s.put(pasta, 'pasta')).catch(() => {}); await sinc(true); return pasta.name; }
  async function volta(pede) {               // ao abrir de novo, o navegador pode exigir um toque para liberar a pasta
    const h = await bd('readonly', s => s.get('pasta')).catch(() => null); if (!h) return null;
    const p = await (pede ? h.requestPermission({ mode: 'readwrite' }) : h.queryPermission({ mode: 'readwrite' })); if (p !== 'granted') return 'pedir';
    pasta = h; await sinc(true); return h.name;
  }
  async function solta() { clearTimeout(timer); await fila.catch(() => {}); pasta = null; await bd('readwrite', s => s.delete('pasta')).catch(() => {}); }

  /* ---- sem acesso à pasta: baixar tudo num .zip e trazer notas de volta ---- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  function zip(fs) {
    const te = new TextEncoder(), L = [], C = []; let pos = 0; const n = (v, b) => Array.from({ length: b }, (_, i) => (v >>> (8 * i)) & 255), a = new Date(), hora = a.getHours() << 11 | a.getMinutes() << 5, data = (a.getFullYear() - 1980) << 9 | (a.getMonth() + 1) << 5 | a.getDate();
    for (const [p, t] of Object.entries(fs)) {
      const nm = te.encode(p), d = te.encode(t); let c = -1; for (const x of d) c = CRC[(c ^ x) & 255] ^ (c >>> 8); c = (c ^ -1) >>> 0;
      const h = [...n(20, 2), ...n(2048, 2), ...n(0, 2), ...n(hora, 2), ...n(data, 2), ...n(c, 4), ...n(d.length, 4), ...n(d.length, 4), ...n(nm.length, 2), 0, 0];
      L.push(new Uint8Array([80, 75, 3, 4, ...h]), nm, d); C.push(new Uint8Array([80, 75, 1, 2, 20, 0, ...h, ...n(0, 2), ...n(0, 2), ...n(0, 2), ...n(0, 4), ...n(pos, 4)]), nm); pos += 30 + nm.length + d.length;
    }
    const tam = C.reduce((s, x) => s + x.length, 0), q = Object.keys(fs).length; return new Blob([...L, ...C, new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, ...n(q, 2), ...n(q, 2), ...n(tam, 4), ...n(pos, 4), 0, 0])], { type: 'application/zip' });
  }
  async function pacote() { const f = { ...await daBase() }; for (const k in G) f[G[k].arq] = nota(k); for (const d in diario) f['Pessoal/Registro/' + d + '.md'] = '# ' + d + '\n\nComandos do dia. Voltar ao [[Painel]].\n\n' + diario[d].join('\n') + '\n'; return zip(Object.fromEntries(Object.entries(f).map(([p, t]) => ['VAMTECH/' + p, t]))); }
  async function traz(arqs) { let n = 0; for (const a of arqs) { const t = await a.text(), k = Object.keys(G).find(k => t.startsWith('# ' + G[k].tit)); if (k) itens(k, t).forEach(x => { if (!M[k].some(y => G[k].linha(y) === G[k].linha(x))) { poe(k, x); n++; } }); } return n; }
  function apaga() { for (const k in G) { M[k] = []; localStorage.removeItem('vamtech.m.ido.' + k); } fora = {}; diario = {}; localStorage.removeItem('vamtech.m.frases'); grava(); }
  return { M, poe, tira, anotaDia, conecta, volta, solta, pacote, traz, apaga, dia, hm, frases: () => ler('m.frases', []), temPasta: 'showDirectoryPicker' in window, get ligado() { return pasta && pasta.name; }, aoMudar: f => { avisa = f; } };
})();
