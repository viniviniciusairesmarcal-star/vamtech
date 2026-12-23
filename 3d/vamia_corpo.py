"""Corpo da VAMIA, feito por código no Blender (bpy). python vamia_corpo.py saida.blend saida.glb
Frente = -Y, medidas em metros. A cabeça é uma malha só, com os anéis nascendo da boca: assim os lábios abrem de verdade.
As articulações são objetos separados e o app gira cada um; boca, sobrancelhas e cabelo usam formas (shape keys)."""
import bpy, sys, os
import numpy as np
from math import pi, sin, cos, sqrt, exp, hypot, radians
from mathutils import Vector, Matrix
AQUI = os.path.dirname(os.path.abspath(__file__)); SB, SG = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
G = lambda x, s: exp(-(x / s) ** 2)

# ---------- materiais ----------
def mat(nome, cor, rug=.5, met=0, luz=0, vc=False, verniz=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*cor, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = met
    if luz: b.inputs["Emission Color"].default_value = (*cor, 1); b.inputs["Emission Strength"].default_value = luz
    if verniz: b.inputs["Coat Weight"].default_value = verniz; b.inputs["Coat Roughness"].default_value = .12
    if vc: n = m.node_tree.nodes.new("ShaderNodeVertexColor"); n.layer_name = "Cor"; m.node_tree.links.new(n.outputs[0], b.inputs["Base Color"])
    return m
CIANO = (.012, .55, .82)
M = dict(pele=mat("pele", (.8, .62, .54), .5, vc=True), boca=mat("boca", (.5, .1, .1), .4, vc=True), olho=mat("olho", (1, 1, 1), .12, vc=True), iris=mat("iris", (.02, .5, .75), .2, vc=True), pupila=mat("pupila", (.002, .002, .003), .15), brilho=mat("brilho", (1, 1, 1), .2, luz=1.2), cilio=mat("cilio", (.006, .007, .01), .5),
         cabelo=mat("cabelo", (.01, .012, .018), .46, vc=True), traje=mat("traje", (.026, .029, .036), .55), painel=mat("painel", (.060, .066, .080), .42), junta=mat("junta", (.085, .092, .105), .3, .6), luz=mat("luz", CIANO, .3, luz=1.6), armacao=mat("armacao", (.008, .009, .011), .3), aro=mat("aro", CIANO, .35, luz=.6), lente=mat("lente", (.6, .9, 1), .05))
_l = M["lente"].node_tree.nodes["Principled BSDF"]; _l.inputs["Alpha"].default_value = .07; M["lente"].surface_render_method = "BLENDED"

# ---------- montagem ----------
def obj(nome, V, F, m, pai=None, em=(0, 0, 0), cor=None, liso=True):
    """V em coordenadas locais do objeto; em = posição do pivô em relação ao pai"""
    me = bpy.data.meshes.new(nome); me.from_pydata([tuple(map(float, v)) for v in V], [], F); me.update(); me.materials.append(M[m]); me.polygons.foreach_set("use_smooth", [liso] * len(F))
    if cor is not None: a = me.color_attributes.new("Cor", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.concatenate([np.array(cor, float), np.ones((len(V), 1))], 1).ravel()); me.color_attributes.active_color = a
    o = bpy.data.objects.new(nome, me); cena.collection.objects.link(o); o.parent = pai; o.location = em; return o
def no(nome, pai=None, em=(0, 0, 0)):
    o = bpy.data.objects.new(nome, None); o.empty_display_size = .03; cena.collection.objects.link(o); o.parent = pai; o.location = em; return o
def normais(o):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def aneis(R, fecha=(True, True), n=None):
    """lista de anéis (cada um N pontos) -> malha"""
    N = len(R[0]); V = [p for r in R for p in r]; F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(len(R) - 1) for j in range(N)]
    if fecha[0]: F.append(tuple(range(N))[::-1])
    if fecha[1]: F.append(tuple((len(R) - 1) * N + j for j in range(N)))
    return V, F
def loft(sec, n=28, e=2.0, sub=5):
    """seções (z, rx, ry, dy) suavizadas por Catmull-Rom -> malha; e = expoente (2 = elipse, 3 = mais quadrado)"""
    S = np.array([s if len(s) == 4 else (*s, 0) for s in sec], float); P = np.vstack([2 * S[0] - S[1], S, 2 * S[-1] - S[-2]]); L = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, sub, endpoint=False): a, b, c, d = P[i - 1:i + 3]; L.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    L.append(P[-2]); f = lambda c: np.sign(c) * abs(c) ** (2 / e)
    return aneis([[(max(.0005, l[1]) * f(cos(a)), l[3] + max(.0005, l[2]) * f(sin(a)), l[0]) for a in np.linspace(0, 2 * pi, n, endpoint=False)] for l in L])
def esfera(r, n=20, k=12, esc=(1, 1, 1)):
    return aneis([[(r * esc[0] * sin(p) * cos(a), r * esc[1] * sin(p) * sin(a), r * esc[2] * cos(p)) for a in np.linspace(0, 2 * pi, n, endpoint=False)] for p in np.linspace(.02, pi - .02, k)])
