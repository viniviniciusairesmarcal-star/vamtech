# traçado pixel -> pupila contra as MALHAS finais (plástico bloqueia; furos precisam existir de verdade)
import numpy as np, trimesh, json, optica, sys
i=json.load(open("malha/info.json")); E=optica.v04(f=i["f"],az=i["az"],el=i["el"],xE=i["ipd"]/2,yC=-28.5,t=28.2)
def load(n): z=np.load(f"malha/{n}.npz"); return trimesh.Trimesh(z["v"],z["f"],process=False)
T=trimesh.util.concatenate([load(n) for n in i["parts"]])
U=optica.unit; z=np.array([0,0,1.]); cp=U(np.cross(E.u,E.nc))
def frac(dx=0,dz=0,pup=3.,n=9):
    C=E.C+np.array([dx,0,dz]); pc=C+10.5*E.g; hx=U(np.cross(E.g,z)); hz=np.cross(hx,E.g); s=np.linspace(-1,1,n); X,Y=np.meshgrid(s,s); k=X**2+Y**2<=1
    pts=pc+(X[k][:,None]*hx+Y[k][:,None]*hz)*pup/2; A=[];B=[];ok=[]
    for h in np.linspace(-2.8,2.8,9):
        for w in np.linspace(-5.6,5.6,17):
            pix=E.O+h*E.v+w*z; pv=pix-2*((pix-E.M)@E.n1)*E.n1; dl=U(E.L-pv); back=-optica.refl(dl,E.nc)
            q=pts+(((E.P-pts)@E.nc)/(back@E.nc))[:,None]*back; up=-dl; l=q+(((E.L-q)@z)/(up@z))[:,None]*up
            d3=pv-l; m=l+(((E.M-l)@E.n1)/(d3@E.n1))[:,None]*d3
            o=(abs((q-E.P)@E.u)<6.9)&(abs((q-E.P)@cp)<5.6)&(np.hypot((l-E.L)@E.u,(l-E.L)@E.v)<5.95)&(abs((m-E.M)@E.v)<4.2)&(abs((m-E.M)@U(E.u+z))<8.6)
            pe=np.repeat((pix-.3*E.u)[None],len(pts),0); A+= [pts,q,l,m]; B+=[q,l,m,pe]; ok.append(o)
    A,B=np.concatenate(A),np.concatenate(B); d=B-A; L=np.linalg.norm(d,axis=1); d/=L[:,None]
    loc,ri,_=T.ray.intersects_location(A,d,multiple_hits=False); hit=np.zeros(len(A),bool); D=np.linalg.norm(loc-A[ri],axis=1); hit[ri[D<L[ri]-.05]]=True
    hit=hit.reshape(-1,4,len(pts)).any(1); return ((~hit)&np.array(ok)).mean(1)
f=frac(); print(f"pixels visíveis {100*(f>.05).mean():.0f}% | pupila cheia mín {100*f.min():.0f}% média {100*f.mean():.0f}%")
for n,ax in (("lados",(1,0)),("altura",(0,1))): print(n,{d:f"{100*frac(ax[0]*d,ax[1]*d).min():.0f}/{100*frac(ax[0]*d,ax[1]*d).mean():.0f}%" for d in (-3,-2,-1,1,2,3)},"(pior pixel/média)")
