# VAMTECH v0.5 - forma (campos de distância) + encaixes (booleanas). mm. +X direita, +Y frente, +Z cima
import numpy as np, json, os, sys, shapely
from shapely.geometry import Polygon, LineString, Point, box as sbox
from shapely import affinity as aff
from scipy.interpolate import PchipInterpolator as Pch
from skimage.measure import marching_cubes
from manifold3d import Manifold as Mf, Mesh, CrossSection as CS
from scipy.ndimage import map_coordinates
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import optica
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
H = float(os.environ.get("H", .32)); TOL = .2
# ---------- parâmetros do rosto / óptica ----------
IPD = float(os.environ.get("IPD", 64))      # distância entre as pupilas: a frente inteira acompanha
F_LENS, AZ, EL = float(os.environ.get("FOCO", 35)), 8., 12.   # FOCO: distância focal da lente comprada (30 a 40)
DX = (IPD-64)/2; sx = lambda x: x+DX*np.sign(x)*min(1, abs(x)/12); mv = lambda pts: [(float(sx(x)), z) for x, z in pts]
E = optica.v04(f=F_LENS, az=AZ, el=EL, xE=IPD/2, yC=-28.5, t=28.2)
R0 = 359.; ymid = lambda x: -(R0-np.sqrt(R0**2-np.asarray(x, float)**2))
SPLAY = 3.; XO, YJ = 72.3+DX, -15.          # face de fora e plano da junta
# ---------- utilidades ----------
def sd2(poly, A, B):
    p = shapely.points(A.ravel(), B.ravel()); d = shapely.distance(p, poly.boundary)
    return np.where(shapely.contains_xy(poly, A.ravel(), B.ravel()), -d, d).reshape(A.shape)
def smax(a, b, k): h = np.clip(k-abs(a-b), 0, None)/k; return np.maximum(a, b)+h*h*k*.25
def cham(a, b, c, k=1.1): return smax(smax(a, b, .5), (a+b+c)*.70710678, k)
def rnd(a, b, r):  return np.where((a > -r) & (b > -r), np.hypot(a+r, b+r)-r, np.maximum(a, b))
def smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def solid(F, o, h):
    v, f, _, _ = marching_cubes(F+1.3e-4, 0., spacing=(h,)*3); v = v+o
    m = Mf(Mesh(np.asarray(v, np.float32), np.asarray(f[:, ::-1], np.uint32)))
    if m.volume() < 0: m = Mf(Mesh(np.asarray(v, np.float32), np.asarray(f, np.uint32)))
    ps = [q for q in m.decompose() if q.volume() > 5]
    return max(ps, key=lambda q: q.volume()).simplify(.01)
def grid(x0, x1, y0, y1, z0, z1): return [np.arange(a, b+H, H) for a, b in ((x0, x1), (y0, y1), (z0, z1))]
def frame(o, a, b, c): return np.column_stack([a, b, c, o])       # colunas = eixos locais
def bx(x0, x1, y0, y1, z0, z1): return Mf.cube((x1-x0, y1-y0, z1-z0)).translate((x0, y0, z0))
def prism(poly, h0, h1):                                          # polígono no plano local XY, extrude Z
    ps = poly.geoms if hasattr(poly, "geoms") else [poly]; r = Mf()
    for p in ps:
        p = shapely.geometry.polygon.orient(p)
        r += Mf.extrude(CS([np.array(p.exterior.coords)[:-1]]+[np.array(i.coords)[:-1] for i in p.interiors]), h1-h0).translate((0, 0, h0))
    r.num_tri(); return r
def F_(m): m.num_tri(); return m                                 # avalia já (evita união preguiçosa errada)
Z = np.array([0, 0, 1.])
ENG = frame(E.P, E.u, E.v, Z)                                     # quadro da óptica: (u, v, z-P)
eng = lambda m: F_(F_(m).transform(ENG))
mir = lambda m: F_(F_(m).mirror((1, 0, 0)))
zm = E.M[2]-E.P[2]; zl = E.L[2]-E.P[2]; uo = E.ug+1.36            # M1, lente, tela
s_ = np.radians(SPLAY)
TMP = frame((XO, YJ, 0), (np.cos(s_), np.sin(s_), 0), (-np.sin(s_), np.cos(s_), 0), Z)
tmp = lambda m: F_(F_(m).transform(TMP))