def tubo(P, R, n=8, chato=1.0, cima=None):
    """tubo ao longo de P com raio R(i); chato < 1 achata na direção 'cima' (vetor por ponto)"""
    P = np.array(P, float); A = []
    for i in range(len(P)):
        t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; t /= np.linalg.norm(t) + 1e-12; u = np.array(cima[i] if cima is not None else (0, 0, 1.0) if abs(t[2]) < .9 else (0, 1.0, 0), float); u -= t * (u @ t); u /= np.linalg.norm(u) + 1e-12; w = np.cross(t, u)
        A.append([P[i] + R[i] * (w * cos(a) + u * chato * sin(a)) for a in np.linspace(0, 2 * pi, n, endpoint=False)])
    return aneis(A)
def anel(rx, ry, r, z=0, dy=0, n=32, k=8): V, F = [], []; V = [((rx + r * cos(b)) * cos(a), dy + (ry + r * cos(b)) * sin(a), z + r * sin(b)) for a in np.linspace(0, 2 * pi, n, endpoint=False) for b in np.linspace(0, 2 * pi, k, endpoint=False)]; return V, [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)]
def soma(*L):
    V, F = [], []
    for v, f in L: k = len(V); V += list(v); F += [tuple(i + k for i in q) for q in f]
    return V, F
move = lambda VF, d: ([tuple(np.add(v, d)) for v in VF[0]], VF[1])
def forma(o, nome, fn):
    if not o.data.shape_keys: o.shape_key_add(name="base", from_mix=False)
    k = o.shape_key_add(name=nome, from_mix=False); k.data.foreach_set("co", np.array([fn(i) for i in range(len(o.data.vertices))], float).ravel()); k.value = 0

# ---------- cabeça ----------
RX, RY, RZ = .127, .142, .164; MD = np.array([0, -.90, -.50]); MD /= np.linalg.norm(MD); UP = np.array([0, 0, 1.0]); UP -= MD * (UP @ MD); UP /= np.linalg.norm(UP); LD = np.array([1.0, 0, 0]); EX, EZ = .055, .012
def pele(d):
    """direção -> ponto na superfície da cabeça"""
    x, y, z = d; k = 1 / sqrt((x / RX) ** 2 + (y / RY) ** 2 + (z / RZ) ** 2); p = np.array(d) * k; f = ss(.03, -.06, p[1]); b = ss(.02, -.16, p[2])
    p[0] *= 1 - .235 * b ** 1.5 + .035 * G(p[2] + .055, .05); p[1] *= 1 - .10 * f * ss(-.1, .1, p[2]) + .04 * ss(0, .1, p[1])
    if p[1] < 0: p[1] *= 1 - .10 * f * G(p[0], .09) * (1 - b)                       # rosto um pouco achatado
    p[1] -= f * (.0155 * G(p[0], .0150) * G(p[2] + .030, .0190) + .008 * G(p[0], .012) * G(p[2] + .004, .030) + .007 * G(p[0], .036) * G(p[2] + .142, .026))      # nariz e queixo
    for s in (-1, 1): e = G(p[0] - s * EX, .033) * G(p[2] - EZ, (.030 if p[2] > EZ else .024)); p[1] += f * (.013 * e if p[2] > EZ else .013 * e - .0085 * G(p[0] - s * EX, .034) * G(p[2] - EZ + .030, .016)); c = G(p[0] - s * .066, .032) * G(p[2] + .05, .028); p[1] -= f * .005 * c; p[0] += s * f * .003 * c
    return p
W0 = .185                                                                        # meia largura da boca, em ângulo
def boca_uv(s, th):
    u = cos(th) * (s + W0 * exp(-s / .30)); v = sin(th) * s; q = min(1.2, abs(u) / W0)
    if s < .5: k = exp(-(s / .2) ** 2); v *= 1 + k * ((-.16 - .16 * G(u, .022)) if v > 0 else .10); v += k * (.030 * q * q - .012)      # arco do lábio de cima; cantos levemente para cima
    return u, v
def ponto(s, th):
    u, v = boca_uv(s, th); r = hypot(u, v); d = MD if r < 1e-9 else MD * cos(r) + (LD * u + UP * v) / r * sin(r); return pele(d)
SL = .060; SA = [0, .006, .014, .024, .034, .044, .053, SL, .068, .080, .097, .118, .143, .172, .205, .24, .28, .325, .375, .43, .49, .555, .625, .70, .78, .87, .97, 1.08, 1.2, 1.34, 1.5, 1.68, 1.88, 2.1, 2.35, 2.62, 2.9, 3.1]; NT = 88; TH = [2 * pi * j / NT for j in range(NT)]
V, C, INFO = [], [], []; PELE, LAB, BLU = np.array([.83, .565, .465]), np.array([.60, .19, .18]), np.array([.86, .36, .30])
def labio(s, th): return .0062 * sin(pi * min(1, (s + .012) / (SL + .012))) ** .8 * (1 if sin(th) < 0 else .85) * (.25 + .75 * abs(sin(th)) ** .7) if s < SL else -.0016 * G(s - SL - .012, .012)
CENTRO = ponto(0, pi / 2)
for s in SA:
    for th in TH:
        p = ponto(s, th); p[1] -= labio(s, th); k = ss(SL + .006, SL - .008, s); c = PELE * (1 - k) + LAB * k
        if s <= .006: c = c * .6
        for z in (-1, 1): b = .55 * G(p[0] - z * .073, .026) * G(p[2] + .046, .017) * (p[1] < 0); c = c * (1 - b) + BLU * b
        V.append(p); C.append(c); INFO.append((s, th, 0))
