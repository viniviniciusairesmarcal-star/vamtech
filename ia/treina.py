"""python treina.py  -> lê o cofre, treina, faz a prova e grava app/cerebro-dados.js. Leva uns minutos."""
import sys, time, json, base64, os, numpy as np
from multiprocessing import Pool
from rede import *; from rede import Rede
from dados import Gera, COFRE
AQUI = os.path.dirname(os.path.abspath(__file__)); EMERG = ["samu", "policia", "bombeiros", "socorro", "apoio"]
def prova(p=AQUI + "/prova.tsv"): return [l.rstrip("\n").split("\t")[:2] for l in open(p, encoding="utf8") if "\t" in l]
def provas(): return [x for f in ("prova.tsv", "prova2.tsv", "prova3.tsv", "prova4.tsv") if os.path.exists(f"{AQUI}/{f}") for x in prova(f"{AQUI}/{f}")]
def monta(a):
    seed, n = a; g = Gera(seed, [f for _, f in provas()]); k = [None] * 15 + ["nada"] * 5
    return [g.um(k[i % 20] or None) for i in range(n)]

def treina(passos=9000, N=400000, seed=0, B=128, lr=2.5e-3):
    t0 = time.time(); nomes = Gera(0).nomes
    with Pool(4) as p: X = sum(p.map(monta, [(seed * 100 + i + 1, N // 16) for i in range(16)]), [])
    voc = {}; W = np.zeros((len(X), TMAX), np.int32); R = np.zeros((len(X), TMAX), np.int8); Y = np.array([nomes.index(k) for k, _, _ in X]); Lg = np.array([len(w) for _, w, _ in X])
    for i, (_, w, t) in enumerate(X): W[i, :len(w)] = [voc.setdefault(ficha(x), len(voc) + 1) for x in w]; R[i, :len(t)] = t
    G = np.zeros((len(voc) + 1, GMAX), np.int32)
    for w, i in voc.items(): q = pedacos(w); G[i, :len(q)] = q
    print(f"{len(X)} frases, {len(set(tuple(w) for _, w, _ in X))} diferentes, {len(voc)} palavras, {time.time()-t0:.0f} s", flush=True)
    r = np.random.default_rng(seed); net = Rede(len(nomes), seed); ps = np.array([1.6 if k in EMERG else 1. for k in nomes], np.float32); med = 0
    for i in range(passos):
        b = r.integers(0, len(X), B); T = Lg[b].max(); w = W[b, :T]; M = (w > 0).astype(np.float32)
        y, u = net.frente(G[w], M, .15, r); e, g = net.volta(y, u, Y[b], R[b, :T].astype(int), peso=ps[Y[b]]); a = i / passos
        net.passo(g, lr * min(1, i / 200) * (.5 + .5 * np.cos(np.pi * a)) + 1e-5); med = e if i == 0 else .99 * med + .01 * e
        if i % 1500 == 0 or i == passos - 1: print(f"passo {i} erro {med:.3f} {time.time()-t0:.0f} s", flush=True)
    return net, nomes

def nota(net, nomes, P, v=True):
    Q, U = net.ler([cru(f) for _, f in P]); c = Q.argmax(1); ok = np.array([nomes[j] == k for (k, _), j in zip(P, c)]); em = [nomes.index(k) for k in EMERG]
    e = np.array([k in EMERG for k, _ in P]); pe = Q[:, em].sum(1)
    if v:
        for (k, f), j, o, q, x in zip(P, c, ok, Q, pe):
            if not o: print(f"   {k:13s} -> {nomes[j]:13s} {q[j]:.2f} (certo {q[nomes.index(k)]:.2f}) {f}")
    print(f"comando certo {ok.mean():.1%} de {len(P)} | emergência percebida {(pe[e] > .5).mean():.1%} de {e.sum()} | alarme falso {(pe[~e] > .5).sum()} de {(~e).sum()}")
    return ok.mean()
def salva(net, nomes, p): np.savez_compressed(p, nomes=nomes, **net.p)
def abre(p): z = np.load(p); n = Rede(len(z["nomes"])); n.p = {k: z[k] for k in n.p}; return n, [str(x) for x in z["nomes"]]
class Junta:                                            # duas redes treinadas separadas votam: erram em lugares diferentes
    def __init__(s, redes): s.redes = redes
    def ler(s, F):
        r = [n.ler(F) for n in s.redes]; return sum(q for q, _ in r) / len(r), r[0][1]
def abre_junta(ps): n = [abre(p) for p in ps]; return Junta([x for x, _ in n]), n[0][1]
if __name__ == "__main__":
    s = int(sys.argv[1]) if len(sys.argv) > 1 else 0; net, nomes = treina(int(os.environ.get("PASSOS", 9000)), seed=s); salva(net, nomes, sys.argv[2] if len(sys.argv) > 2 else f"{AQUI}/pesos{s}.npz")
