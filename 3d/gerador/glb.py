import numpy as np, trimesh, json, sys, os
os.chdir("."); i=json.load(open("malha/info.json")); sc=trimesh.Scene()
P=trimesh.visual.material.PBRMaterial; C=lambda n:dict(preto=P(baseColorFactor=[.018,.02,.023,1],roughnessFactor=.42,metallicFactor=0),ciano=P(baseColorFactor=[0,.42,.62,1],roughnessFactor=.35,metallicFactor=0),
 placa=P(baseColorFactor=[.02,.10,.26,1],roughnessFactor=.5,metallicFactor=0),metal=P(baseColorFactor=[.75,.76,.78,1],roughnessFactor=.25,metallicFactor=1),vidro=P(baseColorFactor=[.75,.92,1,.35],roughnessFactor=.05,metallicFactor=0,alphaMode="BLEND",doubleSided=True),
 tela=P(baseColorFactor=[.05,.8,1,1],emissiveFactor=[0,.75,1],roughnessFactor=.4,metallicFactor=0),escuro=P(baseColorFactor=[.02,.02,.025,1],roughnessFactor=.3,metallicFactor=0))[n]
K=dict(botao_direito="ciano",botao_esquerdo="ciano",oled_placa="placa",oled_vidro="escuro",oled_tela="tela",espelho="metal",lente="vidro",placa_combinadora="vidro",xiao="placa",xiao_usb="metal",xiao_chip="metal",imu="placa",imu_chip="escuro",bateria="metal",chave="metal",mic="placa",mic_chip="metal",parafuso_foco="metal",arame_d="metal",arame_e="metal",tact_d="escuro",tact_e="escuro",tinta_d="ciano",tinta_e="ciano",tinta_vd="ciano",tinta_ve="ciano")
R=np.array([[1,0,0],[0,0,1],[0,-1,0.]])
for n in i["parts"]+i["vis"]:
    z=np.load(f"malha/{n}.npz"); v,f=z["v"],z["f"]; p=v[f].reshape(-1,3)
    if len(z["n"]): N=z["n"].reshape(-1,3)
    else: q=v[f]; a=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]); a/=np.linalg.norm(a,axis=1)[:,None]+1e-12; N=np.repeat(a,3,0)
    key=np.round(np.c_[p*50,N*12]).astype(int); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    m=trimesh.Trimesh(p[ix]@R.T,inv.reshape(-1,3),vertex_normals=N[ix]@R.T,process=False); m.visual=trimesh.visual.TextureVisuals(material=C(K.get(n,"preto"))); sc.add_geometry(m,node_name=n,geom_name=n)
out=sys.argv[1]; b=sc.export(file_type="glb",include_normals=True); open(out,"wb").write(b); print(len(b)//1024,"KB")
json.dump({k:[i[k][0],i[k][2],-i[k][1]] for k in("O","M","P","C")},open(os.path.dirname(out)+"/luz.json","w"))
