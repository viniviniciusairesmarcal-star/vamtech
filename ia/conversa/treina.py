"""Rede pequena do bate-papo da VAMIA, treinada do zero (só numpy, uma linha de execução).
Lê frases.txt, prova em prova.tsv (para escolher) e prova2.tsv (só para o número final) e grava a rede em app/vamia/conversa-dados.js.
Uso: nice -n 15 python3 treina.py [--grava]"""
import os
for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ[k] = "1"
import base64, json, random, re, sys, time, unicodedata
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); H, Z, POR = 4096, 48, 700
norm = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not "\u0300" <= c <= "\u036f")
cru = lambda s: re.sub(r"(.)\1{2,}", r"\1\1", " ".join(re.sub(r"[^a-z0-9 ]", " ", re.sub(r"\d+", "0", norm(s))).split()[:24]))
def fnv(s):
    h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    return h % H
def tracos(s):                       # pedaços de 3 e 4 letras, palavras e pares de palavras
    w = cru(s).split(); g = set()
    for x in w:
        t = f"<{x}>"; g.add(fnv("=" + x))
        for n in (3, 4): g.update(fnv(t[i:i+n]) for i in range(len(t) - n + 1))
    v = ["^", *w, "$"]; g.update(fnv(f"{a}_{b}") for a, b in zip(v, v[1:])); return sorted(g)
def le():
    L, T, c = {}, {}, None
    for l in open(AQUI + "/frases.txt", encoding="utf8"):
        l = l.rstrip("\n")
        if not l or l.startswith("# "): continue
        if l[0] == "@": k, v = l[1:].split(" ", 1); L[k] = v.split("|")
        elif l[0] == "#": c = l[1:]; T[c] = []
        else: T[c].append(l)
    return L, T
def abre(t, L, r):
    while True:
        n = re.sub(r"\(([^()]*)\)", lambda m: r.choice(m[1].split("|")), t); n = re.sub(r"\{(\w+)\}", lambda m: r.choice(L[m[1]]), n)
        if n == t: return " ".join(n.split())
        t = n
ANTES = ["vamia", "ei", "ah", "então", "nossa", "olha", "vamia me diz", "é", "bom", "tipo"]; DEPOIS = ["por favor", "né", "viu", "vamia", "agora", "aí", "hoje", "mano", "tá"]
VIZ = {}                             # vizinhas de sentido, pelos vetores de ia/saber: "triste" também aparece como "melancol"
def vizinhas(P):
    f = AQUI + "/../../app/vamia/saber/vetores.bin"
    if not os.path.exists(f): return
    b = open(f, "rb").read(); i = b.index(b"\n"); d, *W = b[:i].decode().split(" "); X = np.frombuffer(b, "i1", offset=i + 1).reshape(-1, int(d)).astype("f4") / 127; I = {w: j for j, w in enumerate(W)}
    for w in P:
        q = re.sub(r"([aeiou])s$", r"\1", w)[:7]
        if len(w) > 4 and q in I: s = X @ X[I[q]]; VIZ[w] = [W[j] for j in np.argsort(-s)[1:6] if s[j] > .62]
def suja(s, r):                      # jeito de falar, erro de digitação e voz sem acento
    if r.random() < .12: s = " ".join(r.choice(VIZ[w]) if r.random() < .2 and VIZ.get(w := cru(x)) else x for x in s.split())
    if r.random() < .18: s = r.choice(ANTES) + " " + s
    if r.random() < .18: s += " " + r.choice(DEPOIS)
    if r.random() < .15 and len(s) > 6:
        i = r.randrange(1, len(s) - 1); s = r.choice([s[:i] + s[i+1:], s[:i] + s[i+1] + s[i] + s[i+2:], s[:i] + s[i] + s[i:]])
    for a, b in (("você", "vc"), ("estou", "tô"), ("para", "pra"), ("que", "q")):
        if r.random() < .08: s = s.replace(a, b)
    return s
prova = lambda n: [l.rstrip("\n").split("\t") for l in open(f"{AQUI}/{n}", encoding="utf8")]
def matriz(fs):
    X = np.zeros((len(fs), H), np.float32)
    for i, f in enumerate(fs):
        g = tracos(f)
        if g: X[i, g] = 1 / np.sqrt(len(g))
    return X