# ================= FRENTE =================
op = Polygon(mv([(7.6, 12.4), (57.2, 12.4), (56.6, -7), (49, -24.2), (18.5, -24.2), (8.8, -7)]))
op = op.buffer(-10.5, 48).buffer(10.5, 48)
op = op.union(sbox(sx(9.5), 0, sx(56.6), 12.4)).buffer(-4, 32).buffer(4, 32)
rim = op.buffer(4.3, 48)
bridge = sbox(0, 2.5, 10, 15).difference(aff.scale(Point(0, -5.5).buffer(1, 64), 6.2, 11.2))
tx_ = np.linspace(0, 70.7+DX, 90); topo = Pch([-8, 0]+[float(sx(q)) for q in (8, 18, 29, 45, 60, 71)], [18.3, 17.6, 18.3, 22.4, 26.9, 28.1, 29.2, 30.5])
sil = Polygon(mv([(0, 9), (9, 11.5), (12, 12.4), (57.8, 12.4), (60.4, 9.6), (82, 9.6), (82, 30.5)])+[(a, float(topo(a))) for a in tx_[::-1]])
plan = Polygon(mv([(0, 5.6), (20, 5.4), (40, 4.9), (58, 4.7), (67.8, 4.4), (72.3, .4), (72.3, -18), (62.6, -18), (56.6, -15.6), (54.6, -14.2), (51.5, -11.2),
                (44, -9.1), (30, -7.1), (18, -5.2), (0, -4.6)]))
def both(p): return p.union(aff.scale(p, -1, 1, origin=(0, 0))).buffer(.01)
op2 = shapely.MultiPolygon([op, aff.scale(op, -1, 1, origin=(0, 0))])
rim2, sil2, plan2 = both(rim.union(bridge)), both(sil).buffer(-1.2, 24).buffer(1.2, 24), both(plan).buffer(-1.5, 24).buffer(1.5, 24)
X, Y, Zg = grid(-76-abs(DX), 76+abs(DX), -21, 9, -31, 34)
xx, zz = np.meshgrid(X, Zg, indexing="ij"); xy, yy = np.meshgrid(X, Y, indexing="ij")
dr = sd2(rim2, xx, zz)[:, None, :]; do = -np.minimum(sd2(op, xx, zz), sd2(op2.geoms[1], xx, zz))[:, None, :]
dsil, dplan = sd2(sil2, xx, zz)[:, None, :], sd2(plan2, xy, yy)[:, :, None]
yr = (yy-ymid(X)[:, None])[:, :, None]
rimF = cham(np.maximum(dr, do), yr-3.4, 1.3); rimF = rnd(rimF, -1.6-yr, 1.0)
brow = cham(dsil, dplan, np.where(Zg[None, None, :] > 20, 2.6-1.0*np.clip((abs(X)-58-DX)/8, 0, 1)[:, None, None], 1.2+.4*np.clip((abs(X)-58-DX)/8, 0, 1)[:, None, None]))
F = smin(rimF, brow, 1.2); F = np.maximum(F, np.where(Zg[None, None, :] < 12.2, do, -99))
xg, yg, zg = np.meshgrid(X, Y, Zg, indexing="ij", sparse=True)
for s in (1, -1):                                                 # almofadas do nariz
    a, b = np.radians(28*s), np.radians(-14*s)
    n = np.array([np.cos(a)*np.cos(b), np.sin(a), np.sin(b)*np.cos(a)]); n /= np.linalg.norm(n)
    q = [xg-s*7.0, yg+6.3, zg+10.5]; dn = q[0]*n[0]+q[1]*n[1]+q[2]*n[2]
    rr = np.sqrt((q[0]-dn*n[0])**2/9+(q[1]-dn*n[1])**2/9+(q[2]-dn*n[2])**2/36+(dn/1.5)**2)
    pad = (rr-1)*1.6
    ax, bx_, r_ = np.array([s*7.4, -5.4, -10.]), np.array([s*7.2, -1., -9.]), 1.5
    ba = bx_-ax; pa = [xg-ax[0], yg-ax[1], zg-ax[2]]; t = np.clip((pa[0]*ba[0]+pa[1]*ba[1]+pa[2]*ba[2])/(ba@ba), 0, 1)
    arm = np.sqrt((pa[0]-t*ba[0])**2+(pa[1]-t*ba[1])**2+((pa[2]-t*ba[2])/1.8)**2)-r_
    F = smin(F, smin(pad, arm, 1.5), 1.6)
