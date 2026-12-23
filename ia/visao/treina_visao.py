"""Treina o leitor. python treina_visao.py saida.pt minutos prova.npz treino1.npz [treino2.npz ...] [--de anterior.pt] [--taxa 3e-3]"""
import argparse, os, time, math, copy, random, numpy as np, torch, torch.nn.functional as F
from leitor import *
class Linhas:
    def __init__(s, arqs):
        X, W, T = [], [], []
        for a in arqs: d = np.load(a); X.append(d["x"]); W.append(d["w"]); T += d["t"].tolist()
        s.X = np.concatenate(X); s.W = np.concatenate(W); s.O = np.concatenate([[0], np.cumsum(s.W, dtype=np.int64)]); s.T = T
    def lote(s, ix, r=None):
        L = [s.X[s.O[i]:s.O[i + 1]].astype(np.float32) / 170 - .25 for i in ix]
        if r is not None: L = [varia(a, r) for a in L]
        w = max(len(a) for a in L); w = -(-w // 48) * 48; B = np.zeros((len(L), 1, 28, w), np.float32)
        for j, a in enumerate(L): B[j, 0, :, :len(a)] = a.T
        t = [s.T[i] for i in ix]; return torch.from_numpy(B), torch.tensor([len(a) for a in L]), torch.tensor([IX[c] for x in t for c in x]), torch.tensor([len(x) for x in t])
def varia(a, r):                                         # variações baratas em cima das linhas prontas: contraste, chuvisco, deslocamento, faixas apagadas
    if r.random() < .5: a = np.roll(a, r.choice([-1, 1]), 1)
    if r.random() < .5: a = a * r.uniform(.75, 1.15) + r.uniform(-.06, .08)
    if r.random() < .3: a = np.sign(a) * np.abs(a) ** r.uniform(.7, 1.5)
    if r.random() < .3: a = a + np.random.standard_normal(a.shape).astype(np.float32) * r.uniform(.02, .12)
    if r.random() < .15: a = a.copy(); i = r.randrange(28); a[:, i:i + r.randint(1, 2)] = r.uniform(0, .3)
    return a
def le(net, S, n=None):
    net.eval(); o = []; ix = sorted(range(len(S.T) if n is None else n), key=lambda i: S.W[i])
    with torch.no_grad(), torch.autocast("cpu", torch.bfloat16):
        for k in range(0, len(ix), 32): B, W, _, _ = S.lote(ix[k:k + 32]); y, T, _ = net(B, W); o += [(i, guloso(y[j, :T[j]])) for j, i in enumerate(ix[k:k + 32])]
    return dict(o)
def prova(net, S, n=None): P = le(net, S, n); return f"letras erradas {sum(dist(p, S.T[i]) for i, p in P.items()) / sum(len(S.T[i]) for i in P):.2%}, linhas perfeitas {np.mean([p == S.T[i] for i, p in P.items()]):.1%}"
if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("saida"); p.add_argument("minutos", type=float); p.add_argument("prova"); p.add_argument("treino", nargs="+"); p.add_argument("--de"); p.add_argument("--taxa", type=float, default=3e-3); p.add_argument("--lote", type=int, default=9000); p.add_argument("--drop", type=float, default=.03); a = p.parse_args(); torch.manual_seed(0); np.random.seed(0); torch.set_num_threads(1); r = random.Random(time.time())
    net = Leitor(); de = torch.load(a.de) if a.de else None
    if de: net.load_state_dict(de)
    ema = copy.deepcopy(net); opt = torch.optim.AdamW(net.parameters(), a.taxa, betas=(.9, .98), weight_decay=1e-2, fused=True); S, V = Linhas(a.treino), Linhas([a.prova]); print(f"{sum(q.numel() for q in net.parameters()):,} conexões, {len(S.T)} linhas", flush=True)
    t0 = time.time(); ult = t0; fim = a.minutos * 60; n = 0; med = None; vistas = 0; fila = []
    while time.time() - t0 < fim:
        if not fila:                                     # linhas de larguras parecidas no mesmo lote
            q = list(range(len(S.T))); r.shuffle(q)
            for k in range(0, len(q), 4000):
                b = sorted(q[k:k + 4000], key=lambda i: S.W[i]); i = 0
                while i < len(b):
                    m = 1
                    while i + m < len(b) and (m + 1) * S.W[b[i + m]] <= a.lote and m < 64: m += 1
                    fila.append(b[i:i + m]); i += m
            r.shuffle(fila)
        X, W, Y, U = S.lote(ix := fila.pop(), r); f = (time.time() - t0) / fim
        for g in opt.param_groups: g["lr"] = a.taxa * min(1, (n + 1) / (200 if de else 500)) * (.01 + .99 * .5 * (1 + math.cos(math.pi * min(1, f))))
        net.train()
        with torch.autocast("cpu", torch.bfloat16): y, T, m = net(X, W, a.drop)
        c = lambda z: F.ctc_loss(z.float().log_softmax(-1).transpose(0, 1), Y, T, U, zero_infinity=True); l = c(y); e = l + .3 * c(m); opt.zero_grad(); e.backward(); torch.nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step(); n += 1; vistas += len(ix); med = l.item() if med is None else med * .98 + .02 * l.item()
        with torch.no_grad(): torch._foreach_lerp_(list(ema.parameters()), list(net.parameters()), 1 - min(.999, n / (n + 20))); torch._foreach_copy_(list(ema.buffers()), list(net.buffers()))
        if time.time() - ult > 180: ult = time.time(); torch.save(ema.state_dict(), a.saida); print(f"{(ult - t0) / 60:5.1f} min passo {n} erro {med:.3f} {vistas} linhas | {prova(ema, V, 300)}", flush=True)
    torch.save(ema.state_dict(), a.saida); print(f"fim: passo {n} erro {med:.3f} {vistas} linhas | {prova(ema, V)}", flush=True)
