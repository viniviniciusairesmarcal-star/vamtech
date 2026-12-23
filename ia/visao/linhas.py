"""Desenha linhas de texto falsas para treinar o leitor: fontes livres, tamanhos, borrão, ruído, JPEG, inclinação, fundo claro e escuro.
python linhas.py treino|prova pasta_das_fontes saida.npz quantas [semente]        (precisa de Pillow, numpy e fonttools)
Textos: FLEURS e MLS em português (CC BY 4.0) + geradores de números, datas, notas de compra, telas de celular e letras soltas."""
import sys, os, io, re, glob, random, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
LET = "\0 abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇñÑ.,;:!?'\"()[]{}/\\-+*=%$#@&_<>|^~°ª€•×÷§©"      # posição 0 é o vazio do CTC
IX = {c: i for i, c in enumerate(LET)}; ALT = 28
VOZ = os.environ.get("VOZ", "/home/user/voz")
def textos():
    F = [l.split("\t")[2] for a in ("train", "dev") for l in open(f"{VOZ}/fleurs/pt_br/{a}.tsv", encoding="utf8") if l.count("\t") > 3]
    M = [l.rstrip("\n").split("\t")[1] for l in open(f"{VOZ}/mls_portuguese_opus/train/transcripts.txt", encoding="utf8") if "\t" in l]; ok = set(LET)
    limpa = lambda t: "".join(c for c in t.replace("“", '"').replace("”", '"').replace("’", "'").replace("–", "-").replace("—", "-").replace("º", "°") if c in ok)
    return [limpa(t) for t in F], [limpa(t) for t in M]
