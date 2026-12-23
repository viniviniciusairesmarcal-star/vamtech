"""Rede neural do VAMTECH, do zero: só numpy para as contas. Nada de PyTorch, TensorFlow ou modelo pronto.

frase -> pedaços de palavra -> vetor por palavra -> 2 camadas que olham as vizinhas -> resumo da frase -> comando
                                                                       \\-> rótulo de cada palavra (lugar, texto, nome)
"""
import re, unicodedata, numpy as np
H, D, C1, Z, TMAX, GMAX = 4096, 40, 96, 64, 24, 40
ROT = ["O", "LUGAR", "TEXTO", "NOME"]

def norm(s): return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not "\u0300" <= c <= "\u036f")
def cru(s):                                             # palavras da frase, ainda com os números de verdade
    s = norm(s).replace("×", "*").replace("÷", "/")
    s = re.sub(r"[^a-z0-9%+*/=.,:-]", " ", s)
    s = re.sub(r"(?<![0-9])[.,:]|[.,:](?![0-9])", " ", s)
    s = re.sub(r"(?<=[a-z])-(?=[a-z])", " ", s)
    return re.sub(r"([+*/=-])", r" \1 ", s).split()[:TMAX]
SOS = {"180", "188", "190", "192", "193"}                 # estes números têm nome próprio
def ficha(w): return w if w in SOS else re.sub(r"0{3,}", "00", re.sub(r"[0-9]", "0", w))   # 350 e 712 são "um número" para a rede

def fnv(s):
    h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    return h % (H - 1) + 1                              # 0 fica para "vazio"
_mem = {}
def pedacos(w):
    if w not in _mem:
        t = "<" + w + ">"; g = {fnv(t + "=")}
        for n in (2, 3, 4): g |= {fnv(t[i:i+n]) for i in range(len(t) - n + 1)}
        _mem[w] = np.array(sorted(g)[:GMAX])
    return _mem[w]

def lote(frases, rot=None):                             # listas de palavras -> matrizes
    T = max(1, max(len(f) for f in frases)); B = len(frases)
    G = np.zeros((B, T, GMAX), int); M = np.zeros((B, T), np.float32); R = np.zeros((B, T), int)
    for b, f in enumerate(frases):
        for t, w in enumerate(f): p = pedacos(w); G[b, t, :len(p)] = p; M[b, t] = 1
        if rot is not None: R[b, :len(f)] = rot[b]
    return G, M, R

