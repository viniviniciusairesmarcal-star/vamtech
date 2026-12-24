"""Lê o arquivo público da Wikipédia em português (pages-articles.xml.bz2) e tira de cada artigo o que a VAMIA usa, já limpo.
Grava na pasta de saída: resumos.tsv (título, abertura), desvios.tsv (apelido -> título), citacoes.tsv (título, artigos que apontam para ele)
e, só para os artigos da lista de importantes, corpo.tsv (texto inteiro, com ¶ entre seções) e fichas.tsv (tabela lateral, campo=valor).
Uso: python3 extrai.py ptwiki.xml.bz2 pasta_saida [citacoes_de_uma_passada_anterior.tsv quantos_importantes]"""
import bz2, re, sys, html, collections, os, time
R = re.compile; S = re.S; I = re.I
COMENT, REF1, REF2 = R(r'<!--.*?-->', S), R(r'<ref[^<>]*/>', I), R(r'<ref[^<>]*>.*?</ref>', S | I)
BLOCO, TAG = R(r'<(math|gallery|score|syntaxhighlight|timeline|imagemap|table|code)\b[^<>]*>.*?</\1>', S | I), R(r'<[^<>]+>')
MOLDE, TABELA = R(r'\{\{([^{}]*)\}\}'), R(r'\{\|(?:(?!\{\|).)*?\|\}', S)
ARQ = R(r'\[\[(?:Ficheiro|Arquivo|Imagem|File|Image|Categoria|Category)\s*:[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]', I)
LIG, EXT, ALVO = R(r'\[\[([^\[\]|#]*)(?:#[^\[\]|]*)?(?:\|([^\[\]]*))?\]\]'), R(r'\[(?:https?:)?//\S+\s*([^\]]*)\]'), R(r'\[\[([^\[\]|#]+)')
FIM = R(r'\n==+\s*(?:Refer[êe]ncias?|Ver tamb[ée]m|Liga[çc][õo]es externas|Bibliografia|Notas?|Notas e refer[êe]ncias|Galeria.*?|Leitura adicional|Fontes|Filmografia|Discografia|Pr[êe]mios.*?)\s*==+', I)
MES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split()
def titulo(t): t = t.strip().replace('_', ' '); return t[:1].upper() + t[1:] if t else t
def data(p):
    n = [x for x in p if x.strip()]
    if len(n) >= 3 and n[0].strip().isdigit() and n[2].strip().isdigit():
        m = n[1].strip(); m = MES[int(m) - 1] if m.isdigit() and 1 <= int(m) <= 12 else m; return f'{int(n[0])} de {m} de {n[2].strip()}'
    return n[0].strip() if n else ''