UI = "Configurações;Voltar;Enviar;Cancelar;Salvar;Buscar;Pesquisar;Mensagens;Notificações;Bateria;Conectado;Desligado;Ligado;Hoje;Ontem;Amanhã;Sair;Entrar;Senha;Usuário;Aceitar;Permitir;Não permitir;Bluetooth;Wi-Fi;Modo avião;Brilho;Som;Tela;Armazenamento;Privacidade;Segurança;Conta;Ajuda;Sobre;Próximo;Anterior;Concluído;Editar;Excluir;Compartilhar;Copiar;Colar;Selecionar tudo;Mais opções;Ver mais;Carregando...;Tente novamente;Erro;Atenção;Aviso;Sem internet;digitando...;online;visto por último;Você;Foto;Áudio;Vídeo;Documento;Localização;Contato;Grupo;Chamada perdida;Responder;Encaminhar;Total;Subtotal;Troco;Dinheiro;Cartão;Débito;Crédito;Pix;Valor;Desconto;Quantidade;Preço;Data;Hora;Nome;Endereço;Telefone;Assinatura;Capítulo;Página;Exercício;Questão;Resposta;Gabarito;Prova;Nota;Aluno;Professor;Turma;Escola;Matemática;Português;História;Geografia;Ciências;Física;Química;Biologia;Inglês".split(";")
IT = "ARROZ;FEIJAO;LEITE INT;PAO FRANCES;CAFE;ACUCAR;OLEO SOJA;MACARRAO;MOLHO TOM;SABAO PO;DETERG;REFRI COLA;AGUA MIN;BISC RECH;CHOC BARRA;BANANA PRATA;MACA GALA;TOMATE;CEBOLA;BATATA;FRANGO CONG;CARNE MOIDA;QUEIJO MUSS;PRESUNTO;MANTEIGA;IOGURTE;OVOS BCO;PAPEL HIG;SHAMPOO;CREME DENT;Arroz;Feijão;Leite;Pão;Café;Açúcar;Óleo;Queijo;Suco de uva;Caderno;Caneta azul;Lápis;Borracha;Mochila;Fone de ouvido;Cabo USB;Camiseta;Tênis;Ingresso;Pizza média;Hambúrguer;Batata frita;Refrigerante".split(";")
class Fala:
    def __init__(s, r):
        s.r = r; s.F, s.M = textos(); s.V = list({w for t in s.F for w in t.split()} | {w for t in s.M[:20000] for w in t.split()})
    def trecho(s, T, n):
        w = s.r.choice(T).split(); i = s.r.randrange(len(w)); o = w[i]
        for x in w[i + 1:]:
            if len(o) + len(x) >= n: break
            o += " " + x
        return o[:n + 12]
    def din(s):
        r = s.r; v = f"{math.exp(r.uniform(0, 9)):,.2f}".replace(",", "x").replace(".", ",").replace("x", "."); return r.choice(["R$ ", "R$", "", "", "", "$ ", "€ "]) + v
    def num(s):
        r = s.r; R = r.randint; k = R(0, 17)
        if k < 4: return s.din()
        if k == 4: return f"{R(1, 31):02}/{R(1, 12):02}/{r.choice([R(1950, 2040), R(10, 40)])}"
        if k == 5: return f"{R(0, 23):02}{r.choice(['h', ':', ':', ':'])}{R(0, 59):02}" + r.choice(["", "", ":" + f"{R(0, 59):02}"])
        if k == 6: return f"({R(11, 99)}) {r.choice(['9', ''])}{R(1000, 9999)}-{R(1000, 9999)}"
        if k == 7: return f"{R(0, 100)}{r.choice(['%', '%', ',5%'])}"
        if k == 8: return f"{r.choice(['', '-'])}{R(0, 45)}{r.choice(['°', '°C', ' °C'])}"
        if k == 9: return f"{R(1, 999)}{r.choice(['', ' '])}{r.choice('kg g ml L km m cm mm GB MB min s h un V W kWh'.split())}"
        if k == 10: return f"{R(100, 999)}.{R(100, 999)}.{R(100, 999)}-{R(10, 99)}"
        if k == 11: return f"{R(1, 99)} {r.choice('+-×÷*/=')} {R(1, 99)} = {R(0, 999)}"
        if k == 12: return f"{R(10000, 99999)}-{R(100, 999)}"
        if k == 13: return "".join(str(R(0, 9)) for _ in range(R(1, 20)))
        if k == 14: return f"{R(1, 40)}{r.choice(['°', 'ª', ')', '.', ' -', 'x'])}"
        if k == 15: return f"{R(0, 9)}.{R(0, 99)}.{R(0, 99)}"
        if k == 16: return f"{R(1, 9999):,}".replace(",", ".")
        return f"{R(0, 999)},{R(0, 999)}"
    def letras(s, n): return "".join(s.r.choice(LET[2:]) if s.r.random() > .12 else " " for _ in range(n)).strip() or "a"
    def linha(s):
        r = s.r; k = r.random(); n = min(62, max(2, int(r.lognormvariate(3., .65))))
        if k < .30: t = s.trecho(s.F, n)
        elif k < .52:
            t = s.trecho(s.M, n)
            if r.random() < .7: t = t[0].upper() + t[1:]
            if r.random() < .5: w = t.split(" "); i = r.randrange(len(w)); w[i] += r.choice([",", ",", ".", ";", ":", "!", "?", "...", " -"]); t = " ".join(w)
            if r.random() < .5: t += r.choice([".", ".", ".", ",", "!", "?", "...", ":", ";"])
            if r.random() < .06: t = r.choice(['"%s"', "(%s)", "'%s'", "- %s", "• %s", "[%s]", "*%s*", "> %s", "§ %s"]) % t
        elif k < .60: t = " ".join(r.choice(s.V) for _ in range(max(1, n // 7)))
        elif k < .74: t = " ".join(s.num() if r.random() < .7 else r.choice(s.V + UI * 20) for _ in range(max(1, min(4, n // 9))))
        elif k < .80: t = f"{r.choice([str(r.randint(1, 99)) + ' ', f'{r.randint(1, 999):03} ', '', ''])}{r.choice(IT)} {s.num() if r.random() < .5 else s.din()}"
        elif k < .88: t = r.choice(UI) + (r.choice([":", ": ", " ", " - ", " | ", " / ", " > "]) + (s.num() if r.random() < .6 else r.choice(UI)) if r.random() < .5 else "")
        elif k < .93:
            a, b, c = (re.sub(r"[^a-z0-9]", "", r.choice(s.V).lower()) or "ola" for _ in range(3)); t = r.choice([f"{a}@{b}.com", f"{a}.{b}@{c}.com.br", f"www.{a}.com.br", f"https://{a}.{b}/{c}", f"@{a}_{b}", f"#{a}", f"{a}_{b}.{r.choice(['pdf', 'jpg', 'py', 'js'])}", f"{a} = {b}({c})", f"if ({a} < {r.randint(0, 99)}) {{", f"{a}[{r.randint(0, 9)}] += {b};", f"C:\\{a}\\{b}", f"{a} & {b}", f"~{r.randint(1, 99)} {a}", f"© {r.randint(1990, 2030)} {a}", f"{a} {{ {b}: {c}; }}", f"<{a}>{b}</{a}>"])
        else: t = s.letras(min(n, 24))
        q = r.random()
        if q < .15: t = t.upper()
        elif q < .2: t = t.title()
        return "".join(c for c in " ".join(t.split()) if c in IX) or "a"
def fontes(pasta, sistema):
    L = glob.glob(pasta + "/**/*.woff", recursive=True) + glob.glob(pasta + "/**/*.ttf", recursive=True)
    if sistema: L += [f for p in ("dejavu/*", "liberation*/*", "crosextra/*", "freefont/*", "noto/NotoSans-*", "noto/NotoSerif-*", "noto/NotoSansMono*", "noto/NotoSansDisplay-[RBMI]*", "jetbrains-mono/*") for f in glob.glob("/usr/share/fonts/truetype/" + p + ".ttf")] + glob.glob("/usr/share/fonts/opentype/inter/Inter-*.otf")
    o = []
    for f in L:
        try: c = set(TTFont(f, fontNumber=0).getBestCmap())
        except Exception as e: print("fora:", f, e); continue
        falta = [x for x in LET[2:] if ord(x) not in c]
        if sum(x.isalnum() and x not in "ªñÑ" for x in falta) > 0: continue
        n = os.path.basename(os.path.dirname(f)) + "/" + os.path.basename(f); o.append((f, set(falta), c, 4 if re.search("roboto/|roboto-latin|noto-sans-latin|open-sans|inter/|liberation|arimo|NotoSans-R", n) else 1))
    fam = {}
    for x in o: fam.setdefault(os.path.basename(os.path.dirname(x[0])), []).append(x)
    return list(fam.values())
def triang(n0, n1, a, b):                              # pesos do redimensionamento (triângulo), iguais aos do app
    e = (b - a) / n1; s = max(e, 1.); W = np.zeros((n1, n0), np.float32)
    for i in range(n1):
        c = a + (i + .5) * e
        for j in range(math.floor(c - s), math.ceil(c + s) + 1):
            w = 1 - abs(j + .5 - c) / s
            if w > 0: W[i, min(n0 - 1, max(0, j))] += w
    return W / W.sum(1, keepdims=True)
def prepara(g, y0, y1, x0, x1, pol):                   # recorte cinza -> 28 de altura, tinta perto de 1 e fundo perto de 0. pol: +1 texto claro, -1 texto escuro
    h = y1 - y0; w = max(4, round((x1 - x0) * ALT / h)); a, b = max(0, math.floor(y0 - 2 - h / ALT)), min(g.shape[0], math.ceil(y1 + 2 + h / ALT)); c, d = max(0, math.floor(x0 - 2 - h / ALT)), min(g.shape[1], math.ceil(x1 + 2 + h / ALT)); q = g[a:b, c:d]
    v = pol * (triang(b - a, ALT, y0 - a, y1 - a) @ q @ triang(d - c, w, x0 - c, x1 - c).T); s = np.sort(v, None); f = s[int(len(s) * .25)]; p = s[int(len(s) * .985)] - f
    return np.clip((v - f) / max(p, 4.), -.25, 1.25)
def uma(r, nr, t, fams, facil=False):
    for _ in range(9):
        f, falta, cm, _p = r.choices(fam := r.choice(fams), [1] * len(fam))[0] if r.random() > .25 else r.choice([x for y in fams for x in y if x[3] > 1] or fams[0])
        if not falta & set(t): break
    else: return None
    d = t
    if r.random() < .5:                                 # jeitos diferentes de desenhar o mesmo sinal
        for a, b in (('"', "“”"), ("'", "’‘"), ("-", "–"), ("...", "…")):
            if a in d and all(ord(c) in cm for c in b): d = d.replace(a, r.choice(b)) if a != "-" or r.random() < .3 else d
    if "°" in d and ord("º") in cm and r.random() < .5: d = d.replace("°", "º")
    em = math.exp(r.uniform(math.log(11), math.log(46))); esc = 1 if em > 9 else 2; F = ImageFont.truetype(f, max(8, round(em))); em = F.size; esp = r.choice([0] * 9 + [1, 2, em * .12]) if r.random() < .5 else 0
    L = int(F.getlength(d) + esp * len(d) + em * 2.6); A = int(em * 3.2); im = Image.new("L", (L, A), 0); D = ImageDraw.Draw(im); X = em; Y = int(em * 1.0)
    if esp:
        x = X
        for c in d: D.text((x, Y), c, 255, font=F); x += F.getlength(c) + esp
    else: D.text((X, Y), d, 255, font=F)
    bb = im.getbbox()
    if not bb or bb[3] - bb[1] < 2: return None
    x0, y0, x1, y1 = bb
    if r.random() < .12: D.line((x0 - 2, y1 + em * .08, x1 + 2, y1 + em * .08), 255, max(1, round(em / 16)))                          # sublinhado
    if r.random() < .15: v = r.choice(["linha de cima gjpq", "texto vizinho pçy", "Total jg"]); D.text((x0 + r.uniform(-1, 3) * em, y0 - em * 1.42), v * 2, 255, font=F)       # pernas da linha de cima
    if r.random() < .15: D.text((x0 + r.uniform(-1, 3) * em, y1 + em * .05), "blá ÁTb dlf" * 3, 255, font=F)
    if r.random() < .06: D.line((0, y0 - em * .3, L, y0 - em * .3), 255, 1)
    if r.random() < .06: x = x0 - em * .5; D.line((x, 0, x, A), 255, 1)
    # pequena torção, inclinação que sobrou e largura
    dif = facil and .4 or 1; ang = nr.normal(0, .5) * dif * min(1, 14 * em / L) ; cis = nr.normal(0, .06) * dif if r.random() < .4 else 0; lx = math.exp(nr.normal(0, .07)) if r.random() < .5 else 1; W2 = int(L * lx) + 2; ta = math.tan(math.radians(ang)); cx, cy = L / 2, A / 2
    if abs(ang) > .05 or cis or lx != 1: im = im.transform((W2, A), Image.AFFINE, (1 / lx, cis, -cis * cy, ta / lx, 1, -ta * cx), Image.BICUBIC); x0, x1 = x0 * lx, x1 * lx
    if r.random() < .35 * dif: im = im.filter(ImageFilter.GaussianBlur(r.uniform(.3, .055 * em)))
    if r.random() < .06 * dif: im = im.filter(ImageFilter.MaxFilter(3) if em > 24 else ImageFilter.GaussianBlur(.5))
    if r.random() < .2: q = r.uniform(.45, .95); q = max(q, 9.5 / em); im = im.resize((max(8, int(W2 * q)), max(8, int(A * q))), r.choice([Image.BILINEAR, Image.BOX, Image.BICUBIC])) if q < 1 else im; 
    kx, ky = im.width / W2, im.height / A; x0, x1, y0, y1 = x0 * kx, x1 * kx, y0 * ky, y1 * ky; m = np.asarray(im, np.float32) / 255
    # cores
    con = r.uniform(45, 235) if r.random() < .5 else r.uniform(120, 250); pol = 1 if r.random() < .4 else -1; fu = r.uniform(0, 255 - con); a = fu if pol > 0 else fu + con; g = a + pol * con * m
    if r.random() < .3: yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]; g = g + con * .22 * (nr.uniform(-1, 1) * xx / m.shape[1] + nr.uniform(-.5, .5) * yy / m.shape[0])
    if r.random() < .25 * dif: b = nr.normal(0, 1, (m.shape[0] // 5 + 2, m.shape[1] // 5 + 2)).astype(np.float32); g = g + con * r.uniform(.02, .08) * np.asarray(Image.fromarray(b).resize((m.shape[1], m.shape[0]), Image.BICUBIC))
    if r.random() < .4 * dif: g = g + nr.normal(0, con * r.uniform(.01, .1), m.shape).astype(np.float32)
    if r.random() < .4: b = io.BytesIO(); Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).save(b, "JPEG", quality=r.randint(25, 92)); g = np.asarray(Image.open(b), np.float32)
    # recorte, com a folga que o separador de linhas costuma deixar
    e = em * ky; h = max(y1 - y0, .45 * e); c = (y0 + y1) / 2; y0, y1 = (y0, y1) if y1 - y0 >= .45 * e else (c - h / 2, c + h / 2); u = lambda: r.uniform(.02, .2) if r.random() < .8 else r.uniform(-.03, .35)
    return prepara(np.asarray(g, np.float32), y0 - u() * h, y1 + u() * h, x0 - r.uniform(.05, .6) * h, x1 + r.uniform(.05, .6) * h, pol), os.path.basename(f)
if __name__ == "__main__":
    modo, pasta, saida, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); sem = int(sys.argv[5]) if len(sys.argv) > 5 else 0; r = random.Random(sem); nr = np.random.default_rng(sem); S = Fala(r); fams = fontes(pasta, modo == "treino")
    if modo == "prova": S.F = [t for t in S.F[-385:]]
    else: S.F = S.F[:-385]
    print(len(fams), "famílias,", sum(map(len, fams)), "fontes", flush=True); X = []; T = []; G = []
    while len(X) < n:
        t = S.linha(); o = uma(r, nr, t, fams)
        if o is None: continue
        x, f = o; q = (x.shape[1] + 1) // 2
        if q < len(t) + sum(a == b for a, b in zip(t, t[1:])) + 1 or x.shape[1] > 1100: continue
        X.append(np.round((x.T + .25) * 170).astype(np.uint8)); T.append(t); G.append(f)
        if len(X) % 10000 == 0: print(len(X), flush=True)
    np.savez(saida, x=np.concatenate(X), w=np.array([len(x) for x in X], np.int32), t=np.array(T), f=np.array(G)); print("pronto", os.path.getsize(saida) >> 20, "MB")