class Rede:
    def __init__(s, nc, seed=0, dtype=np.float32):
        r = np.random.default_rng(seed); g = lambda a, b, k=2.0: (r.standard_normal((a, b)) * np.sqrt(k / a)).astype(dtype); z = lambda n: np.zeros(n, dtype)
        s.p = dict(E=(r.standard_normal((H, D)) * .3).astype(dtype), W1=g(3*D, C1), b1=z(C1), W2=g(3*C1, C1), b2=z(C1), W3=g(2*C1, Z), b3=z(Z), W4=g(Z, nc, 1.), b4=z(nc), W5=g(C1+Z, len(ROT), 1.), b5=z(len(ROT)))
        s.p["E"][0] = 0; s.m = {k: np.zeros_like(v) for k, v in s.p.items()}; s.v = {k: np.zeros_like(v) for k, v in s.p.items()}; s.t = 0
    @property
    def tamanho(s): return sum(v.size for v in s.p.values())
    @staticmethod
    def viz(x, k):                                      # junta cada palavra com a vizinha k antes e a k depois
        B, T, C = x.shape; a = np.zeros_like(x); d = np.zeros_like(x)
        if T > k: a[:, k:] = x[:, :-k]; d[:, :-k] = x[:, k:]
        return np.concatenate([a, x, d], 2)
    @staticmethod
    def desviz(g, k):                                   # o caminho de volta de viz()
        C = g.shape[2] // 3; a, x, d = g[:, :, :C], g[:, :, C:2*C].copy(), g[:, :, 2*C:]
        if g.shape[1] > k: x[:, :-k] += a[:, k:]; x[:, k:] += d[:, :-k]
        return x
    def frente(s, G, M, solta=0., rng=None):
        p = s.p; c = s.c = dict(G=G, M=M); m = M[:, :, None]; vivo = (G > 0)
        if solta: vivo = vivo & (rng.random(G.shape) > solta)          # no treino, some com pedaços ao acaso: ensina a tolerar erro de audição
        c["vivo"] = vivo; c["n"] = 1 / np.sqrt(np.maximum(vivo.sum(2), 1))[:, :, None].astype(p["E"].dtype)
        x = (p["E"][G] * vivo[..., None]).sum(2) * c["n"]
        c["x1"] = s.viz(x, 1); a1 = c["x1"] @ p["W1"] + p["b1"]; c["h1"] = h1 = np.maximum(a1, 0) * m
        c["x2"] = s.viz(h1, 2); a2 = c["x2"] @ p["W2"] + p["b2"]; c["a2"] = np.maximum(a2, 0) * m; h2 = c["h2"] = c["a2"] + h1
        q = np.where(m > 0, h2, -1e9); c["i"] = q.argmax(1); mx = np.take_along_axis(h2, c["i"][:, None], 1)[:, 0]; c["L"] = np.maximum(M.sum(1), 1)[:, None]
        r = np.concatenate([mx, h2.sum(1) / c["L"]], 1); c["d"] = d = ((rng.random(r.shape) > .2) / .8).astype(r.dtype) if solta else 1.
        c["r"] = r * d; c["z"] = z = np.maximum(c["r"] @ p["W3"] + p["b3"], 0)
        y = z @ p["W4"] + p["b4"]; c["ht"] = np.concatenate([h2, np.repeat(z[:, None], h2.shape[1], 1)], 2)
        return y, c["ht"] @ p["W5"] + p["b5"]
    @staticmethod
    def prob(y): e = np.exp(y - y.max(-1, keepdims=True)); return e / e.sum(-1, keepdims=True)
    def volta(s, y, u, alvo, R, liso=.05, peso=None):   # erro e derivadas de cada conexão, na mão
        p, c = s.p, s.c; B, nc = y.shape; P = s.prob(y); Q = np.full_like(P, liso / nc); Q[np.arange(B), alvo] += 1 - liso; w = np.ones(B, y.dtype) if peso is None else peso.astype(y.dtype)
        dy = (P - Q) * w[:, None] / B; M = c["M"]; PT = s.prob(u); QT = np.eye(len(ROT), dtype=u.dtype)[R]; nt = M.sum(); du = (PT - QT) * M[:, :, None] / nt
        erro = -(Q * np.log(P + 1e-12)).sum(1) @ w / B - (QT * np.log(PT + 1e-12)).sum(2).ravel() @ M.ravel() / nt
        g = {}; f = lambda a: a.reshape(-1, a.shape[-1]); h2 = c["h2"]; m = M[:, :, None]
        g["W5"] = f(c["ht"]).T @ f(du); g["b5"] = du.sum((0, 1)); dh = du @ p["W5"].T; gh = dh[:, :, :C1].copy(); gz = dh[:, :, C1:].sum(1)
        g["W4"] = c["z"].T @ dy; g["b4"] = dy.sum(0); gz = (gz + dy @ p["W4"].T) * (c["z"] > 0)
        g["W3"] = c["r"].T @ gz; g["b3"] = gz.sum(0); gr = gz @ p["W3"].T * c["d"]
        gh += (gr[:, C1:] / c["L"])[:, None] ; k = np.zeros_like(h2); np.put_along_axis(k, c["i"][:, None], gr[:, None, :C1], 1); gh = (gh + k) * m
        ga = gh * (c["a2"] > 0); g["W2"] = f(c["x2"]).T @ f(ga); g["b2"] = ga.sum((0, 1)); gh1 = (s.desviz(ga @ p["W2"].T, 2) + gh) * (c["h1"] > 0)
        g["W1"] = f(c["x1"]).T @ f(gh1); g["b1"] = gh1.sum((0, 1)); gx = s.desviz(gh1 @ p["W1"].T, 1) * c["n"] * m
        b, t, q = np.nonzero(c["vivo"]); ids = c["G"][b, t, q]; v = gx[b, t]; E = np.zeros_like(p["E"])
        for j in range(D): E[:, j] = np.bincount(ids, v[:, j], H)
        g["E"] = E; return erro, g
    def passo(s, g, lr, wd=1e-4):                       # Adam
        s.t += 1
        for k in g:
            s.m[k] += .1 * (g[k] - s.m[k]); s.v[k] += .001 * (g[k]**2 - s.v[k])
            s.p[k] -= lr * ((s.m[k] / (1 - .9**s.t)) / (np.sqrt(s.v[k] / (1 - .999**s.t)) + 1e-8) + wd * s.p[k])
    def ler(s, frases, n=256):
        Y, U = [], []
        for i in range(0, len(frases), n):
            G, M, _ = lote([[ficha(w) for w in f] or ["?"] for f in frases[i:i+n]]); y, u = s.frente(G, M); Y.append(s.prob(y)); U += list(u.argmax(2))
        return np.concatenate(Y), U

if __name__ == "__main__":                              # confere cada derivada contra a conta "empurra um pouquinho e mede"
    r = np.random.default_rng(1); N = Rede(5, 3, np.float64); G, M, R = lote([["me", "leva", "pra", "padaria"], ["socorro"], ["anota", "que", "acabou"]], [[0, 0, 0, 1], [0], [0, 0, 2]]); M = M.astype(float); alvo = np.array([1, 4, 2])
    y, u = N.frente(G, M); _, g = N.volta(y, u, alvo, R); pior = 0
    for k, v in N.p.items():
        onde = np.argwhere(np.abs(g[k]) > 1e-7); assert len(onde), k
        for ix in onde[r.choice(len(onde), min(25, len(onde)), False)]:
            ix = tuple(ix); o = v[ix]; e = 1e-6; v[ix] = o + e; a = N.volta(*N.frente(G, M), alvo, R)[0]; v[ix] = o - e; b = N.volta(*N.frente(G, M), alvo, R)[0]; v[ix] = o
            pior = max(pior, abs((a - b) / 2 / e - g[k][ix]) / (abs(g[k][ix]) + 1e-6))
    print("conexões:", N.tamanho, "| pior diferença nas derivadas: %.2e" % pior); assert pior < 1e-3