TIT = ['']
def molde(m):                              # moldes que carregam texto de verdade; o resto some
    p = m.group(1).split('|'); k = p[0].strip().lower().replace('_', ' '); v = [x.strip() for x in p[1:] if not re.match(r'\s*[\w ]+=', x)]
    if k in ('pagename', 'fullpagename', 'subst:pagename'): return TIT[0]
    if k == 'langx':                       # {{Langx|la|ars|5=literal|6=palavra (do}}
        d = dict(x.split('=', 1) for x in p[1:] if re.match(r'\d=', x)); return ' '.join(x for x in (d.get('6', ''), v[1] if len(v) > 1 else '', d.get('5', '')) if x)
    if k in ('pepb', 'pepb2', 'ptbr', 'pt-br', 'pept') and len(v) > 1: return v[1]
    if k == 'lknb': return ' '.join(v[:2])
    if k == 'circa' or k == 'ca': return 'c. ' + v[0] if v else ''
    if k in ('flaglist', 'flag', 'flagcountry', 'flagb', 'pequeno', 'tooltip', 'japonês', 'chinês', 'coreano', 'dica', 'texto pequeno', 'nihongo2'): return v[0] if v else ''
    if k.startswith('formatnum:'): return p[0].split(':', 1)[1].strip()
    if k in ('fmtn', 'unidade', 'val', 'fmt', 'fmtnum', 'num'): return ' '.join(v[:2])
    if k in ('convert', 'converter', 'convertido', 'cvt'): return ' '.join(v[:2])
    if k in ('dni', 'nascimento', 'data de nascimento', 'data de nascimento e idade', 'dtlink', 'data', 'dtext', 'data de início', 'data de lançamento', 'falecimento', 'morte'): return data(v)
    if k in ('morte e idade', 'falecimento e idade', 'data de morte e idade', 'data de falecimento e idade'): return data(v)
    if k in ('pbpe', 'pepb', 'pepb2', 'pbpe2', 'pb', 'pe', 'ptbrpt', 'ao90', 'ao1945', 'nowrap', 'nobr', 'small', 'smaller', 'big', 'ill', 'link-interwiki', 'nihongo', 'sic', 'aspas', 'nobold', 'negrito', 'itálico', 'abbr', 'flagicon2', 'transliteração'): return v[0] if v else ''
    if k == 'lang' or k == 'transl' or k == 'link' or k == 'ling': return v[-1] if v else ''
    if k.startswith('lang-') or k.startswith('lang ') or k.startswith('ao-'): return v[0] if v else ''
    if k in ('séc', 'século', 'sec'): return 'século ' + v[0] if v else ''
    if k in ('ac', 'a.c.', '-ac'): return (v[0] + ' ' if v else '') + 'a.C.'
    if k in ('dc', 'd.c.'): return (v[0] + ' ' if v else '') + 'd.C.'
    if k in ('plainlist', 'ubl', 'unbulleted list', 'hlist', 'lista simples'): return ', '.join(v)
    return ''
def tiramarcas(w):
    w = COMENT.sub('', w); w = REF2.sub('', REF1.sub('', w)); return BLOCO.sub('', w)
def texto(w):                              # já sem comentários e referências
    for _ in range(10):
        n = TABELA.sub('', MOLDE.sub(molde, w))
        if n == w: break
        w = n
    w = ARQ.sub('', w); w = LIG.sub(lambda m: m.group(2) if m.group(2) is not None else m.group(1), w); w = EXT.sub(r'\1', w)
    w = TAG.sub('', w); w = html.unescape(w); w = re.sub(r"'{2,5}", '', w); w = re.sub(r'__\w+__', '', w); return re.sub(r'https?://\S+', '', w)
def prosa(w):
    L = [l.strip() for l in w.split('\n')]; L = [l for l in L if l and not l.startswith(('|', '!', '{', '}', '*', '#', ':', ';', '[[', '='))]
    t = re.sub(r'[\s\u00a0\u200b]+', ' ', ' '.join(L)); t = re.sub(r'\((?:\s|[,;:–-]|ouça|ouvir|pronúncia)*\)', '', t); t = re.sub(r'\(\s*[,;]\s*', '(', t); t = re.sub(r'\s*[,;]\s*\)', ')', t)
    return re.sub(r'\s{2,}', ' ', re.sub(r'\s+([,.;:])', r'\1', t)).strip()