N1 = len(V); NR = len(SA)
F = [(i * NT + j, (i + 1) * NT + j, (i + 1) * NT + (j + 1) % NT, i * NT + (j + 1) % NT) for i in range(NR - 1) for j in range(NT)]; F.append(tuple((NR - 1) * NT + j for j in range(NT)))
# interior da boca: anéis para dentro
for q, (dy, ab, la) in enumerate([(.005, .0015, 1.0), (.012, .010, 1.02), (.030, .017, 1.0), (.052, .016, .8), (.062, .005, .4)]):
    for j, th in enumerate(TH):
        p = V[j].copy(); p = np.array([p[0] * la, p[1] + dy + .012 * (abs(p[0]) / .03) ** 2 * 0, p[2] + sin(th) * ab]); V.append(p); C.append(np.array([.30, .06, .06]) * (1 - q * .22)); INFO.append((0, th, q + 1))
for q in range(5):
    a, b = (0 if q == 0 else N1 + (q - 1) * NT), N1 + q * NT; F += [(a + j, a + (j + 1) % NT, b + (j + 1) % NT, b + j) for j in range(NT)]
F.append(tuple(N1 + 4 * NT + j for j in range(NT))[::-1]); V = np.array(V); Q0 = np.array([0, .035, -.035])
rot = lambda p, a: Q0 + np.array([p[0] - Q0[0], (p[1] - Q0[1]) * cos(a) - (p[2] - Q0[2]) * sin(a), (p[1] - Q0[1]) * sin(a) + (p[2] - Q0[2]) * cos(a)])
def queixo(s, th):
    a = -sin(th); w = .26 + .74 * a ** .9 if a > 0 else .26 * (1 + a) ** 1.6; g = ss(-.62, .72, a); k = ss(.10, .45, s); return (w * (1 - k) + g * k) * (1 - ss(.55, 1.45, s))
AB = radians(15)
def f_aberta(i): s, th, q = INFO[i]; p = rot(V[i], AB * queixo(s, th)); p[0] *= 1 - .10 * exp(-(s / .2) ** 2); return p
def f_larga(i):                                                                  # "i", "e": cantos para fora, lábios finos
    s, th, q = INFO[i]; k = exp(-(s / .24) ** 2); p = V[i].copy(); x = p[0]; p[0] += .0105 * k * np.tanh(x / .014); p[1] += .005 * k * (abs(x) / .03) ** 2 * .6; p[2] += .0022 * k * ss(.008, .03, abs(x)); p[1] += .0015 * k; return p
def f_bico(i):                                                                   # "o", "u": cantos para dentro, lábios para a frente
    s, th, q = INFO[i]; k = exp(-(s / .20) ** 2); p = V[i].copy(); p[0] *= 1 - .50 * k; p[1] -= .012 * exp(-(s / .11) ** 2) * (1 if q < 2 else .5); p[2] += .0035 * sin(th) * exp(-(s / .09) ** 2) * (q < 3); return p
def f_aperta(i):                                                                 # "m", "b", "p"
    s, th, q = INFO[i]; p = V[i].copy(); k = exp(-(s / .05) ** 2); p[1] += .0050 * k; p[2] -= .0022 * sin(th) * exp(-((s - .04) / .03) ** 2); return p
def f_dente(i):                                                                  # "f", "v": lábio de baixo sob os dentes
    s, th, q = INFO[i]; p = V[i].copy(); b = max(0, -sin(th)) ** .6 * exp(-(s / .09) ** 2); p[1] += .0075 * b; p[2] += .0045 * b; a = max(0, sin(th)) ** .6 * exp(-(s / .09) ** 2); p[2] += .0055 * a; p[1] -= .001 * a; return p
def f_mostra(i):                                                                 # abre os dois lábios, dentes à mostra ("s", "t", riso)
    s, th, q = INFO[i]; p = V[i].copy(); k = exp(-(s / .10) ** 2) * abs(sin(th)) ** .7; p[2] += k * (.0055 if sin(th) > 0 else -.0065); return p
def bochecha(p, s):
    return sum(G(p[0] - z * .062, .030) * G(p[2] + .052, .026) for z in (-1, 1)) * (p[1] < 0)
def f_sorriso(i):
    s, th, q = INFO[i]; k = exp(-(s / .27) ** 2); p = V[i].copy(); x = p[0]; c = ss(.006, .032, abs(x)); p[0] += .0125 * k * np.tanh(x / .016); p[2] += .0118 * k * c - .0020 * k * (1 - c); p[1] += .0045 * k * c; b = bochecha(V[i], s) * (q == 0); p[1] -= .0065 * b; p[2] += .0050 * b; return p
def f_triste(i):
    s, th, q = INFO[i]; k = exp(-(s / .24) ** 2); p = V[i].copy(); x = p[0]; c = ss(.006, .032, abs(x)); p[2] += -.0125 * k * c + .0040 * k * (1 - c); p[0] -= .002 * k * np.tanh(x / .016); d = G(s - .19, .08) * max(0, -sin(th)) * (q == 0); p[1] -= .003 * d; return p
def f_torta(i):                                                                  # meio sorriso, só de um lado
    s, th, q = INFO[i]; k = exp(-(s / .26) ** 2); p = V[i].copy(); c = ss(-.002, .030, p[0]); p[0] += .010 * k * c; p[2] += .0135 * k * c; b = G(p[0] - .062, .03) * G(p[2] + .052, .026) * (p[1] < 0) * (q == 0); p[1] -= .006 * b; p[2] += .004 * b; return p
