"""O ouvido da VAMIA: som -> letras. Rede de convoluções treinada do zero (pesos começam ao acaso), com CTC.
16 kHz -> 64 faixas de frequência a cada 10 ms -> 1 quadro a cada 30 ms -> blocos -> 26 letras + espaço + vazio."""
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
LET = "_ abcdefghijklmnopqrstuvwxyz"; IX = {c: i for i, c in enumerate(LET)}      # _ é o vazio do CTC
NMEL, NF, WIN, HOP, SUB = 64, 512, 400, 160, 3
def filtros():
    m = lambda f: 2595 * np.log10(1 + f / 700); p = np.linspace(m(60), m(7600), NMEL + 2); hz = 700 * (10 ** (p / 2595) - 1); b = np.arange(NF // 2 + 1) * 16000 / NF
    return np.maximum(0, np.minimum((b[None] - hz[:-2, None]) / (hz[1:-1] - hz[:-2])[:, None], (hz[2:, None] - b[None]) / (hz[2:] - hz[1:-1])[:, None])).astype(np.float32)
FB = torch.tensor(filtros()); JAN = torch.hann_window(WIN, periodic=True)
def mel(x):                                              # x: [amostras] em -1..1 com pico perto de 0,6
    q = x.unfold(0, WIN, HOP) * JAN; e = torch.fft.rfft(q, NF).abs() ** 2; y = torch.log(e @ FB.T + 1e-4)
    return (y - y.mean(0)) / 2.5
class Bloco(nn.Module):
    def __init__(s, d, k, m=2):
        super().__init__(); s.k = k; s.dw = nn.Conv1d(d, d, k, padding=k // 2, groups=d); s.n = nn.LayerNorm(d); s.a = nn.Linear(d, m * d); s.b = nn.Linear(m * d, d); s.s1 = nn.Linear(d, d // 8); s.s2 = nn.Linear(d // 8, d)
        nn.init.zeros_(s.b.weight); nn.init.zeros_(s.b.bias); nn.init.zeros_(s.s2.weight); nn.init.constant_(s.s2.bias, 2.)
    def forward(s, x, M, drop=0.):
        y = s.dw((x * M).transpose(1, 2)).transpose(1, 2); y = F.relu(s.a(s.n(y)))
        if drop and s.training: y = y * (torch.rand(y.shape[0], 1, y.shape[2]) > drop).to(y.dtype)          # desliga canais inteiros: mais barato que ponto a ponto
        y = s.b(y); g = (y * M).sum(1, keepdim=True) / M.sum(1, keepdim=True); return x + y * torch.sigmoid(s.s2(F.relu(s.s1(g))))
KS = [9, 9, 11, 11, 13, 13, 15, 15, 17, 17, 21, 21]
class Ouvido(nn.Module):
    def __init__(s, d=256, ks=KS):
        super().__init__(); s.d = d; s.ent = nn.Conv1d(NMEL, d, 5, stride=SUB, padding=2); s.bl = nn.ModuleList(Bloco(d, k) for k in ks); s.n = nn.LayerNorm(d); s.sai = nn.Linear(d, len(LET)); s.meio = nn.Linear(d, len(LET))
    def forward(s, x, L, drop=0.):                       # x: [lote, tempo, 64], L: tamanhos
        T = (L + SUB - 1) // SUB; h = F.relu(s.ent(x.transpose(1, 2))).transpose(1, 2); h = h[:, :-(-x.shape[1] // SUB)]; M = (torch.arange(h.shape[1])[None] < T[:, None])[..., None].to(h.dtype); meio = None
        for i, b in enumerate(s.bl):
            h = b(h, M, drop)
            if i == len(s.bl) // 2 and s.training: meio = s.meio(h)
        return s.sai(s.n(h)), T, meio
def guloso(y):                                           # letras mais prováveis, sem dicionário
    o = []; a = 0
    for i in y.argmax(-1).tolist():
        if i != a and i: o.append(LET[i])
        a = i
    return " ".join("".join(o).split())
def dist(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]
