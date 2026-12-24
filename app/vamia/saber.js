/* Conhecimento guardado: responde perguntas sobre o mundo sem internet, com trechos da Wikipédia em português (CC BY-SA 4.0).
   O trabalho pesado fica em saber-motor.js, num trabalhador à parte. A base (≈16 MB) baixa uma vez, na primeira pergunta. */
(R => {
  const V = R.VAMIA; if (!V || !R.Worker) return; const MB = 16, CORTE = .4;
  let W = null, n = 0, espera = new Map(), fim = 0, baixou = 0;
  function pede(m) {
    if (!W) { W = new Worker('vamia/saber-motor.js'); W.onmessage = ({ data }) => { if (data.baixou) { baixou = data.baixou; V.emite('saber', { baixou, total: MB * 1048576 }); return; } const f = espera.get(data.id); espera.delete(data.id); if (f) data.erro ? f[1](new Error(data.erro)) : f[0](data.r); }; W.onerror = e => { espera.forEach(f => f[1](new Error(e.message || 'motor'))); espera.clear(); W = null; }; }
    clearTimeout(fim); fim = setTimeout(() => { if (W && !espera.size) { W.terminate(); W = null; } }, 9e5);      // 15 min sem perguntas: devolve a memória
    return new Promise((ok, no) => { const id = ++n; espera.set(id, [ok, no]); W.postMessage({ id, ...m }); });
  }
  const guardada = async () => { try { return !!(await R.caches.match('vamia/saber/saber.bin', { ignoreSearch: true })); } catch (e) { return false; } };
  const dadosMoveis = () => { const c = R.navigator && navigator.connection; return !!(c && (c.saveData || c.type === 'cellular')); };
  const PERGUNTA = /^(?:(?:em|de|do|da|com|para|pra|a|por|desde|ate|no|na) )?(?:quem|o que|oque|o q|que|qual|quais|quando|onde|aonde|quant[oa]s?|por que|porque|pq|como (?:funciona|se form\w+|surgi\w+|nasc\w+|morr\w+|e feit\w+|sao feit\w+|acontec\w+|se chama|foi|e |era|um|uma|o|a|os|as))\b|^(?:me )?(?:fala|fale|conta|conte|explica|explique|resume|resuma|ensina) (?:um pouco |mais |tudo )?(?:sobre|o que|como|quem|por que|de um jeito simples)|^(?:explica|explique|define|defina|definicao|significado de|o que voce sabe sobre|voce (?:conhece|sabe (?:quem|o que|quando|onde|qual|quant))|sabe (?:quem|o que|quando|onde|qual))\b/;
  const PESSOAL = /\b(?:voce|vc|vamia|vamtech|seu nome|sua idade|eu|meu|minha|meus|minhas|mim|hoje|agora|amanha|aqui|perto|previsao|cotacao|noticias?)\b/;
  V.registra({ id: 'saber', nome: 'Conhecimento guardado', prioridade: 10, exemplos: ['quem foi Santos Dumont?', 'o que é fotossíntese?', 'qual a capital do Peru?'],
    entende(p) { const q = p.norm.replace(/^(?:e |mas |entao |vamia,? |me diz(?:er)? |diz(?:er)? |sabe (?=me dizer))+/, ''); return p.anexos.length || p.texto.length > 220 || !PERGUNTA.test(q) || PESSOAL.test(q.replace(/^(?:o que )?voce (?:sabe|conhece)/, '')) || p.palavras.length < 2 ? null : { certeza: .89 }; },
    async faz(p) {
      if (!W && dadosMoveis() && !(await guardada())) return { texto: `Isso pode estar na minha base de conhecimento, que ainda não está neste aparelho. São ${MB} MB, baixados uma vez só, e você está nos dados móveis.`, naoSei: true, acoes: [{ rotulo: `Baixar ${MB} MB agora`, faz: async () => { await pede({ tipo: 'abre' }); return { texto: 'Pronto, já guardei. Pode perguntar de novo: agora respondo sem internet.' }; } }] };
      let r; try { r = await pede({ t: p.texto }); } catch (e) { console.warn('saber:', e.message); return { texto: 'Ainda não consegui baixar minha base de conhecimento. Ela baixa uma vez só, com internet, e depois funciona sem.', naoSei: true }; }
      if (!r || r.chance < .2) return { texto: 'Não achei isso na minha base guardada.', naoSei: true };
      const [campo, valor] = r.ficha ? [r.frase.slice(0, r.frase.indexOf(':')), r.frase.slice(r.frase.indexOf(':') + 2)] : [], junta = !r.ficha && r.i === 0 && r.frase.length < 200 && r.proxima && r.proxima.length < 260 && (r.tipo === 0 || r.tipo >= 4);
      const frase = r.ficha ? `${campo}: **${valor}**` : r.frase + (junta ? ' ' + r.proxima : ''), limpo = r.ficha ? `${campo}: ${valor}` : frase, certo = r.chance >= CORTE;
      return { texto: (certo ? '' : 'Não tenho certeza. O mais perto que achei foi isto:\n\n') + `**${r.titulo}**${r.ficha ? ' · ' : ': '}${frase}`, fala: (certo ? '' : 'Não tenho certeza, mas achei isto. ') + (r.ficha ? r.titulo + ', ' : '') + limpo, certeza: r.chance, naoSei: !certo, origem: 'propria', fontes: [{ titulo: 'Wikipédia: ' + r.titulo, url: 'https://pt.wikipedia.org/wiki/' + encodeURIComponent(r.titulo.replace(/ /g, '_')) }], nota: 'Trecho da Wikipédia guardado no aparelho (dezembro de 2026).', assunto: { tipo: 'saber', titulo: r.titulo } };
    } });
  V.servico('saber', { pede, guardada, get baixou() { return baixou; } });
})(typeof window !== 'undefined' ? window : globalThis);