front = solid(F, np.array([X[0], Y[0], Zg[0]]), H)
FF = (F.astype(np.float32), np.array([X[0], Y[0], Zg[0]])); del F, rimF, brow
half = bx(-30, 30, -40, 0, -60, 60)                               # apara no plano da junta
front = front - tmp(half) - mir(tmp(half))
# canal da luz, janela, ranhura do espelho (entra por trás), bolso da tela (entra por baixo)
cz = zm
# tela WEA006432A e iguais: placa 14,85 x 16,6; o centro da imagem fica a 7,3 mm da borda dos pinos (frente) e 9,3 mm da outra (trás)
CUR = 2.0                                                       # curso do foco: 2 mm para cada lado, com um parafuso sem cabeça M2 x 8 que entra pela lateral
us, ul, uf = E.ug-CUR, max(E.ug+1.8, 26.0), uo+5.4         # batente (foco mais curto), início da entrada por baixo, fundo
cut = bx(-7.5, us+.5, -4.2, 4.2, cz-6.1, cz+6.1) + bx(-6.6, 6.6, -4.6, 4.6, cz-9, cz-5.5)
d45 = np.array([1, 0, 1.])/np.sqrt(2)
SL = frame((0, 0, cz), d45, (0, 1, 0), np.cross(d45, (0, 1, 0)))
cut += bx(-9, 9, -14, 4.35, -.62, .62).transform(SL)
pz0, pz1 = 9.6-E.P[2], cz+7.8
pocket = bx(us, uf, -7.65, 7.65, cz-7.8, pz1) + bx(us, uo+4.0, -9.65, -7, cz-7.8, pz1) + bx(ul, uf, -7.65, 7.65, pz0-3, cz) + bx(ul, uo+4.0, -9.65, -7, pz0-3, cz)
lidrec = bx(ul-.6, uf+.8, -8.4, 8.4, pz0-3, pz0+1.4) + bx(ul-.6, uo+4.5, -10.2, -7, pz0-3, pz0+1.4)
front = front - eng(cut)
for f in (lambda m: m, mir): front = front - f(eng(pocket)) - f(eng(lidrec))
# lingueta para a haste + furo de fio + piloto M2
tng = tmp(bx(-7.1, -2.0, -10, 1.6, 12., 21.))
wh = tmp(Mf.cylinder(16, 1.5, quality=32).rotate((90, 0, 0)).translate((-4.55, 4, 14.7)))
pil = tmp(Mf.cylinder(6, .85, quality=24).rotate((0, 90, 0)).translate((-7.6, -5.4, 18.3)))
for f in (lambda m: m, mir): front = (front + (f(tng) - f(eng(pocket)))) - f(wh) - f(pil)
# canaleta dos fios atrás da sobrancelha
back = LineString(mv([(-56.6, -15.6), (-54.6, -14.2), (-51.5, -11.2), (-44, -9.1), (-30, -7.1), (-18, -5.2), (0, -4.6), (18, -5.2), (30, -7.1), (44, -9.1), (51.5, -11.2), (54.6, -14.2), (56.6, -15.6)]))
front = front - prism(back.buffer(1.5, cap_style="flat"), 14.0, 16.4)
for f in (lambda m: m, mir): front = front - f(bx(55.4+DX, 62.5+DX, -14.6, -10.6, 14.0, 16.4))
for f in (lambda m: m, mir): front = front - f(eng(Mf.cylinder(14, .82, quality=24).rotate((0, 90, 0)).translate((uf-1, 0, cz)))) - f(eng(Mf.cylinder(6, 1.15, .82, quality=24).rotate((0, -90, 0)).translate((37.4+DX, 0, cz))))
for u in (-6.9, 6.9): front = front - eng(Mf.cylinder(4, .95, quality=24).translate((u, 5.9, 12.4-E.P[2]-1.5)))
# emblema V nos cantos (rebaixo 0,5)
V = aff.scale(Polygon([(-3, 3), (-1.7, 3), (0, -1), (1.7, 3), (3, 3), (.65, -3), (-.65, -3)]), .8, .8, origin=(0, 0))
VF = frame((63.2+DX, 4.55, 20), (-1, .03, 0), Z, (.03, 1, 0)); v_cut = prism(V, -.55, 3).transform(VF); v_ink = prism(V, -.6, -.35).transform(VF)
for f in (lambda m: m, mir): front = front - f(v_cut)

