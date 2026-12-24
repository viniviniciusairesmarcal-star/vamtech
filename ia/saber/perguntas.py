"""Cria perguntas de treino em português a partir da própria base: fichas ("capital: Lima" vira "qual a capital do Peru") e aberturas ("o que é X").
Uso: python3 perguntas.py saida.json [quantas]. Nomes que aparecem nas provas de ia/inteligencia ficam de fora."""
import gzip, json, os, random, re, sys, unicodedata
A = os.path.dirname(os.path.abspath(__file__)); random.seed(4); N = int(sys.argv[2]) if len(sys.argv) > 2 else 5000
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not '\u0300' <= c <= '\u036f')
prova = ' ' + re.sub(r'[^a-z0-9]+', ' ', norm(' '.join(open(f'{A}/../inteligencia/{f}', encoding='utf8').read() for f in ('prova.tsv', 'prova2.tsv')))) + ' '
M = {'capital': 'qual a capital d{X}|qual é a capital d{X}|que cidade é a capital d{X}', 'população': 'quantos habitantes tem {o}|qual a população d{X}|quantas pessoas moram n{X}|quanta gente vive n{X}', 'área': 'qual a área d{X}|qual o tamanho d{X}|quantos km quadrados tem {o}',
 'data de nascimento': 'quando nasceu {x}|em que ano {x} nasceu|qual a data de nascimento de {x}|que dia {x} faz aniversário', 'local de nascimento': 'onde nasceu {x}|em que cidade {x} nasceu|{x} é de onde', 'data da morte': 'quando morreu {x}|em que ano {x} faleceu|quando foi a morte de {x}', 'local da morte': 'onde {x} morreu|em que lugar morreu {x}', 'causa da morte': 'do que {x} morreu|como {x} morreu|qual a causa da morte de {x}',
 'nome completo': 'qual o nome completo de {x}|qual o nome verdadeiro de {x}', 'profissão': 'qual a profissão de {x}|o que {x} fazia', 'casado com': 'com quem {x} é casado|quem é a esposa de {x}|quem é o marido de {x}|com quem {x} se casou', 'filhos': 'quem são os filhos de {x}|{x} tem filhos', 'pai': 'quem é o pai de {x}', 'mãe': 'quem é a mãe de {x}',
 'moeda': 'qual a moeda d{X}|que dinheiro se usa n{X}', 'idioma': 'que língua falam n{X}|qual o idioma d{X}|qual a língua oficial d{X}', 'presidente': 'quem é o presidente d{X}', 'gentílico': 'como se chama quem nasce n{X}|qual o gentílico d{X}', 'altitude': 'qual a altitude d{X}|a que altitude fica {o}', 'altura': 'qual a altura de {x}|quanto mede {x}|quantos metros tem {x}', 'comprimento': 'qual o comprimento d{X}|quantos quilômetros tem {o}|qual a extensão d{X}', 'nascente': 'onde nasce {o}', 'foz': 'onde deságua {o}|onde termina {o}',
 'fundação': 'quando foi fundado {o}|em que ano {o} foi criado|quando surgiu {o}', 'fundador': 'quem fundou {o}|quem criou {o}', 'criador': 'quem criou {x}|quem inventou {x}', 'autor': 'quem escreveu {x}|quem é o autor de {x}|de quem é o livro {x}', 'diretor': 'quem dirigiu {x}|quem é o diretor de {x}', 'elenco': 'quem são os atores de {x}|quem atua em {x}|quem está no elenco de {x}', 'gênero': 'qual o gênero de {x}|que tipo de música é {x}', 'lançamento': 'quando foi lançado {x}|quando estreou {x}|quando saiu {x}|em que ano saiu {x}', 'duração': 'quanto tempo dura {x}|qual a duração de {x}', 'temporadas': 'quantas temporadas tem {x}', 'episódios': 'quantos episódios tem {x}',
 'artista': 'quem canta {x}|de quem é a música {x}|quem gravou {x}', 'desenvolvedor': 'quem fez o jogo {x}|quem desenvolveu {x}|quem fabrica {x}', 'sede': 'onde fica a sede d{X}|qual a sede d{X}', 'estádio': 'qual o estádio d{X}|onde joga {o}', 'treinador': 'quem é o técnico d{X}', 'país': 'em que país fica {o}|de que país é {x}', 'localização': 'onde fica {o}|onde está {o}', 'símbolo químico': 'qual o símbolo d{X}|qual o símbolo químico d{X}', 'número atômico': 'qual o número atômico d{X}', 'fórmula': 'qual a fórmula d{X}|qual a fórmula química d{X}', 'ponto de fusão': 'a que temperatura derrete {o}|qual o ponto de fusão d{X}', 'diâmetro': 'qual o diâmetro d{X}', 'luas': 'quantas luas tem {x}', 'arquiteto': 'quem projetou {o}|quem foi o arquiteto d{X}', 'apelido': 'qual o apelido de {x}', 'antecessor': 'quem veio antes de {x}', 'sucessor': 'quem sucedeu {x}|quem veio depois de {x}', 'partido': 'de que partido é {x}', 'resultado': 'quem ganhou {o}|qual foi o resultado d{X}', 'mortes': 'quantas pessoas morreram n{X}', 'sintomas': 'quais os sintomas de {x}|o que {x} causa', 'causas': 'o que causa {x}|qual a causa de {x}', 'tratamento': 'como tratar {x}|qual o tratamento para {x}', 'combatentes': 'quem lutou n{X}'}
