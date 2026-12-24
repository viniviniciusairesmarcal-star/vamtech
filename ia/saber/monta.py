"""Monta a base de conhecimento da VAMIA (app/vamia/saber/saber.bin, texto compactado em gzip) com o que extrai.py tirou da Wikipédia.
Para os artigos mais citados por outros artigos guarda: a abertura, algumas frases com fatos do corpo do texto e a ficha com nomes de campo legíveis.
Texto da Wikipédia em português, CC BY-SA 4.0: o arquivo gerado segue a mesma licença e cita a fonte.
Uso: python3 monta.py pasta_da_extracao [quantos_artigos]"""
import sys, re, os, gzip, unicodedata, collections
ent = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 45000
AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = os.path.join(AQUI, '..', '..', 'app', 'vamia', 'saber'); os.makedirs(SAI, exist_ok=True)
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not '\u0300' <= c <= '\u036f')
MESES = 'janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro'
FORA = re.compile(rf'^(?:lista |listas |anexo:|\d{{1,4}}(?: a\.c\.)?$|\d{{1,2}} de (?:{MESES})$|(?:{MESES})(?: de \d{{4}})?$|século |década de |anos? \d|predefinição|portal:|wikipédia:|ajuda:)|\(desambiguação\)', re.I)
# campo da ficha -> nome legível. O que não está aqui fica de fora.
CAMPO = {}
for linha in """capital: capital
população: população; população total; população estimada; população censo; pop; população estimada em
área: área; área total; área total km2; area
data de nascimento: nascimento data; data nascimento; data de nascimento; nascimento; nasc data; datadenascimento
local de nascimento: nascimento local; local nascimento; local de nascimento; nascimento cidade; cidadenatal; cidade natal
data da morte: morte data; data morte; data de morte; morte; falecimento; data da morte
local da morte: morte local; local morte; local de morte
causa da morte: morte causa; causa morte; causa da morte
nome completo: nome completo; nomecompleto; nome nascimento; nome denascimento; nome de nascimento
profissão: ocupação; ocupacao; profissão; atividade principal
nacionalidade: nacionalidade
casado com: cônjuge; conjuge; esposa; marido
filhos: filhos; filho
pai: nome pai; pai
mãe: nome mãe; mãe
moeda: moeda
idioma: idioma; língua oficial; língua; idioma oficial; línguas oficiais; idiomas; idioma original; falado em
presidente: presidente
prefeito: prefeito
governador: governador
gentílico: gentílico
religião: religião; religião oficial
altitude: altitude; altitude máxima; elevação
altura: altura; altura m; altura final
comprimento: comprimento; extensão; comprimento total
nascente: nascente; origem do rio
foz: foz
fundação: fundação; fundado; data fundação; data de fundação; fundada em; fundadoem; criação; data criação
fundador: fundador; fundadores; fundador(es)
criador: criador; criado por; inventor; autor da obra
autor: autor; autoria; escritor
diretor: diretor; direção; realização
elenco: elenco; elenco original
gênero: gênero; género; generos
lançamento: lançamento; data de lançamento; estreia; publicação; data lançamento; ano; ano lançamento; exibição original; primeira exibição; transmissão original
duração: duração
temporadas: temporadas; nº temporadas; n temporadas; num temporadas
episódios: episódios; num episódios; n episódios; total de episódios; nº episódios; num episodios
artista: artista; cantor; intérprete; banda
gravadora: gravadora; gravadora(s)
desenvolvedor: desenvolvedor; desenvolvedora; produtora; produtor; fabricante
sede: sede; quartel-general; cidade sede
estádio: estádio; estadio
treinador: treinador; técnico
país: país; pais; país de origem; subdivisão nome; país origem
estado: estado; estado sigla
localização: localização; local; localizacao; cidade; endereço
clima: clima
campeão: campeão; campeao; vencedor; maior campeão; mais títulos
símbolo químico: símbolo; simbolo
número atômico: número atômico; numeroatomico; número atómico
massa atômica: massa atômica; massa atomica
ponto de fusão: ponto de fusão; fusão; ponto fusão
ponto de ebulição: ponto de ebulição; ebulição; ponto ebulição
fórmula: fórmula; formula; fórmula química
diâmetro: diâmetro; diametro; diâmetro médio; raio
distância do Sol: semieixo maior; distância média do sol
luas: satélites; satelites; número de satélites
período de rotação: período rotação; rotação
velocidade: velocidade máxima; velocidade
reino: reino
classe: classe
família: família; familia
espécie: espécie; nome binomial; binomial
arquiteto: arquiteto; arquitecto
instrumento: instrumento; instrumentos
apelido: apelido; alcunhas; alcunha
início do mandato: mandato início; início mandato; mandato
fim do mandato: mandato fim; fim mandato
antecessor: predecessor; antecessor
sucessor: sucessor
partido: partido
resultado: resultado
data: data; período; quando
mortes: mortes; vítimas mortais; baixas
combatentes: combatente1; combatente2; combatentes
sintomas: sintomas
causas: causas; causa
tratamento: tratamento
prevenção: prevenção
especialidade: especialidade
prêmios: prêmios; prémios; principais prêmios
obras: obras destacadas; principais trabalhos; trabalhos notáveis; magnum opus; obra-prima; obras
padroeiro: padroeiro; santo padroeiro
hino: hino
PIB: pib; pib nominal
IDH: idh
fuso horário: fuso horário; fuso""".split('\n'):
    k, v = linha.split(': ', 1)
    for x in v.split('; '): CAMPO.setdefault(x, k)