# ================= POD (lente + placa) =================
py = 12.3-E.P[2]                                                  # topo do pod
zz0 = zl-2.0
body = aff.scale(Point(0, 0).buffer(1, 64), 7.7, 7.0).union(sbox(-7.7, -4.6, 7.7, 7.0)).buffer(-1.5).buffer(1.5)
pod = prism(body, zz0, py)
nz = np.array([E.nc@E.u, E.nc@E.v, E.nc[2]]); sl = np.cross((1, 0, 0), nz); sl *= np.sign(sl[1])   # direção da placa em (v,z)
a, b = sl[1]*6.4, sl[2]*6.4
chk = Polygon([(-5.6, zz0+.5), (6.9, zz0+.5), (6.6, b-.2), (-a+1.2, -b-1.3), (-a-1.1, -b-.9), (-a-1.2, -b+1.4)]).buffer(-.5).buffer(.5)
CH = frame((0, 0, 0), (0, 1, 0), (0, 0, 1), (1, 0, 0))
for u0 in (-7.9, 6.1): pod += prism(chk, u0, u0+1.8).transform(CH)
pod = pod - Mf.cylinder(5, 6.12, quality=96).translate((0, 0, zl-1.4)) - Mf.cylinder(8, 5.5, quality=96).translate((0, 0, zl-5))
PL = frame((0, 0, 0), (1, 0, 0), sl, np.cross((1, 0, 0), sl))
pod = pod - bx(-7.0, 7.0, -12, 6.6, -.62, .62).transform(PL)
for u in (-6.9, 6.9): pod = pod - Mf.cylinder(3, .95, quality=24).translate((u, 5.9, py-2))
pod = eng(pod)