P = {}
for l in gzip.open(f'{A}/../../app/vamia/saber/saber.bin', 'rt', encoding='utf8'):
    if l[0] == '#': continue
    t, s, f = l.rstrip('\n').split('\t'); nt = re.sub(r'[^a-z0-9]+', ' ', norm(re.sub(r'\s*\(.*', '', t))).strip()
    if len(nt) < 3 or f' {nt} ' in prova: continue
    P[t] = (nt, s, f)
T = list(P); out = []
def poe(m, t):
    x = re.sub(r'\s*\(.*', '', t); a = random.choice(['o', 'a', '', '']) if not re.search(r'a$', x.split()[0]) else random.choice(['a', 'a', '', '']); X = {'o': 'o ', 'a': 'a ', '': 'e '}[a] + x
    q = m.replace('n{X}', ({'o': 'no ', 'a': 'na ', '': 'em '}[a]) + x).replace('{X}', X).replace('{o}', (a + ' ' + x).strip()).replace('{x}', x); r = random.random()
    q = re.sub(r'\bde o\b', 'do', q); return norm(q) if r < .45 else q + random.choice(['', '?'])
CAUSA = re.compile(r'devido|porque|causad|resulta|por causa|provoca', re.I); VAZ = set(re.search(r"PARA = new Set\('([^']+)'", open(f'{A}/../../app/vamia/saber-motor.js', encoding='utf8').read()).group(1).split())
def recorte(t, nt, s):                       # "O Sol é a estrela mais próxima da Terra" vira "qual a estrela mais próxima da terra": parte das palavras, sem repetir a frase
    F = s.split('¶'); i = random.randrange(len(F)); f = F[i]
    if not 50 < len(f) < 260: return None
    w = [x for x in re.findall(r"[\w-]+", f) if norm(x) not in VAZ and len(x) > 2]; tw = set(nt.split())
    if len(w) < 6: return None
    com = random.random() < .6; r = [x for x in w if norm(x) not in tw and not x[0].isdigit()]
    if len(r) < 3: return None
    a = random.randrange(max(1, len(r) - 3)); L = r[a:a + random.randint(2, 4)]; random.random() < .3 and random.shuffle(L)
    c = 'por que' if CAUSA.search(f) and random.random() < .6 else 'quantos' if re.search(r'\d', f) and random.random() < .3 else random.choice(['qual', 'o que', 'qual é', 'como', 'que', 'quem', 'quando', 'onde'])
    return dict(q=norm(' '.join([c] + ([nt] if com else []) + L)), r=[], alvo=t, frase=f)
while len(out) < N:
    i = min(int(random.expovariate(1 / 9000)), len(T) - 1); t = T[i]; nt, s, f = P[t]
    if random.random() < .45:
        x = recorte(t, nt, s)
        if x: out.append(x)
        continue
    C = [c for c in f.split('¦') if c.split(': ')[0] in M]
    if C and random.random() < .75:
        c = random.choice(C); k, v = c.split(': ', 1); out.append(dict(q=poe(random.choice(M[k].split('|')), t), r=[v] if 2 < len(v) < 40 and not v.isdigit() else [], alvo=t, campo=c))
    else:
        f0 = s.split('¶')[0]; g = bool(re.search(r'\bfoi um|\bé um|\bfoi uma|\bé uma', f0)) and bool(re.match(r'[A-Z][a-zà-ú]+ [A-Z]', t))
        out.append(dict(q=poe(random.choice(['quem foi {x}', 'quem é {x}', 'me fala sobre {x}'] if g else ['o que é {x}', 'o que é {o}', 'o que significa {x}', 'me explica o que é {x}', 'fala sobre {o}', 'defina {x}']), t), r=[], alvo=t, abre=1))
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False); print(len(out), [o['q'] for o in out[:14]])
