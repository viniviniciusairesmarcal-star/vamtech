# STL na posição de imprimir + fatiamento de teste. python exporta.py [fatiar]
import numpy as np, trimesh, json, subprocess, re, sys, os
from concurrent.futures import ThreadPoolExecutor
i=json.load(open("malha/info.json")); TM=np.eye(4); TM[:3]=np.array(i["TMP"]); EN=np.eye(4); EN[:3]=np.array(i["ENG"]); R=trimesh.transformations.rotation_matrix
MX=np.diag([-1,1,1,1.]); os.makedirs("stl",exist_ok=True); inv=np.linalg.inv
def load(n): z=np.load(f"malha/{n}.npz"); return trimesh.Trimesh(z["v"],z["f"],process=False)
def put(m,M):
    m=m.copy(); m.apply_transform(M); m.apply_translation(-np.array([*m.bounds.mean(0)[:2],m.bounds[0,2]])); return m
X=[1,0,0]; Y=[0,1,0]; h=np.pi/2
loc=lambda e: inv(TM)@(MX if e else np.eye(4))           # volta ao quadro da haste (esquerda espelhada)
J=dict(frente=R(-h,X), pod_hud=R(np.pi,X)@inv(EN), haste_direita=R(h,Y)@inv(TM), haste_esquerda=R(-h,Y)@MX@inv(TM)@MX,
 tampa_ponta_direita=R(-h,Y)@inv(TM), tampa_ponta_esquerda=R(h,Y)@MX@inv(TM)@MX, tampa_botao_direita=R(-h,Y)@inv(TM), tampa_botao_esquerda=R(-h,Y)@inv(TM)@MX,
 botao_direito=inv(TM), botao_esquerdo=MX@inv(TM)@MX, tampa_canto_direita=inv(EN), tampa_canto_esquerda=MX@inv(EN)@MX)
J["tampa_botao_esquerda"]=R(h,Y)@MX@inv(TM)@MX
for l_,s_ in (("direita",R(-h,Y)@inv(TM)),("esquerda",R(h,Y)@MX@inv(TM)@MX)): J["tampa_mic_"+l_]=s_
J["carrinho_tela"]=R(h,Y)@inv(EN); J["fundo_preto"]=R(-h,X)@inv(EN)
extra={}
def slic(n):
    r=subprocess.run(["prusa-slicer","-g","--output",f"/tmp/{n}.gcode","--nozzle-diameter","0.4","--layer-height","0.2","--first-layer-height","0.2","--perimeters","3","--fill-density","20%","--fill-pattern","gyroid",
      "--support-material","--support-material-auto","--support-material-style=organic","--support-material-threshold","40","--filament-type","PETG","--filament-density","1.27","--temperature","240","--bed-temperature","80",
      "--perimeter-speed","45","--external-perimeter-speed","30","--infill-speed","60","--top-solid-infill-speed","35","--bed-shape","0x0,220x0,220x220,0x220","--center","110,110",f"/tmp/{n}.stl"],capture_output=True,text=True)
    g=open(f"/tmp/{n}.gcode").read() if os.path.exists(f"/tmp/{n}.gcode") else ""; f=lambda p:(re.search(p,g) or [0,"?"])[1]
    return n,f(r"filament used \[g\] = ([\d.]+)"),f(r"estimated printing time \(normal mode\) = (.+)"),(r.stderr or r.stdout)[-150:] if not g else ""
L=[]
for n in i["parts"]:
    m=put(load(n),J[n]); m.export(f"stl/VAMTECH_{n}.stl"); m.export(f"/tmp/{n}.stl"); L.append(n); print(f"{n:22s} fechado={m.is_watertight} mesa {m.extents.round(1)}")
if len(sys.argv)>1:
    for k,(n,M) in extra.items(): put(load(n),M).export(f"/tmp/{k}.stl"); L.append(k)
    out=list(ThreadPoolExecutor(4).map(slic,L))
    for o in out: print(*o,sep=" | ")
    json.dump(out,open("fatiamento.json","w"))