# ================= HASTE (quadro local: x<=0 para dentro, y<=0 para trás) =================
yt = [0, -14, -26, -42, -60, -82, -96]; tp = [30.5, 30.3, 29.4, 25.2, 18.5, 16.6, 14.6]
yb = [0, -12, -26, -42, -60, -80, -96]; bt = [9.6, 9.7, 9.8, 9.6, 8.2, 6.6, 4.6]
T_, B_ = Pch(yt[::-1], tp[::-1]), Pch(yb[::-1], bt[::-1])
ys = np.linspace(6, -96, 160)
strip = Polygon(list(zip(ys, T_(np.minimum(ys, 0))))+list(zip(ys[::-1], B_(np.minimum(ys[::-1], 0)))))
AN = np.radians(30.); d = np.array([-np.cos(AN), -np.sin(AN)]); nn = np.array([d[1], -d[0]]); A = np.array([-97., 5.])
loc = lambda s, w: tuple(A+s*d+w*nn)
quad = lambda s0, s1, w: Polygon([loc(s0, -w), loc(s1, -w), loc(s1, w), loc(s0, w)])
tip = quad(-4, 48.4, 11.6).buffer(-5).buffer(5, 32)
rq = lambda s0, s1, w, r=3.: quad(s0, s1, w).buffer(-r).buffer(r, 24)
side = strip.union(tip).buffer(14, 32).buffer(-14, 32).buffer(-3, 32).buffer(3, 32)
assert side.buffer(-1.1).contains(rq(1.6, 46.8, 10.0)), "tampa sai da silhueta"
tk = Pch([-150, -100, -80, -50, -42, -27, 10], [8.3, 8.3, 4.9, 4.9, 6.6, 8.6, 8.6])
X, Y, Zg = grid(-10, 1, -150, 8, -34, 33)
yy, zz = np.meshgrid(Y, Zg, indexing="ij"); ds = sd2(side, yy, zz)[None]; xg = X[:, None, None]
F = cham(ds, xg*1., 1.6); F = rnd(F, -tk(Y)[None, :, None]-xg, 1.2)
base = solid(F, np.array([X[0], Y[0], Zg[0]]), H) - bx(-30, 30, 0, 40, -60, 60); FT = (F.astype(np.float32), np.array([X[0], Y[0], Zg[0]])); del F
YZ = frame((0, 0, 0), (0, 1, 0), (0, 0, 1), (1, 0, 0))            # polígono (y,z) extrudado em x
yz = lambda p, x0, x1: F_(prism(p, x0, x1).transform(YZ))
hs = base - bx(-7.1-TOL, -2+TOL, -10.4, 1, 12-TOL, 21+TOL)        # soquete
hs = hs - Mf.cylinder(4, 1.15, quality=24).rotate((0, 90, 0)).translate((-10, -5.4, 18.3))
mid = [(y, float(T_(y)+B_(y))/2) for y in np.linspace(-26, -92, 24)]
wire = LineString([(-8, 14.7), (-14, 15.3), (-20, 17.5)]+mid+[loc(4, 0)]).buffer(1.15)
hs = hs - yz(wire, -12, -3.0)
hs = hs - yz(quad(2.8, 45.6, 9.4), -12, -1.4) - yz(rq(1.6, 46.8, 10.0), -12, -7.0)    # cavidade + rebaixo da tampa
hs = hs - yz(sbox(-21.3, 21.9, -14.9, 26.9), -7.4, -1.2) - yz(sbox(-24.5, 24.2, -11.7, 28.2), -7.4, -1.2) - yz(sbox(-25.4, 17.6, -10.9, 28.9), -12, -7.3) - yz(sbox(-19.5, 16, -16.7, 23), -7.4, -3)
# microfone redondo (INMP441, 14 mm): furinho para fora, tampa por dentro. Na esquerda fica igual, de reserva
MY, MZ, MR = -33.9, 18.5, 7.05; bol = Point(MY, MZ).buffer(MR, 48); tin = float(tk(MY))
hs = hs - yz(bol, -12, -1.5) - yz(Point(MY, MZ).buffer(.6, 24), -3, 1) - yz(Point(MY, MZ).buffer(1.1, 24), -.35, 1)
hs = hs - yz(Point(MY, MZ).buffer(MR+.5, 48), -12, -tin+1.25)
lidM = yz(Point(MY, MZ).buffer(MR+.5-TOL, 48), -tin-.0, -tin+1.2)
# rasgo para o arame de aço de 1 mm: entra por dentro da haste e leva cola
aco = LineString([(-44.5, 12.9), (-60, 11.0), (-80, 9.25), (-92.5, 7.9)])
hs = hs - yz(aco.buffer(.56, cap_style="flat"), -12, -2.3)
caps = LineString([(-3.2, 0), (3.2, 0)]).buffer(2.1, 32)
hs = hs - prism(caps.buffer(.22), 20, 40).rotate((0, 0, 90)).translate((-4.3, -18.1, 0))
def letras():                                                     # alfabeto próprio, traço único
    G = {"V": [[(0, 1), (.5, 0), (1, 1)]], "A": [[(0, 0), (.5, 1), (1, 0)]], "M": [[(0, 0), (0, 1), (.55, .35), (1.1, 1), (1.1, 0)]],
         "T": [[(0, 1), (1, 1)], [(.5, 1), (.5, 0)]], "E": [[(.95, 1), (0, 1), (0, 0), (.95, 0)], [(0, .5), (.8, .5)]],
         "C": [[(.95, 1), (.2, 1), (0, .8), (0, .2), (.2, 0), (.95, 0)]], "H": [[(0, 0), (0, 1)], [(1, 0), (1, 1)], [(0, .5), (1, .5)]]}
    x, out = 0, []
    for ch in "VAMTECH":
        w_ = max(p[0] for l in G[ch] for p in l)
        out += [LineString([(x+a*4.3, b*4.1) for a, b in l]).buffer(.42, cap_style="flat", join_style="mitre", mitre_limit=2.2) for l in G[ch]]
        x += w_*4.3+(1.0 if ch == "V" else 1.75)
    return shapely.unary_union(out)