raiz = no("raiz"); PF = .88; quadril = no("quadril", raiz, (0, 0, .075 + .092 * PF + .667 * PF)); coluna = no("coluna", quadril, (0, 0, .07)); peito = no("peito", coluna, (0, 0, .11)); pescoco = no("pescoco", peito, (0, .012, .19)); cabeca = no("cabeca", pescoco, (0, -.004, .075)); CB = np.array([0, -.012, .115])      # centro da cabeça em relação ao pivô
rosto = obj("rosto", V, F, "pele", cabeca, CB, C); normais(rosto)
FORMAS = dict(aberta=f_aberta, larga=f_larga, bico=f_bico, aperta=f_aperta, dente=f_dente, mostra=f_mostra, sorriso=f_sorriso, triste=f_triste, torta=f_torta)
for k, f in FORMAS.items(): forma(rosto, k, f)
# dentes e língua
def arco(z0, z1, y0, r=.030, n=20, esp=.006):
    A = [(.86 * r * sin(a), y0 + r * .95 * (1 - cos(a))) for a in np.linspace(-1.35, 1.35, n)]; R = []
    for x, y in A: R.append([(x, y, z0), (x, y, z1), (x * .8, y + esp, z1), (x * .8, y + esp, z0)])
    return aneis(R)
cy, cz = CENTRO[1], CENTRO[2]; VD, FD = arco(cz + .0125, cz - .0012, cy + .0105, .041, 26); dc = obj("dentes_cima", VD, FD, "boca", cabeca, CB, [(.86, .84, .80)] * len(VD)); normais(dc)
VD, FD = arco(cz - .0035, cz - .0135, cy + .0125, .037, 26); db = obj("dentes_baixo", VD, FD, "boca", cabeca, CB, [(.80, .78, .74)] * len(VD)); normais(db); forma(db, "aberta", lambda i: rot(np.array(VD[i]), AB * .97))
VL, FL = esfera(1, 18, 10); VL = [(x * .017, cy + .034 + y * .021, cz - .012 + z * .0065 + .002 * (1 - y) * (z > 0)) for x, y, z in VL]; li = obj("lingua", VL, FL, "boca", cabeca, CB, [(.62, .20, .20)] * len(VL)); normais(li)
forma(li, "aberta", lambda i: rot(np.array(VL[i]), AB * .85)); forma(li, "lingua", lambda i: (VL[i][0], VL[i][1] - .006, VL[i][2] + .010 * ss(cy + .045, cy + .015, VL[i][1])))      # "l", "n", "t", "d"

