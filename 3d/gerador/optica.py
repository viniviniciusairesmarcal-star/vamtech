# traçado pixel -> pupila. Unidades mm. +X direita de quem usa, +Y frente, +Z cima
import numpy as np
def refl(d,n): return d-2*(d@n)[...,None]*n if d.ndim>1 else d-2*(d@n)*n
def unit(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
class Eng: pass
def v04(f=35.,D=12.,az=8.,el=12.,xE=32.,yC=-29.8,t=28.,h_lens=5.9,h_m1=7.6,dimg=1500.):
    e=Eng(); a,b=np.radians(az),np.radians(el)
    e.C=np.array([xE,yC,0.]); e.g=np.array([np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),np.sin(b)])
    e.P=e.C+t*e.g; z=np.array([0,0,1.])
    e.u=np.array([np.cos(a),-np.sin(a),0]); e.v=np.array([np.sin(a),np.cos(a),0])
    e.L=e.P+h_lens*z; e.M=e.L+h_m1*z; 
    e.ug=30.5+.97*(f-35)-(h_m1-.44)                         # espelho -> vidro da tela: foco traçado com a lente real (foco.py)
    e.O=e.M+(e.ug+.45)*e.u                                  # os pontos acesos ficam sob o vidro
    e.d=h_m1+e.ug+.45
    e.n1=unit(e.u-z)            # -u -> -z
    e.nc=unit(z-e.g)            # -z -> -g
    e.f,e.D=f,D; return e
def trace(e,off=(0,0),pup=3.,ch_v=4.2,ch_z=6.1,comb=(6.2,5.6),n=15):
    """fração da pupila iluminada por pixel, olho girado para a imagem, deslocado off=(x,z)"""
    z=np.array([0,0,1.]); C=e.C+np.array([off[0],0,off[1]])
    # olho aponta para o centro da imagem (direção -g vinda da óptica)
    pc=C+10.5*e.g; hx=unit(np.cross(e.g,z)); hz=np.cross(hx,e.g)
    s=np.linspace(-1,1,n); X,Y=np.meshgrid(s,s); k=X**2+Y**2<=1
    pts=pc+(X[k][:,None]*hx+Y[k][:,None]*hz)*pup/2
    out=np.zeros((9,17)); cp=unit(np.cross(e.u,e.nc))      # eixo inclinado da placa
    for i,h in enumerate(np.linspace(-2.8,2.8,9)):          # eixo curto (v)
        for j,w in enumerate(np.linspace(-5.6,5.6,17)):     # eixo longo (z)
            # imagem virtual do pixel vista da lente: direção do feixe (dist. finita ignorada p/ 1.5 m)
            pix=e.O+h*e.v+w*z
            # raio principal pixel->M1->centro da lente
            pv=pix-2*((pix-e.M)@e.n1)*e.n1                   # pixel espelhado por M1
            dl=unit(e.L-pv)                                 # direção após a lente
            # vai de trás p/ frente: pupila -> placa -> lente -> M1 -> pixel
            back=-refl(dl,e.nc)                             # olho -> placa
            tt=((e.P-pts)@e.nc)/(back@e.nc); q=pts+tt[:,None]*back
            ok=(abs((q-e.P)@e.u)<comb[0])&(abs((q-e.P)@cp)<comb[1])
            up=-dl; tt=((e.L-q)@z)/(up@z); l=q+tt[:,None]*up
            ok&=np.hypot((l-e.L)@e.u,(l-e.L)@e.v)<e.D/2-.4
            d3=pv-l; d3/=np.linalg.norm(d3,axis=1)[:,None]
            tt=((e.M-l)@e.n1)/(d3@e.n1); m=l+tt[:,None]*d3
            ok&=(abs((m-e.M)@e.v)<ch_v)&(abs((m-e.M)@z)<ch_z)
            out[i,j]=ok.mean()
    return out
if __name__=="__main__":
    # v0.3: placa a 45°, saída reta para trás (-Y); olho real olhando p/ frente
    e=v04(f=40,az=0,el=0,yC=2-12-13.5,t=27.5,h_lens=6.5,h_m1=8.75); 
    sh=np.array([6.,0,5.])                                    # óptica 6 mm p/ fora e 5 mm acima do olho
    r=trace(e,off=(-sh[0],-sh[2]),ch_v=3.2,ch_z=6.2)
    print("v0.3 real: pixels visiveis %.0f%%  brilho medio %.0f%%"%(100*(r>.05).mean(),100*r.mean()))
    for f in (30,35,40):
        for az in (8,10):
            e=v04(f=f,az=az); r=trace(e)
            box=[(dx,round(trace(e,(dx,0)).min(),2)) for dx in (-3,-2,-1,1,2,3)]
            boz=[(dz,round(trace(e,(0,dz)).min(),2)) for dz in (-3,-2,2,3)]
            print(f"f={f} az={az} P={e.P.round(1)} OLED={e.O.round(1)} img={np.degrees(11.2/f):.1f}x{np.degrees(5.6/f):.1f} min={r.min():.2f} med={r.mean():.2f} dx={box} dz={boz}")