tx2 = letras()
def label(sgn):                                                   # lê-se de fora: na direita, da ponta p/ frente
    g = tx2; c = g.envelope.centroid; g = aff.translate(g, -c.x, -c.y); y0 = -57.; m_ = lambda y: float(T_(y)+B_(y))/2
    ang = np.degrees(np.arctan2(m_(y0+17)-m_(y0-17), 34.))
    return aff.translate(aff.rotate(g if sgn > 0 else aff.scale(g, -1, 1, origin=(0, 0)), ang, origin=(0, 0)), y0, m_(y0)-.1)
end = np.array(loc(48.4, 0)); EF = frame((0, end[0], end[1]), (0, nn[0], nn[1]), (1, 0, 0), (0, d[0], d[1]))
def temple(sgn):
    h = hs - yz(label(sgn), -.6, 2)
    if sgn > 0: return h - prism(sbox(-4.9, -6.0, 4.9, -2.1).buffer(-1).buffer(1), -5, 3).transform(EF) - prism(sbox(-6.3, -7.5, 6.3, -1.0).buffer(-2).buffer(2), -2.0, 3).transform(EF)
    return h - prism(sbox(-3.2, -5.2, 3.2, -2.9), -5, 3).transform(EF)
ink = lambda sgn: yz(label(sgn), -.65, -.4)
hR, hL = temple(1), temple(-1)
lidT = yz(rq(1.6, 46.8, 10.0).buffer(-TOL), -8.25, -7.0) + yz(quad(3.1, 45.3, 9.1).difference(quad(4.3, 44.1, 7.9)), -7.05, -5.8)
lidB = yz(sbox(-25.4, 17.6, -10.9, 28.9).buffer(-TOL-.6).buffer(.6), -8.5, -7.45)
cap = prism(caps, 28.0, 30.7) + prism(sbox(-6.1, -2.8, 6.1, 2.8), 27.25, 28.1)
def capinha(marca): return F_((cap0 - prism(marca, 30.2, 32)).rotate((0, 0, 90)).translate((-4.3, -18.1, 0)) ^ yz(sbox(-30, 20, 0, 30.7), -9, 0))
cap0 = cap; losango = Polygon([(-1.7, 0), (0, 1.35), (1.7, 0), (0, -1.35)]); onda = shapely.unary_union([sbox(a_-.28, -h_, a_+.28, h_) for a_, h_ in ((-1.8, .5), (-.6, 1.2), (.6, 1.2), (1.8, .5))])
cap = cap.rotate((0, 0, 90)).translate((-4.3, -18.1, 0)); cap = cap ^ yz(sbox(-30, 20, 0, 30.7), -9, 0)
lidC = eng(bx(ul-.6+TOL, uf+.8-TOL, -8.4+TOL, 8.4-TOL, pz0, pz0+1.3) + bx(ul-.6+TOL, uo+4.5-TOL, -10.2+TOL, -7, pz0, pz0+1.3))
lidC = lidC ^ front.hull()
# carrinho da tela: a placa cola nele; o parafuso empurra por trás e duas tiras de espuma na frente empurram de volta
car = bx(uo+1.05, uo+2.2, -7.2, 4.4, cz-7.35, cz+7.35) - Mf.sphere(1.6, 32).translate((uo+3.35, 0, cz))
# fundo preto removível: abraça o pod pela frente e tapa só o que fica atrás da imagem. Forre com veludo preto adesivo
sol = bx(-8.4, 8.4, 7.25, 8.75, -4.6, py-.25)
for g_ in (1, -1):
    a0, a1 = sorted((g_*7.9, g_*9.0)); sol += bx(a0, a1, -6.1, 8.35, zz0+.15, py-.25)
    n0, n1 = sorted((g_*7.05, g_*8.0)); sol += prism(Polygon([(n0 if g_ > 0 else n1, -6.2), (g_*8.0, -6.2), (g_*8.0, -4.95)]), zz0+.15, py-.25)