def le(n): return (l.rstrip('\n').split('\t', 1) for l in open(f'{ent}/{n}.tsv', encoding='utf8'))
cit = {}
for l in open(f'{ent}/citacoes.tsv', encoding='utf8'): t, n = l.rstrip('\n').rsplit('\t', 1); cit[t] = int(n)
des = collections.defaultdict(list)
for p in le('desvios'):
    if len(p) == 2: des[p[1]].append(p[0])
res = {p[0]: p[1] for p in le('resumos') if len(p) == 2 and not FORA.search(p[0])}
peso = {t: cit.get(t, 0) + sum(cit.get(a, 0) for a in des.get(t, ())) for t in res}
esc = sorted(res, key=lambda t: -peso[t])[:N]; dentro = set(esc); res = {t: res[t] for t in esc}
corpo = {p[0]: p[1] for p in le('corpo') if len(p) == 2 and p[0] in dentro}
fic = {p[0]: p[1] for p in le('fichas') if len(p) == 2 and p[0] in dentro}
CORTE = re.compile(r'(?<=[a-zà-ú0-9)"»%][.!?])(?<!\bc\.)(?<!\bca\.)(?<!\bSr\.)(?<!\bDr\.)(?<!\bSt\.)(?<!\bn\.)(?<!\bsr\.)(?<!séc\.)(?<!prox\.)(?<!\bvs\.)(?<!\bp\.)\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9"«(])')
limpa = lambda s: re.sub(r'\s{2,}', ' ', s.replace('\t', ' ').replace('¶', ' ').replace('¦', ' ')).strip()
def frases(s, abre=False):
    o = []
    for i, f in enumerate(CORTE.split(s)):
        f = limpa(re.sub(r'\[\[|\]\]|\{\{|\}\}', '', f))
        if f.count('(') != f.count(')') or (len(f) > 420 and abre and not i):      # parênteses quebrados ou frase enorme: tira os parênteses
            for _ in range(4): f = re.sub(r'\([^()]*\)', '', f)
            f = limpa(re.sub(r'[()]', ' ', f)); f = '' if len(f) < 25 else f
        if 12 < len(f) < 420 or (abre and not i and f): o.append(f[:520])
    return o
