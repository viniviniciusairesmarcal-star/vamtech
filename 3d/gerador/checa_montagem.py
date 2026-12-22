import numpy as np, trimesh, json
from manifold3d import Manifold as Mf, Mesh
i=json.load(open("malha/info.json")); DX=(i["ipd"]-64)/2; T_=np.array(i["TMP"]); E_=np.array(i["ENG"])
def M(n): z=np.load(f"malha/{n}.npz"); m=Mf(Mesh(z["v"].astype(np.float32),z["f"].astype(np.uint32))); m.num_tri(); return m
P={n:M(n) for n in i["parts"]+i["vis"]}; mv=lambda m,d,k:m.translate(tuple(np.array(d)*k))
import optica; e=optica.v04(f=i["f"],az=i["az"],el=i["el"],xE=i["ipd"]/2,yC=-28.5,t=28.2)
u,v=E_[:,0],E_[:,1]; z=np.array([0,0,1.]); inn=-T_[:,0]; bk=-T_[:,1]; d45=(u+z)/2**.5; mi=np.array([-1,1,1])
def slide(nome,movs,dirs,obst,L=40,step=1.):
    O=[P[o] for o in obst]; worst=0; kk=0
    for k in np.arange(0,L,step):
        for m in movs:
            for o in O:
                w=(mv(P[m],dirs,k)^o).volume()
                if w>worst: worst,kk=w,k
    print(f"{'OK ' if worst<.5 else 'RUIM'} {nome}: maior interferência {worst:.2f} mm3 (a {kk:.0f} mm)")
ent=max(1.8,26.0-e.ug)+.1                                # quanto a tela entra afastada do canal
for n_ in ("oled_placa","oled_vidro"): P[n_+"_f"]=P[n_].translate(tuple(ent*u))
slide("tela entra por baixo, afastada",["oled_placa_f","oled_vidro_f"],-z,["frente"])
slide("tela desliza até o foco",["oled_placa","oled_vidro"],u,["frente"],ent,.2)
slide("e ainda aproxima 1,2 mm para ajustar",["oled_placa","oled_vidro"],-u,["frente"],1.25,.2)
slide("espelho entra por trás",["espelho"],-v,["frente"])
slide("pod encaixa por baixo",["pod_hud"],-z,["frente"],12)
slide("lente entra no pod por cima",["lente"],z,["pod_hud"],10,.5)
sl=np.cross(e.u,e.nc); sl*=np.sign(sl@v)
slide("placa entra no pod por baixo",["placa_combinadora"],-sl,["pod_hud"],16,.5)
slide("haste direita encaixa na lingueta",["haste_direita","tampa_botao_direita"],bk,["frente"],14)
slide("haste esquerda encaixa",["haste_esquerda"],bk*mi,["frente"],14)
slide("XIAO + USB entram na ponta",["xiao","xiao_usb","xiao_chip"],inn,["haste_direita"],14)
slide("IMU entra na ponta",["imu","imu_chip"],inn,["haste_direita"],14)
slide("bateria + chave entram",["bateria","chave"],inn*mi,["haste_esquerda"],14)
slide("botão + tátil entram pelo lado",["tact_d"],inn,["haste_direita"],14)
slide("tampa da ponta fecha",["tampa_ponta_direita"],inn,["haste_direita","xiao","xiao_usb","imu","imu_chip"],10,.5)
slide("tampa do canto fecha",["tampa_canto_direita"],-z,["frente"],8,.5)
# capinha: deita e entra por dentro do bolso, depois sobe
c=P["botao_direito"]; w=max((mv(mv(c,-z,2.75),inn,k)^P["haste_direita"]).volume() for k in range(0,14)); w2=max((mv(c,-z,a)^P["haste_direita"]).volume() for a in np.arange(0,2.75,.25))
print("OK " if max(w,w2)<.5 else "RUIM","capinha do botão entra e sobe",round(w,2),round(w2,2))
# paredes finas
for n in ("frente","haste_direita","pod_hud"):
    zz=np.load(f"malha/{n}.npz"); m=trimesh.Trimesh(zz["v"],zz["f"]); np.random.seed(1); p,f=trimesh.sample.sample_surface(m,40000,seed=1); nn=m.face_normals[f]
    loc,ri,_=m.ray.intersects_location(p-nn*.02,-nn,multiple_hits=False); t=np.full(len(p),99.); t[ri]=np.linalg.norm(loc-p[ri],axis=1)
    b=t<.75; print(f"{n}: parede < 0,75 mm em {100*b.mean():.2f}% da área; mín. 0,5%={np.quantile(t,.005):.2f} mm", [(k,c) for k,c in __import__('collections').Counter(tuple((q//6*6).astype(int).tolist()) for q in p[t<.45]).most_common(5)])
# caminho dos fios
W=lambda a:T_[:,:3]@np.array(a)+T_[:,3]
path=[W((-4.55,3,14.7)),W((-4.55,-5,14.7)),W((-4.55,-9.5,14.9)),W((-5,-14,15.3)),W((-5,-26,19.8)),W((-4,-45,16)),W((-3.9,-75,11.7)),W((-3.9,-92,9.6)),W((-3.9,-100,3.3))]
tr=trimesh.util.concatenate([trimesh.Trimesh(np.load(f"malha/{n}.npz")["v"],np.load(f"malha/{n}.npz")["f"]) for n in ("frente","haste_direita")])
pts=np.concatenate([a+(b-a)*np.linspace(0,1,40)[:,None] for a,b in zip(path[:-1],path[1:])]); parts=[trimesh.Trimesh(np.load(f"malha/{n}.npz")["v"],np.load(f"malha/{n}.npz")["f"]) for n in ("frente","haste_direita")]
ins=np.any([q.contains(pts) for q in parts],0); d=np.min([trimesh.proximity.closest_point(q,pts)[1] for q in parts],0); print("fios tela->ponta: pontos dentro do plástico",int(ins.sum()),"folga mín",round(float(d[~ins].min()),2),pts[ins][:3].round(1).tolist())
g=np.array([[x,0,15.2] for x in np.linspace(-61-DX,61+DX,200)]); bp=np.array([(0,-4.6),(18,-5.2),(30,-7.1),(44,-9.1),(51.5,-11.2),(54.6,-14.2),(56.6,-14.6),(62,-12.2)]); g[:,1]=np.interp(abs(g[:,0]),bp[:,0]+DX*np.minimum(1,bp[:,0]/12),bp[:,1])+.2
print("fios lado a lado: dentro do plástico",int(parts[0].contains(g).sum()),g[parts[0].contains(g)][:4].round(1).tolist())