def treina(X, y, C, seed, ep=14):
    R = np.random.default_rng(seed); W1 = R.normal(0, .3, (H, Z)).astype(np.float32); b1 = np.zeros(Z, np.float32); W2 = R.normal(0, .15, (Z, C)).astype(np.float32); b2 = np.zeros(C, np.float32)
    P = [W1, b1, W2, b2]; m = [np.zeros_like(p) for p in P]; v = [np.zeros_like(p) for p in P]; t = 0; N = len(y); B = 64
    for e in range(ep):
        lr = 4e-3 * (1 - e / ep) + 2e-4; o = R.permutation(N)
        for i in range(0, N, B):
            k = o[i:i+B]; x = X[k] * (R.random((len(k), H)) > .15); h = np.maximum(x @ W1 + b1, 0); d = (R.random(h.shape) > .3) / .7; h2 = h * d; s = h2 @ W2 + b2
            p = np.exp(s - s.max(1, keepdims=True)); p /= p.sum(1, keepdims=True); alvo = np.full_like(p, .05 / C); alvo[np.arange(len(k)), y[k]] += .95; g = (p - alvo) / len(k)
            gh = (g @ W2.T) * d * (h > 0); G = [x.T @ gh + 1e-5 * W1, gh.sum(0), h2.T @ g + 1e-5 * W2, g.sum(0)]; t += 1
            for j in range(4):
                m[j] = .9 * m[j] + .1 * G[j]; v[j] = .999 * v[j] + .001 * G[j] ** 2; P[j] -= (lr * (m[j] / (1 - .9 ** t)) / (np.sqrt(v[j] / (1 - .999 ** t)) + 1e-8)).astype(np.float32)
    return P
def roda(P, X): h = np.maximum(X @ P[0] + P[1], 0); s = h @ P[2] + P[3]; p = np.exp(s - s.max(1, keepdims=True)); return p / p.sum(1, keepdims=True)
def quant(a): e = float(np.abs(a).max() / 127) or 1; return dict(e=round(e, 7), d=base64.b64encode(np.round(a / e).astype(np.int8).tobytes()).decode())
if __name__ == "__main__":
    t0 = time.time(); r = random.Random(7); L, T = le(); nomes = list(T); A, B = prova("prova.tsv"), prova("prova2.tsv"); fora = {cru(f) for _, f in A + B}; vizinhas(set(cru(" ".join(sum(T.values(), []) + sum(L.values(), []))).split()) | set(re.findall(r"[a-z]{5,}", norm(" ".join(sum(T.values(), [])))))); F, Y = [], []
    for c in nomes:
        n = POR * 4 if c == "nada" else POR; vis = set(); tent = 0
        while len(vis) < n and tent < n * 12:
            tent += 1; f = suja(abre(r.choice(T[c]), L, r), r)
            if cru(f) and cru(f) not in fora: vis.add(f)
        F += sorted(vis); Y += [nomes.index(c)] * len(vis)
    X, y = matriz(F), np.array(Y); print(len(F), "frases", len(nomes), "tipos")
    P = treina(X, y, len(nomes), 1)
    for n, S in (("prova.tsv", A), ("prova2.tsv", B)):
        p = roda(P, matriz([f for _, f in S])); q = p.argmax(1); ac = [nomes[i] == c for i, (c, _) in zip(q, S)]; print(n, f"{sum(ac)}/{len(ac)} = {100*np.mean(ac):.1f}%")
        if "-v" in sys.argv and n == "prova.tsv":
            for i, (c, f) in enumerate(S):
                if not ac[i]: print("  ", c, "->", nomes[q[i]], f"{p[i].max():.2f}", f)
    if "--grava" in sys.argv:
        alvo = AQUI + "/../../app/vamia/conversa-dados.js"; j = "  D.rede = " + json.dumps(dict(H=H, Z=Z, nomes=nomes, W1=quant(P[0]), b1=quant(P[1]), W2=quant(P[2]), b2=quant(P[3])), separators=(",", ":")) + "; // gerado por ia/conversa/treina.py"
        s = open(alvo, encoding="utf8").read(); s, k = re.subn(r"^  D\.rede = .*$", lambda _: j, s, flags=re.M); assert k == 1; open(alvo, "w", encoding="utf8").write(s); print("gravado", len(j))
    print(f"{time.time()-t0:.0f} s")