SUPER = re.compile(r'\b(?:maior|menor|mais (?:alt|long|extens|popul|rápid|rapid|antig|famos|conhecid|velh|profund)\w*|primeir[oa]|únic[oa]|principa\w+)\b', re.I)
FATO = re.compile(r'\b(?:invent\w+|descobr\w+|fundad\w+|criad\w+|escrit\w*|compost\w*|formad\w*|dividid\w*|causad\w*|devido|porque|provoc\w*|serve\w*|utilizad\w*|usad\w* para|consiste|significa|localiza\w*|nasceu|morreu|venceu|ganhou|conhecid\w* (?:como|por)|ocorre\w*|resulta\w*|contém|possui|tem cerca|mede|pesa|vive\w*)\b', re.I)
RUIM = re.compile(r'^(?:El[ea]s?|Est[ea]s?|Ess[ea]s?|Isso|Isto|No entanto|Porém|Contudo|Mas|Além|Também|Assim|Entretanto|Segundo|Por outro|Nest[ea]|Ness[ea]|Tal|Tais|Seu|Sua|Seus|Suas|Foi|Após|Depois)\b')
def extra(t, i, ja):
    lim = 2200 if i < 1500 else 1300 if i < 5000 else 650 if i < 12000 else 260 if i < 25000 else 0
    if not lim or t not in corpo: return []
    tr = {w[:6] for w in norm(re.sub(r'\(.*', '', t)).split() if len(w) > 3}; L = []
    for s, sec in enumerate(corpo[t].split('¶')):
        for j, f in enumerate(frases(sec)):
            if f in ja or not 45 < len(f) < 260: continue
            n = norm(f); v = 1.2 * bool(SUPER.search(f)) + bool(FATO.search(f)) + .8 * bool(re.search(r'\d', f)) + 1.1 * any(w in n for w in tr) - 1.3 * bool(RUIM.match(f)) - .08 * s - .05 * j - len(f) / 500
            L.append((v, s, j, f))
    L.sort(key=lambda x: -x[0]); o, n = [], 0
    for v, s, j, f in L:
        if v < .9 or n + len(f) > lim: break
        o.append((s, j, f)); n += len(f)
    return [f for _, _, f in sorted(o)]
linhas, idx = [], {}
for t in esc:
    i = len(linhas); lim = 1500 if i < 3000 else 900 if i < 12000 else 500 if i < 25000 else 330; F, n = [], 0
    for f in frases(res[t], True):
        if F and n + len(f) > lim: break
        F.append(f); n += len(f)
    if not F or n < 40: continue
    F += extra(t, i, set(F)); campos, vistos = [], set()
    for x in fic.get(t, '').split(' ¦ '):
        c, _, v = x.partition('='); c = re.sub(r'\d+$', '', c.lower()).strip() if c.lower() not in CAMPO else c.lower(); k = CAMPO.get(c); v = limpa(v)
        if k == 'símbolo químico' and not re.fullmatch(r'[A-Z][a-z]?', v): k = None
        if k == 'número atômico' and not v.isdigit(): k = None
        if k and v and k not in vistos and len(v) < 110 and re.search(r'\w', v) and norm(v) not in ('sim', 'nao', 'br', 'pt'):
            if k == 'área' and re.fullmatch(r'[\d.,\s]+', v): v += ' km²'
            campos.append(f'{k}: {v}'); vistos.add(k)
    idx[t] = i; linhas.append(f"{limpa(t)}\t{'¶'.join(F)}\t{'¦'.join(campos[:16])}")
vis = {norm(t) for t in idx}; apel = []
for t, i in idx.items():
    for a in des.get(t, []):
        k = norm(a)
        if k not in vis and len(a) < 50 and not FORA.search(a) and not re.search(r'[:(/]', a): vis.add(k); apel.append((i, a))
apel = apel[:110000]
cab = '# Base de conhecimento da VAMIA: trechos dos artigos mais citados da Wikipédia em português (arquivo de dezembro de 2026).\n# Licença CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br). Autores: colaboradores da Wikipédia. Gerado por ia/saber/monta.py.\n'
def grava(n, s):
    b = gzip.compress(s.encode(), 9, mtime=0); open(f'{SAI}/{n}', 'wb').write(b); return f'{n}: {len(s.encode()) // 1024} KB -> {len(b) // 1024} KB'
print(len(linhas), 'artigos,', sum(l.count('¶') + 1 for l in linhas), 'frases,', sum(1 for l in linhas if l.split('\t')[2]), 'fichas,', len(apel), 'apelidos')
print(grava('saber.bin', cab + '\n'.join(linhas) + '\n'), '|', grava('apelidos.bin', '\n'.join(f'{a}\t{i}' for i, a in apel) + '\n'))
