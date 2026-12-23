"""Lê as frases do cofre e monta exemplos de treino. (a|b|) = escolha, {lugar} = palavra trocada a cada vez."""
import glob, os, re, random
from rede import cru, norm
COFRE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cofre")
TAG = dict(lugar=1, cidade=1, tarefa=2, fato=2, assunto=0, nome=3, pessoa=0)

def itens(p): return [l[2:].strip() for l in open(p, encoding="utf8") if l.startswith("- ")]
def campo(p, k): m = re.search(rf"^{k}:\s*(\S+)", open(p, encoding="utf8").read(), re.M); return m and m.group(1)
def carrega():
    cmd = {campo(p, "comando"): itens(p) for p in sorted(glob.glob(COFRE + "/IA/Comandos/*.md"))}
    pal = {campo(p, "palavras"): itens(p) for p in glob.glob(COFRE + "/IA/Palavras/*.md")}
    return cmd, {dict(lugares="lugar", cidades="cidade", nomes="nome", tarefas="tarefa", fatos="fato", assuntos="assunto", pessoas="pessoa", gerais="geral")[k]: v for k, v in pal.items()}

UN = "zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split()
DZ = "x x vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split()
def ext(n):
    if n < 20: return UN[n]
    if n < 100: return DZ[n//10] + (" e " + UN[n % 10] if n % 10 else "")
    if n == 100: return "cem"
    if n < 1000: return ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"][n//100] + (" e " + ext(n % 100) if n % 100 else "")
    return ("mil" if n < 2000 else ext(n//1000) + " mil") + (" e " + ext(n % 1000) if n % 1000 else "")

class Gera:
    def __init__(s, seed=0, fora=()):
        s.r = random.Random(seed); s.cmd, s.pal = carrega(); s.nomes = list(s.cmd); s.fora = {" ".join(cru(f)) for f in fora}
        s.arv = {k: [s.le(f) for f in v] for k, v in s.cmd.items()}; L = [l.rstrip("\n") for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "voz", "pedidos.txt"), encoding="utf8")]
        s.gl = {l[1:].split(" ", 1)[0]: l.split(" ", 1)[1].split("|") for l in L if l[:1] == "@"}      # pedidos gerais: outra parte da VAMIA responde, o óculos não
        s.ger = [s.le(l) for l in L if l and l[0] not in "#@" and not re.match(r"\((lembra|quantos|que dia|obrigado|oi|e\||para de|quem é você|estou|fala|coloca|gastei|começa\|inicia|me conta)|quantos dias|que dia|quanto \(eu", l)]
        A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "conversa"); s.cl, s.con, c = {}, [], ""       # bate-papo: não é comando nem emergência. Tristeza e risco ficam de fora de propósito
        for l in open(A + "/frases.txt", encoding="utf8"):
            l = l.rstrip("\n")
            if l[:1] == "@": s.cl[l[1:].split(" ", 1)[0]] = l.split(" ", 1)[1].split("|")
            elif l[:1] == "#": c = l[1:]
            elif l and c in "elogio xinga tedio feliz piada curiosidade adivinha historia jogo feita limites sente gosto opiniao amor desculpa ok cansado nada".split(): s.con.append(s.le(l))
        for q in ("prova.tsv", "prova2.tsv"): s.fora |= {" ".join(cru(l.rstrip("\n").split("\t")[1])) for l in open(f"{A}/{q}", encoding="utf8") if "\t" in l}
        s.ex = [s.le(l.strip()) for l in open(os.path.join(A, "..", "exemplos.txt"), encoding="utf8") if l.strip()]
    def le(s, t):                                       # texto -> árvore de escolhas
        def seq(i):
            alt, cur, buf = [], [], ""
            while i < len(t):
                c = t[i]
                if c == "(": cur.append(buf); buf = ""; a, i = seq(i + 1); cur.append(a); continue
                if c in "|)":
                    cur.append(buf); alt.append(cur); cur, buf = [], ""
                    if c == ")": return alt, i + 1
                else: buf += c
                i += 1
            cur.append(buf); alt.append(cur); return alt, i
        a, i = seq(0); assert i >= len(t), t; return a
    def abre(s, a): return "".join(x if isinstance(x, str) else s.abre(x) for x in s.r.choice(a))
    def num(s, mx=1000):
        n = int(s.r.choice([s.r.randint(1, 12), s.r.randint(1, 100), s.r.randint(1, mx)])); q = s.r.random()
        return ext(n) if q < .4 else str(n) if q < .93 else f"{n},{s.r.randint(1, 9)}"
    def valor(s, k):
        r = s.r; n = s.num
        if k == "n": return n()
        if k == "conta":
            op = lambda: r.choice(["mais", "menos", "vezes", "dividido por", "+", "-", "x", "*", "/", "por", "multiplicado por", "dividido pra", "sobre"])
            return r.choice([lambda: f"{n()} {op()} {n()}"] * 4 + [lambda: f"{n()} {op()} {n()} {op()} {n()}", lambda: f"{n()}{r.choice(['% de', ' por cento de', ' porcento de'])} {n()}", lambda: f"{r.choice(['raiz quadrada de', 'raiz de', 'metade de', 'o dobro de', 'o triplo de', 'raiz cúbica de'])} {n()}",
                                 lambda: f"{n()} {r.choice(['ao quadrado', 'ao cubo', 'elevado a ' + n()])}", lambda: f"{n()}{r.choice('+-*/')}{n()}"])()
        if k == "tempo":
            u = r.choice(["minutos", "minutos", "minutos", "minuto", "segundos", "horas", "hora", "min"]); return r.choice([f"{n()} {u}", f"{n()} {u}", "meia hora", "uma hora e meia", f"{r.choice(UN[1:5])} hora e {n()} minutos", "um minutinho", "um quarto de hora"])
        if k == "horario":
            h, m = r.randint(0, 23), r.choice([0, 0, 0, 5, 10, 15, 20, 30, 30, 45, 50]); q = r.random(); fim = r.choice(["", "", "", " da manhã", " da noite", " da tarde", " amanhã", " de amanhã"])
            return (f"{h}:{m:02d}" if q < .3 else f"{h}h{m:02d}" if q < .4 else f"{h} horas" if q < .5 else ext(h).replace("um", "uma") + (" e " + (ext(m) if m != 30 else "meia") if m else r.choice(["", " horas"])) if q < .92 else "meio dia") + fim
        v = r.choice(s.pal[k])
        if k in ("lugar", "nome", "assunto") and r.random() < .12: v = "".join(r.choice(["ba", "ri", "to", "ma", "le", "cu", "no", "ves", "gar", "pi", "do", "xa", "ran", "si", "mo", "fre"]) for _ in range(r.randint(2, 4)))  # nome nunca visto: aprende pelo contexto
        if k == "lugar" and r.random() < .15: v = r.choice(["rua ", "avenida ", "loja ", "bar do ", "casa do ", "casa da ", "mercado "]) + r.choice(s.pal[r.choice(["nome", "assunto", "cidade"])])
        if k == "fato" and r.random() < .35: v = r.choice(["o ", "a ", "", "meu ", "minha "]) + r.choice(s.pal["assunto"]) + r.choice([" está ", " é ", " fica ", " custa ", " vai ser ", " acabou ", " do ", " vem ", " tem "]) + r.choice([s.num(), r.choice(s.pal["assunto"]), r.choice(s.pal["lugar"]), r.choice(s.pal["nome"]), r.choice(s.pal["tarefa"])])
        if k == "tarefa" and r.random() < .2: v = r.choice(["comprar ", "pegar ", "arrumar ", "levar ", "ver ", "devolver ", ""]) + r.choice(["o ", "a ", ""]) + r.choice(s.pal["assunto"])
        return v
    def estraga(s, ps):                                 # imita os erros do reconhecimento de voz
        r = s.r; o = []
        for w, t in ps:
            q = r.random()
            if q < .04 and len(ps) > 3 and len(w) < 4 and not w.isdigit(): continue
            if q < .09 and len(w) > 4 and w.isalpha():
                i = r.randrange(1, len(w)); w = r.choice([w[:i] + w[i+1:], w[:-1], w.replace("s", "z", 1), w.replace("ss", "s"), w.replace("lh", "li"), w.replace("ou", "o"), w.replace("ei", "e"), w.replace("nd", "n"), w.replace("r", "", 1), w + "s", w.replace("e", "i", 1), w.replace("o", "u", 1), w[:i] + " " + w[i:]])
            o += [(x, t) for x in w.split()]
        return o or ps
    TROCA = {"para": ["pra", "pro"], "esta": ["ta"], "estou": ["to"], "voce": ["ce", "vc"], "nao": ["num"], "que": ["ke"], "estao": ["tao"]}
    INI = "por favor|ei|ô|olha|então|e|aí|oi|agora|é|vamtech|cara|gente|rápido|ow|escuta|meu deus|eh|hum|será que você|dá pra|você pode|tem como|eu acho que|acho que".split("|")
    FIM = "por favor|agora|aí|pra mim|vamtech|tá|viu|rápido|aqui|né|ok|cara|logo|hoje|meu|por gentileza".split("|")
    def frase(s, k):
        g = s.r.choices((0, s.ger, s.con, s.ex), (.45, .3, .19, .06))[0] if k == "nada" else 0; t = s.abre(s.r.choice(g or s.arv[k])); ps = []
        if g: L = s.cl if g is s.con else s.gl; t = re.sub(r"\{(\w+)\}", lambda m: s.num() if m[1] == "n" else s.r.choice(L.get(m[1], ["isso"])), t)
        for x in re.split(r"(\{\w+\})", t):
            if x[:1] == "{": ps += [(w, TAG.get(x[1:-1], 0)) for w in cru(s.valor(x[1:-1]))]
            else: ps += [(w, 0) for w in cru(x)]
        return ps
    LIGA = "o a os as um uma de do da em no na com para por que e ou se me te eu ele ela você nós é foi está era vai tem como mais muito este esse aquela meu minha seu".split()
    def salada(s):                                      # palavras comuns ao acaso: não é comando nenhum
        r = s.r; f = lambda: r.choice(s.LIGA) if r.random() < .45 else r.choice(s.pal[r.choice(["geral", "geral", "geral", "assunto", "nome", "cidade"])]) if r.random() < .9 else s.valor("nome")
        return [(w, 0) for w in cru(" ".join(f() for _ in range(r.randint(1, 9))))]
    def um(s, k=None):
        k = k or s.r.choice(s.nomes)
        while True:
            ps = s.salada() if k == "nada" and s.r.random() < .3 else s.frase(k)
            if s.r.random() < .15: ps = [(w, 0) for w in cru(s.r.choice(s.INI))] + ps
            if s.r.random() < .15: ps += [(w, 0) for w in cru(s.r.choice(s.FIM))]
            ps = [(s.r.choice(s.TROCA[w]) if w in s.TROCA and s.r.random() < .3 else w, t) for w, t in ps]
            if s.r.random() < .5: ps = s.estraga(ps)
            ps = ps[:24]
            if ps and " ".join(w for w, _ in ps) not in s.fora: return k, [w for w, _ in ps], [t for _, t in ps]
if __name__ == "__main__":
    g = Gera(1)
    for k in g.nomes:
        for _ in range(3): _, w, t = g.um(k); print(k.ljust(14), " ".join(x if not y else f"{x}/{'_LTN'[y]}" for x, y in zip(w, t)))