# ---------- olhos, pálpebras, sobrancelhas ----------
RO = .0365; YO = -.0820
for lado, s in (("E", 1), ("D", -1)):                                              # E = esquerda dela (+x)
    ce = np.array([s * EX, YO, EZ]); ol = no("olho_" + lado, cabeca, CB + ce)
    AN = [0, .10, .20, .235, .33, .43, .50, .53, .56, .7, .9, 1.15, 1.4, 1.7, 2.1, 2.6, 3.1]; R, CO = [], []
    for a in AN[1:]:
        for t in np.linspace(0, 2 * pi, 28, endpoint=False): r = RO * (1 - .05 * ss(.5, .2, a) * 0); R.append((r * sin(a) * cos(t), -r * cos(a), r * sin(a) * sin(t))); CO.append((.80, .83, .86))
    FO = [(i * 28 + j, i * 28 + (j + 1) % 28, (i + 1) * 28 + (j + 1) % 28, (i + 1) * 28 + j) for i in range(len(AN) - 2) for j in range(28)] + [tuple(range(28))[::-1], tuple((len(AN) - 2) * 28 + j for j in range(28))]; normais(obj("globo_" + lado, R, FO, "olho", ol, (0, 0, 0), CO))
    AI = [(.0, .02), (.215, .021), (.24, .022), (.36, .022), (.485, .019), (.52, .0165), (.56, .010)]; RI, CI = [], []                      # íris: calota um pouco à frente, pupila preta, aro escuro
    for a, e in AI[1:]:
        for t in np.linspace(0, 2 * pi, 32, endpoint=False): r = RO * (1 + e); RI.append((r * sin(a) * cos(t), -r * cos(a), r * sin(a) * sin(t))); g = .55 + .45 * (1 - sin(t)) / 2 + .10 * (int(t / (2 * pi) * 32) % 2); CI.append((.002, .003, .004) if a < .23 else (.02 * g, .34 * g, .52 * g) if a < .30 else (.05 * g, .60 * g, .80 * g) if a < .45 else (.005, .06, .10))
    FI = [(i * 32 + j, i * 32 + (j + 1) % 32, (i + 1) * 32 + (j + 1) % 32, (i + 1) * 32 + j) for i in range(len(AI) - 2) for j in range(32)] + [tuple(range(32))[::-1]]; normais(obj("iris_" + lado, RI, FI, "iris", ol, (0, 0, 0), CI)); r = RO * 1.027; normais(obj("pupila_" + lado, [(0, -r, 0)] + [(r * sin(.235) * cos(t), -r * cos(.235), r * sin(.235) * sin(t)) for t in np.linspace(0, 2 * pi, 32, endpoint=False)], [(0, 1 + j, 1 + (j + 1) % 32) for j in range(32)], "pupila", ol))
    def ponta(ax, az, rr):
        c = np.array([sin(ax) * cos(az), -cos(ax) * cos(az), sin(az)]) * RO * 1.028; return move(esfera(rr, 12, 7, (1, .16, 1)), c)
    obj("reflexo_" + lado, *soma(ponta(-.20, .24, .0058), ponta(.17, -.20, .0028)), "brilho", cabeca, CB + ce)
    # pálpebras: meia casca que gira no eixo x. Ângulo 0 = borda na horizontal
    def casca(cima, ex=1.0):
        r = RO * (1.075 if cima else 1.035)
        R, k = [], 14
        for a in np.linspace(0, pi * .56, k):                                        # 0 = borda (na frente), sobe até atrás
            R.append([(r * ex * sin(b) * 1.0, -r * cos(b) * cos(a), (1 if cima else -1) * r * cos(b) * sin(a)) for b in np.linspace(-pi / 2 * .995, pi / 2 * .995, 26)])
        N = 26; Vv = [p for q in R for p in q]; Ff = [(i * N + j, i * N + j + 1, (i + 1) * N + j + 1, (i + 1) * N + j) for i in range(k - 1) for j in range(N - 1)]; b0 = len(Vv); Vv += [(x * .93, y * .93, z * .93) for x, y, z in R[0]]; Ff += [(j, b0 + j, b0 + j + 1, j + 1) for j in range(N - 1)]; return Vv, Ff
    for nome, cima in (("sup", 1), ("inf", 0)):
        l = no(f"palpebra_{nome}_{lado}", cabeca, CB + ce); Vv, Ff = casca(cima); o = obj(f"pele_{nome}_{lado}", Vv, Ff, "pele", l, (0, 0, 0), [PELE * (.93 if cima else .97)] * len(Vv)); normais(o)
        me = o.data; c = Vector(me.polygons[60].center); 
        if me.polygons[60].normal.dot(c) < 0: me.flip_normals()
        B = np.linspace(-1.36, 1.36, 22); rr = RO * (1.085 if cima else 1.04); P = [(rr * sin(b), -rr * cos(b), 0) for b in B]; esp = [(.0030 if cima else .0009) * (1 - .75 * abs(b / 1.36) ** 3) for b in B]; T = [tubo(P, esp, 8)]
        if cima:                                                                     # cílios: três pontas para fora
            for b, c1 in ((1.02, .013), (1.2, .012), (.84, .009)): q = np.array([rr * sin(b) * s, -rr * cos(b), 0]); d = np.array([s * .75, -.62, .42]); T.append(tubo([q + d * c1 * t + np.array([0, 0, .004 * t * t]) for t in np.linspace(0, 1, 5)], [.0019 * (1 - t) + .0002 for t in np.linspace(0, 1, 5)], 6))
        obj(f"cilio_{nome}_{lado}", *soma(*T), "cilio", l)
    # sobrancelha
    X = np.linspace(-1, 1, 14); base = []
    for x in X: ax = s * (EX + .002 + x * .031); az = EZ + .0735 + .0065 * (1 - (x - .25) ** 2) - .003 * (x > .4) * (x - .4) * 4; d = np.array([ax, -.13, az]); q = pele(d / np.linalg.norm(d)); base.append([ax, q[1] - .0025, az])
    Vs, Fs = tubo(base, [.0056 * (1 - .8 * ss(.1, 1, x)) * ss(-1.25, -.85, x) + .0006 for x in X], 8, .5, [(0, -1, 0)] * 14); so = obj("sobrancelha_" + lado, Vs, Fs, "cilio", cabeca, CB); normais(so); xi = [(v[0] * s - EX) / .031 for v in Vs]; Vs = np.array(Vs)
    forma(so, "sobe", lambda i: Vs[i] + (0, .003, .014)); forma(so, "brava", lambda i: Vs[i] + (-.004 * s, -.001, -.013 * ss(.7, -1, xi[i]) + .003 * ss(0, 1, xi[i]))); forma(so, "triste", lambda i: Vs[i] + (-.002 * s, .001, .012 * ss(.5, -1, xi[i]) - .006 * ss(-.2, 1, xi[i])))

# ---------- orelhas: módulo de som ----------
for s, l in ((1, "E"), (-1, "D")):
    c = CB + np.array([s * .1285, .012, -.012]); D = lambda VF: ([(s * z, y, x) for x, y, z in VF[0]], VF[1])
    for m, VF in (("painel", loft([(-.014, .026, .031), (.004, .031, .036), (.012, .027, .032), (.013, .018, .022)], 28, 2.4)), ("luz", anel(.0215, .0262, .0016, .0125))): normais(obj(f"orelha_{m}_{l}", *D(VF), m, cabeca, c))

# ---------- cabelo ----------
def sobre(az, el, f):                                                               # az: 0 = frente, + = lado +x; el: altura
    d = np.array([sin(az) * cos(el), -cos(az) * cos(el), sin(el)]); return pele(d) * f
VC, FC = [], []; na, ne = 72, 30
borda = lambda az: 1.02 - .36 * ss(.10, .95, abs(az)) if abs(az) < .95 else .66 - 1.35 * ss(.95, 1.45, abs(az))                                    # linha do cabelo (elevação) por azimute
for i in range(ne):
    for j in range(na): az = -pi + 2 * pi * j / na; e0 = borda(az); el = e0 + (pi / 2 - .01 - e0) * i / (ne - 1); VC.append(sobre(az, el, 1.035 + .03 * ss(0, .2, i / ne)))
