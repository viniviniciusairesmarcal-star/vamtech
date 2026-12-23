"""Treina o ouvido. python treina_voz.py saida.pt minutos [--de anterior.pt] [--mistura frase=.4,palavra=.6] [--taxa 2e-3]"""
import argparse, os, time, math, random, copy, numpy as np, torch, torch.nn.functional as F
from ouvido import *; from sons import Sons
class Lotes(torch.utils.data.IterableDataset):
    def __init__(s, sem, mist, seg, extra): s.a = (sem, mist, seg, extra)
    def __iter__(s):
        w = torch.utils.data.get_worker_info(); sem, mist, seg, extra = s.a; torch.set_num_threads(1); S = Sons(sem * 100 + w.id, extra); saco = []
        if "comando" in mist: S.abre_banco(open(os.environ["VOZ"] + "/pronto/comandos.txt").read().split("\n"))
        while True:
            while len(saco) < 160:
                x, t = S.um(mist)
                if len(x) > 16000 * 24: continue
                y = mel(torch.from_numpy(S.suja(x)))
                if len(y) // SUB > len(t) + sum(a == b for a, b in zip(t, t[1:])): saco.append((mascara(y, S.r), t))
            saco.sort(key=lambda z: len(z[0])); i = S.r.randrange(len(saco)); L = []; 
            while i < len(saco) and (len(L) + 1) * len(saco[i][0]) < seg * 100: L.append(saco.pop(i))
            if len(L) < 3: saco = L + saco; random.shuffle(saco); saco = saco[:150]; continue
            n = torch.tensor([len(a) for a, _ in L]); X = torch.zeros(len(L), -(-int(n.max()) // 192) * 192, NMEL)          # poucos tamanhos diferentes: o processador reaproveita o preparo
            for j, (a, _) in enumerate(L): X[j, :len(a)] = a
            yield X, n, torch.tensor([IX[c] for _, t in L for c in t]), torch.tensor([len(t) for _, t in L])
def mascara(y, r):
    y = y.clone()
    for _ in range(2): n = r.randint(0, 9); a = r.randint(0, NMEL - n); y[:, a:a + n] = 0
    for _ in range(1 + len(y) // 300): n = r.randint(0, min(20, len(y) // 12)); a = r.randint(0, len(y) - n); y[a:a + n] = 0
    return y
def ouve(net, xs):
    net.eval(); o = []
    with torch.no_grad(), torch.autocast("cpu", torch.bfloat16):
        for x in xs: y = mel(torch.from_numpy(x)); o.append(net(y[None], torch.tensor([len(y)]))[0][0].float())
    return o
def erro(P):                                             # taxa de erro de letra e de palavra
    a = sum(dist(p, t) for p, t in P) / sum(len(t) for _, t in P); b = sum(dist(p.split(), t.split()) for p, t in P) / sum(len(t.split()) for _, t in P); return f"letras erradas {a:6.1%}, palavras erradas {b:6.1%}"
def prova(net, S, n=60):
    r = random.Random(1); D = r.sample(S.dev, n); W = [r.sample(S.palfora, 3) for _ in range(n)]; r1 = erro([(guloso(y), i[2]) for y, i in zip(ouve(net, [S.x(i) for i in D]), D)]); r2 = erro([(guloso(y), " ".join(i[2] for i in w)) for y, w in zip(ouve(net, [S.cola([S.x(i) for i in w]) for w in W]), W)]); return f"frases: {r1} | palavras de gente nova: {r2}"
if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("saida"); p.add_argument("minutos", type=float); p.add_argument("--de"); p.add_argument("--mistura", default="frase=.4,palavra=.6"); p.add_argument("--taxa", type=float, default=2e-3); p.add_argument("--lote", type=float, default=200); p.add_argument("--extra", default=""); p.add_argument("--drop", type=float, default=.05); p.add_argument("--sem", type=int, default=0); p.add_argument("--d", type=int, default=256); a = p.parse_args(); torch.manual_seed(a.sem); torch.set_num_threads(int(os.environ.get('NUCLEOS', 4)))
    net = Ouvido(a.d); de = torch.load(a.de) if a.de else None
    if de: net.load_state_dict(de)
    print(f"{sum(q.numel() for q in net.parameters()):,} conexões", flush=True); ema = copy.deepcopy(net); opt = torch.optim.AdamW(net.parameters(), a.taxa, betas=(.9, .98), weight_decay=1e-2, fused=True); mist = {k: float(v) for k, v in (z.split("=") for z in a.mistura.split(","))}
    D = torch.utils.data.DataLoader(Lotes(int(time.time()) % 10**6, mist, a.lote, [e for e in a.extra.split(",") if e]), batch_size=None, num_workers=1, prefetch_factor=8); S = Sons(1); t0 = time.time(); fim = a.minutos * 60; med = 0; seg = 0; ult = time.time() - 1e9; esp = 0; gasto = 0; te = time.time()
    for n, (X, L, Y, U) in enumerate(D):
        esp += time.time() - te; f = (time.time() - t0) / fim
        if f >= 1: break
        for g in opt.param_groups: g["lr"] = a.taxa * min(1, (n + 1) / (300 if de else 800)) * (.02 + .98 * .5 * (1 + math.cos(math.pi * f)))
        net.train()
        with torch.autocast("cpu", torch.bfloat16): y, T, m = net(X, L, a.drop)
        c = lambda z: F.ctc_loss(z.float().log_softmax(-1).transpose(0, 1), Y, T, U, zero_infinity=True); l = c(y); e = l + .3 * c(m); opt.zero_grad(); e.backward(); torch.nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step(); med = med * .98 + .02 * l.item() if n else l.item(); seg += int(L.sum()) / 100
        with torch.no_grad():
            k = min(.999, (n + 1) / (n + 20))
            torch._foreach_lerp_(list(ema.parameters()), list(net.parameters()), 1 - k)
        if time.time() - ult > min(600, max(60, fim / 14)): ult = time.time(); torch.save(ema.state_dict(), a.saida); print(f"{(ult - t0) / 60:5.1f} min passo {n} erro {med:.3f} | {seg / (time.time() - t0 - gasto + 1e-3):.0f}x, espera {esp / (ult - t0):.0%} | {prova(ema, S)}", flush=True); gasto += time.time() - ult
        te = time.time()
    torch.save(ema.state_dict(), a.saida); print(f"fim: passo {n} erro {med:.3f}, {seg / 3600:.0f} h ouvidas | {prova(ema, S, 200)}", flush=True)
