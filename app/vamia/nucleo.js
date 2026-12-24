/* Núcleo da VAMIA: junta as habilidades, escolhe quem responde e guarda as regras que valem para todas. Regras de encaixe: CONTRATO.md */
(R => {
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const H = [], S = {}, L = {}, porteiros = [], fins = [], reescritas = [];
  const reserva = h => (h.prioridade || 0) <= -50 || /^conversa-(?:naosei|duvida)$/.test(h.id);      // quem só responde quando ninguém mais sabe
  const fraco = C => !C.some(c => !reserva(c.h) && c.d.certeza >= .6);
  const formas = t => { const o = new Set(); for (const f of reescritas) { try { for (const x of f(t) || []) if (x && x !== t && x.length > 1) o.add(x); } catch (e) { console.error(e); } } return [...o].slice(0, 14); };
  const V = R.VAMIA = {
    versao: '1.0', norm, habilidades: H,
    palavras: s => norm(s).replace(/[^a-z0-9%.,+*\/\s-]/g, ' ').split(/\s+/).map(w => w.replace(/^[.,-]+|[.,]+$/g, '')).filter(Boolean),
    registra(h) { if (!h.id || !h.entende || !h.faz) throw new Error('habilidade incompleta: ' + h.id); const i = H.findIndex(x => x.id === h.id); if (i >= 0) H.splice(i, 1); H.push(h); return h; },
    servico(nome, o) { S[nome] = o; V.emite('servico', nome); return o; }, usa: nome => S[nome] || null,
    on(e, f) { (L[e] = L[e] || []).push(f); return () => { L[e] = L[e].filter(x => x !== f); }; }, emite(e, d) { (L[e] || []).forEach(f => { try { f(d); } catch (x) { console.error(x); } }); },
    porteiro(f) { porteiros.push(f); },
    reescreve(f) { reescritas.push(f); },     // f(texto) -> outras formas de dizer o mesmo pedido; usadas só quando o original não foi entendido       // f(p, ctx) -> Resposta para barrar o pedido, ou null
    aoFim(f) { fins.push(f); },               // f(resposta, p, ctx): revisa a resposta antes de mostrar
    confirma: async (texto) => typeof R.confirm === 'function' ? R.confirm(texto) : false,     // a tela troca por uma caixa própria
    /* única porta para a internet: só GET sem dados, a não ser que a pessoa tenha confirmado */
    async rede(url, o = {}) {
      const u = new URL(url, R.location ? R.location.href : undefined), metodo = (o.method || 'GET').toUpperCase();
      if (u.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) throw new Error('só endereço https');
      if (S.confianca && S.confianca.podeRede && !(await S.confianca.podeRede(u, metodo, o.motivo || ''))) throw Object.assign(new Error('internet não autorizada'), { recusado: true });
      if (metodo !== 'GET' && !o.confirmado) throw new Error('envio sem confirmação');
      const c = new AbortController(), t = setTimeout(() => c.abort(), o.ms || 12000), { ms, motivo, confirmado, ...resto } = o;
      try { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', ...resto, signal: c.signal }); V.emite('rede', { host: u.hostname, metodo, ok: r.ok, motivo }); if (!r.ok) throw new Error('resposta ' + r.status + ' de ' + u.hostname); return r; } finally { clearTimeout(t); }
    },
    json: (url, o) => V.rede(url, o).then(r => r.json()),
    candidatos(p, ctx) {
      const o = []; for (const h of H) { if (h.desligada) continue; let d = null; try { d = h.entende(p, ctx); } catch (e) { console.error(h.id, e); } if (d) o.push({ h, d: d === true ? { certeza: .8 } : d }); }
      return o.sort((a, b) => (b.d.certeza - a.d.certeza) || ((b.h.prioridade || 0) - (a.h.prioridade || 0)));
    },
    pedido: (texto, o = {}) => ({ texto: String(texto || '').trim(), norm: norm(texto || '').replace(/\s+/g, ' ').trim(), palavras: V.palavras(texto || ''), anexos: o.anexos || [], voz: !!o.voz }),
    async responde(texto, o = {}) {
      const p = V.pedido(texto, o), ctx = o.ctx || { mensagens: [], assunto: null, projeto: null, regras: {}, anonimo: !!o.anonimo }, t = Date.now(); let r = null, quem = null;
      for (const f of porteiros) { r = await f(p, ctx); if (r) { quem = 'porteiro'; break; } }
      let C = r ? [] : V.candidatos(p, ctx), pq = p;
      if (!r && reescritas.length && fraco(C)) {                 // não entendeu: tenta outras formas de dizer a mesma coisa
        const base = C.find(c => !reserva(c.h)), min = Math.max(.6, (base ? base.d.certeza : 0) + .1); let melhor = null;
        for (const t of formas(p.texto)) { const q = { ...V.pedido(t, o), anexos: p.anexos, original: p.texto }, L = V.candidatos(q, ctx), c = L.find(c => !reserva(c.h)); if (c && c.d.certeza >= min && (!melhor || c.d.certeza > melhor.c)) melhor = { q, L, c: c.d.certeza }; }
        if (melhor) { pq = melhor.q; C = melhor.L; }
      }
      let guardada = null;                                       // se uma habilidade não souber, passa para a próxima
      if (!r) for (const { h, d } of C) {
        if (d.certeza < .35) break;
        let x = null; try { x = await h.faz(pq, d, ctx); } catch (e) { if (e && e.recusado) x = { texto: 'Preciso da internet para isso, e ela não foi autorizada.', certeza: 1 }; else { console.error(h.id, e); x = null; } }
        if (x && x.naoSei && !reserva(h) && !p.anexos.length) { if (!guardada && d.certeza >= .6) guardada = { x, h }; continue; }
        if (x && x.naoSei && guardada) break;
        if (x) { r = x; quem = h.id; break; }
      }
      if (!r && guardada) { r = guardada.x; quem = guardada.h.id; }
      if (r && pq !== p) r.entendi = pq.texto;
      if (!r) r = { texto: 'Não sei responder isso.', certeza: 0, naoSei: true };
      r = { origem: 'propria', certeza: .9, ...r, habilidade: quem }; for (const f of fins) r = (await f(r, p, ctx)) || r;
      r.ms = Date.now() - t; if (r.assunto) ctx.assunto = r.assunto; V.emite('resposta', { p, r, ctx }); return r;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