FC = [(i * na + j, i * na + (j + 1) % na, (i + 1) * na + (j + 1) % na, (i + 1) * na + j) for i in range(ne - 1) for j in range(na)] + [tuple((ne - 1) * na + j for j in range(na))]
partes, cores, peso = [(VC, FC)], [np.array([.010, .012, .018])] * len(VC), [0.0] * len(VC); rng = np.random.default_rng(7)
TOPO = np.array([0, .012, RZ * 1.075])
def mecha(az, comp, larg, fora=1.09, vira=.0, cor=0, fim_el=None, topo=0.0, dobra=0.0):
    """nasce no topo, desce pela cabeça e cai solta; comp = até que altura (z) vai"""
    P, U = [], []; n = 16; el0 = 1.38 - topo; elf = -.10 if fim_el is None else fim_el; k = 10 if fim_el is None else n
    for i in range(k): t = i / (k - 1); el = el0 + (elf - el0) * t; a = az + dobra * t * t; p = sobre(a, el, 1 + (fora - 1) * ss(0, .35, t) + .02); P.append(p); U.append(p / np.linalg.norm(p))
    if fim_el is None:
        p0 = P[-1]; h = np.array([p0[0], p0[1], 0]); h /= np.linalg.norm(h)
        for i in range(1, n - k + 1): t = i / (n - k); P.append(np.array([p0[0], p0[1], 0]) + h * (.006 * sin(pi * t) + vira * t * t) + np.array([0, 0, p0[2] + (comp - p0[2]) * t])); U.append(h)
    m = len(P); R = [larg * (.30 + .70 * ss(0, .45, i / (m - 1))) * (1 - ss(.70, 1.02, i / (m - 1)) ** 1.5 * .97) + .0004 for i in range(m)]; Vv, Ff = tubo(P, R, 10, .36, U); partes.append((Vv, Ff))
    for i in range(m):
        for _ in range(10): t = max(0, (P[i][2] - 0) / (comp if comp < 0 else -1)) if fim_el is None else 0; g = ss(.72, 1.0, t) * cor; b = .9 + .5 * rng.random(); cores.append(np.array([.010, .012, .018]) * b * (1 - g) + np.array(CIANO) * .8 * g); peso.append(max(0, -P[i][2]) / .15 if fim_el is None else .12 * (i / m) ** 2)
for q in range(17):                                                                 # camada de baixo, de orelha a orelha por trás, pontas ciano
    a = -pi + (q + .5) / 17 * 2 * pi
    if abs(a) > 1.35: mecha(a, -.176, .031, 1.05, -.022, 1)
for q in range(18):                                                                 # camada de cima
    a = -pi + q / 18 * 2 * pi
    if abs(a) > 1.30: mecha(a, -.150 - .008 * (q % 2), .034, 1.115, -.026, .0)
for s in (-1, 1):                                                                   # moldura do rosto, igual dos dois lados
    mecha(s * 1.30, -.165, .027, 1.13, -.030, .0); mecha(s * 1.14, -.128, .020, 1.13, -.022, 0)
for a, e, l, d in ((.10, .74, .019, .22), (.33, .66, .022, .30), (.58, .58, .024, .34), (.83, .44, .025, .30), (1.02, .22, .023, .16)):         # franja repartida no meio
    for s in (-1, 1): mecha(s * a * .72, 0, l, 1.115, fim_el=e, dobra=s * (d + a * .28), topo=.02)
VH, FH = soma(*partes); cb = obj("cabelo", VH, FH, "cabelo", cabeca, CB, cores); normais(cb); VH = np.array(VH); PS = np.minimum(1.4, np.array(peso)) ** 1.5
forma(cb, "balanco_x", lambda i: VH[i] + (.030 * PS[i], 0, .004 * PS[i])); forma(cb, "balanco_y", lambda i: VH[i] + (0, .030 * PS[i], .004 * PS[i]))

# ---------- os óculos do projeto (v0.4), reduzidos ----------
with bpy.data.libraries.load(os.path.join(AQUI, "VAMTECH_v04.blend")) as (a, b): b.objects = [n for n in a.objects if n in ("frente", "haste_direita", "haste_esquerda", "botao_direito", "botao_esquerdo", "tinta_d", "tinta_e", "tinta_vd", "tinta_ve", "tampa_ponta_direita", "tampa_ponta_esquerda", "tampa_botao_direita", "tampa_botao_esquerda")]
OC = b.objects; grupos = {"armacao": [], "aro": []}
for o in OC:
    cena.collection.objects.link(o); o.parent = None; n = len(o.data.polygons)
    if n > 600: d = o.modifiers.new("d", "DECIMATE"); d.ratio = (7000 if o.name == "frente" else 2600 if "haste" in o.name else 700) / n
    grupos["aro" if o.name.startswith(("botao", "tinta")) else "armacao"].append(o)
