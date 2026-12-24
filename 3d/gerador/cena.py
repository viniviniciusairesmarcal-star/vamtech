# monta a cena no Blender: python cena.py <pasta> [lista de vistas|blend]
import bpy, bmesh, json, math, os, sys, numpy as np
from mathutils import Vector, Matrix
D = os.path.abspath(sys.argv[1]); want = sys.argv[2].split(",") if len(sys.argv) > 2 else []
Q = float(os.environ.get("Q", 1))
info = json.load(open(f"{D}/malha/info.json"))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.unit_settings.system = "METRIC"; sc.unit_settings.scale_length = .001; sc.unit_settings.length_unit = "MILLIMETERS"
def coll(n): c = bpy.data.collections.new(n); sc.collection.children.link(c); return c
CP, CV, CE = coll("PECAS_IMPRESSAO"), coll("COMPONENTES_nao_imprimir"), coll("ESTUDIO")
def mat(n, rgb, rough=.4, metal=0, trans=0, emit=0, coat=0, ior=1.5, alpha=1):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"].inputs
    b["Base Color"].default_value = (*rgb, 1); b["Roughness"].default_value = rough; b["Metallic"].default_value = metal
    b["Transmission Weight"].default_value = trans; b["IOR"].default_value = ior; b["Coat Weight"].default_value = coat; b["Alpha"].default_value = alpha
    if emit: b["Emission Color"].default_value = (*rgb, 1); b["Emission Strength"].default_value = emit
    m.diffuse_color = (*rgb, 1); return m
BLK = mat("PETG_preto", (.0035, .004, .005), .42); CY = mat("ciano", (0, .32, .55), .3); CYI = mat("tinta_ciano", (0, .36, .6), .5, emit=.12)
GL = mat("vidro", (.93, .98, 1), .0, trans=1, ior=1.5); MIR = mat("espelho", (.9, .92, .95), .03, 1)
PCB = mat("placa", (.01, .06, .16), .45); CHIP = mat("chip", (.02, .02, .02), .4); MET = mat("metal", (.75, .76, .78), .25, 1)
SCR = mat("tela", (.05, .8, 1), .3, emit=9); BAT = mat("bateria", (.62, .64, .68), .35, .7); OLG = mat("oled_vidro", (.01, .01, .012), .08)
GHO = mat("fantasma", (.02, .03, .04), .2, alpha=.22); RAY = mat("luz", (0, .75, 1), .5, emit=6)
MM = dict(botao_direito=CY, botao_esquerdo=CY, oled_placa=PCB, oled_vidro=OLG, oled_tela=SCR, espelho=MIR, lente=GL, placa_combinadora=GL, xiao=PCB, xiao_usb=MET, xiao_chip=MET,
          imu=PCB, imu_chip=CHIP, bateria=BAT, chave=MET, tact_d=CHIP, tact_e=CHIP, tinta_d=CYI, tinta_e=CYI, tinta_vd=CYI, tinta_ve=CYI, mic=PCB, mic_chip=MET, parafuso_foco=MET, arame_d=MET, arame_e=MET)
O = {}
for n in info["parts"]+info["vis"]:
    z = np.load(f"{D}/malha/{n}.npz"); me = bpy.data.meshes.new(n); me.from_pydata(z["v"].tolist(), [], z["f"].tolist())
    me.polygons.foreach_set("use_smooth", [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(24)); me.update()
    if len(z['n']): me.normals_split_custom_set(z['n'].reshape(-1, 3).tolist())
    o = bpy.data.objects.new(n, me); (CP if n in info["parts"] else CV).objects.link(o); me.materials.append(MM.get(n, BLK)); O[n] = o
# raio central
C, g, P, L, M, SO = [Vector(info[k]) for k in ("C", "g", "P", "L", "M", "O")]
rays = []
for a, b in ((SO, M), (M, P), (P, C+g*13.5)):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=.3, radius2=.3, depth=(b-a).length); me = bpy.data.meshes.new("raio"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("raio_de_luz", me); o.matrix_world = Matrix.Translation((a+b)/2) @ (b-a).to_track_quat("Z", "Y").to_matrix().to_4x4(); me.materials.append(RAY); CV.objects.link(o); rays.append(o); o.hide_render = True
if "blend" in want:
    for a in bpy.data.screens: pass
    bpy.ops.wm.save_as_mainfile(filepath=f"{D}/VAMTECH_v05.blend"); print("blend ok")
# estúdio
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.55, .6, .68, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .16
def area(loc, tgt, sx, sy, e, col=(1, 1, 1)):
    l = bpy.data.lights.new("softbox", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = sx, sy, e, col
    o = bpy.data.objects.new("softbox", l); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); CE.objects.link(o)
area((60, -60, 330), (0, -40, 0), 420, 120, 3.4e6); area((-380, 160, 120), (0, -40, 0), 50, 320, 1.8e6, (.85, .93, 1)); area((360, 260, 90), (0, -30, 0), 36, 260, 1.5e6)
bm = bmesh.new()                                      # fundo infinito
prof = [(-900, -32.5), (260, -32.5)]
fl = bpy.data.meshes.new("fundo"); S = 3000
fl.from_pydata([(-S, -S, -34), (S, -S, -34), (S, S, -34), (-S, S, -34)], [], [(0, 1, 2, 3)]); fo = bpy.data.objects.new("fundo", fl); fo.is_shadow_catcher = True; CE.objects.link(fo)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); CE.objects.link(cam); sc.camera = cam; cam.data.clip_end = 9000
sc.render.film_transparent = True; sc.render.engine = "CYCLES"; sc.cycles.samples = int(64*Q); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 8
sc.render.resolution_x, sc.render.resolution_y = int(1500*Q**.5), int(940*Q**.5)
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
def shot(n, loc, tgt, lens, offs={}, hide=(), ghost=(), ray=False):
    if want and n not in want: return
    for k, d in offs.items(): O[k].location = d
    for k in hide: O[k].hide_render = True
    for k in ghost: O[k].data.materials[0] = GHO
    for r in rays: r.hide_render = not ray
    cam.location = loc; cam.data.lens = lens; cam.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = f"{D}/render_{n}.png"; bpy.ops.render.render(write_still=True)
    for k in offs: O[k].location = (0, 0, 0)
    for k in hide: O[k].hide_render = False
    for k in ghost: O[k].data.materials[0] = MM.get(k, BLK)