def ficha(w):                              # primeira tabela lateral: {{Info/... | campo = valor }}
    m = re.search(r'\{\{\s*(?:Info|Geocaixa|Taxocaixa|Infobox)[/ _]?', w, I)
    if not m: return ''
    i = m.start()
    # acha o fecho contando pares
    prof = 0; j = i
    while j < min(len(w), i + 40000):
        if w[j:j + 2] == '{{': prof += 1; j += 2; continue
        if w[j:j + 2] == '}}':
            prof -= 1; j += 2
            if not prof: break
            continue
        j += 1
    corpo = w[i + 2:j - 2]; partes, a, b, ini = [], 0, 0, 0
    for k in range(len(corpo)):
        d = corpo[k:k + 2]
        if d == '{{': a += 1
        elif d == '}}': a -= 1
        elif d == '[[': b += 1
        elif d == ']]': b -= 1
        elif corpo[k] == '|' and a <= 0 and b <= 0: partes.append(corpo[ini:k]); ini = k + 1
    partes.append(corpo[ini:]); o = []
    for p in partes[1:]:
        if '=' not in p: continue
        c, v = p.split('=', 1); c = c.strip().replace('_', ' ')
        if re.search(r'imagem|legenda|mapa|cor\b|tamanho|bandeira|bras[ãa]o|logo|site|coord|lat|long|assinatura|foto|escudo|notas|rodap', c, I): continue
        v = re.sub(r'<br\s*/?>', '; ', v); v = re.sub(r'\s+', ' ', texto(v).replace('\n', ' ').replace('*', ';')).strip(' ;,|')
        if v and len(v) < 160 and '{' not in v and '|' not in v: o.append(f'{c}={v}')
    return ' ¦ '.join(o[:45])
def main():
    ent, saida = sys.argv[1], sys.argv[2]; os.makedirs(saida, exist_ok=True); imp = set()
    if len(sys.argv) > 4:
        for l in open(sys.argv[3], encoding='utf8'):
            imp.add(l.split('\t')[0])
            if len(imp) >= int(sys.argv[4]): break
    cit = collections.Counter(); arq = {k: open(f'{saida}/{k}.tsv', 'w', encoding='utf8') for k in ('resumos', 'desvios', 'corpo', 'fichas')}
    tit = ns = None; dentro = False; buf = []; n = r = 0; t0 = time.time()
    def fecha(w):
        nonlocal n, r; TIT[0] = tit
        if ns != '0': return
        w = html.unescape(w); m = re.match(r'\s*#\s*(?:REDIRECIONAMENTO|REDIRECT)[^\[]*\[\[([^\]|#]+)', w, I)
        if m: arq['desvios'].write(f'{tit}\t{titulo(m.group(1))}\n'); r += 1
        else:
            w = tiramarcas(w)
            for a in set(ALVO.findall(w)): cit[titulo(a)] += 1
            if re.search(r'\{\{\s*(?:desambigua[çc][ãa]o|desambig|dab)\b', w, I): return
            s = prosa(texto(w.split('\n==', 1)[0]))
            if len(s) > 60: arq['resumos'].write(f'{tit}\t{s[:1500]}\n'); n += 1
            if tit in imp:
                f = ficha(w)
                if f: arq['fichas'].write(f'{tit}\t{f}\n')
                sec = [prosa(x) for x in re.split(r'\n==+[^=\n]+==+', texto(FIM.split(w, 1)[0]))]; c = '¶'.join(x for x in sec if len(x) > 60)
                if c: arq['corpo'].write(f'{tit}\t{c[:16000]}\n')
        if (n + r) % 100000 == 0: print(f'{(time.time() - t0) / 60:.1f} min: {n} artigos, {r} desvios', flush=True)
    for l in bz2.open(ent, 'rt', encoding='utf8', errors='replace'):
        if dentro:
            if '</text>' in l: buf.append(l.split('</text>', 1)[0]); dentro = False; fecha(''.join(buf)); buf = []
            else: buf.append(l)
            continue
        s = l.lstrip()
        if s.startswith('<title>'): tit = html.unescape(s[7:s.index('</title>')])
        elif s.startswith('<ns>'): ns = s[4:s.index('</ns>')]
        elif s.startswith('<text') and not s.rstrip().endswith('/>'):
            c = s[s.index('>') + 1:]
            if '</text>' in c: fecha(c.split('</text>', 1)[0])
            else: dentro = True; buf = [c]
    for f in arq.values(): f.close()
    with open(saida + '/citacoes.tsv', 'w', encoding='utf8') as f:
        for k, v in cit.most_common():
            if v < 3: break
            f.write(f'{k}\t{v}\n')
    print(f'fim: {n} artigos, {r} desvios, {(time.time() - t0) / 60:.1f} min', flush=True)
if __name__ == '__main__': main()
