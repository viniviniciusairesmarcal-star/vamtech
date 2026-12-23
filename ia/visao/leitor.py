"""O leitor da VAMIA: imagem de uma linha -> letras. Convoluções treinadas do zero (pesos começam ao acaso), com CTC.
28 de altura -> 3 convoluções -> 1 quadro a cada 2 colunas -> blocos no sentido da leitura -> letras."""
import torch, torch.nn as nn, torch.nn.functional as F
LET = "\0 abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇñÑ.,;:!?'\"()[]{}/\\-+*=%$#@&_<>|^~°ª€•×÷§©"; IX = {c: i for i, c in enumerate(LET)}
KS = [5, 7, 7, 9, 9, 11, 13]
class Bloco(nn.Module):
    def __init__(s, d, k, m=2):
        super().__init__(); s.dw = nn.Conv1d(d, d, k, padding=k // 2, groups=d); s.n = nn.LayerNorm(d); s.a = nn.Linear(d, m * d); s.b = nn.Linear(m * d, d); nn.init.zeros_(s.b.weight); nn.init.zeros_(s.b.bias)
    def forward(s, x, M, drop=0.):
        y = s.dw((x * M).transpose(1, 2)).transpose(1, 2); y = F.relu(s.a(s.n(y)))
        if drop and s.training: y = y * (torch.rand(y.shape[0], 1, y.shape[2]) > drop).to(y.dtype)
        return x + s.b(y)
class Leitor(nn.Module):
    def __init__(s, d=192, c=(16, 32, 64), ks=KS):
        super().__init__(); s.d = d; e = (1,) + tuple(c); s.co = nn.ModuleList(nn.Conv2d(e[i], e[i + 1], 3, stride=(2, 2 if i == 0 else 1), padding=1) for i in range(3)); s.bn = nn.ModuleList(nn.BatchNorm2d(q) for q in c)
        s.ent = nn.Linear(4 * c[-1], d); s.bl = nn.ModuleList(Bloco(d, k) for k in ks); s.n = nn.LayerNorm(d); s.sai = nn.Linear(d, len(LET)); s.meio = nn.Linear(d, len(LET))
    def forward(s, x, W, drop=0.):                       # x: [lote, 1, 28, largura]
        T = (W + 1) // 2; h = x
        for c, b in zip(s.co, s.bn): h = F.relu(b(c(h)))
        h = F.relu(s.ent(h.permute(0, 3, 2, 1).flatten(2))); M = (torch.arange(h.shape[1])[None] < T[:, None])[..., None].to(h.dtype); meio = None
        for i, b in enumerate(s.bl):
            h = b(h, M, drop)
            if i == len(s.bl) // 2 and s.training: meio = s.meio(h)
        return s.sai(s.n(h)), T, meio
def guloso(y):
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
