/* Código da VAMIA: roda JavaScript e Python isolados, depura, explica, gera programas e sites. O pesado fica em lib/codigo-*.js e só carrega quando alguém pede. */
(R => {
  const V = R.VAMIA; if (!V) return;
  const NAV = typeof document !== 'undefined', aqui = NAV ? new URL('.', document.currentScript ? document.currentScript.src : location.href + 'vamia/').href : (typeof __dirname === 'string' ? __dirname + '/' : './');
  const LIMITE_SAIDA = 20000, LIMITE_FONTE = 300000, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cerca = (t, l = '') => '```' + l + '\n' + String(t).replace(/```/g, '`\u200b``').replace(/\s+$/, '') + '\n```';
  const corta = (t, n) => t.length > n ? t.slice(0, n) + '\n… (cortado: ' + (t.length - n) + ' letras a mais)' : t;

  /* ---------- peças sob demanda ---------- */
  const X = {}, indo = {};
  const ANTES = { analise: ['erros', 'base', 'revisa'], util: ['analise', 'sql'], modelos: [], site: ['util', 'site1'] };     // uma peça pode precisar de outra
  async function peca(nome) { for (const a of ANTES[nome] || []) await peca(a); return carrega(nome); }
  function carrega(nome) {                     // erros, analise, util, modelos, site
    if (X[nome]) return Promise.resolve(X[nome]);
    return indo[nome] = indo[nome] || new Promise((ok, no) => {
      const fim = () => { delete indo[nome]; X[nome] ? ok(X[nome]) : no(new Error('peça vazia: ' + nome)); };
      if (!NAV) { try { require(aqui + 'lib/codigo-' + nome + '.js'); fim(); } catch (e) { delete indo[nome]; no(e); } return; }
      const s = document.createElement('script'); s.src = aqui + 'lib/codigo-' + nome + '.js'; s.onload = fim; s.onerror = () => { delete indo[nome]; s.remove(); no(new Error('Não consegui abrir uma parte do programa. Abra uma vez com internet para guardá-la.')); }; document.head.append(s);
    });
  }
  const arquivo = async (n, bin) => { if (!NAV) { const fs = require('fs'); return bin ? new Uint8Array(fs.readFileSync(aqui + 'lib/' + n)) : fs.readFileSync(aqui + 'lib/' + n, 'utf8'); } const r = await fetch(aqui + 'lib/' + n); if (!r.ok) throw new Error('não achei ' + n); return bin ? r.arrayBuffer() : r.text(); };

  /* ---------- caixa isolada: iframe de origem opaca + Worker. A política (CSP) fecha a rede por completo ---------- */
  const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; worker-src blob:; child-src blob:";
  // página do iframe: só cria o Worker e repassa recados
  const PONTE = `let w,nada=()=>{};addEventListener('message',e=>{if(e.source!==parent)return;const m=e.data;
    if(m.para){w&&w.terminate();w=null;return}
    if(m.cria){w&&w.terminate();w=new Worker(URL.createObjectURL(new Blob([m.cria],{type:'text/javascript'})));w.onmessage=q=>parent.postMessage({id:m.id,v:q.data},'*');w.onerror=q=>{q.preventDefault();parent.postMessage({id:m.id,v:{t:'quebrou',m:String(q.message||'erro'),l:q.lineno,c:q.colno}},'*')}}
    if(m.manda&&w)w.postMessage(m.manda,m.passa||[])});parent.postMessage({pronto:1},'*')`;
  // dentro do Worker, antes do programa: console, entrada simulada, gráfico, e nada de rede
  const COMUM = `const env=self.postMessage.bind(self);let buf='',ult=0,tot=0;const LIM=${LIMITE_SAIDA};
    const solta=()=>{if(buf){env({t:'saida',s:buf});buf=''}ult=performance.now()};
    const poe=s=>{if(tot>LIM)return;s=String(s);tot+=s.length;if(tot>LIM){buf+=s.slice(0,Math.max(0,s.length-(tot-LIM)));solta();env({t:'limite'});throw new Error('saída grande demais')}buf+=s;if(buf.length>2000||performance.now()-ult>60)solta()};
    let ng=0;const graf=d=>{if(ng++<12)env({t:'grafico',d:JSON.stringify(d).slice(0,400000)})};
    for(const o of [self,Object.getPrototypeOf(self),self.DedicatedWorkerGlobalScope&&DedicatedWorkerGlobalScope.prototype])try{o&&delete o.postMessage}catch(e){}`;
  const PRE_JS = `(()=>{${COMUM}
    const ve=(v,p=0,vis=new Set)=>{const t=typeof v;if(t==='string')return p?JSON.stringify(v):v;if(t==='bigint')return v+'n';if(t==='function')return (/^class\\b/.test(Function.prototype.toString.call(v))?'[classe ':'[função ')+(v.name||'sem nome')+']';if(v===null||t!=='object')return Object.is(v,-0)?'-0':String(v);
      if(v instanceof Error)return (v.stack&&p?v.name+': '+v.message:v.name+': '+v.message);if(v instanceof Date)return isNaN(v)?'Data inválida':v.toISOString();if(v instanceof RegExp)return String(v);if(v instanceof Promise)return 'Promise {…}';if(vis.has(v))return '[circular]';if(p>4)return Array.isArray(v)?'[…]':'{…}';vis.add(v);let r;const ab=v.constructor&&v.constructor.name;
      const junta=(a,x,y)=>{const u=x+(x==='['?'':' ')+a.join(', ')+(y===']'?'':' ')+y;return !a.length?x+y:u.length<=76&&!u.includes('\\n')?u:x+'\\n'+a.map(q=>'  '+q.replace(/\\n/g,'\\n  ')).join(',\\n')+'\\n'+y};const mais=(n)=>n>100?['… mais '+(n-100)]:[];
      if(Array.isArray(v)||ArrayBuffer.isView(v)&&v.length!==undefined)r=(Array.isArray(v)?'':ab+' ')+junta([...Array.from(v.slice(0,100),q=>ve(q,p+1,vis)),...mais(v.length)],'[',']');
      else if(v instanceof Map)r='Map('+v.size+') '+junta([...[...v].slice(0,100).map(([a,b])=>ve(a,p+1,vis)+' => '+ve(b,p+1,vis)),...mais(v.size)],'{','}');
      else if(v instanceof Set)r='Set('+v.size+') '+junta([...[...v].slice(0,100).map(a=>ve(a,p+1,vis)),...mais(v.size)],'{','}');
      else{const k=Object.keys(v);r=(ab&&ab!=='Object'?ab+' ':'')+junta([...k.slice(0,100).map(q=>(/^[A-Za-z_$][\\w$]*$/.test(q)?q:JSON.stringify(q))+': '+ve(v[q],p+1,vis)),...mais(k.length)],'{','}')}vis.delete(v);return r};
    const fmt=a=>{a=[...a];if(typeof a[0]==='string'&&/%[sdifoOjc]/.test(a[0])&&a.length>1){let f=a.shift();f=f.replace(/%([sdifoOjc%])/g,(m,c)=>c==='%'?'%':!a.length?m:c==='c'?(a.shift(),''):c==='d'||c==='i'?String(Math.trunc(+a.shift())):c==='f'?String(+a.shift()):ve(a.shift(),c==='s'?0:1));a.unshift(f)}return a.map(v=>ve(v)).join(' ')};
    let rec='';const lin=(...a)=>poe((rec?fmt(a).replace(/^/gm,rec):fmt(a))+'\\n'),cont={},rel={};
    const tabela=(d)=>{if(!d||typeof d!=='object')return lin(d);const L=(Array.isArray(d)?d.map((v,i)=>[i,v]):Object.entries(d)).slice(0,200),cs=[...new Set(L.flatMap(([,v])=>v&&typeof v==='object'?Object.keys(v):['valor']))].slice(0,20);const M=[['#',...cs],...L.map(([i,v])=>[i,...cs.map(c=>v&&typeof v==='object'?(c in v?ve(v[c],1):''):c==='valor'?ve(v,1):'')])].map(r=>r.map(String)),g=M[0].map((_,i)=>Math.max(...M.map(r=>r[i].length)));poe(M.map(r=>r.map((c,i)=>c.padEnd(g[i])).join(' | ').trimEnd()).join('\\n')+'\\n')};
    self.console={log:lin,info:lin,debug:lin,warn:(...a)=>lin('⚠',...a),error:(...a)=>lin('✖',...a),dir:v=>lin(v),table:tabela,clear(){},trace:lin,assert:(c,...a)=>{if(!c)lin('Verificação falhou:',...a)},count:(n='default')=>lin(n+': '+(cont[n]=(cont[n]||0)+1)),group:(...a)=>{a.length&&lin(...a);rec+='  '},groupEnd(){rec=rec.slice(2)},time:(n='')=>{rel[n]=performance.now()},timeEnd:(n='')=>lin(n+': '+(performance.now()-(rel[n]||0)).toFixed(1)+' ms')};
    let ent=[];self.prompt=(m='')=>{if(!ent.length)throw new Error('ENTRADA: o programa pediu mais uma resposta do que as que foram dadas');const v=ent.shift();poe((m?m+' ':'')+v+'\\n');return v};self.alert=(m='')=>lin(m);self.confirm=(m='')=>/^(s|sim|y|yes|1|true|ok)$/i.test(self.prompt(m));
    self.grafico=Object.fromEntries(['linha','barras','pizza','pontos'].map(t=>[t,(x,y,o)=>graf({tipo:t,x:y===undefined||(!Array.isArray(y)&&typeof y==='object')?Object.keys(x):x,y:y===undefined||(!Array.isArray(y)&&typeof y==='object')?Object.values(x):y,...(o||(!Array.isArray(y)&&typeof y==='object'&&y)||{})})]));
    self.require=n=>{throw new Error('MODULO: '+n)};
    const pend=new Set,sT=self.setTimeout,cT=self.clearTimeout,sI=self.setInterval,cI=self.clearInterval;let rodou=false,fim=false;
    const acaba=()=>{if(fim||!rodou||pend.size)return;sT(()=>sT(()=>{if(!fim&&!pend.size){fim=true;solta();env({t:'fim'})}},0),0)};
    const falha=e=>{if(fim)return;fim=true;try{solta()}catch(x){}let m,s='';try{m=e instanceof Error||(e&&e.message)?(e.name||'Error')+': '+e.message:'Erro lançado: '+ve(e,1);s=String(e&&e.stack||'')}catch(x){m='erro'}const g=s.match(/programa\\.js:(\\d+)(?::(\\d+))?/);env({t:'erro',m,l:g?+g[1]-2:0,sint:!g&&e instanceof SyntaxError&&!rodou})};
    self.setTimeout=(f,ms,...a)=>{const i=sT(()=>{pend.delete(i);try{typeof f==='function'?f(...a):0;Date.now()-ult>50&&solta()}catch(e){falha(e)}acaba()},ms);pend.add(i);return i};self.clearTimeout=i=>{cT(i);pend.delete(i);acaba()};
    self.setInterval=(f,ms,...a)=>{const i=sI(()=>{try{f(...a);solta()}catch(e){falha(e)}acaba()},ms);pend.add(i);return i};self.clearInterval=i=>{cI(i);pend.delete(i);acaba()};
    self.addEventListener('unhandledrejection',e=>{e.preventDefault();falha(e.reason)});
    self.onmessage=async e=>{self.onmessage=null;ent=e.data.entrada;env({t:'comecou'});ult=performance.now();try{const F=Object.getPrototypeOf(async function(){}).constructor;const f=new F(e.data.fonte+'\\n//# sourceURL=programa.js');const p=f.call(self);rodou=true;await p;solta();acaba()}catch(x){falha(x)}};
    env({t:'pronto'})})()`;
  const AJUDA_PY = `
import sys, types, json, builtins, _vamia_js
def _mod(nome):
    m = types.ModuleType(nome); sys.modules[nome] = m; return m
def _l(v):
    try: return [x if isinstance(x, (int, float, str)) else (float(x) if hasattr(x, '__float__') else str(x)) for x in v]
    except TypeError: return [v]
def _g(tipo, x, y=None, **o):
    if y is None:
        if isinstance(x, dict): x, y = list(x.keys()), list(x.values())
        else: x = list(x); x, y = list(range(len(x))), x
    _vamia_js.grafico(json.dumps(dict(tipo=tipo, x=_l(x), y=_l(y), **o), default=str))
_m = _mod('grafico')
for _t in ('linha', 'barras', 'pizza', 'pontos'):
    setattr(_m, _t, (lambda t: lambda x, y=None, **o: _g(t, x, y, **o))(_t))
_mp = _mod('matplotlib'); _p = _mod('matplotlib.pyplot'); _mp.pyplot = _p; _mp.__path__ = []
class _Fig:
    def __init__(s): s.d = []; s.o = {}
_f = _Fig()
def _plot(*a, label=None, **k):
    fmt = a[-1] if a and isinstance(a[-1], str) else ''
    a = [v for v in a if not isinstance(v, str)]
    y = list(a[-1]); x = list(a[0]) if len(a) > 1 else list(range(len(y)))
    _f.d.append(('pontos' if 'o' in fmt and '-' not in fmt else 'linha', x, y, label))
def _add(t):
    def f(x, y, *a, label=None, **k): _f.d.append((t, list(x), _l(y), label))
    return f
def _pie(v, labels=None, **k): v = list(v); _f.d.append(('pizza', list(labels or range(1, len(v) + 1)), v, None))
def _hist(v, bins=10, label=None, **k):
    v = list(v); a, b = min(v), max(v); w = (b - a) / bins or 1; c = [0] * bins
    for q in v: c[min(int((q - a) / w), bins - 1)] += 1
    _f.d.append(('barras', ['%.3g' % (a + i * w) for i in range(bins)], c, label))
def _show(*a, **k):
    global _f
    if _f.d:
        t, x, y, n = _f.d[0]
        _g(t, x, y, nome=n, series=[dict(tipo=q[0], x=_l(q[1]), y=_l(q[2]), nome=q[3]) for q in _f.d[1:]], **_f.o)
    _f = _Fig()
_p.plot, _p.bar, _p.scatter, _p.pie, _p.hist = _plot, _add('barras'), _add('pontos'), _pie, _hist
_p.show = _p.savefig = _show
_p.title = lambda t, *a, **k: _f.o.__setitem__('titulo', str(t))
_p.xlabel = lambda t, *a, **k: _f.o.__setitem__('eixoX', str(t))
_p.ylabel = lambda t, *a, **k: _f.o.__setitem__('eixoY', str(t))
for _n in ('legend', 'grid', 'figure', 'tight_layout', 'axis', 'xlim', 'ylim', 'xticks', 'yticks', 'close', 'clf'): setattr(_p, _n, lambda *a, **k: None)
def _input(texto=''):
    v = _vamia_js.linha()
    if v is None: raise EOFError('ENTRADA: o programa pediu mais uma resposta do que as que foram dadas')
    print(str(texto) + v); return v
builtins.input = _input
def _antes():
    global _f; _f = _Fig()
_vamia_js.antes = _antes; _vamia_js.mostra = _show
`;
  const PRE_PY = `${COMUM.replace("for(const o of", "const tira=()=>{for(const o of")}}
    let ent=[],py,arq;const velho=self.fetch;self.fetch=async u=>{const n=String(u).split('/').pop();if(arq&&arq[n])return new Response(arq[n],{headers:{'content-type':n.endsWith('wasm')?'application/wasm':'application/octet-stream'}});throw new Error('sem rede aqui')};
    self.onmessage=async e=>{const m=e.data;try{
      if(m.arq){arq=m.arq;const imp=self.importScripts.bind(self),dec=new TextDecoder,abre=t=>imp(URL.createObjectURL(new Blob([t],{type:'text/javascript'})));self.importScripts=()=>{throw new Error('sem rede aqui')};
        abre(dec.decode(arq['pyodide.js']));abre(dec.decode(arq['pyodide.asm.mjs']).replace(/import\\.meta\\.url/g,'"https://caixa.invalid/"').replace('export default _createPyodideModule','self.__fab=_createPyodideModule'));const fab=self.__fab;
        py=await loadPyodide({indexURL:'https://caixa.invalid/',createPyodideModule:fab,lockFileContents:{info:{abi_version:'2026_0',arch:'wasm32',platform:'emscripten_5_0_3',python:'3.14.2'},packages:{}},packageBaseUrl:'https://caixa.invalid/'});arq=null;
        py.setStdout({write:b=>{poe(dec.decode(b,{stream:true}));return b.length}});py.setStderr({write:b=>{poe(dec.decode(b,{stream:true}));return b.length}});
        const J={grafico:s=>graf(JSON.parse(s)),linha:()=>ent.length?ent.shift():undefined};py.registerJsModule('_vamia_js',J);py.runPython(m.ajuda,{globals:py.toPy({__name__:'ajuda'})});self.J=J;tira();env({t:'pronto'});return}
      ent=m.entrada;tot=0;ng=0;buf='';env({t:'comecou'});ult=performance.now();J.antes();const g=py.toPy({__name__:'__main__'});
      try{await py.runPythonAsync(m.fonte,{globals:g,filename:'programa.py'});J.mostra();solta();env({t:'fim'})}
      catch(x){try{solta()}catch(z){}env({t:'erro',m:String(x&&x.message||x)})}finally{g.destroy()}
    }catch(x){env({t:'quebrou',m:String(x&&x.stack||x)})}};env({t:'nasceu'})`;

  let n = 0; const ouve = new Map;
  if (NAV) R.addEventListener('message', e => { for (const c of ouve.values()) if (c.f.contentWindow === e.source) { const d = e.data || {}; if (d.pronto) c.abriu(); else if (d.id === c.id && d.v && c.ao) c.ao(d.v); return; } });
  function caixa() {                           // cria o iframe e devolve { manda, fecha, ao }
    const f = document.createElement('iframe'), c = { f, id: ++n, ao: null }; f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;border:0;opacity:0;pointer-events:none';
    const pronto = new Promise(ok => { c.abriu = ok; }); ouve.set(c.id, c);
    f.srcdoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="' + CSP + '"><script>' + PONTE + '<\/script>'; document.body.append(f);
    c.manda = (m, passa) => pronto.then(() => f.contentWindow && f.contentWindow.postMessage({ id: c.id, ...m }, '*', passa || []));
    c.fecha = () => { ouve.delete(c.id); try { f.contentWindow.postMessage({ para: 1 }, '*'); } catch (e) {} setTimeout(() => f.remove(), 60); }; return c;
  }
  function espera(c, comeca, ms, limitePreparo) { // junta as mensagens de uma execução
    return new Promise(ok => {
      const r = { saida: '', erro: null, imagens: [], linha: 0 }, t0 = Date.now(); let t, prep;
      const acaba = x => { clearTimeout(t); clearTimeout(prep); c.ao = null; Object.assign(r, x); r.ms = Date.now() - (r.ini || t0); delete r.ini; ok(r); };
      const tempo = () => acaba({ parou: 'tempo', erro: 'Parei o programa depois de ' + ms / 1000 + ' segundos. Provavelmente há um laço que nunca termina.' });
      prep = setTimeout(() => acaba({ parou: 'preparo', erro: 'A caixa isolada não abriu a tempo.' }), limitePreparo);
      c.ao = v => {
        if (v.t === 'comecou') { clearTimeout(prep); r.ini = Date.now(); t = setTimeout(tempo, ms); }
        else if (v.t === 'saida') { r.saida = (r.saida + v.s).slice(0, LIMITE_SAIDA + 100); if (r.aoSair) r.aoSair(v.s); }
        else if (v.t === 'grafico') { try { const s = desenha(JSON.parse(v.d)); if (s) r.imagens.push(imagem(s, 'grafico-' + (r.imagens.length + 1))); } catch (e) {} }
        else if (v.t === 'limite') acaba({ parou: 'saida', erro: 'Parei o programa: ele escreveu mais de ' + LIMITE_SAIDA.toLocaleString('pt-BR') + ' letras.' });
        else if (v.t === 'erro') acaba({ erro: v.m || 'erro', linha: v.l || 0, sintaxe: !!v.sint });
        else if (v.t === 'quebrou') acaba({ erro: v.m, linha: v.l || 0, coluna: v.c || 0, sintaxe: /SyntaxError/.test(v.m) });
        else if (v.t === 'fim') acaba({});
        else if (v.t === 'pronto') comeca();
      };
    });
  }
  const imagem = (svg, nome) => ({ nome: nome + '.svg', tipo: 'image/svg+xml', svg, blob: new Blob([svg], { type: 'image/svg+xml' }) });
  const linhasDe = e => e == null ? [] : (Array.isArray(e) ? e.map(String) : String(e).split(/\r?\n/)).slice(0, 5000);

  /* gráfico desenhado aqui fora, a partir de números: o programa isolado nunca entrega HTML nem SVG */
  function desenha(d) {
    const num = v => { const x = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : +v; return Number.isFinite(x) ? x : 0; }, rot = v => esc(String(typeof v === 'number' ? +v.toFixed(3) : v).slice(0, 14)), C = ['#19c3dd', '#ff8a5c', '#8b7bff', '#5bd68b', '#ffc94d', '#f06ba8', '#7aa7ff', '#b8c4cc'];
    const S = [d, ...(Array.isArray(d.series) ? d.series : [])].slice(0, 8).map(s => ({ tipo: s.tipo || d.tipo, x: (s.x || []).slice(0, 2000), y: (s.y || []).slice(0, 2000).map(num), nome: s.nome })).filter(s => s.y.length); if (!S.length) return '';
    const W = 640, H = 400, tit = d.titulo ? `<text x="320" y="28" text-anchor="middle" font-size="18" font-weight="600">${esc(String(d.titulo).slice(0, 70))}</text>` : '', capa = m => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui,sans-serif" font-size="12" fill="#dfe9ee"><rect width="${W}" height="${H}" rx="14" fill="#0e1519"/>${tit}${m}</svg>`, arr = v => +v.toFixed(1);
    if (S[0].tipo === 'pizza') {
      const v = S[0].y.map(Math.abs).slice(0, 24), T = v.reduce((a, b) => a + b, 0) || 1; let a = -Math.PI / 2, m = '';
      v.forEach((q, i) => { const b = a + q / T * 2 * Math.PI, c = C[i % 8], g = b - a > Math.PI ? 1 : 0; m += q / T > .9999 ? `<circle cx="220" cy="220" r="150" fill="${c}"/>` : `<path d="M220 220L${arr(220 + 150 * Math.cos(a))} ${arr(220 + 150 * Math.sin(a))}A150 150 0 ${g} 1 ${arr(220 + 150 * Math.cos(b))} ${arr(220 + 150 * Math.sin(b))}Z" fill="${c}" stroke="#0e1519" stroke-width="2"/>`; if (i < 13) m += `<rect x="410" y="${70 + i * 24}" width="14" height="14" rx="4" fill="${c}"/><text x="432" y="${82 + i * 24}">${rot(S[0].x[i] ?? i + 1)} · ${arr(q / T * 100)}%</text>`; a = b; });
      return capa(m);
    }
    const barra = S.filter(s => s.tipo === 'barras'), cat = barra.length > 0 || S[0].x.some(v => typeof v === 'string' && !/^-?[\d.]+$/.test(v)), X0 = 58, X1 = 616, Y0 = d.titulo ? 48 : 22, Y1 = 342;
    const px = S.flatMap(s => cat ? s.y.map((_, i) => i) : s.x.map(num)), py = S.flatMap(s => s.y); let a = Math.min(...px), b = Math.max(...px), c = Math.min(...py), e = Math.max(...py); if (barra.length) { c = Math.min(0, c); e = Math.max(0, e); } if (a === b) { a -= 1; b += 1; } if (c === e) { c -= 1; e += 1; }
    const passo = (() => { const g = (e - c) / 5, q = 10 ** Math.floor(Math.log10(g)), f = g / q; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * q; })(); c = Math.floor(c / passo + 1e-9) * passo; e = Math.ceil(e / passo - 1e-9) * passo;
    const N = Math.max(...S.map(s => s.y.length)), fx = (s, i) => cat ? X0 + (i + .5) * (X1 - X0) / N : X0 + 8 + (num(s.x[i] ?? i) - a) / (b - a) * (X1 - X0 - 16), fy = v => Y1 - (v - c) / (e - c) * (Y1 - Y0); let m = '';
    for (let v = c, k = 0; v <= e + passo / 9 && k < 14; v += passo, k++) m += `<path d="M${X0} ${arr(fy(v))}H${X1}" stroke="#223038"/><text x="${X0 - 8}" y="${arr(fy(v)) + 4}" text-anchor="end" fill="#8fa3ad">${rot(+v.toPrecision(10))}</text>`;
    if (cat) for (let i = 0, k = Math.ceil(N / 10); i < N; i += k) m += `<text x="${arr(fx(S[0], i))}" y="360" text-anchor="middle" fill="#8fa3ad">${rot(S[0].x[i] ?? i + 1)}</text>`; else for (let i = 0; i <= 6; i++) m += `<text x="${arr(X0 + 8 + i / 6 * (X1 - X0 - 16))}" y="360" text-anchor="middle" fill="#8fa3ad">${rot(a + i / 6 * (b - a))}</text>`;
    S.forEach((s, k) => { const cor = C[k % 8];
      if (s.tipo === 'barras') { const j = barra.indexOf(s), l = (X1 - X0) / N * .74 / barra.length; s.y.forEach((v, i) => { const x = fx(s, i) - (X1 - X0) / N * .37 + j * l, y = Math.min(fy(v), fy(0)); m += `<rect x="${arr(x)}" y="${arr(y)}" width="${arr(Math.max(1, l - 1))}" height="${arr(Math.max(1, Math.abs(fy(v) - fy(0))))}" rx="3" fill="${cor}"/>`; }); }
      else { const P = s.y.map((v, i) => arr(fx(s, i)) + ' ' + arr(fy(v))); if (s.tipo !== 'pontos') m += `<path d="M${P.join('L')}" fill="none" stroke="${cor}" stroke-width="2.5" stroke-linejoin="round"/>`; if (s.tipo === 'pontos' || P.length <= 40) m += P.map(q => `<circle cx="${q.split(' ')[0]}" cy="${q.split(' ')[1]}" r="4" fill="${cor}"/>`).join(''); }
      if (s.nome) m += `<rect x="${X0 + 10}" y="${Y0 + k * 18}" width="12" height="12" rx="3" fill="${cor}"/><text x="${X0 + 28}" y="${Y0 + 10 + k * 18}">${rot(s.nome)}</text>`; });
    if (d.eixoX) m += `<text x="337" y="386" text-anchor="middle" fill="#8fa3ad">${esc(String(d.eixoX).slice(0, 60))}</text>`; if (d.eixoY) m += `<text transform="translate(16 195) rotate(-90)" text-anchor="middle" fill="#8fa3ad">${esc(String(d.eixoY).slice(0, 40))}</text>`;
    return capa(m);
  }

  async function rodaJS(fonte, o) {
    const c = caixa(); try {
      const p = espera(c, () => c.manda({ manda: { fonte, entrada: linhasDe(o.entrada) } }), o.ms || 5000, 8000); c.manda({ cria: PRE_JS }); const r = await p;
      if (r.sintaxe && !r.linha) { const s = await sintaxe(fonte); if (s) Object.assign(r, s); } return r;
    } finally { c.fecha(); }
  }
  async function sintaxe(fonte) {              // só compila, não executa: descobre a linha do erro
    if (!NAV) return null; const c = caixa(); try { const p = espera(c, () => {}, 3000, 4000); c.manda({ cria: "self.postMessage({t:'pronto'});async function __p(){" + fonte + "\n}self.postMessage({t:'fim'})" }); const r = await p; return r.erro && r.sintaxe ? { erro: r.erro.replace(/^Uncaught /, ''), linha: r.linha, coluna: r.linha === 1 ? Math.max(1, r.coluna - 52) : r.coluna } : null; } finally { c.fecha(); }
  }

  /* Python: Pyodide entregue pronto para a caixa, que não tem rede. Fica aberto 3 minutos para a próxima rodada ser rápida */
  const PY = ['pyodide.js', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip'], PY_MB = 13.4, PY_MAX = 15e6; let pyc = null, pyb = null, pyt = 0, fila = Promise.resolve();
  const pyGuardado = async () => { try { return !!pyb || !!(R.caches && await caches.match(aqui + 'lib/python/pyodide.asm.wasm')); } catch (e) { return false; } };
  const fechaPy = () => { clearTimeout(pyt); if (pyc) pyc.fecha(); pyc = null; };
  async function abrePy(o) {
    if (!pyb) {
      if (!o.semAviso && !(await pyGuardado()) && !(await V.confirma('Para rodar Python eu preciso baixar o interpretador uma vez: cerca de 13 MB. Depois ele fica guardado neste aparelho. Baixar agora?'))) return 'negado';
      const a = {}; let t = 0; for (const f of PY) { o.aoAndar && o.aoAndar('Abrindo o Python: ' + Math.round(t / 1.34e5) + '%'); a[f] = await arquivo('python/' + f, true); t += a[f].byteLength; if (t > PY_MAX) throw new Error('o Python passou de 15 MB'); } pyb = a;
    }
    const c = caixa(); let falhou = null; await new Promise(ok => { const t = setTimeout(() => { falhou = 'demorou demais para abrir'; ok(); }, 60000); c.ao = v => { if (v.t === 'nasceu') c.manda({ manda: { arq: pyb, ajuda: AJUDA_PY } }); else if (v.t === 'pronto') { clearTimeout(t); ok(); } else if (v.t === 'quebrou') { clearTimeout(t); falhou = v.m; ok(); } }; c.manda({ cria: PRE_PY }); });
    if (falhou) { c.fecha(); throw new Error('Python não abriu: ' + falhou); } pyc = c; return 'ok';
  }
  async function rodaPy(fonte, o) {
    if (!pyc) { let a; try { a = await abrePy(o); } catch (e) { return { saida: '', erro: 'Não consegui abrir o Python: ' + e.message + '. Na primeira vez é preciso internet.', imagens: [], parou: 'preparo' }; } if (a === 'negado') return { saida: '', erro: 'Python não foi baixado, então não rodei o programa.', imagens: [], parou: 'negado' }; }
    clearTimeout(pyt); o.aoAndar && o.aoAndar('Rodando'); const c = pyc, p = espera(c, () => {}, o.ms || 10000, 5000); c.manda({ manda: { fonte, entrada: linhasDe(o.entrada) } }); const r = await p;
    if (r.parou) fechaPy(); else pyt = setTimeout(fechaPy, 180000);
    if (r.erro && !r.parou) { const L = r.erro.trim().split('\n'), i = L.findIndex(l => /File "programa\.py"/.test(l)), u = [...r.erro.matchAll(/File "programa\.py", line (\d+)/g)].pop(); r.linha = u ? +u[1] : 0; if (i > 0) r.erro = 'Traceback (most recent call last):\n' + L.slice(i).join('\n'); r.sintaxe = /(Syntax|Indentation|Tab)Error/.test(r.erro); const fim = /^SystemExit(?:: (.*))?$/.exec(L[L.length - 1]); if (fim) { r.erro = null; r.linha = 0; if (fim[1] && !/^(\d+|None)$/.test(fim[1])) r.saida += fim[1] + '\n'; } }
    return r;
  }
  async function roda(ling, fonte, o = {}) {
    ling = /^py/i.test(ling) ? 'python' : /^(js|javascript|node)/i.test(ling) ? 'js' : ling; fonte = String(fonte == null ? '' : fonte).replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ');
    const nao = e => ({ saida: '', erro: e, imagens: [], linha: 0 });
    if (ling !== 'js' && ling !== 'python') return nao('Só rodo JavaScript e Python aqui.'); if (!fonte.trim()) return nao('Não há código para rodar.'); if (fonte.length > LIMITE_FONTE) return nao('Código grande demais para rodar aqui (limite: 300 mil letras).');
    if (!NAV) return nao('Preciso de um navegador para rodar código com segurança.');
    const p = fila.then(() => ling === 'js' ? rodaJS(fonte, o) : rodaPy(fonte, o)); fila = p.catch(() => {}); return p;
  }

  /* ---------- que linguagem é esta? isto é código? ---------- */
  const NOMES = { js: 'JavaScript', python: 'Python', html: 'HTML', css: 'CSS', java: 'Java', c: 'C/C++', arduino: 'Arduino', sql: 'SQL', json: 'JSON' };
  const APELIDO = [['arduino', /\b(arduino|esp ?32|ino|xiao|esp8266)\b/], ['js', /\b(java ?script|js|node|nodejs)\b/], ['python', /\b(python|py|paiton|piton)\b/], ['html', /\b(html|pagina web)\b/], ['css', /\bcss\b/], ['java', /\bjava\b/], ['c', /\b(c\+\+|cpp|c plus plus|linguagem c|em c)(?![\w#])/], ['sql', /\b(sql|banco de dados)\b/], ['json', /\bjson\b/]];
  const pedeLing = t => { for (const [l, r] of APELIDO) if (r.test(t)) return l; return null; };
  function linguagem(c, dica) {
    const d = V.norm(dica || ''); if (d) { const e = { ino: 'arduino', cpp: 'c', 'c++': 'c', h: 'c', c: 'c', py: 'python', javascript: 'js', htm: 'html', sh: null }[d] || (NOMES[d] ? d : null) || pedeLing(d); if (e) return e; }
    const t = c.slice(0, 20000), T = r => r.test(t), s = t.trim();
    if (T(/\bvoid\s+(setup|loop)\s*\(|\b(pinMode|digitalWrite|digitalRead|analogRead|Serial\.(begin|print))/)) return 'arduino';
    if (T(/^\s*(<!doctype|<html|<\?xml)|<\/?(div|body|head|p|h[1-6]|ul|li|a|span|button|form|table|script|style|img|section|input)\b[^>]*>/i)) return 'html';
    if (T(/^\s*#\s*include\b|\b(std::|cout\s*<<|cin\s*>>|printf\s*\(|scanf\s*\(|int\s+main\s*\()/m)) return T(/\bSystem\.out/) ? 'java' : 'c';
    if (T(/\b(public\s+(static\s+)?(class|void|int|String)|System\.(out|in)\b|import\s+java)/)) return 'java';
    if (/^[\[{]/.test(s) && /[\]}]$/.test(s)) { try { JSON.parse(s); return 'json'; } catch (e) { if (/^\{\s*"[^"]*"\s*:|^\[\s*[{\["\d]/.test(s) && !/\b(function|const|let|return|=>)\b/.test(s) && !T(/;\s*$/m)) return 'json'; } }
    if (T(/^\s*(select\b[\s\S]*\bfrom\b|insert\s+into|update\s+\w+\s+set|delete\s+from|create\s+table|alter\s+table|drop\s+table)/i)) return 'sql';
    if (T(/^\s*(def\s+\w+\s*\(|class\s+\w+[^{\n]*:\s*$|elif\b|(if|for|while|with|try|except|else)\b[^{;\n]*:\s*(#.*)?$|from\s+\w[\w.]*\s+import\b|import\s+\w+(\s+as\s+\w+)?\s*$)|\b(print\s*\(|input\s*\(|range\s*\(|len\s*\()|^\s*print\s+["']/m) && !T(/\b(const|let|var|function)\s|=>|;\s*$/m)) return 'python';
    if (T(/\b(const|let|var)\s+[\w${[]|\bfunction\b\s*\*?\s*\w*\s*\(|=>|\bconsole\.|\bdocument\.|===|\balert\s*\(|\brequire\s*\(/)) return 'js';
    if (T(/^[^{};=()]*[.#\w][^{};=()]*\{\s*[\w-]+\s*:[^{}]*\}/m)) return 'css';
    if (T(/^\s*\w+\s*=\s*[^=].*$/m) && !T(/[;{}]/)) return 'python';
    if (T(/;\s*$/m)) return 'js'; return null;
  }
  const PARECE = [/[;{}]\s*(\/\/.*)?$/m, /^\s*(def|class|for|while|if|elif|else|try|with)\b.*:\s*(#.*)?$/m, /\b(console\.\w+|print|printf|alert|prompt|input|require|len|range|pinMode|digitalWrite|Serial\.\w+)\s*\(/, /^\s*#include/m, /<\/?[a-z][\w-]*(\s[^<>]*)?>/i, /^\s*(const|let|var|int|float|String|import|from|return|public)\s+[\w{*]/m, /=>|===|!==|&&|\+\+|\+=/, /^\s*\w+\s*=\s*\S/m, /^\s*select\b[\s\S]+\bfrom\b/i, /^\s*[.#]?[\w-]+\s*\{[^}]*:/m];
  const pareceCodigo = t => PARECE.reduce((a, r) => a + r.test(t), 0);
  // tira o código do pedido: bloco ```, crases, ou o que vem depois da frase
  function separa(t) {
    t = String(t || ''); let m = t.match(/```([\w+#-]*)[ \t]*\r?\n?([\s\S]*?)(```|$)/); if (m && m[2].trim()) return { codigo: m[2].replace(/\s+$/, ''), dica: m[1], frase: (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).trim() };
    m = t.match(/`([^`]{3,})`/); if (m && pareceCodigo(m[1])) return { codigo: m[1], frase: t.replace(m[0], ' ') };
    const ls = t.split('\n'), pedido = /\b(roda|rode|execut|explic|corrig|consert|depur|debug|format|indent|erro|codigo|programa|script|bug|complexidade|analis|revis|funciona)/;
    if (ls.length > 1) { let i = pedido.test(V.norm(ls[0])) && !/[;{}(]\s*$|^\s*(#|\/\/|def |function )/.test(ls[0]) ? 1 : 0; const c = ls.slice(i).join('\n').replace(/^\s*\n/, '').replace(/\s+$/, ''); if (c.trim() && pareceCodigo(c) >= 1) return { codigo: c, frase: ls.slice(0, i).join(' ') }; }
    m = t.match(/^([^:({<=]{3,90}):\s+(\S[\s\S]*)$/); if (m && pedido.test(V.norm(m[1])) && pareceCodigo(m[2])) return { codigo: m[2], frase: m[1] };
    m = t.match(/^((?:\S+\s+){1,8}?)((?:print|console\.log|alert|for|while|if|def|function|const|let|var|int|#include|<|select)[\s(<].*)$/i); if (m && pedido.test(V.norm(m[1])) && pareceCodigo(m[2]) >= 1 && /[()<>{};=]/.test(m[2])) return { codigo: m[2], frase: m[1] };
    if (pareceCodigo(t) >= 2 && !/^[^\n(){};=<>]{60,}$/.test(t)) return { codigo: t, frase: '' }; return null;
  }
  const EXT = /\.(js|mjs|py|html?|css|ino|cpp|cc|c|h|java|sql|json|txt)$/i;
  async function codigoDe(p, ctx, s) {         // do pedido, do anexo ou da conversa
    s = s || separa(p.texto); if (s) return { codigo: s.codigo, ling: linguagem(s.codigo, s.dica) || pedeLing(V.norm(s.frase || '')), frase: s.frase };
    const a = (p.anexos || []).find(x => EXT.test(x.nome || '')); if (a) { let t = a.texto; if (t == null) { try { t = await a.blob.text(); } catch (e) { const q = V.usa('arquivos'); if (q) { await q.le(a); t = a.texto; } } } if (t && t.trim()) return { codigo: t, ling: linguagem(t, (a.nome.match(EXT) || [])[1]), nome: a.nome, frase: p.texto }; }
    const u = ultimo(ctx); return u ? { ...u, frase: p.texto, daConversa: true } : null;
  }
  function ultimo(ctx) {                       // último código que apareceu na conversa
    const M = (ctx && ctx.mensagens || []).slice(-12); for (let i = M.length - 1; i >= 0; i--) { const m = M[i], a = m.r && m.r.assunto; if (a && a.tipo === 'codigo' && a.fonte) return { codigo: a.fonte, ling: a.ling }; const s = m.de === 'eu' && separa(m.texto); if (s) return { codigo: s.codigo, ling: linguagem(s.codigo, s.dica) }; }
    const a = ctx && ctx.assunto; return a && a.tipo === 'codigo' && a.fonte ? { codigo: a.fonte, ling: a.ling } : null;
  }
  function ultimoSite(ctx) { const M = (ctx && ctx.mensagens || []).slice(-10); for (let i = M.length - 1; i >= 0; i--) { const a = M[i].r && M[i].r.assunto; if (a && a.tipo === 'site') return a; } const a = ctx && ctx.assunto; return a && a.tipo === 'site' ? a : null; }

  const URGE = /\b(socorro|desmai\w*|infart\w*|emergencia|ambulancia|samu|sangrando|sangramento|nao respira|convuls\w*|engasg\w*|me ajuda por favor|assalt\w*|incendio|suicid\w*)\b/;
  const livre = p => !(URGE.test(p.norm.slice(0, 400)) && !/```/.test(p.texto)), temDOM = f => /\b(document|window|localStorage|canvas)\s*\.|\bgetElementById|addEventListener\s*\(\s*['"](click|key|DOM|load)/.test(f);
  const quadroPagina = (titulo, html) => ({ tipo: 'html', titulo, conteudo: html });
  const paginaDe = js => '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Programa</title><body style="font:16px system-ui;margin:16px"><script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n<\/script></body></html>';

  /* ---------- habilidades ---------- */
  const T_RODA = /\b(roda|rode|rodar|executa|execute|executar|testa|teste|testar|compila|compile|compilar)\b/, T_COD = /\b(codigo|codigos|programa|programinha|script|funcao|algoritmo|sketch|isso|isto|ele|esse|este|python|javascript|js|java|html|css|sql|arduino|c\+\+)\b/;
  const so = (p, r) => livre(p) && r.test(p.norm.slice(0, 600));
  V.registra({
    id: 'codigo-rodar', nome: 'Rodar código', prioridade: 6, exemplos: ['roda este código: print(2 ** 10)', 'execute em JavaScript: console.log([3, 1, 2].sort())'],
    entende(p, ctx) {
      if (!livre(p)) return null; const s = separa(p.texto), f = V.norm(s ? s.frase || '' : p.texto).replace(/\s+/g, ' ').trim(), an = p.anexos.some(a => /\.(js|py|html?)$/i.test(a.nome || ''));
      if (s && T_RODA.test(f)) return { certeza: .95, s };
      if (s && /^(o que (isso|esse codigo|este codigo|esse programa) (imprime|mostra|escreve|da|retorna)|qual (e )?(a )?(saida|resultado))/.test(f)) return { certeza: .93, s };
      if (!s && T_RODA.test(f) && (an || (/\b(codigo|programa|script|isso|ele|de novo|esse|este)\b/.test(f) && f.split(' ').length < 12 && ultimo(ctx)))) return { certeza: .88 };
      if (s && !f && /python|js/.test(linguagem(s.codigo, s.dica) || '')) return { certeza: .7, s }; return null;
    },
    async faz(p, d, ctx) {
      const c = await codigoDe(p, ctx, d.s); if (!c) return null; const A = await peca('analise'), ling = c.ling || 'js', ass = { tipo: 'codigo', ling, fonte: c.codigo };
      if (ling === 'html') return { texto: 'Abri a página na prévia. Ela roda isolada: não acessa seus dados.', fala: 'Abri a prévia.', quadro: quadroPagina('Prévia', c.codigo), assunto: ass, certeza: .95 };
      if (ling !== 'js' && ling !== 'python') { const L = A.analisa(c.codigo, ling); return { texto: 'Aqui eu só consigo rodar **JavaScript**, **Python** e páginas **HTML**. Este código parece ser **' + (NOMES[ling] || ling) + '**, então não o executei.\n\n' + A.textoAnalise(L, NOMES[ling]), fala: 'Não rodo ' + (NOMES[ling] || ling) + ' aqui, mas revisei o código.', assunto: ass, certeza: .9 }; }
      if (ling === 'js' && temDOM(c.codigo)) return { texto: 'Esse código mexe na página, então abri numa prévia isolada em vez de rodar no console.', fala: 'Abri a prévia.', quadro: quadroPagina('Prévia', paginaDe(c.codigo)), assunto: ass, certeza: .9 };
      const m = (c.frase || '').match(/\bentradas?\b[:\s]+(.+)$/i), entrada = m ? m[1].replace(/`/g, '').split(/\s*[,;\n]\s*/) : [];
      return mostraRodada(A, ling, c.codigo, await roda(ling, c.codigo, { entrada, aoAndar: t => V.emite('andamento', t) }), ass);
    } });
  function mostraRodada(A, ling, fonte, r, ass) {
    const b = []; if (r.saida.trim()) b.push('**Saída**\n' + cerca(corta(r.saida, 6000))); else if (!r.erro && !r.imagens.length) b.push('O programa rodou até o fim, sem escrever nada na tela.');
    const pediu = /ENTRADA: /.test(r.erro || ''); let e = null;
    if (pediu) b.push('O programa pede uma resposta de quem usa (`' + (ling === 'python' ? 'input' : 'prompt') + '`). Mande de novo dizendo as respostas, por exemplo: `roda com entrada: Ana, 15`.');
    else if (r.erro) { e = r.parou ? null : A.explicaErro(r.erro, ling, fonte, r.linha); b.push(r.parou ? r.erro : A.textoErro(e, r)); if (r.parou === 'tempo') { const l = A.analisa(fonte, ling).avisos.filter(x => x.tipo === 'laco'); if (l.length) b.push(l.map(x => '- Linha ' + x.linha + ': ' + x.texto).join('\n')); } }
    if (r.imagens.length) b.push(r.imagens.length > 1 ? 'Fiz ' + r.imagens.length + ' gráficos.' : 'Fiz o gráfico.');
    const ul = r.saida.trim().split('\n'), acoes = []; if (e) { const k = A.corrige(fonte, ling); if (k.mudou) acoes.push({ rotulo: 'Aplicar correções', faz: async () => textoCorrige(A, k, ling, fonte) }); }
    return { texto: b.join('\n\n'), fala: pediu ? 'O programa pede uma entrada.' : r.erro ? (e ? 'Deu erro' + (r.linha ? ' na linha ' + r.linha : '') + '. ' + e.titulo : r.erro) : ul[0] ? 'Rodou. ' + ul.slice(-1)[0].slice(0, 120) : 'Rodou sem erro.', hud: r.erro ? ['ERRO', r.linha ? 'LINHA ' + r.linha : ''].filter(Boolean) : ['RODOU', ...ul.slice(0, 3).map(s => s.slice(0, 10))].filter(Boolean), anexos: r.imagens.map(({ nome, tipo, blob }) => ({ nome, tipo, blob })), ...(r.imagens[0] ? { quadro: { tipo: 'svg', titulo: 'Gráfico', conteudo: r.imagens[0].svg } } : {}), acoes, assunto: ass, certeza: 1 };
  }
  const textoCorrige = (A, k, ling, antes) => ({ texto: k.mudou ? 'Fiz ' + (k.feitos.length === 1 ? 'esta correção' : 'estas correções') + ':\n' + k.feitos.map(f => '- Linha ' + f.linha + ': ' + f.texto).join('\n') + '\n\n**O que mudou**\n' + cerca(corta(A.diferenca(antes, k.codigo), 5000), 'diff') + '\n\n**Código corrigido**\n' + cerca(corta(k.codigo, 12000), ling) + (k.resta.length ? '\n\nAinda vale olhar:\n' + k.resta.slice(0, 8).map(f => '- Linha ' + f.linha + ': ' + f.texto).join('\n') : '') + '\n\nCorrijo só o que dá para acertar com segurança pela escrita; não sei se a **lógica** faz o que você quer.' : 'Não achei nada que eu pudesse corrigir com segurança.' + (k.resta.length ? ' Mas vale olhar:\n' + k.resta.slice(0, 8).map(f => '- Linha ' + f.linha + ': ' + f.texto).join('\n') : ' Se há um erro, me mande a mensagem que aparece.'), fala: k.mudou ? 'Fiz ' + k.feitos.length + (k.feitos.length > 1 ? ' correções.' : ' correção.') : 'Não achei nada seguro para corrigir.', ...(k.mudou ? { quadro: { tipo: 'codigo', titulo: 'Código corrigido', conteudo: k.codigo }, assunto: { tipo: 'codigo', ling, fonte: k.codigo }, sugestoes: /^(js|python)$/.test(ling) ? ['roda esse código'] : [] } : {}), certeza: .85 });

  const ERRO = /\b(Traceback \(most recent|(?:Syntax|Type|Reference|Range|URI|Eval|Name|Index|Key|Value|Attribute|Indentation|Tab|ZeroDivision|Import|ModuleNotFound|FileNotFound|UnboundLocal|Recursion|Unicode\w*|Permission|EOF|Overflow|Memory|Assertion|Runtime|OS|StopIteration|NotImplemented|Lookup|Arithmetic)Error\b|\w+Exception\b|error: |fatal error|undefined reference to|Segmentation fault|segfault|ORA-\d+|SQLSTATE|You have an error in your SQL syntax|no such (table|column)|exit status \d|was not declared in this scope|cannot find symbol|Brownout detector|Guru Meditation|Failed to connect to ESP32|avrdude:|stk500|Uncaught |Cannot read propert|is not defined|is not a function|Unexpected (token|identifier|end of input))/i;
  V.registra({
    id: 'codigo-erro', nome: 'Depurar e corrigir código', prioridade: 7, exemplos: ["o que significa TypeError: Cannot read properties of undefined (reading 'nome')", 'corrige este código', 'por que esse código não funciona'],
    entende(p, ctx) {
      if (!livre(p)) return null; const s = separa(p.texto), f = V.norm(s ? s.frase || '' : p.texto), er = ERRO.test(p.texto), quer = /\b(corrig\w*|consert\w*|arrum\w*|depur\w*|debug\w*|erros?|bugs?|nao (funciona|roda|compila|ta funcionando|esta funcionando)|quebrad\w*|revis[ae]\w*|analis\w*|o que tem de errado|o que esta errado|lint)\b/.test(f);
      if (er && /\b(TypeError|Traceback|Exception|SyntaxError|NameError|ReferenceError|\w+Error)\b/.test(p.texto)) return { certeza: .94, s, er }; if (er) return { certeza: quer || s ? .92 : .82, s, er };
      if (s && quer) return { certeza: .94, s }; if (!s && quer && /\b(codigo|programa|script|sketch|funcao)\b/.test(f) && (p.anexos.some(a => EXT.test(a.nome || '')) || ultimo(ctx))) return { certeza: .85 };
      if (!s && /^(corrig[ea]|consert[ae]|arrum[ae]|depur[ae])( (isso|ele|o erro|esse erro|o codigo|os erros))?( (pra|para) mim)?$/.test(f.trim()) && ultimo(ctx)) return { certeza: .85 };
      if (!s && /\b(corrig|consert|depur|debug)\w*\b.*\b(codigo|programa|script|sketch)\b|\b(codigo|programa|script|sketch)\b.*\bnao (funciona|roda|compila)\b/.test(f)) return { certeza: .75, falta: true }; return null;
    },
    async faz(p, d, ctx) {
      const A = await peca('analise'); if (d.falta && !(await codigoDe(p, ctx, null))) return { texto: 'Mande o código aqui (ou anexe o arquivo) e, se aparecer, a mensagem de erro. Eu digo a linha, a causa e como corrigir.', fala: 'Mande o código e a mensagem de erro.', certeza: .9 };
      let c = d.s ? await codigoDe(p, ctx, d.s) : null; const soErro = d.er && (!c || (ERRO.test(c.codigo) && pareceCodigo(c.codigo.replace(/^.*(Error|Exception|error:|Traceback|File "|^\s+at ).*$/gm, '')) < 1)); if (soErro) c = ultimo(ctx); else if (!c) c = await codigoDe(p, ctx, null);
      if (d.er) { const ling = (c && c.ling) || A.lingDoErro(p.texto) || pedeLing(p.norm), e = A.explicaErro(p.texto, ling, c && c.codigo); if (e.achou || !c) return { texto: A.textoErro(e, {}), fala: e.titulo + '. ' + e.correcao.replace(/`/g, '').split('. ')[0] + '.', hud: ['ERRO', e.linha ? 'LINHA ' + e.linha : ''].filter(Boolean), certeza: e.achou ? .9 : .4, naoSei: !e.achou, sugestoes: ['corrige esse código'].filter(() => c), ...(c ? { assunto: { tipo: 'codigo', ling, fonte: c.codigo } } : {}) }; }
      if (!c) return null; const ling = c.ling || 'js', f = V.norm(c.frase || ''), soVe = /\b(analis\w*|revis\w*|lint)\b/.test(f) && !/corrig|consert|arrum/.test(f);
      const k = A.corrige(c.codigo, ling); let s = null; if (ling === 'js' && !k.mudou) s = await sintaxe(c.codigo).catch(() => null);
      if (s) { const e = A.explicaErro(s.erro, 'js', c.codigo, s.linha); return { texto: A.textoErro(e, s) + (k.resta.length ? '\n\nTambém notei:\n' + k.resta.slice(0, 6).map(x => '- Linha ' + x.linha + ': ' + x.texto).join('\n') : ''), fala: 'Erro na linha ' + s.linha + '. ' + e.titulo, assunto: { tipo: 'codigo', ling, fonte: c.codigo }, certeza: .9 }; }
      if (soVe) { const L = A.analisa(c.codigo, ling); return { texto: A.textoAnalise(L, NOMES[ling]), fala: L.avisos.length ? 'Achei ' + L.avisos.length + (L.avisos.length > 1 ? ' pontos para olhar.' : ' ponto para olhar.') : 'Não achei problemas na escrita.', assunto: { tipo: 'codigo', ling, fonte: c.codigo }, sugestoes: k.mudou ? ['corrige esse código'] : [], certeza: .85 }; }
      return textoCorrige(A, k, ling, c.codigo);
    } });

  const tarefaCod = (id, nome, prioridade, exemplos, re, fn) => V.registra({ id, nome, prioridade, exemplos,
    entende(p, ctx) { if (!livre(p)) return null; const s = separa(p.texto), f = V.norm(s ? s.frase || '' : p.texto); if (!re.test(f)) return null; if (s) return { certeza: .94, s }; if (/\b(codigo|programa|script|funcao|algoritmo|sketch|linha por linha|linha a linha)\b/.test(f) && f.length < 120 && (p.anexos.some(a => EXT.test(a.nome || '')) || ultimo(ctx))) return { certeza: .86 }; return null; },
    async faz(p, d, ctx) { const c = await codigoDe(p, ctx, d.s); if (!c) return null; const A = await peca('analise'); return { assunto: { tipo: 'codigo', ling: c.ling || 'js', fonte: c.codigo }, ...fn(A, c.codigo, c.ling || 'js') }; } });
  tarefaCod('codigo-explica', 'Explicar código', 6, ['explica esse código linha a linha'], /\b(expli\w*|o que (faz|esse codigo faz|este codigo faz|isso faz)|como (funciona|esse codigo funciona)|entender|comenta|significa)\b/, (A, c, l) => { const e = A.explica(c, l); return { texto: e.texto, fala: e.resumo, certeza: .8 }; });
  tarefaCod('codigo-formata', 'Formatar código', 6, ['formata esse código'], /\b(format\w*|indent\w*|identa\w*|organiz[ae]\w*|embelez\w*|deixa (bonito|organizado))\b/, (A, c, l) => { const f = A.formata(c, l); return { texto: (f === c ? 'Já estava bem formatado.' : 'Formatei (só espaços e quebras de linha; o código é o mesmo).') + '\n' + cerca(corta(f, 15000), l), fala: 'Formatei o código.', quadro: { tipo: 'codigo', titulo: 'Formatado', conteudo: f }, assunto: { tipo: 'codigo', ling: l, fonte: f }, certeza: .9 }; });
  tarefaCod('codigo-complexidade', 'Complexidade do código', 7, ['qual a complexidade desse código'], /\b(complexidade|big ?o|quao rapido|quantas linhas)\b/, (A, c, l) => { const k = A.complexidade(c, l); return { texto: k.texto, fala: k.fala, certeza: .7 }; });

  const FAZ = /\b(faz|faca|fazer|cria|crie|criar|gera|gere|gerar|escreve|escreva|escrever|monta|monte|montar|programa|programe|quero|queria|preciso|precisava|me da|me de|manda|mostra|mostre|desenvolve|desenvolva|implementa|implemente|como (?:eu )?(?:faco|fazer|faz|criar|crio|programar|programo|escrevo|escrever|leio|ler|ligo|ligar|uso|usar|declaro|declarar))\b/;
  const COISA = /\b(codigo|codigos|programa|programinha|script|funcao|algoritmo|sketch|classe em|regex|expressao regular|firmware)\b/, JOGO = /\b(jogo|joguinho|game)\b.*\b(cobr(?:a|inha)|snake|pong|velha|memoria|forca|adivinh\w*|vida|quebra ?bloco\w*|breakout|pedra papel|naves?|flappy|passarinho|campo minado|dados?|plataforma|tetris|corrida|2048|quiz|perguntas|navinha|simon|genius|reflexo)\b/, APP = /\b(app|aplicativo|pagina|site|html|web)\b.*\b(calculadora|lista de tarefas|tarefas|to ?do|cronometro|temporizador|contador|relogio|pomodoro|conversor|quiz|bloco de notas|anotacoes|gerador de senhas?|desenho|formulario|carrossel|galeria|dado|imc|gorjeta|tabela)\b/;
  const LINGF = /\b(em|no|na|com|para|pra|usando|de)\s+(python|javascript|js|html|java|c\+\+|cpp|c|arduino|esp ?32|sql|css)\b/, PECAS = /\b(led|botao|botoes|sensor|servo|oled|display|buzzer|rele|potenciometro|ultrassonico|dht\d*|ldr|pir|hc ?sr\d*|motor|i2c|bluetooth|ble|deep sleep|joystick|teclado matricial|giroscopio|bmi160)\b/;
  V.registra({
    id: 'codigo-gera', nome: 'Gerar programas', prioridade: 5, exemplos: ['faz um jogo da cobrinha', 'faz um código em python que ordena uma lista', 'código de arduino para piscar um led', 'cria uma calculadora em html'],
    entende(p, ctx) {
      if (!livre(p) || p.texto.length > 700 || /```/.test(p.texto)) return null; const f = p.norm, faz = FAZ.test(f), ling = LINGF.test(f); if (/\bprograma\b.*\b(tv|televisao|radio|canal|passar|passando|assistir|domingo)\b/.test(f) && !ling) return null;
      if (JOGO.test(f) && (faz || ling || /^(jogo|joguinho|game)\b/.test(f))) return { certeza: .93 }; if (/\b(o que e|quem|quando|onde|por ?que|quanto custa|historia d)\b/.test(f) && !/\bcomo\b/.test(f)) return null;
      if (faz && COISA.test(f)) { if (/^programa\b/.test(f) && !ling && !/\b(que|para|pra|codigo)\b/.test(f)) return null; if (/\bprograma (de tv|de televisao|de radio|social|do governo|para (hoje|sabado|domingo|o fim))\b|\bprograma.{0,20}\b(aviso|lembrete|alarme)\b/.test(f)) return null; return { certeza: /\b(codigo|script|algoritmo|funcao|sketch|regex)\b/.test(f) || ling ? .93 : .8 }; }
      if (faz && APP.test(f)) return { certeza: .92 }; if (faz && /\b(cobrinha|tetris|jogo da velha|campo minado|flappy bird|pong|breakout|cronometro (?:em|com))\b/.test(f) && !/\b(abre|regras|historia|jogar)\b/.test(f)) return { certeza: .85 }; if (ling && /\bcodigo\b/.test(f) && f.length < 160) return { certeza: .82 }; if (faz && ling && !/\bem c[eé]u\b/.test(f)) return { certeza: .9 };
      if (faz && /\b(calculadora|jogo|joguinho)\b/.test(f) && !/\b(abre|abrir|liga)\b/.test(f) && /\b(faz|faca|cria|crie|gera|gere|monta|monte|desenvolv\w*|programe?)\b/.test(f)) return { certeza: .82 };
      if (/^(codigo|script|algoritmo|funcao|programa)\b.*\b(para|pra|que|de|do|da)\b/.test(f) && f.length < 160 && !/\bcodigo (de|do) (barras?|area|postal|etica|transito|processo|civil|penal|rastre\w*|verificacao|seguranca|consumidor|ddd|pix)\b/.test(f) && !/\bprograma\b/.test(f)) return { certeza: ling || PECAS.test(f) ? .92 : .72 };
      if (PECAS.test(f) && ling && /\b(arduino|esp ?32)\b/.test(f)) return { certeza: .9 };
      return null;
    },
    async faz(p, d, ctx) { const M = await peca('modelos'); await M.abre(); return M.responde(p, ctx, d); } });

  const SITE = /\b(site|website|saite|landing ?page|pagina (?:web|de (?:venda|internet|divulgacao)|na internet|para|pra|do|da|de)|home ?page|portfolio (?:online|web)|loja virtual)\b/, FSITE = /\b(faz|faca|fazer|cria|crie|criar|gera|gere|gerar|monta|monte|montar|constroi|construa|desenvolve|desenvolva|quero|preciso|queria)\b/;
  V.registra({
    id: 'site-cria', nome: 'Criar site', prioridade: 6, exemplos: ['faz um site para uma padaria com cardápio, fotos e contato'],
    entende(p) { if (!livre(p) || p.texto.length > 1500) return null; const f = p.norm; if (!SITE.test(f) || !FSITE.test(f)) return null; if (/\b(resum\w*|abr[ae]|abrir|entr[ae]|busca|pesquis\w*|acessar?|traduz\w*|link do site|le o site)\b/.test(f) && !/\b(faz|faca|cria|crie|gera|monta)\b.{0,12}\b(site|pagina|landing)/.test(f)) return null; if (APP.test(f) && !/\bsite\b/.test(f)) return null; return { certeza: /\b(faz|faca|cria|crie|gera|gere|monta|monte|desenvolv\w*|constru\w*)\b.{0,25}\b(site|website|pagina|landing|loja)/.test(f) ? .95 : .75 }; },
    async faz(p, d, ctx) { return (await peca('site')).cria(p, ctx); } });
  V.registra({
    id: 'site-edita', nome: 'Editar o site', prioridade: 8, exemplos: ['muda a cor para verde', 'tira a seção de fotos', 'baixa o site em zip'],
    entende(p, ctx) {
      const a = ultimoSite(ctx); if (!a || !livre(p) || p.texto.length > 1500) return null; const f = p.norm, ed = /^(?:(?:agora|por favor|entao|e|vamia|ta bom|legal|ok|gostei|mas)[, ]+)*(?:(?:voce )?(?:pode|consegue|da (?:pra|para)|quero que|queria que)\s+)?(muda|mude|mudar|troca|troque|trocar|tira|tire|tirar|remove|remova|remover|apaga|apague|adiciona|adicione|adicionar|coloca|coloque|colocar|poe|ponha|bota|bote|inclui|inclua|acrescenta|acrescente|deixa|deixe|deixar|altera|altere|alterar|faz|faca|aumenta|aumente|diminui|diminua|desfaz|desfaca|desfazer|baixa|baixe|baixar|exporta|exporte|usa|use|move|mova|sobe|desce|escreve|escreva|mostra|mostre|quero|o nome|o telefone|o endereco|a cor|abre (?:d[aeo]s?|todos)|abrimos|funciona d[aeo]s?|o titulo|o whatsapp|o instagram|refaz|refaca)\b/.test(f); if (!ed) return null;
      const forte = /\b(site|pagina|cor|cores|fundo|tema|secao|secoes|titulo|slogan|layout|leiaute|frase|abre (?:d[aeo]s?|todos) .*\d+h?|abrimos .*\d+h?|funciona d[aeo]s? .*\d+h?|fonte|letra|cardapio|produtos?|servicos?|fotos?|galeria|contato|horarios?|sobre|depoimentos?|equipe|precos?|perguntas|faq|rodape|menu|zip|html|whatsapp|telefone|endereco|instagram|nome|escuro|claro|moderno|elegante|desfa\w*|verde|azul|vermelh\w|rosa|rox\w|amarel\w|laranja|pret\w|dourad\w|marrom|ciano|botao|email|mapa)\b/.test(f);
      const outro = /\b(aviso|lembrete|alarme|nota|agenda|volume|brilho|oculos|musica|codigo|programa)\b/.test(f) || /\b(me lembra|liga para|ligar para)\b/.test(f); const u = (ctx.mensagens || []).filter(m => m.r).pop(), agora = u && u.r.assunto && u.r.assunto.tipo === 'site'; return forte && !outro ? { certeza: agora && /^(desfaz|desfaca)|\b(site|zip)\b/.test(f) ? .99 : /^(desfaz|desfaca)/.test(f) ? .85 : .93, a } : null;
    },
    async faz(p, d, ctx) { return (await peca('site')).edita(p, ctx, d.a); } });

  /* utilidades: cada uma só entra com o seu próprio sinal */
  const UTIL = [
    ['json', /\bjson\b/, p => /[{\[]/.test(p.texto) && !/\bcsv\b|tabela|planilha/.test(p.norm)], ['base64', /\bbase ?64\b/, () => true], ['hash', /\b(sha ?-?(1|256|384|512)|md5|hash|resumo criptografico)\b/, p => /["“'`:]|\b(de|do|da)\b/.test(p.texto)],
    ['uuid', /\b(uuid|guid|identificador unico)\b/, () => true], ['regex', /\b(regex|regexp|expressao regular)\b/, p => /\/.+\/[gimsuy]*/.test(p.texto) || /\b(test[ae]|expli\w*|casa|bate|combina)\b/.test(p.norm)],
    ['cor', /#[0-9a-f]{3}(?:[0-9a-f]{3})?\b|\brgb\s*\(|\bhsl\s*\(|\b(paleta de cores|codigo (?:da cor|hex\w*)|cor (?:em )?hex\w*|hex\w* d[oae] cor|contraste)\b/i, p => /\b(cor|cores|hex\w*|rgb|hsl|paleta|contraste|convert\w*)\b/.test(p.norm) || /^\s*(#|rgb|hsl)/i.test(p.texto)],
    ['url', /\b(url ?encode|url ?decode|codific\w* (?:a |essa |esta |uma |para )?url|decodific\w* (?:a |essa |esta |uma )?url|analis\w* (?:a |essa |esta )?url|partes d(?:a|essa|esta) url)\b/, () => true],
    ['bases', /\b(binario|hexadecimal|octal|na base \d+|base \d+|em hexa|hexa)\b|\b0(?:x[\da-f]+|b[01]+)\b(?=.*\b(?:decimal|binario|octal|hexa))/, p => /\d|\b0x|\b[a-f]{2,8}\b.*\bhexa/i.test(p.texto) && !/\bcodigo|programa|funcao|python|javascript\b/.test(p.norm)],
    ['csv', /\bcsv\b/, p => /\bjson\b/.test(p.norm)], ['json-csv', /\bjson\b/, p => /\bcsv\b|\btabela\b|\bplanilha\b/.test(p.norm)], ['diff', /\b(diff|diferencas? entre (?:os |esses |estes |dois |as |essas )+(?:textos?|codigos?|versoes|blocos?|arquivos?)|compar\w* (?:os |esses |estes |dois |as |essas )+(?:textos?|codigos?|versoes|blocos?|arquivos?))\b/, p => (p.texto.match(/```/g) || []).length >= 4 || p.anexos.length >= 2 || /\n-{3,}\n|\n={3,}\n/.test(p.texto)],
  ];
  V.registra({
    id: 'codigo-util', nome: 'Ferramentas de programador', prioridade: 7, exemplos: ['formata este JSON: {"a":1}', 'converte 255 para binário', 'SHA-256 de "olá"', 'base64 de "olá mundo"', 'gera um UUID', 'testa a regex /\\d+/ em "abc 123"'],
    entende(p) { if (!livre(p)) return null; const f = p.norm.slice(0, 500), txt = p.texto.length > 500 ? f : p.norm; if (FAZ.test(f) && /\b(codigo|programa|funcao|script) (em|de|para|pra|que)\b/.test(f)) return null; const u = UTIL.filter(([, r, c]) => (r.flags.includes('i') ? r.test(p.texto.slice(0, 500)) : r.test(txt)) && c(p)); if (!u.length) return null; const n = (u.find(x => /csv/.test(x[0])) || u[0])[0]; if (/^(o que e|quem|quando|para que serve|pra que serve)\b/.test(f) && n !== 'cor') return null; return { certeza: .95, u: n }; },
    async faz(p, d) { return (await peca('util')).atende(d.u, p); } });
  V.registra({
    id: 'codigo-sql', nome: 'Consulta SQL em tabela', prioridade: 8, exemplos: ['SELECT cidade, COUNT(*) FROM tabela GROUP BY cidade'],
    entende(p, ctx) { const s = (separa(p.texto) || {}).codigo || p.texto, m = s.match(/\b(select\b[\s\S]+)$/i); if (!m || (!/\bfrom\b/i.test(m[1]) && !/^\s*select\s+[\d'(]/i.test(m[1])) || /\b(expli|corrig|format|indent|erro|o que faz)/.test(V.norm(p.texto.slice(0, p.texto.indexOf(m[1]))))) return null; return p.anexos.length || tabelasDe(ctx).length ? { certeza: .97, q: m[1] } : { certeza: .8, q: m[1], sem: true }; },
    async faz(p, d, ctx) {
      const U = await peca('util'); let T = p.anexos.length ? p.anexos : tabelasDe(ctx); const arq = V.usa('arquivos'); for (const a of T) if (!a.tabela && !(a.texto && /\.(csv|tsv|json)$/i.test(a.nome || ''))) { try { if (arq) await arq.le(a); else if (a.blob) a.texto = await a.blob.text(); } catch (e) {} } if (d.sem) return { texto: 'Para rodar essa consulta eu preciso dos dados: anexe uma planilha (CSV ou Excel) e mande o `SELECT` de novo. A tabela pode ser chamada de `tabela` ou pelo nome do arquivo.', fala: 'Anexe a planilha com os dados.', certeza: .9 };
      return U.respondeSQL(d.q, T);
    } });
  const tabelasDe = ctx => { for (const m of (ctx && ctx.mensagens || []).slice(-10).reverse()) { const a = (m.anexos || m.q && m.q.anexos || []).filter(x => x.tabela || /\.(csv|tsv|xlsx)$/i.test(x.nome || '')); if (a.length) return a; } return []; };

  const chama = (pc, f) => async (...a) => (await peca(pc))[f](...a);
  V.servico('codigo', { roda, sintaxe, linguagem, separa, desenha, fechaPython: fechaPy, pythonGuardado: pyGuardado, tamanhoPythonMB: PY_MB, nomes: NOMES,
    analisa: chama('analise', 'analisa'), corrige: chama('analise', 'corrige'), explica: chama('analise', 'explica'), formata: chama('analise', 'formata'), complexidade: chama('analise', 'complexidade'), explicaErro: chama('analise', 'explicaErro'), diferenca: chama('analise', 'diferenca'), sql: chama('util', 'sql'), zip: chama('util', 'zip'),
    async gera(pedido) { const M = await peca('modelos'); await M.abre(); return M.gera(pedido); }, async site(pedido) { return (await peca('site')).cria(V.pedido(pedido), { mensagens: [] }); },
    _: X, _a: { esc, cerca, corta, arquivo, peca, imagem, pedeLing, ultimoSite, quadroPagina, paginaDe, NOMES } });
})(typeof window !== 'undefined' ? window : globalThis);