sol = sol - bx(-7.6, 7.6, 5, 7.65, -4.0, zz0-.1)              # rebaixo de 0,4 mm para o veludo

front = front - (pod+pod.translate((0, 0, .08))+pod.translate((.06, 0, 0))+pod.translate((-.06, 0, 0)))      # folga do pod
if (lidC ^ tmp(hR)).volume() > .01: lidC = lidC - tmp(hR) - tmp(hR).translate((-.15, .15, 0))      # lente de foco comprido: a tampa chega perto da haste
parts = dict(frente=front, pod_hud=pod, haste_direita=tmp(hR), haste_esquerda=mir(tmp(hL)),
  tampa_ponta_direita=tmp(lidT), tampa_ponta_esquerda=mir(tmp(lidT)), tampa_botao_direita=tmp(lidB), tampa_botao_esquerda=mir(tmp(lidB)),
  botao_direito=tmp(capinha(losango)), botao_esquerdo=mir(tmp(capinha(onda))), tampa_canto_direita=lidC, tampa_canto_esquerda=mir(lidC),
  carrinho_tela=eng(car), fundo_preto=eng(sol), tampa_mic_direita=tmp(lidM), tampa_mic_esquerda=mir(tmp(lidM)))
tipbox = lambda s0, s1, w, x0, x1: yz(quad(s0, s1, w), x0, x1)
vis = dict(
  oled_placa=eng(bx(uo, uo+1, -9.3, 7.3, cz-7.43, cz+7.43)), oled_vidro=eng(bx(uo-1.36, uo, -8.9, 4.3, cz-7.25, cz+7.25)),
  oled_tela=eng(bx(uo-1.42, uo-1.35, -2.8, 2.8, cz-5.6, cz+5.6)),
  espelho=eng(bx(-8.6, 8.6, -4.2, 4.2, -.5, .5).transform(SL)),
  lente=eng(Mf.sphere(18.09, 256).translate((0, 0, zl-2.26+18.09)) ^ Mf.cylinder(2.7, 6, quality=96).translate((0, 0, zl-2.26))),
  placa_combinadora=eng(bx(-6.9, 6.9, -5.6, 5.6, -.5, .5).transform(PL)),
  xiao=tmp(tipbox(23.2, 44.2, 8.9, -2.7, -1.7)), xiao_usb=tmp(tipbox(38.1, 45.5, 4.5, -5.8, -2.7)), xiao_chip=tmp(tipbox(25.6, 35.6, 5, -4.2, -2.7)),
  imu=tmp(tipbox(4, 22, 6.5, -3.2, -1.7)), imu_chip=tmp(tipbox(11, 14, 1.5, -4.2, -3.2)),
  mic=tmp(yz(Point(MY, MZ).buffer(6.95, 48), -3.1, -1.55)), mic_chip=tmp(yz(sbox(MY-2, MZ-1.5, MY+2, MZ+1.5), -4.1, -3.1)),
  parafuso_foco=eng(Mf.cylinder(8, .8, quality=24).rotate((0, 90, 0)).translate((uo+2.25, 0, cz))),
  arame_d=tmp(yz(aco.buffer(.5, cap_style="flat"), -3.35, -2.35)), arame_e=mir(tmp(yz(aco.buffer(.5, cap_style="flat"), -3.35, -2.35))),
  bateria=mir(tmp(tipbox(4, 36, 8.6, -5.7, -1.5))), chave=mir(tmp(tipbox(41.6, 45.4, 4.3, -5.8, -2.3))),
  tact_d=tmp(yz(sbox(-21.1, 22, -15.1, 25.5), -7.3, -1.3)), tact_e=mir(tmp(yz(sbox(-21.1, 22, -15.1, 25.5), -7.3, -1.3))),
  tinta_d=tmp(ink(1)), tinta_e=mir(tmp(ink(-1))), tinta_vd=v_ink, tinta_ve=mir(v_ink))
