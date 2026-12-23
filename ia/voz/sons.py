"""Monta os lotes de treino: frases inteiras, palavras soltas coladas em sequência, ruído, eco e velocidade."""
import json, os, random, numpy as np
from scipy.fft import rfft, irfft, next_fast_len
B = os.environ.get("VOZ", "/home/user/voz")
class Sons:
    def __init__(s, semente=0, extra=()):
        s.r = random.Random(semente); s.g = np.random.default_rng(semente); s.som = np.memmap(f"{B}/pronto/som.i16", np.int16, "r"); I = json.load(open(f"{B}/pronto/indice.json")); s.I = I
        ps = sorted({i[3] for i in I if i[4].startswith("mswc")}); random.Random(9).shuffle(ps); s.fora = set(ps[:40])            # 40 pessoas que o treino nunca ouve
        s.frases = [i for i in I if i[4] == "fleurs_train"]; s.dev = [i for i in I if i[4] == "fleurs_dev"]; s.pal = [i for i in I if i[4].startswith("mswc") and i[3] not in s.fora]; s.palfora = [i for i in I if i[4].startswith("mswc") and i[3] in s.fora]
        s.banco = None; s.pes, s.por = {}, {}
        for i in s.pal: s.pes.setdefault(i[3], []).append(i); s.por.setdefault(i[2], []).append(i)
        s.pp = list(s.pes); s.peso = [len(s.pes[p]) ** .6 for p in s.pp]; s.voc = list(s.por); s.pv = [len(s.por[w]) ** .5 for w in s.voc]
        N = 1 << 20; f = np.maximum(np.arange(N // 2 + 1), N / 16000 * 25); s.ruido = []                                          # banco de ruídos: do chiado ao ronco, 65 s cada
        for q in (0, 0, .4, .6, .8, 1.): z = irfft(rfft(s.g.standard_normal(N).astype(np.float32)) / (f ** q).astype(np.float32), N); s.ruido.append((z / z.std()).astype(np.float32))
        s.extra = []
        for e in extra:                                  # outras bases no mesmo formato
            m = np.memmap(f"{B}/pronto/{e}.i16", np.int16, "r"); I = json.load(open(f"{B}/pronto/{e}.json")); G = {}; [G.setdefault(i[3], []).append(i) for i in I]; s.extra.append((e, m, list(G.values()), [len(v) ** .5 for v in G.values()]))         # raiz: quem gravou demais não domina
    def x(s, i, m=None): return (s.som if m is None else m)[i[0]:i[0] + i[1]].astype(np.float32) / 32768
    def cola(s, L):                                      # junta palavras com emendas curtas, volumes e pausas diferentes
        o = []; f = 160
        for x in L:
            x = x * s.r.uniform(.6, 1); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); o.append(x)
            if s.r.random() < .4: o.append(np.zeros(int(s.r.expovariate(1 / 1500)), np.float32))
        return np.concatenate(o)
    def palavras(s):
        n = s.r.choice([1, 1, 2, 3, 4, 5, 6])
        if s.r.random() < .5: q = s.r.choices(s.pp, s.peso)[0]; P = s.r.choices(s.pes[q], k=n)
        else: P = [s.r.choice(s.por[w]) for w in s.r.choices(s.voc, s.pv, k=n)]
        return s.cola([s.x(i) for i in P]), " ".join(i[2] for i in P)
    def abre_banco(s, comandos=(), arq="banco"):         # palavras já cortadas no lugar certo (alinha.py)
        J = json.load(open(f"{B}/pronto/{arq}.json")); s.banco, s.fora_b, s.ped, s.cmd = J["banco"], J["fora"], J["pedacos"], list(comandos); s.fonte = {"som": s.som, **{e: m for e, m, _, _ in s.extra}}; s.bv = list(s.banco); s.bp = [len(s.banco[w]) ** .35 for w in s.bv]; s.sint = {}
        for e, m, G, w in s.extra:
            if e == "sint":
                for g in G:
                    for i in g: s.sint.setdefault(i[2], []).append(i)
        s.rara = {w: s.sint[w] for w in ("vamtech", "vamia") if w in s.sint}
    def corte(s, c): return s.x((c[1], c[2]), s.fonte[c[0]])
    def pega(s, w, quem, banco):                         # a mesma pessoa, se ela tiver dito esta palavra
        L = banco.get(w)
        if w in ("vamtech", "vamia"):
            if s.r.random() < .3 and w in s.rara: return s.x(s.r.choice(s.rara[w]), s.fonte["sint"])
            ps = [s.ped["vam"], s.ped["tec" if w == "vamtech" else "ia"]]; o = []
            for P in ps: E = [c for c in s.r.sample(P, min(len(P), 60)) if c[3] == quem]; o.append(s.corte(s.r.choice(E or P)))
            return s.liga(o, 0.)
        if not L: return None
        E = [c for c in L if c[3] == quem]; return s.corte(s.r.choice(E if E and s.r.random() < .85 else L))
    def liga(s, L, pausa=.12, f=240):                    # emenda com fusão de 15 ms e volume parecido
        o = None
        for x in L:
            x = x / (np.sqrt((x ** 2).mean()) + 1e-4) * .08 * s.r.uniform(.75, 1.3); k = min(f, len(x) // 3); r0 = np.linspace(0, 1, k, dtype=np.float32); x[:k] *= r0; x[-k:] *= r0[::-1]
            if o is None: o = x; continue
            if s.r.random() < pausa: o = np.concatenate([o, np.zeros(int(s.r.uniform(300, 5000)), np.float32), x])
            else: k = min(k, len(o)); o[-k:] += x[:k]; o = np.concatenate([o, x[k:]])
        return o
    def comando(s, t=None, banco=None):
        banco = banco or s.banco
        for _ in range(30):
            u = t or s.r.choice(s.cmd); q = u.split(); L0 = banco.get(max(q, key=len)) or banco.get(q[0]); quem = s.r.choice(L0)[3] if L0 else None; P = [s.pega(w, quem, banco) for w in q]
            if all(p is not None and len(p) > 400 for p in P):
                x = s.liga(P, s.r.choice([0, .05, .2])); return x, u
            if t: return None
        return s.soltas()
    def soltas(s):
        n = s.r.choice([1, 1, 2, 3, 4, 5, 6, 8]); W = s.r.choices(s.bv, s.bp, k=n); q = s.r.choice(s.banco[W[0]])[3]; return s.liga([s.pega(w, q, s.banco) for w in W]), " ".join(W)
    def um(s, mistura):
        k = s.r.choices(list(mistura), list(mistura.values()))[0]
        if k == "frase": i = s.r.choice(s.frases); return s.x(i), i[2]
        if k == "palavra": return s.palavras() if not s.banco or s.r.random() < .3 else s.soltas()
        if k == "comando": return s.comando()
        e, m, G, w = next(z for z in s.extra if z[0] == k); i = s.r.choice(s.r.choices(G, w)[0]); return s.x(i, m), i[2]
    def suja(s, x, forte=1.):
        r, g = s.r, s.g
        if r.random() < .7: v = r.uniform(.85, 1.18); x = np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x).astype(np.float32)
        x = np.concatenate([np.zeros(r.randint(0, 5000), np.float32), x, np.zeros(r.randint(0, 5000), np.float32)])
        if r.random() < .3 * forte:                      # eco de sala
            n = int(16000 * r.uniform(.08, .5)); h = g.standard_normal(n, np.float32) * np.exp(-np.arange(n, dtype=np.float32) * 6.9 / n) * r.uniform(.05, .35); h[0] = 1; N = next_fast_len(len(x) + n, real=True); x = irfft(rfft(x, N) * rfft(h, N), N)[:len(x)]
        if r.random() < .35 * forte:                     # microfone ruim
            N = next_fast_len(len(x), real=True); X = rfft(x, N); f = np.arange(len(X), dtype=np.float32) * 16000 / N; a, b = r.uniform(30, 350), r.uniform(3200, 8000); X *= (1 / np.sqrt(1 + (a / np.maximum(f, 1)) ** 4) / np.sqrt(1 + (f / b) ** 8) * np.exp(np.interp(f, np.linspace(0, 8000, 6), g.normal(0, .4, 6)))).astype(np.float32); x = irfft(X, N)[:len(x)]
        p = np.sqrt((x ** 2).mean()) + 1e-6
        if r.random() < .65 * forte:                     # ruído: chiado, ronco ou gente falando
            t = r.random(); n = len(x)
            if t < .7: z = r.choice(s.ruido); a = r.randint(0, len(z) - n); z = z[a:a + n]
            else:
                z = np.zeros(n, np.float32)
                for _ in range(r.randint(2, 5)): i = r.choice(s.frases); y = s.x(i); y = np.tile(y, n // len(y) + 1); a = r.randint(0, len(y) - n); z += y[a:a + n]
            x = x + z * p / (np.sqrt((z ** 2).mean()) + 1e-9) * 10 ** (-r.uniform(3 if t < .7 else 8, 30) / 20)
        if r.random() < .05: x = np.clip(x, -p * 3, p * 3)
        return (x / (np.abs(x).max() + 1e-6) * .61).astype(np.float32)