SEM = ("fundo_preto",)
shot("1_tres_quartos", (250, 330, 120), (4, -58, -1), 62, hide=SEM)
shot("2_frente", (0, 520, 16), (0, 0, 1), 95, hide=SEM)
shot("3_lado", (560, -80, 40), (60, -78, 2), 80, hide=SEM)
shot("4_nome", (270, -10, 60), (72, -52, 14), 85)
shot("5_por_tras", (-70, -330, 130), (6, -40, 0), 60, hide=SEM)
shot("10_fundo_preto", (150, 250, 40), (38, -6, 8), 95)
shot("6_cima", (0, -70, 560), (0, -72, 0), 78)
G = ("frente", "pod_hud")
shot("7_luz", (4, -150, 95), (47, -6, 13), 75, ghost=G, hide=("haste_direita", "tampa_botao_direita", "tampa_ponta_direita", "tact_d", "tinta_vd", "tinta_d", "botao_direito", "tampa_canto_direita", "xiao", "xiao_usb", "xiao_chip", "imu", "imu_chip", "mic", "mic_chip", "arame_d", "tampa_mic_direita", "fundo_preto"), ray=True)
r = info["parts"]; ex = {}
for n in ("haste_direita", "tinta_d", "arame_d", "mic", "mic_chip", "xiao", "xiao_usb", "xiao_chip", "imu", "imu_chip", "tact_d"): ex[n] = (20, -36, 0)
for n in ("haste_esquerda", "tinta_e", "arame_e", "bateria", "chave", "tact_e"): ex[n] = (-20, -36, 0)
for n in ("xiao", "xiao_usb", "xiao_chip", "imu", "imu_chip", "mic", "mic_chip", "arame_d"): ex[n] = (2, -36, 0)
ex["arame_e"] = (-2, -36, 0)
for n in ("bateria", "chave"): ex[n] = (-2, -36, 0)
ex.update(tampa_ponta_direita=(-14, -36, 0), tampa_ponta_esquerda=(14, -36, 0), tampa_botao_direita=(4, -36, 0), tampa_botao_esquerda=(-4, -36, 0), botao_direito=(20, -36, 16), botao_esquerdo=(-20, -36, 16),
  tampa_canto_direita=(0, 0, -17), tampa_canto_esquerda=(0, 0, -17), pod_hud=(0, 0, -20), lente=(0, 0, -10), placa_combinadora=(0, 10, -34), espelho=(0, -34, 0), fundo_preto=(0, 26, -34), carrinho_tela=(10, 0, -34), parafuso_foco=(26, 0, 0), tampa_mic_direita=(-12, -36, 0), tampa_mic_esquerda=(12, -36, 0), oled_placa=(0, 0, -34), oled_vidro=(0, 0, -34), oled_tela=(0, 0, -34))
shot("8_explodido", (-210, 360, 210), (-4, -60, 0), 66, offs=ex)
shot("0_canto", (190, 60, 70), (70, -14, 18), 110)
shot("9_dentro", (-150, -200, 60), (62, -95, 2), 70, hide=("tampa_mic_direita", "tampa_mic_esquerda", "arame_e", "fundo_preto", "tampa_ponta_direita", "tampa_botao_direita", "haste_esquerda", "tinta_e", "tampa_ponta_esquerda", "tampa_botao_esquerda", "bateria", "chave", "tact_e", "botao_esquerdo"))