def normais(v, f, fld, A4=None, mirr=False):                      # normal suave vinda do campo; cortes ficam retos
    p = v[f]; fn = np.cross(p[:, 1]-p[:, 0], p[:, 2]-p[:, 0]); fn /= np.linalg.norm(fn, axis=1)[:, None]+1e-12
    N = np.repeat(fn[:, None], 3, 1)
    if fld is None: return N
    G_, o = fld; c = p.mean(1, keepdims=True); q = p+(c-p)/(np.linalg.norm(c-p, axis=2, keepdims=True)+1e-9)*.12
    q = q.reshape(-1, 3)*([-1, 1, 1] if mirr else 1); A4 = np.eye(3, 4) if A4 is None else A4
    ql = (q-A4[:, 3])@A4[:, :3]; gr = np.zeros_like(ql); smp = lambda w_: map_coordinates(G_, ((w_-o)/H).T, order=1, mode="nearest")
    for k in range(3): e_ = np.zeros(3); e_[k] = .3; gr[:, k] = smp(ql+e_)-smp(ql-e_)
    gr = gr@A4[:, :3].T*([-1, 1, 1] if mirr else 1); gr /= np.linalg.norm(gr, axis=1)[:, None]+1e-12
    ok = (abs(smp(ql)) < .09)&((gr*N.reshape(-1, 3)).sum(1) > .8)
    N = N.reshape(-1, 3).copy(); N[ok] = gr[ok]; return N.reshape(-1, 3, 3)
FLD = dict(frente=(FF,), haste_direita=(FT, TMP), haste_esquerda=(FT, TMP, True))
def save(m, n):
    k = m.to_mesh(); v, f = np.array(k.vert_properties[:, :3], float), np.array(k.tri_verts)
    np.savez(f"{OUT}/malha/{n}.npz", v=v, f=f, n=normais(v, f, *FLD[n]) if n in FLD else np.zeros(0))
os.makedirs(f"{OUT}/malha", exist_ok=True)
for n, m in list(parts.items())+list(vis.items()): save(m, n)
json.dump(dict(ipd=IPD, f=F_LENS, az=AZ, el=EL, parts=list(parts), vis=list(vis), P=E.P.tolist(), O=E.O.tolist(), M=E.M.tolist(), L=E.L.tolist(), C=E.C.tolist(), g=E.g.tolist(),
   TMP=TMP.tolist(), ENG=ENG.tolist()), open(f"{OUT}/malha/info.json", "w"))
# ---------- checagens ----------
rep = []; w = lambda *a: rep.append(" ".join(str(x) for x in a))
w("PEÇAS: volume cm3 | corpos | triângulos | caixa")
for n, m in parts.items():
    b = m.bounding_box(); w(f"  {n:22s} {m.volume()/1000:6.2f} | {len(m.decompose())} | {m.num_tri()} | {b[3]-b[0]:.1f} x {b[4]-b[1]:.1f} x {b[5]-b[2]:.1f}")
w("COLISÕES peça x peça / peça x componente (mm3 > 0.3):"); L = list(parts.items()); bad = 0
for i, (n, m) in enumerate(L):
    for k, q in L[i+1:]+[x for x in vis.items() if not x[0].startswith("tinta")]:
        v = (m ^ q).volume()
        if v > .3: w(f"  {n} x {k}: {v:.2f}"); bad += 1
w(f"  total: {bad}")
tot = sum(m.volume() for m in parts.values())/1000; w(f"PLÁSTICO: {tot:.1f} cm3 = {tot*1.27:.0f} g em PETG maciço")
print("\n".join(rep)); open(f"{OUT}/relatorio.txt", "w").write("\n".join(rep)+"\n")