dg = bpy.context.evaluated_depsgraph_get(); ALL = {}
for g, L in grupos.items(): ALL[g] = soma(*[([tuple(o.matrix_world @ v.co) for v in e.vertices], [tuple(p.vertices) for p in e.polygons]) for o in L for e in [o.evaluated_get(dg).to_mesh()]])
for o in list(OC): bpy.data.objects.remove(o)
A = np.array(ALL["armacao"][0]); mn, mx = A.min(0), A.max(0); print("oculos", mn.round(1), mx.round(1)); OCMIN, OCMAX = mn, mx
ESC = .285 / (mx[0] - mn[0]); ocs = no("oculos", cabeca, CB)
frente_y = mn[1] if abs(mn[1]) < abs(mx[1]) else mx[1]; sy = 1 if abs(mn[1]) < abs(mx[1]) else -1
FACE = pele(np.array([0, -1, .02]) / hypot(1, .02))[1]
def poe(v): return ((v[0] - (mn[0] + mx[0]) / 2) * ESC * sy, (v[1] - frente_y) * ESC * sy * .74 + FACE - .029, (v[2]) * ESC + EZ - .002)
for g, (v, f) in ALL.items(): o = obj("oculos_" + g, [poe(q) for q in v], f, g, ocs); o.data.polygons.foreach_set("use_smooth", [False] * len(f)); normais(o)

# ---------- pescoço e tronco ----------
VP, FP = loft([(-.03, .037, .038, .004), (.02, .034, .035, .002), (.06, .035, .037, .0), (.10, .040, .044, -.004)], 28); normais(obj("pescoco_pele", VP, FP, "pele", pescoco, (0, 0, 0), [PELE * .9] * len(VP)))
for z, rr in ((.012, .0375), (.024, .0365)): obj(f"pescoco_anel_{int(z * 1000)}", *anel(rr, rr + .001, .0011, z, .003), "luz", pescoco)
def T(nome, sec, m, pai, em=(0, 0, 0), e=2.2, n=32): o = obj(nome, *loft(sec, n, e), m, pai, em); normais(o); return o
SP = [(-.045, .070, .055, .0), (.0, .085, .064), (.05, .100, .076, -.002), (.10, .106, .080, -.002), (.145, .098, .068, .004), (.175, .066, .052, .010), (.192, .048, .046, .012)]; T("tronco", SP, "traje", peito)
T("gola", [(.166, .054, .053, .012), (.190, .051, .051, .012), (.214, .049, .051, .013), (.216, .043, .045, .013), (.19, .042, .044, .013)], "painel", peito, e=2)
obj("gola_luz", *anel(.0495, .0515, .0014, .2145, .013), "luz", peito)
def sup(sec, z, a, f=1.0, e=2.2):
    """ponto na pele de um loft (seções lineares), no ângulo a (−pi/2 = frente)"""
    S = np.array([s if len(s) == 4 else (*s, 0) for s in sec]); P = [np.interp(z, S[:, 0], S[:, k]) for k in (1, 2, 3)]; g = lambda c: np.sign(c) * abs(c) ** (2 / e); return np.array([P[0] * g(cos(a)) * f, P[2] + P[1] * g(sin(a)) * f, z])
for s in (1, -1):                                                                   # duas linhas ciano que descem da gola até a cintura e painéis laterais
    P = [sup(SP, z, -pi / 2 + s * (.50 + .55 * ss(.17, .02, z)), 1.012) for z in np.linspace(.168, -.03, 16)]; obj("linha_" + ("E" if s > 0 else "D"), *tubo(P, [.0013] * 16, 6), "luz", peito)
E0 = lambda P, r: tubo(P, [r] * len(P), 6)
em = lambda x, z: sup(SP, z, -pi / 2 + x / .1, 1.02)
L = [E0([em(s * (.004 + .020 * t), .098 + .030 * t) for t in np.linspace(0, 1, 6)], .0021) for s in (1, -1)] + [E0([em(s * (.004 + .010 * t), .112 + .015 * t) for t in np.linspace(0, 1, 5)], .0013) for s in (1, -1)]; obj("emblema", *soma(*L), "luz", peito)
T("barriga", [(-.03, .070, .054), (.0, .070, .054), (.04, .069, .054), (.075, .073, .057)], "painel", coluna)
for z in (.004, .022, .040): obj(f"barriga_anel_{int(z * 1000)}", *anel(.0695, .0540, .0012, z), "junta", coluna)
T("bacia", [(-.110, .030, .040), (-.092, .066, .062), (-.055, .094, .076), (.0, .092, .070), (.045, .073, .057), (.055, .068, .053)], "traje", quadril)
ba = loft([(.030, .074, .058), (.0, .0935, .0715), (-.04, .107, .083), (-.080, .117, .092), (-.112, .124, .098), (-.114, .121, .095), (-.08, .112, .087), (-.04, .100, .077)], 40, 2.2); normais(obj("aba", *ba, "traje", quadril)); obj("aba_luz", *anel(.1235, .0975, .0013, -.112, 0, 48, 6), "luz", quadril)
obj("cinto", *anel(.0885, .0680, .0045, .012), "painel", quadril); obj("cinto_luz", *anel(.0920, .0713, .0012, .012), "luz", quadril)

# ---------- braços e mãos ----------
for l, s in (("E", 1), ("D", -1)):
    om = no("ombro_" + l, peito, (s * .112, .006, .128)); normais(obj("ombro_bola_" + l, *esfera(.036, 24, 14, (1.0, .95, 1)), "painel", om, (s * .008, 0, -.002)))
    br = no("braco_" + l, om, (s * .014, 0, -.004)); T("braco_m_" + l, [(-.178, .020, .021), (-.15, .0235, .025), (-.09, .027, .028), (-.035, .029, .030), (.0, .027, .028), (.012, .016, .016)], "traje", br); obj("braco_luz_" + l, *anel(.0272, .0282, .0014, -.085), "luz", br)
    an = no("antebraco_" + l, br, (0, 0, -.185)); normais(obj("cotovelo_" + l, *esfera(.0215, 18, 10), "junta", an)); T("antebraco_m_" + l, [(-.160, .0165, .0175), (-.150, .0215, .0225), (-.09, .0255, .0265), (-.04, .0235, .025), (-.012, .019, .020)], "traje", an)
    obj("punho_" + l, *anel(.0195, .0205, .0032, -.153), "painel", an); obj("punho_luz_" + l, *anel(.0225, .0235, .0012, -.146), "luz", an)
    ma = no("mao_" + l, an, (0, 0, -.166)); ma.scale = (1.18,) * 3; VM, FM = loft([(.012, .0125, .012), (-.004, .015, .0115), (-.022, .0225, .0125), (-.044, .0245, .0118), (-.058, .0225, .010), (-.062, .018, .006)], 20, 2.6)
    # palma: larga em y (frente/trás do corpo), fina em x: a mão pende com a palma virada para a coxa
    giro = lambda V: [(y, x, z) for x, y, z in V]; pc = lambda V: [PELE * .97] * len(V); normais(obj("palma_" + l, giro(VM), FM, "pele", ma, (0, 0, 0), pc(VM)))
    def dedo(nome, em, c1, c2, r, pai, inc=(0, 0)):
        a = no(f"{nome}1_{l}", pai, em); a.rotation_euler = (inc[0], inc[1], 0); Va, Fa = loft([(.004, r * .8, r * .8), (-.002, r, r), (-c1 * .6, r * .98, r * .98), (-c1, r * .93, r * .93), (-c1 - .003, r * .6, r * .6)], 12, 2, 3); normais(obj(f"{nome}1m_{l}", Va, Fa, "pele", a, (0, 0, 0), pc(Va)))
        b = no(f"{nome}2_{l}", a, (0, 0, -c1)); Vb, Fb = loft([(.003, r * .7, r * .7), (-.002, r * .93, r * .93), (-c2 * .7, r * .86, r * .86), (-c2 * .95, r * .6, r * .6), (-c2, r * .2, r * .2)], 12, 2, 3); normais(obj(f"{nome}2m_{l}", Vb, Fb, "pele", b, (0, 0, 0), pc(Vb)))
    for k, (y, z, c1, c2, r) in enumerate([(-.0165, -.056, .024, .023, .0062), (-.0055, -.059, .027, .025, .0064), (.0055, -.058, .025, .024, .0062), (.0160, -.053, .020, .020, .0055)]): dedo(f"dedo{k + 1}", (0, y, z), c1, c2, r, ma, ((.10, .03, -.04, -.12)[k] * -1, 0))
    dedo("polegar", (-s * .004, -.019, -.020), .024, .020, .0070, ma, (-.75, s * .25))

# ---------- pernas ----------
for l, s in (("E", 1), ("D", -1)):
    cx = no("coxa_" + l, quadril, (s * .052, 0, -.075)); T("coxa_m_" + l, [(z * PF, *q) for z, *q in [(-.330, .030, .033), (-.29, .034, .038), (-.17, .043, .048), (-.06, .050, .056), (.0, .049, .055), (.03, .034, .040)]], "traje", cx)
    P = [(s * (np.interp(z, [-.33, -.29, -.17, -.06], [.030, .034, .043, .050]) + .0008), 0, z * PF) for z in np.linspace(-.31, -.03, 12)]; obj("coxa_luz_" + l, *tubo(P, [.0013] * 12, 6), "luz", cx)
    ca = no("canela_" + l, cx, (0, 0, -.342 * PF)); normais(obj("joelho_" + l, *esfera(.032, 20, 12, (1, 1.05, 1.1)), "junta", ca)); T("canela_m_" + l, [(z * PF, *q) for z, *q in [(-.300, .024, .026), (-.24, .030, .033), (-.14, .037, .043, .004), (-.06, .035, .039, .002), (-.015, .029, .031)]], "painel", ca); obj("canela_luz_" + l, *anel(.0337, .0378, .0014, -.195 * PF, .001), "luz", ca)
    pe = no("pe_" + l, ca, (0, 0, -.325 * PF)); R = []
    for z, a, b, dy in ((.05, .029, .033, .0), (.025, .031, .040, -.006), (.0, .036, .058, -.022), (-.03, .040, .073, -.032), (-.058, .042, .078, -.036)): R.append((z, a, b, dy))
    T("bota_" + l, R, "traje", pe, e=2.5); T("sola_" + l, [(-.070, .040, .076, -.036), (-.068, .044, .081, -.036), (-.056, .044, .081, -.036), (-.054, .040, .076, -.036)], "painel", pe, e=2.5); obj("sola_luz_" + l, *anel(.0436, .0806, .0011, -.055, -.036, 40, 6), "luz", pe)

# ---------- salvar ----------
tri = sum(len(p.vertices) - 2 for o in cena.objects if o.type == "MESH" for p in o.data.polygons); print("objetos", len(cena.objects), "triângulos", tri)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(SB), compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(SG), export_format="GLB", export_yup=True, export_apply=False, export_morph=True, export_morph_normal=True, export_morph_tangent=False, export_animations=False, export_texcoords=False, export_vertex_color="MATERIAL", export_cameras=False, export_lights=False)
print("glb", os.path.getsize(SG) // 1024, "KB")
